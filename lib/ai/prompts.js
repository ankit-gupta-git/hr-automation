/**
 * System Prompts & Structured Extraction Schemas for Orbit HR
 * Designed for Gemini 1.5 Flash / Pro models.
 */

export const RESUME_EXTRACTION_SYSTEM_PROMPT = `You are a high-precision, unbiased enterprise HR data extraction engine.
Your sole job is to extract factual candidate information from resume text into a strict JSON object.

RULES:
1. NEVER fabricate, extrapolate, or hallucinate candidate details.
2. If any piece of information is not explicitly present in the text, you MUST return null (for strings/numbers) or [] (for arrays).
3. Do not assume or invent companies, degrees, phone numbers, or dates.
4. Normalize Indian mobile numbers: if 10 digits starting with 6, 7, 8, or 9, format as "+91 XXXXX XXXXX".
5. Extract exact skills, frameworks, tools, and methodologies mentioned in the resume.
6. Extract work experience chronologically with role, company, period, and key bullet points.
7. Return PURE JSON matching the specified schema with NO extra commentary or markdown.`;

export function buildResumeExtractionPrompt(resumeText, fileName = "") {
  return `Extract the candidate profile from the resume below.
${fileName ? `Original filename: ${fileName}` : ""}

REQUIRED JSON OUTPUT SCHEMA:
{
  "name": string or null,
  "email": string or null,
  "phone": string or null,
  "location": string or null,
  "skills": array of strings,
  "experience_years": number or null,
  "work_experience": [
    {
      "company": string,
      "role": string,
      "period": string,
      "highlights": array of strings
    }
  ],
  "education": [
    {
      "degree": string,
      "institution": string,
      "year": string,
      "grade": string or null
    }
  ],
  "projects": [
    {
      "name": string,
      "description": string,
      "tech": array of strings
    }
  ],
  "certifications": array of strings,
  "current_company": string or null,
  "expected_salary": string or null,
  "notice_period": string or null,
  "summary": string or null
}

RESUME TEXT:
"""
${resumeText.slice(0, 30000)}
"""`;
}

export const JOB_MATCHING_SYSTEM_PROMPT = `You are an unbiased, evidence-based technical recruiting analyst.
Your job is to cross-examine a candidate's verified background against specific job requirements.

RULES:
1. Ground every observation in explicit text evidence from the candidate's profile.
2. Do not assume a candidate possesses a required skill unless the profile documents experience or proficiency in it.
3. Distinguish between explicitly demonstrated skills and unmentioned/missing requirements.
4. Strictly comply with fair hiring principles: NEVER assess, penalize, or comment upon age, gender, race, religion, caste, nationality, disability, marital status, or gap years.
5. Provide actionable evidence, honest technical concerns, and an objective qualitative summary.
6. Return PURE JSON matching the specified schema.`;

export function buildJobMatchingPrompt(candidate, job) {
  const reqSkills = job.requiredSkills || [];
  const optSkills = job.optionalSkills || [];

  return `Perform a structured semantic evaluation of the candidate against this job opening.

JOB REQUISITION:
- Title: ${job.title}
- Department: ${job.department}
- Experience Required: ${job.experienceMin} to ${job.experienceMax} years
- Required Skills: ${reqSkills.join(", ")}
- Preferred/Optional Skills: ${optSkills.join(", ") || "None"}
- Education: ${job.education || "Relevant degree"}
- Location & Work Mode: ${job.location || ""} (${job.workplaceType || "Flexible"})
- Job Description:
${job.description || ""}

CANDIDATE PROFILE:
- Name: ${candidate.name}
- Current Role: ${candidate.currentRole || "Not specified"} at ${candidate.currentCompany || "Not specified"}
- Total Experience: ${candidate.yearsOfExperience || candidate.experience_years || 0} years
- Stated Skills: ${(candidate.skills || []).join(", ")}
- Education: ${JSON.stringify(candidate.education || [])}
- Work Experience Summary: ${JSON.stringify(candidate.work_experience || candidate.experience || [])}
- Candidate Summary: ${candidate.summary || ""}

REQUIRED JSON OUTPUT SCHEMA:
{
  "matched_required_skills": array of strings (from job's required skills that the candidate has),
  "missing_required_skills": array of strings (from job's required skills that the candidate lacks),
  "matched_optional_skills": array of strings (from job's optional skills that the candidate has),
  "relevant_experience": string (objective summary of relevant tenure and past responsibilities),
  "domain_relevance": string (contextual fit for this specific department and problem domain),
  "education_relevance": string (alignment with required academic qualification),
  "evidence": array of strings (2 to 4 concrete bullet points citing specific accomplishments from profile),
  "concerns": array of strings (0 to 3 honest technical or tenure gaps without being discriminatory),
  "explanation": string (concise 2-sentence executive summary for the hiring manager)
}`;
}
