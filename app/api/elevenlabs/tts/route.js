import { NextResponse } from "next/server";
import {
  getElevenLabsConfig,
  synthesizeSpeechMp3,
} from "@/lib/voice/elevenlabs";

export const dynamic = "force-dynamic";

export async function POST(request) {
  try {
    const cfg = getElevenLabsConfig();
    if (!cfg.ttsConfigured) {
      return NextResponse.json(
        {
          configured: false,
          error: "ELEVENLABS_API_KEY is not configured.",
        },
        { status: 400 }
      );
    }

    const body = await request.json();
    const text = body?.text;
    const voiceId = body?.voiceId;

    if (!text || !String(text).trim()) {
      return NextResponse.json(
        { error: "Text is required for speech synthesis." },
        { status: 400 }
      );
    }

    const audioBuffer = await synthesizeSpeechMp3(text, voiceId);

    return new NextResponse(audioBuffer, {
      status: 200,
      headers: {
        "Content-Type": "audio/mpeg",
        "Cache-Control": "no-store",
      },
    });
  } catch (err) {
    return NextResponse.json(
      { error: err.message || "ElevenLabs speech synthesis failed." },
      { status: 500 }
    );
  }
}
