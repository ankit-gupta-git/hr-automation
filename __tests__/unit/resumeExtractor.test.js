import { describe, it, expect } from "vitest";
import { extractEntitiesFromText } from "@/lib/parser/resumeExtractor";
import { SENIOR_ENGINEER_RESUME_TEXT, JUNIOR_ENGINEER_RESUME_TEXT, MALFORMED_RESUME_TEXT } from "@/__tests__/fixtures/sampleResume";

describe("extractEntitiesFromText", () => {
  it("extracts email from senior engineer resume", () => {
    const result = extractEntitiesFromText(SENIOR_ENGINEER_RESUME_TEXT, "arjun_resume.pdf");
    expect(result.email).toBe("arjun.sharma@gmail.com");
  });

  it("extracts name from senior engineer resume", () => {
    const result = extractEntitiesFromText(SENIOR_ENGINEER_RESUME_TEXT, "arjun_resume.pdf");
    expect(result.name).toBeTruthy();
    expect(typeof result.name).toBe("string");
  });

  it("extracts skills from senior engineer resume", () => {
    const result = extractEntitiesFromText(SENIOR_ENGINEER_RESUME_TEXT, "arjun_resume.pdf");
    expect(Array.isArray(result.skills)).toBe(true);
    expect(result.skills.length).toBeGreaterThan(0);
  });

  it("extracts years of experience from senior engineer resume", () => {
    const result = extractEntitiesFromText(SENIOR_ENGINEER_RESUME_TEXT, "arjun_resume.pdf");
    expect(result.yearsOfExperience).toBeGreaterThan(0);
  });

  it("extracts email from junior engineer resume", () => {
    const result = extractEntitiesFromText(JUNIOR_ENGINEER_RESUME_TEXT, "priya_resume.pdf");
    expect(result.email).toBe("priya.nair@outlook.com");
  });

  it("extracts skills from junior resume", () => {
    const result = extractEntitiesFromText(JUNIOR_ENGINEER_RESUME_TEXT, "priya_resume.pdf");
    expect(Array.isArray(result.skills)).toBe(true);
  });

  it("handles malformed resume without throwing", () => {
    expect(() => extractEntitiesFromText(MALFORMED_RESUME_TEXT, "broken.pdf")).not.toThrow();
  });

  it("returns rawText field containing original text", () => {
    const result = extractEntitiesFromText(SENIOR_ENGINEER_RESUME_TEXT, "arjun_resume.pdf");
    expect(result.rawText).toBeTruthy();
    expect(typeof result.rawText).toBe("string");
  });

  it("returns education array", () => {
    const result = extractEntitiesFromText(SENIOR_ENGINEER_RESUME_TEXT, "arjun_resume.pdf");
    expect(Array.isArray(result.education)).toBe(true);
  });
});
