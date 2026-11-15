/**
 * Integration tests for Orbit HR AI API routes.
 * Tests the AI service layer functions directly with mocked Gemini.
 */

import { describe, it, expect, vi, beforeEach } from "vitest";

// Mock the Gemini client module before importing service functions
vi.mock("@/lib/ai/gemini", () => ({
  isGeminiAvailable: vi.fn(() => false),
  getGeminiClient: vi.fn(() => null),
  generateStructuredContent: vi.fn(async () => ({
    success: false,
    fallback: true,
    error: "Gemini API key is not configured.",
  })),
}));

import { extractResumeWithAI } from "@/lib/ai/resumeExtraction";
import { matchCandidateToJob } from "@/lib/ai/jobMatching";
import { isGeminiAvailable, generateStructuredContent } from "@/lib/ai/gemini";
import { SAMPLE_CANDIDATE, SAMPLE_JOB, SENIOR_ENGINEER_RESUME_TEXT } from "@/__tests__/fixtures/sampleResume";

describe("extractResumeWithAI — Fallback Mode", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    isGeminiAvailable.mockReturnValue(false);
  });

  it("returns fallback when Gemini is unavailable", async () => {
    const result = await extractResumeWithAI({ resumeText: SENIOR_ENGINEER_RESUME_TEXT });
    expect(result.success).toBe(false);
    expect(result.fallback).toBe(true);
  });

  it("returns error for empty resume text", async () => {
    const result = await extractResumeWithAI({ resumeText: "" });
    expect(result.success).toBe(false);
    expect(result.fallback).toBe(true);
    expect(result.error).toBeTruthy();
  });

  it("returns error for null resume text", async () => {
    const result = await extractResumeWithAI({ resumeText: null });
    expect(result.success).toBe(false);
    expect(result.fallback).toBe(true);
  });
});

describe("extractResumeWithAI — AI Mode", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    isGeminiAvailable.mockReturnValue(true);
  });

  it("returns structured data when Gemini succeeds", async () => {
    generateStructuredContent.mockResolvedValueOnce({
      success: true,
      data: {
        name: "Arjun Sharma",
        email: "arjun.sharma@gmail.com",
        phone: "9845211983",
        location: "Bangalore",
        skills: ["React", "Node.js", "TypeScript"],
        experience_years: 7,
        work_experience: [{ company: "Razorpay", role: "SDE", period: "2021-Present", highlights: [] }],
        education: [{ degree: "B.Tech", institution: "NIT Trichy", year: "2018", grade: "8.9" }],
        projects: [],
        certifications: [],
        current_company: "Razorpay",
        expected_salary: "30 LPA",
        notice_period: "2 months",
        summary: "Senior engineer with 7 years experience",
      },
    });

    const result = await extractResumeWithAI({ resumeText: SENIOR_ENGINEER_RESUME_TEXT, fileName: "arjun.pdf" });
    expect(result.success).toBe(true);
    expect(result.fallback).toBe(false);
    expect(result.data.name).toBe("Arjun Sharma");
    expect(result.data.email).toBe("arjun.sharma@gmail.com");
    // Mapped fields
    expect(result.data.yearsOfExperience).toBe(7);
    expect(result.data.currentCompany).toBe("Razorpay");
  });

  it("returns fallback when Gemini returns error", async () => {
    generateStructuredContent.mockResolvedValueOnce({
      success: false,
      fallback: true,
      error: "Gemini timed out",
    });

    const result = await extractResumeWithAI({ resumeText: SENIOR_ENGINEER_RESUME_TEXT });
    expect(result.success).toBe(false);
    expect(result.fallback).toBe(true);
    expect(result.error).toContain("timed out");
  });
});

describe("matchCandidateToJob — Fallback Mode", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    isGeminiAvailable.mockReturnValue(false);
  });

  it("returns fallback when Gemini is unavailable", async () => {
    const result = await matchCandidateToJob({ candidate: SAMPLE_CANDIDATE, job: SAMPLE_JOB });
    expect(result.success).toBe(false);
    expect(result.fallback).toBe(true);
  });

  it("returns error for missing candidate", async () => {
    const result = await matchCandidateToJob({ candidate: null, job: SAMPLE_JOB });
    expect(result.success).toBe(false);
  });

  it("returns error for missing job", async () => {
    const result = await matchCandidateToJob({ candidate: SAMPLE_CANDIDATE, job: null });
    expect(result.success).toBe(false);
  });
});

describe("matchCandidateToJob — AI Mode", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    isGeminiAvailable.mockReturnValue(true);
  });

  it("returns structured matching evidence when Gemini succeeds", async () => {
    generateStructuredContent.mockResolvedValueOnce({
      success: true,
      data: {
        matched_required_skills: ["React", "Node.js", "PostgreSQL", "AWS"],
        missing_required_skills: ["TypeScript"],
        matched_optional_skills: ["Kubernetes", "Redis"],
        relevant_experience: "7 years in backend and full-stack at Razorpay and Swiggy",
        domain_relevance: "Strong product startup background directly relevant",
        education_relevance: "B.Tech from NIT Trichy - meets requirements",
        evidence: ["Led 12-service migration", "Scaled to 500K connections"],
        concerns: ["TypeScript not explicitly mentioned"],
        explanation: "Strong match. TypeScript is a minor gap worth exploring in screening.",
      },
    });

    const result = await matchCandidateToJob({ candidate: SAMPLE_CANDIDATE, job: SAMPLE_JOB });
    expect(result.success).toBe(true);
    expect(result.fallback).toBe(false);
    expect(result.data.matched_required_skills).toContain("React");
    expect(result.data.explanation).toBeTruthy();
  });
});
