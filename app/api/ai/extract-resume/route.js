/**
 * POST /api/ai/extract-resume
 * Server-side API route for Gemini-powered resume text extraction.
 * Accepts resume plain text from client, returns structured candidate data.
 * Never exposes GEMINI_API_KEY to the browser.
 */

import { NextResponse } from "next/server";
import { extractResumeWithAI } from "@/lib/ai/resumeExtraction";
import { isGeminiAvailable } from "@/lib/ai/gemini";

const MAX_TEXT_LENGTH = 50000;

export async function POST(request) {
  try {
    const body = await request.json();
    const { resumeText, fileName } = body;

    // Validate input
    if (!resumeText || typeof resumeText !== "string") {
      return NextResponse.json(
        { success: false, error: "resumeText is required and must be a string." },
        { status: 400 }
      );
    }

    const trimmedText = resumeText.trim();
    if (trimmedText.length === 0) {
      return NextResponse.json(
        { success: false, error: "Resume text cannot be empty." },
        { status: 400 }
      );
    }

    if (trimmedText.length > MAX_TEXT_LENGTH) {
      return NextResponse.json(
        { success: false, error: `Resume text exceeds maximum allowed length of ${MAX_TEXT_LENGTH} characters.` },
        { status: 400 }
      );
    }

    // Check AI availability first
    if (!isGeminiAvailable()) {
      return NextResponse.json({
        success: false,
        fallback: true,
        message: "AI extraction unavailable. GEMINI_API_KEY is not configured. Use local heuristic extraction.",
      });
    }

    const result = await extractResumeWithAI({
      resumeText: trimmedText,
      fileName: typeof fileName === "string" ? fileName : "",
    });

    if (!result.success) {
      return NextResponse.json({
        success: false,
        fallback: result.fallback || true,
        error: result.error || "Extraction failed.",
        message: "AI extraction failed. Falling back to local heuristic extraction.",
      });
    }

    return NextResponse.json({
      success: true,
      fallback: false,
      data: result.data,
    });
  } catch (err) {
    console.error("[/api/ai/extract-resume] Error:", err.message);
    return NextResponse.json(
      {
        success: false,
        fallback: true,
        error: "An unexpected server error occurred during resume extraction.",
        message: "AI extraction failed. Falling back to local heuristic extraction.",
      },
      { status: 500 }
    );
  }
}
