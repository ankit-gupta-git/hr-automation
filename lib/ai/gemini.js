/**
 * Server-Side Gemini AI Client Configuration
 * Uses official @google/generative-ai SDK.
 * Exclusively executes in Next.js Server Components and Route Handlers.
 * Zero client exposure of GEMINI_API_KEY.
 */

import { GoogleGenerativeAI } from "@google/generative-ai";

const PRIMARY_MODEL = "gemini-flash-latest";
const FALLBACK_MODELS = [
  "gemini-3.5-flash",
  "gemini-3.1-flash-lite",
  "gemini-pro-latest",
  "gemini-3.8-flash"
];
const REQUEST_TIMEOUT_MS = 15000;

/**
 * Checks whether a valid Gemini API key is configured in server environment.
 */
export function isGeminiAvailable() {
  const key = process.env.GEMINI_API_KEY;
  if (!key) return false;
  const trimmed = key.trim();
  return trimmed.length > 10 && trimmed !== "your_gemini_api_key_here";
}

/**
 * Initializes and returns a GoogleGenerativeAI client instance.
 * Returns null if no valid key is present.
 */
export function getGeminiClient() {
  if (!isGeminiAvailable()) return null;
  return new GoogleGenerativeAI(process.env.GEMINI_API_KEY.trim());
}

/**
 * Executes a structured prompt with Gemini with automatic multi-model failover,
 * timeout protection, and robust JSON parsing.
 *
 * @param {Object} options
 * @param {string} options.prompt - The user prompt
 * @param {string} options.systemInstruction - System instructions
 * @param {string} [options.modelName] - Optional specific model name
 * @returns {Promise<{ success: boolean, data?: any, error?: string, modelUsed?: string }>}
 */
export async function generateStructuredContent({
  prompt,
  systemInstruction,
  modelName = PRIMARY_MODEL,
}) {
  const client = getGeminiClient();
  if (!client) {
    return {
      success: false,
      error: "Gemini API key is not configured. Falling back to local deterministic engine.",
      fallback: true,
    };
  }

  // Model chain: target model first, then fallback models
  const modelChain = [
    modelName,
    ...FALLBACK_MODELS.filter((m) => m !== modelName),
  ];

  let lastError = null;

  for (const currentModel of modelChain) {
    try {
      const model = client.getGenerativeModel({
        model: currentModel,
        generationConfig: {
          responseMimeType: "application/json",
          temperature: 0.1,
        },
        systemInstruction: systemInstruction || undefined,
      });

      // Execute with timeout
      const timeoutPromise = new Promise((_, reject) =>
        setTimeout(
          () => reject(new Error(`Gemini request timed out on ${currentModel}`)),
          REQUEST_TIMEOUT_MS
        )
      );

      const apiPromise = model.generateContent(prompt);
      const result = await Promise.race([apiPromise, timeoutPromise]);

      const response = await result.response;
      const text = response.text();

      if (!text) {
        throw new Error("Gemini returned empty text.");
      }

      // Strip markdown fences
      const cleanedText = text
        .replace(/^```json\s*/i, "")
        .replace(/^```\s*/i, "")
        .replace(/\s*```$/i, "")
        .trim();

      const parsed = JSON.parse(cleanedText);
      return { success: true, data: parsed, modelUsed: currentModel };
    } catch (err) {
      lastError = err.message;
      // If 503 high demand or 404, automatically try next candidate in chain
      continue;
    }
  }

  console.error("Gemini invocation failed across all candidate models:", lastError);
  return {
    success: false,
    error: lastError || "All Gemini model endpoints failed.",
    fallback: true,
  };
}
