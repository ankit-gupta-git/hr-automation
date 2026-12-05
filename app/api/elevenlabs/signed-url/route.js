import { NextResponse } from "next/server";
import {
  fetchElevenLabsSignedUrl,
  getElevenLabsConfig,
} from "@/lib/voice/elevenlabs";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const cfg = getElevenLabsConfig();
    if (!cfg.agentConfigured) {
      return NextResponse.json(
        {
          configured: false,
          error:
            "ElevenLabs Conversational AI Agent is not configured. Add ELEVENLABS_API_KEY and ELEVENLABS_AGENT_ID to .env.",
        },
        { status: 400 }
      );
    }

    const signedUrl = await fetchElevenLabsSignedUrl();
    return NextResponse.json({
      configured: true,
      signedUrl,
    });
  } catch (err) {
    return NextResponse.json(
      {
        configured: false,
        error: err.message || "Failed to generate ElevenLabs signed URL.",
      },
      { status: 500 }
    );
  }
}
