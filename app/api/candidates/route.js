import { NextResponse } from "next/server";
import { createCandidateInDb, fetchWorkspaceData } from "@/lib/db/repository";
import { isDatabaseConfigured } from "@/lib/db/supabase";

export const dynamic = "force-dynamic";

export async function GET() {
  if (!isDatabaseConfigured()) {
    return NextResponse.json({ dbConnected: false, candidates: [] });
  }
  try {
    const data = await fetchWorkspaceData();
    return NextResponse.json({ dbConnected: true, candidates: data.candidates || [] });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    if (!body?.name) {
      return NextResponse.json({ error: "Candidate name is required" }, { status: 400 });
    }
    if (!isDatabaseConfigured()) {
      return NextResponse.json({ dbConnected: false, candidate: body });
    }
    const candidate = await createCandidateInDb(body);
    return NextResponse.json({ dbConnected: true, candidate }, { status: 201 });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
