/**
 * GET /api/ai/status
 * Returns whether Gemini AI is available in the current server environment.
 * Used by the UI to display AI mode indicator badges.
 */

import { NextResponse } from "next/server";
import { isGeminiAvailable } from "@/lib/ai/gemini";

export async function GET() {
  const available = isGeminiAvailable();
  return NextResponse.json({
    available,
    mode: available ? "ai" : "demo",
    message: available
      ? "Gemini AI is active. Resume extraction and job matching use AI-powered analysis."
      : "Gemini API key is not configured. All features run in Demo Mode using the local deterministic engine.",
  });
}
