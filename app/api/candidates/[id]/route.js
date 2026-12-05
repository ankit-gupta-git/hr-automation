import { NextResponse } from "next/server";
import { updateCandidateInDb, deleteCandidateInDb } from "@/lib/db/repository";
import { isDatabaseConfigured } from "@/lib/db/supabase";

export async function PATCH(request, { params }) {
  try {
    const { id } = params;
    const updates = await request.json();
    if (!isDatabaseConfigured()) {
      return NextResponse.json({ dbConnected: false, id, updates });
    }
    const candidate = await updateCandidateInDb(id, updates);
    return NextResponse.json({ dbConnected: true, candidate });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function DELETE(_request, { params }) {
  try {
    const { id } = params;
    if (!isDatabaseConfigured()) {
      return NextResponse.json({ dbConnected: false, id });
    }
    await deleteCandidateInDb(id);
    return NextResponse.json({ dbConnected: true, deleted: true, id });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
