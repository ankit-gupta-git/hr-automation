import { NextResponse } from "next/server";
import { updateJobInDb, deleteJobInDb } from "@/lib/db/repository";
import { isDatabaseConfigured } from "@/lib/db/supabase";

export async function PATCH(request, { params }) {
  try {
    const { id } = params;
    const updates = await request.json();
    if (!isDatabaseConfigured()) {
      return NextResponse.json({ dbConnected: false, id, updates });
    }
    const job = await updateJobInDb(id, updates);
    return NextResponse.json({ dbConnected: true, job });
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
    await deleteJobInDb(id);
    return NextResponse.json({ dbConnected: true, deleted: true, id });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
