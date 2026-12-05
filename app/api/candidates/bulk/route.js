import { NextResponse } from "next/server";
import { bulkUpdateCandidatesInDb } from "@/lib/db/repository";
import { isDatabaseConfigured } from "@/lib/db/supabase";

export async function PATCH(request) {
  try {
    const { ids, status } = await request.json();
    if (!Array.isArray(ids) || !status) {
      return NextResponse.json(
        { error: "ids array and status are required" },
        { status: 400 }
      );
    }
    if (!isDatabaseConfigured()) {
      return NextResponse.json({ dbConnected: false, ids, status });
    }
    await bulkUpdateCandidatesInDb(ids, status);
    return NextResponse.json({ dbConnected: true, updated: ids.length });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
