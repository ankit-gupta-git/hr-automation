/**
 * Server-Side Job Matching Service
 * Uses Gemini to generate semantic evidence for candidate-job alignment.
 * Evidence is consumed by the deterministic screeningEngine.js, not used to set scores directly.
 */

import { generateStructuredContent, isGeminiAvailable } from "./gemini.js";
import { buildJobMatchingPrompt, JOB_MATCHING_SYSTEM_PROMPT } from "./prompts.js";
import { validateJobMatching } from "./validators.js";

/**
 * Generates semantic job matching evidence for a candidate against a job.
 * Returns structured evidence arrays; actual scoring is handled by screeningEngine.js.
 *
 * @param {Object} params
 * @param {Object} params.candidate - Orbit HR candidate object from store
 * @param {Object} params.job - Orbit HR job object from store
 * @returns {Promise<{ success: boolean, data?: Object, fallback: boolean, error?: string }>}
 */
export async function matchCandidateToJob({ candidate, job }) {
  if (!candidate || !job) {
    return {
      success: false,
      fallback: true,
      error: "Candidate or job data missing.",
    };
  }

  if (!isGeminiAvailable()) {
    return {
      success: false,
      fallback: true,
      error: "Gemini API key is not configured. AI job matching unavailable.",
    };
  }

  const prompt = buildJobMatchingPrompt(candidate, job);

  const result = await generateStructuredContent({
    prompt,
    systemInstruction: JOB_MATCHING_SYSTEM_PROMPT,
  });

  if (!result.success) {
    return {
      success: false,
      fallback: true,
      error: result.error || "Gemini job matching failed.",
    };
  }

  const validated = validateJobMatching(result.data);

  return {
    success: true,
    fallback: false,
    data: validated,
  };
}
