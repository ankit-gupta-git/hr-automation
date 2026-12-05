import { NextResponse } from "next/server";
import { updateWeightsInDb } from "@/lib/db/repository";
import { isDatabaseConfigured } from "@/lib/db/supabase";

export async function PATCH(request) {
  try {
    const weights = await request.json();
    if (!isDatabaseConfigured()) {
      return NextResponse.json({ dbConnected: false, weights });
    }
    const saved = await updateWeightsInDb(weights);
    return NextResponse.json({ dbConnected: true, weights: saved });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
