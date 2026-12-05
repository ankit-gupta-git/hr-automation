import { NextResponse } from "next/server";
import { createJobInDb, fetchWorkspaceData } from "@/lib/db/repository";
import { isDatabaseConfigured } from "@/lib/db/supabase";

export const dynamic = "force-dynamic";

export async function GET() {
  if (!isDatabaseConfigured()) {
    return NextResponse.json({ dbConnected: false, jobs: [] });
  }
  try {
    const data = await fetchWorkspaceData();
    return NextResponse.json({ dbConnected: true, jobs: data.jobs || [] });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    if (!body?.title) {
      return NextResponse.json({ error: "Job title is required" }, { status: 400 });
    }
    if (!isDatabaseConfigured()) {
      return NextResponse.json({ dbConnected: false, job: body });
    }
    const job = await createJobInDb(body);
    return NextResponse.json({ dbConnected: true, job }, { status: 201 });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
