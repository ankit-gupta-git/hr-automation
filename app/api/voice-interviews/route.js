import { NextResponse } from "next/server";
import { fetchWorkspaceData } from "@/lib/db/repository";
import { isDatabaseConfigured } from "@/lib/db/supabase";

export const dynamic = "force-dynamic";

export async function GET() {
  if (!isDatabaseConfigured()) {
    return NextResponse.json({ dbConnected: false, voiceInterviews: [] });
  }
  try {
    const data = await fetchWorkspaceData();
    return NextResponse.json({
      dbConnected: true,
      voiceInterviews: data.voiceInterviews || [],
    });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
