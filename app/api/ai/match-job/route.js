/**
 * POST /api/ai/match-job
 * Server-side API route for Gemini-powered semantic job matching evidence.
 * Returns structured matching evidence for the client-side scoring engine.
 */

import { NextResponse } from "next/server";
import { matchCandidateToJob } from "@/lib/ai/jobMatching";
import { isGeminiAvailable } from "@/lib/ai/gemini";

export async function POST(request) {
  try {
    const body = await request.json();
    const { candidate, job } = body;

    if (!candidate || typeof candidate !== "object") {
      return NextResponse.json(
        { success: false, error: "candidate is required and must be an object." },
        { status: 400 }
      );
    }

    if (!job || typeof job !== "object") {
      return NextResponse.json(
        { success: false, error: "job is required and must be an object." },
        { status: 400 }
      );
    }

    if (!isGeminiAvailable()) {
      return NextResponse.json({
        success: false,
        fallback: true,
        message: "AI matching unavailable. GEMINI_API_KEY is not configured. Using local scoring engine.",
      });
    }

    const result = await matchCandidateToJob({ candidate, job });

    if (!result.success) {
      return NextResponse.json({
        success: false,
        fallback: result.fallback || true,
        error: result.error || "Matching failed.",
        message: "AI matching failed. Using local scoring engine.",
      });
    }

    return NextResponse.json({
      success: true,
      fallback: false,
      data: result.data,
    });
  } catch (err) {
    console.error("[/api/ai/match-job] Error:", err.message);
    return NextResponse.json(
      {
        success: false,
        fallback: true,
        error: "An unexpected server error occurred during job matching.",
      },
      { status: 500 }
    );
  }
}
