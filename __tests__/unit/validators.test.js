import { describe, it, expect } from "vitest";
import {
  normalizeIndianPhone,
  validateEmail,
  validateResumeExtraction,
  getEmptyExtractionSchema,
  validateJobMatching,
} from "@/lib/ai/validators";

describe("normalizeIndianPhone", () => {
  it("formats 10-digit Indian number starting with 9", () => {
    expect(normalizeIndianPhone("9845211983")).toBe("+91 98452 11983");
  });

  it("formats 10-digit Indian number starting with 6", () => {
    expect(normalizeIndianPhone("6782345678")).toBe("+91 67823 45678");
  });

  it("formats 11-digit number with leading 0", () => {
    expect(normalizeIndianPhone("09845211983")).toBe("+91 98452 11983");
  });

  it("formats 12-digit number with 91 prefix", () => {
    expect(normalizeIndianPhone("919845211983")).toBe("+91 98452 11983");
  });

  it("formats number with spaces", () => {
    expect(normalizeIndianPhone("98452 11983")).toBe("+91 98452 11983");
  });

  it("returns null for empty string", () => {
    expect(normalizeIndianPhone("")).toBeNull();
  });

  it("returns null for null input", () => {
    expect(normalizeIndianPhone(null)).toBeNull();
  });

  it("preserves international format with leading +", () => {
    const result = normalizeIndianPhone("+44 7911 123456");
    expect(result).toBeTruthy();
    expect(result).toContain("+");
  });
});

describe("validateEmail", () => {
  it("returns lowercased valid email", () => {
    expect(validateEmail("Test@Example.COM")).toBe("test@example.com");
  });

  it("validates standard email format", () => {
    expect(validateEmail("user.name+tag@domain.co.in")).toBe("user.name+tag@domain.co.in");
  });

  it("returns null for email without @", () => {
    expect(validateEmail("notanemail")).toBeNull();
  });

  it("returns null for email without domain", () => {
    expect(validateEmail("user@")).toBeNull();
  });

  it("returns null for null input", () => {
    expect(validateEmail(null)).toBeNull();
  });

  it("returns null for empty string", () => {
    expect(validateEmail("")).toBeNull();
  });
});

describe("validateResumeExtraction", () => {
  it("returns empty schema for null input", () => {
    const result = validateResumeExtraction(null);
    expect(result).toEqual(getEmptyExtractionSchema());
  });

  it("returns empty schema for non-object input", () => {
    const result = validateResumeExtraction("not an object");
    expect(result).toEqual(getEmptyExtractionSchema());
  });

  it("validates complete input correctly", () => {
    const raw = {
      name: "Arjun Sharma",
      email: "arjun@gmail.com",
      phone: "9845211983",
      location: "Bangalore",
      skills: ["React", "Node.js"],
      experience_years: 7,
      work_experience: [{ company: "Razorpay", role: "SDE", period: "2021-Present", highlights: [] }],
      education: [{ degree: "B.Tech", institution: "NIT Trichy", year: "2018", grade: "8.9" }],
      projects: [],
      certifications: ["AWS SAA"],
      current_company: "Razorpay",
      expected_salary: "30 LPA",
      notice_period: "2 months",
      summary: "Senior engineer with 7 years experience",
    };
    const result = validateResumeExtraction(raw);
    expect(result.name).toBe("Arjun Sharma");
    expect(result.email).toBe("arjun@gmail.com");
    expect(result.phone).toBe("+91 98452 11983");
    expect(result.skills).toHaveLength(2);
    expect(result.experience_years).toBe(7);
  });

  it("deduplicates skills case-insensitively", () => {
    const raw = { skills: ["React", "react", "REACT", "Node.js", "node.js"] };
    const result = validateResumeExtraction(raw);
    expect(result.skills).toHaveLength(2);
  });

  it("sets missing fields to null or empty array", () => {
    const result = validateResumeExtraction({ name: "Test" });
    expect(result.email).toBeNull();
    expect(result.phone).toBeNull();
    expect(result.skills).toEqual([]);
    expect(result.work_experience).toEqual([]);
    expect(result.education).toEqual([]);
  });

  it("filters empty strings from arrays", () => {
    const result = validateResumeExtraction({ skills: ["React", "", "  ", "Node.js"] });
    expect(result.skills).toEqual(["React", "Node.js"]);
  });
});

describe("getEmptyExtractionSchema", () => {
  it("returns schema with all required keys", () => {
    const schema = getEmptyExtractionSchema();
    const requiredKeys = [
      "name", "email", "phone", "location", "skills", "experience_years",
      "work_experience", "education", "projects", "certifications",
      "current_company", "expected_salary", "notice_period", "summary",
    ];
    requiredKeys.forEach((key) => {
      expect(schema).toHaveProperty(key);
    });
  });

  it("returns null for string fields and empty arrays", () => {
    const schema = getEmptyExtractionSchema();
    expect(schema.name).toBeNull();
    expect(schema.skills).toEqual([]);
    expect(schema.work_experience).toEqual([]);
  });
});

describe("validateJobMatching", () => {
  it("returns default structure for null input", () => {
    const result = validateJobMatching(null);
    expect(result.matched_required_skills).toEqual([]);
    expect(result.missing_required_skills).toEqual([]);
    expect(result.explanation).toBeTruthy();
  });

  it("validates complete matching output", () => {
    const raw = {
      matched_required_skills: ["React", "Node.js"],
      missing_required_skills: ["TypeScript"],
      matched_optional_skills: ["Redis"],
      relevant_experience: "5 years in backend engineering",
      domain_relevance: "Strong product startup background",
      education_relevance: "B.Tech from NIT - meets requirements",
      evidence: ["Led 12-service migration at Razorpay", "Scaled WebSocket service to 500K connections"],
      concerns: ["TypeScript not explicitly listed"],
      explanation: "Strong candidate with minor skill gap in TypeScript.",
    };
    const result = validateJobMatching(raw);
    expect(result.matched_required_skills).toEqual(["React", "Node.js"]);
    expect(result.missing_required_skills).toEqual(["TypeScript"]);
    expect(result.evidence).toHaveLength(2);
  });

  it("filters empty strings from arrays", () => {
    const raw = { evidence: ["Point one", "", "Point two"] };
    const result = validateJobMatching(raw);
    expect(result.evidence).toHaveLength(2);
  });
});
