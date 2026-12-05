import { NextResponse } from "next/server";
import { createResumeInDb } from "@/lib/db/repository";
import { isDatabaseConfigured } from "@/lib/db/supabase";

export async function POST(request) {
  try {
    const record = await request.json();
    if (!record?.name) {
      return NextResponse.json({ error: "Resume name is required" }, { status: 400 });
    }
    if (!isDatabaseConfigured()) {
      return NextResponse.json({ dbConnected: false, resume: record });
    }
    const resume = await createResumeInDb(record);
    return NextResponse.json({ dbConnected: true, resume }, { status: 201 });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
