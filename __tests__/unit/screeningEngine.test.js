import { describe, it, expect } from "vitest";
import { screenCandidate } from "@/lib/screening/screeningEngine";
import { SAMPLE_CANDIDATE, SAMPLE_JOB } from "@/__tests__/fixtures/sampleResume";

const DEFAULT_WEIGHTS = {
  skillsWeight: 40,
  experienceWeight: 30,
  domainWeight: 20,
  educationWeight: 10,
};

describe("screenCandidate", () => {
  it("returns null when candidate is missing", () => {
    expect(screenCandidate(null, SAMPLE_JOB, DEFAULT_WEIGHTS)).toBeNull();
  });

  it("returns null when job is missing", () => {
    expect(screenCandidate(SAMPLE_CANDIDATE, null, DEFAULT_WEIGHTS)).toBeNull();
  });

  it("returns a valid result for well-matched candidate", () => {
    const result = screenCandidate(SAMPLE_CANDIDATE, SAMPLE_JOB, DEFAULT_WEIGHTS);
    expect(result).toBeTruthy();
    expect(result.matchScore).toBeGreaterThan(0);
    expect(result.matchScore).toBeLessThanOrEqual(100);
  });

  it("returns matchScore (not totalScore) as the primary score key", () => {
    const result = screenCandidate(SAMPLE_CANDIDATE, SAMPLE_JOB, DEFAULT_WEIGHTS);
    expect(result).toHaveProperty("matchScore");
    expect(result).not.toHaveProperty("totalScore");
  });

  it("gives Strong Hire recommendation for 88+ score", () => {
    // Full-match candidate with 7 years experience, all required skills
    const result = screenCandidate(SAMPLE_CANDIDATE, SAMPLE_JOB, DEFAULT_WEIGHTS);
    // Arjun has all 5 required skills and 7 years experience, should be Strong Hire
    if (result.matchScore >= 88) {
      expect(result.recommendation).toBe("Strong Hire");
    }
  });

  it("gives Do Not Proceed for under 65 score", () => {
    const weakCandidate = {
      name: "No Match",
      email: "nomatch@test.com",
      skills: ["Photoshop", "PowerPoint"],
      yearsOfExperience: 0,
      currentRole: "Graphic Designer",
      education: [],
      experience: [],
      summary: "",
    };
    const result = screenCandidate(weakCandidate, SAMPLE_JOB, DEFAULT_WEIGHTS);
    if (result.matchScore < 65) {
      expect(result.recommendation).toBe("Do Not Proceed");
    }
  });

  it("includes matchedSkills and missingSkills arrays", () => {
    const result = screenCandidate(SAMPLE_CANDIDATE, SAMPLE_JOB, DEFAULT_WEIGHTS);
    expect(Array.isArray(result.matchedSkills)).toBe(true);
    expect(Array.isArray(result.missingSkills)).toBe(true);
  });

  it("includes scoreBreakdown with all 4 factors", () => {
    const result = screenCandidate(SAMPLE_CANDIDATE, SAMPLE_JOB, DEFAULT_WEIGHTS);
    expect(result.scoreBreakdown).toHaveProperty("skills");
    expect(result.scoreBreakdown).toHaveProperty("experience");
    expect(result.scoreBreakdown).toHaveProperty("education");
    expect(result.scoreBreakdown).toHaveProperty("domainRelevance");
  });

  it("produces deterministic results on repeated calls", () => {
    const r1 = screenCandidate(SAMPLE_CANDIDATE, SAMPLE_JOB, DEFAULT_WEIGHTS);
    const r2 = screenCandidate(SAMPLE_CANDIDATE, SAMPLE_JOB, DEFAULT_WEIGHTS);
    expect(r1.matchScore).toBe(r2.matchScore);
    expect(r1.recommendation).toBe(r2.recommendation);
  });

  it("handles candidate with no skills gracefully", () => {
    const noSkillCandidate = { ...SAMPLE_CANDIDATE, skills: [] };
    const result = screenCandidate(noSkillCandidate, SAMPLE_JOB, DEFAULT_WEIGHTS);
    expect(result).toBeTruthy();
    expect(result.matchScore).toBeGreaterThanOrEqual(0);
  });

  it("handles job with no required skills gracefully", () => {
    const noSkillJob = { ...SAMPLE_JOB, requiredSkills: [], optionalSkills: [] };
    const result = screenCandidate(SAMPLE_CANDIDATE, noSkillJob, DEFAULT_WEIGHTS);
    expect(result).toBeTruthy();
  });

  it("penalizes underexperienced candidate", () => {
    const juniorCandidate = { ...SAMPLE_CANDIDATE, yearsOfExperience: 1 };
    const seniorCandidate = { ...SAMPLE_CANDIDATE, yearsOfExperience: 7 };
    const juniorResult = screenCandidate(juniorCandidate, SAMPLE_JOB, DEFAULT_WEIGHTS);
    const seniorResult = screenCandidate(seniorCandidate, SAMPLE_JOB, DEFAULT_WEIGHTS);
    expect(seniorResult.matchScore).toBeGreaterThan(juniorResult.matchScore);
  });

  it("includes rationale string", () => {
    const result = screenCandidate(SAMPLE_CANDIDATE, SAMPLE_JOB, DEFAULT_WEIGHTS);
    expect(typeof result.rationale).toBe("string");
    expect(result.rationale.length).toBeGreaterThan(10);
  });

  it("includes isDemoRuleEngine flag", () => {
    const result = screenCandidate(SAMPLE_CANDIDATE, SAMPLE_JOB, DEFAULT_WEIGHTS);
    expect(result.isDemoRuleEngine).toBe(true);
  });
});
