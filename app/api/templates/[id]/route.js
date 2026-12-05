import { NextResponse } from "next/server";
import { updateTemplateInDb } from "@/lib/db/repository";
import { isDatabaseConfigured } from "@/lib/db/supabase";

export async function PATCH(request, { params }) {
  try {
    const { id } = params;
    const updates = await request.json();
    if (!isDatabaseConfigured()) {
      return NextResponse.json({ dbConnected: false, id, updates });
    }
    const template = await updateTemplateInDb(id, updates);
    return NextResponse.json({ dbConnected: true, template });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
