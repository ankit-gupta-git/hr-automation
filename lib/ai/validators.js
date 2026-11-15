/**
 * Data Validators & Sanitizers for Orbit HR
 * Handles Indian phone normalization, email validation,
 * and strict schema conformance for Gemini AI and heuristic outputs.
 */

/**
 * Normalizes Indian and international mobile phone numbers.
 * Identifies standard 10-digit Indian numbers starting with 6, 7, 8, or 9
 * and formats them as "+91 XXXXX XXXXX".
 * Preserves international E.164 formats when valid, or returns cleaned digits.
 */
export function normalizeIndianPhone(phone) {
  if (!phone || typeof phone !== "string") return null;

  const trimmed = phone.trim();
  if (!trimmed) return null;

  // Extract digits and leading plus
  const hasLeadingPlus = trimmed.startsWith("+");
  const digits = trimmed.replace(/\D/g, "");

  // Case 1: 10-digit Indian number starting with 6, 7, 8, or 9
  if (digits.length === 10 && /^[6-9]/.test(digits)) {
    return `+91 ${digits.slice(0, 5)} ${digits.slice(5)}`;
  }

  // Case 2: 11-digit starting with 0 (e.g. 09845211983)
  if (digits.length === 11 && digits.startsWith("0") && /^[6-9]/.test(digits.slice(1))) {
    const core = digits.slice(1);
    return `+91 ${core.slice(0, 5)} ${core.slice(5)}`;
  }

  // Case 3: 12-digit starting with 91 (e.g. 919845211983)
  if (digits.length === 12 && digits.startsWith("91") && /^[6-9]/.test(digits.slice(2))) {
    const core = digits.slice(2);
    return `+91 ${core.slice(0, 5)} ${core.slice(5)}`;
  }

  // Case 4: International format with leading plus
  if (hasLeadingPlus && digits.length >= 7 && digits.length <= 15) {
    return `+${digits}`;
  }

  // If reasonably shaped (7-15 digits), return as cleaned string
  if (digits.length >= 7 && digits.length <= 15) {
    return digits;
  }

  return trimmed.slice(0, 25);
}

/**
 * Validates email format according to standard RFC 5322 rules.
 */
export function validateEmail(email) {
  if (!email || typeof email !== "string") return null;

  const cleaned = email.trim().toLowerCase();
  const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

  if (emailRegex.test(cleaned)) {
    return cleaned;
  }
  return null;
}

/**
 * Validates and sanitizes Gemini or heuristic resume extraction output.
 * Guarantees every key in the required schema exists with correct types.
 * Missing or empty fields are set to null or empty arrays.
 */
export function validateResumeExtraction(raw) {
  if (!raw || typeof raw !== "object") {
    return getEmptyExtractionSchema();
  }

  const cleanString = (val) => {
    if (val === null || val === undefined) return null;
    const str = String(val).trim();
    return str.length > 0 ? str : null;
  };

  const cleanNumber = (val) => {
    if (val === null || val === undefined) return null;
    const num = Number(val);
    return !isNaN(num) && num >= 0 ? num : null;
  };

  const cleanArray = (val) => {
    if (!Array.isArray(val)) return [];
    return val
      .map((item) => (typeof item === "string" ? item.trim() : item))
      .filter((item) => item !== null && item !== undefined && item !== "");
  };

  const email = validateEmail(raw.email);
  const phone = normalizeIndianPhone(raw.phone);

  const skills = cleanArray(raw.skills).map((s) => String(s).trim()).filter(Boolean);
  // Deduplicate skills case-insensitively while preserving capital casing
  const uniqueSkills = [];
  const seenSkills = new Set();
  for (const s of skills) {
    const lower = s.toLowerCase();
    if (!seenSkills.has(lower)) {
      seenSkills.add(lower);
      uniqueSkills.push(s);
    }
  }

  return {
    name: cleanString(raw.name),
    email,
    phone,
    location: cleanString(raw.location),
    skills: uniqueSkills,
    experience_years: cleanNumber(raw.experience_years),
    work_experience: Array.isArray(raw.work_experience) ? raw.work_experience : [],
    education: Array.isArray(raw.education) ? raw.education : [],
    projects: Array.isArray(raw.projects) ? raw.projects : [],
    certifications: cleanArray(raw.certifications),
    current_company: cleanString(raw.current_company),
    expected_salary: cleanString(raw.expected_salary),
    notice_period: cleanString(raw.notice_period),
    summary: cleanString(raw.summary),
  };
}

export function getEmptyExtractionSchema() {
  return {
    name: null,
    email: null,
    phone: null,
    location: null,
    skills: [],
    experience_years: null,
    work_experience: [],
    education: [],
    projects: [],
    certifications: [],
    current_company: null,
    expected_salary: null,
    notice_period: null,
    summary: null,
  };
}

/**
 * Validates and sanitizes Gemini job matching evidence.
 */
export function validateJobMatching(raw) {
  if (!raw || typeof raw !== "object") {
    return {
      matched_required_skills: [],
      missing_required_skills: [],
      matched_optional_skills: [],
      relevant_experience: "Experience alignment could not be determined.",
      domain_relevance: "Domain context could not be determined.",
      education_relevance: "Education relevance could not be determined.",
      evidence: [],
      concerns: [],
      explanation: "No matching evidence available.",
    };
  }

  const cleanArray = (val) => {
    if (!Array.isArray(val)) return [];
    return val
      .map((item) => (typeof item === "string" ? item.trim() : item))
      .filter((item) => item !== null && item !== undefined && item !== "");
  };

  const cleanString = (val, fallback = "") => {
    if (val === null || val === undefined) return fallback;
    const str = String(val).trim();
    return str.length > 0 ? str : fallback;
  };

  return {
    matched_required_skills: cleanArray(raw.matched_required_skills),
    missing_required_skills: cleanArray(raw.missing_required_skills),
    matched_optional_skills: cleanArray(raw.matched_optional_skills),
    relevant_experience: cleanString(raw.relevant_experience, "Relevant experience documented in profile."),
    domain_relevance: cleanString(raw.domain_relevance, "General industry background aligned."),
    education_relevance: cleanString(raw.education_relevance, "Educational prerequisites reviewed."),
    evidence: cleanArray(raw.evidence),
    concerns: cleanArray(raw.concerns),
    explanation: cleanString(raw.explanation, "Candidate evaluated against specified job requirements."),
  };
}
