/**
 * Server-Side Resume Extraction Service
 * Orchestrates Gemini AI for structured resume parsing.
 * Maps Gemini schema to Orbit HR's internal candidate schema.
 * Falls back gracefully when Gemini is unavailable.
 */

import { generateStructuredContent, isGeminiAvailable } from "./gemini.js";
import { buildResumeExtractionPrompt, RESUME_EXTRACTION_SYSTEM_PROMPT } from "./prompts.js";
import { validateResumeExtraction, getEmptyExtractionSchema } from "./validators.js";

/**
 * Maps Gemini extraction schema (snake_case) to Orbit HR internal schema (camelCase).
 * Preserves all Gemini fields plus adds mapped aliases expected by the screening engine.
 */
function mapGeminiToInternalSchema(validated) {
  const latestJob = Array.isArray(validated.work_experience) && validated.work_experience.length > 0
    ? validated.work_experience[0]
    : null;

  // Calculate experience years if null or missing from work_experience array
  let expYears = validated.experience_years;
  if (expYears === null || expYears === undefined) {
    if (Array.isArray(validated.work_experience) && validated.work_experience.length > 0) {
      // Estimate based on work experiences count or period
      expYears = Math.min(10, Math.max(1, validated.work_experience.length * 1.5));
    } else {
      expYears = 1;
    }
  }

  // Synthesize summary if null
  let summary = validated.summary;
  if (!summary) {
    const role = latestJob ? latestJob.role : "Software Engineer";
    const company = validated.current_company || (latestJob ? latestJob.company : "");
    const topSkills = Array.isArray(validated.skills) ? validated.skills.slice(0, 5).join(", ") : "";
    summary = `${role}${company ? ` at ${company}` : ""} with background in ${topSkills}. Proven track record across modern software engineering stacks.`;
  }

  return {
    // Direct Gemini fields (kept for compatibility)
    name: validated.name,
    email: validated.email,
    phone: validated.phone,
    location: validated.location,
    skills: validated.skills,
    experience_years: expYears,
    work_experience: validated.work_experience,
    education: validated.education,
    projects: validated.projects,
    certifications: validated.certifications,
    current_company: validated.current_company || (latestJob ? latestJob.company || null : null),
    expected_salary: validated.expected_salary,
    notice_period: validated.notice_period,
    summary,

    // HRMS internal aliases expected by screeningEngine.js and UI
    yearsOfExperience: expYears,
    experience: validated.work_experience,
    currentRole: latestJob ? latestJob.role || "Software Engineer" : "Software Engineer",
    currentCompany: validated.current_company || (latestJob ? latestJob.company || "Independent" : "Independent"),
  };
}

/**
 * Extracts structured candidate information from resume text using Gemini AI.
 * Falls back to returning an empty schema when Gemini is unavailable.
 *
 * @param {Object} params
 * @param {string} params.resumeText - Extracted plain text from the resume document
 * @param {string} [params.fileName] - Original file name for prompt context
 * @returns {Promise<{ success: boolean, data?: Object, fallback: boolean, error?: string }>}
 */
export async function extractResumeWithAI({ resumeText, fileName = "" }) {
  if (!resumeText || typeof resumeText !== "string" || resumeText.trim().length === 0) {
    return {
      success: false,
      fallback: true,
      error: "Resume text is empty or unreadable. Cannot perform AI extraction.",
    };
  }

  if (!isGeminiAvailable()) {
    return {
      success: false,
      fallback: true,
      error: "Gemini API key is not configured. AI extraction unavailable.",
    };
  }

  const prompt = buildResumeExtractionPrompt(resumeText, fileName);

  const result = await generateStructuredContent({
    prompt,
    systemInstruction: RESUME_EXTRACTION_SYSTEM_PROMPT,
  });

  if (!result.success) {
    return {
      success: false,
      fallback: true,
      error: result.error || "Gemini extraction failed.",
    };
  }

  const validated = validateResumeExtraction(result.data);
  const mapped = mapGeminiToInternalSchema(validated);

  return {
    success: true,
    fallback: false,
    data: mapped,
  };
}
