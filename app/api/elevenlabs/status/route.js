import { NextResponse } from "next/server";
import { getPublicElevenLabsStatus } from "@/lib/voice/elevenlabs";

export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json(getPublicElevenLabsStatus());
}
