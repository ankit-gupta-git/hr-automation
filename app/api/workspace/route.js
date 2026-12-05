import { NextResponse } from "next/server";
import {
  fetchWorkspaceData,
  clearWorkspaceDataInDb,
  seedWorkspaceDataInDb,
} from "@/lib/db/repository";
import { isDatabaseConfigured } from "@/lib/db/supabase";
import { getEmailProviderStatus } from "@/lib/email/mailer";
import { getPublicElevenLabsStatus } from "@/lib/voice/elevenlabs";
import { SEED_JOBS, SEED_CANDIDATES } from "@/lib/seedData";

export const dynamic = "force-dynamic";

export async function GET() {
  const emailStatus = getEmailProviderStatus();
  const elevenLabsStatus = getPublicElevenLabsStatus();
  const configured = isDatabaseConfigured();

  if (!configured) {
    return NextResponse.json({
      dbConfigured: false,
      dbConnected: false,
      emailStatus: {
        configured: emailStatus.configured,
        provider: emailStatus.provider,
        label: emailStatus.label,
      },
      elevenLabsStatus,
    });
  }

  try {
    const data = await fetchWorkspaceData();
    return NextResponse.json({
      dbConfigured: true,
      dbConnected: true,
      emailStatus: {
        configured: emailStatus.configured,
        provider: emailStatus.provider,
        label: emailStatus.label,
      },
      elevenLabsStatus,
      ...data,
    });
  } catch (err) {
    return NextResponse.json(
      {
        dbConfigured: true,
        dbConnected: false,
        dbError: err.message || "Database connection failed",
        emailStatus: {
          configured: emailStatus.configured,
          provider: emailStatus.provider,
          label: emailStatus.label,
        },
        elevenLabsStatus,
      },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    const action = body?.action;

    if (!isDatabaseConfigured()) {
      return NextResponse.json(
        { success: false, error: "Database is not configured." },
        { status: 400 }
      );
    }

    if (action === "clear") {
      await clearWorkspaceDataInDb();
      const fresh = await fetchWorkspaceData();
      return NextResponse.json({ success: true, ...fresh });
    }

    if (action === "seed") {
      await seedWorkspaceDataInDb(SEED_JOBS, SEED_CANDIDATES);
      const fresh = await fetchWorkspaceData();
      return NextResponse.json({ success: true, ...fresh });
    }

    return NextResponse.json(
      { success: false, error: "Unsupported workspace action." },
      { status: 400 }
    );
  } catch (err) {
    return NextResponse.json(
      { success: false, error: err.message || "Workspace action failed." },
      { status: 500 }
    );
  }
}
