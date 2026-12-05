import { NextResponse } from "next/server";
import { sendCandidateEmail, getEmailProviderStatus } from "@/lib/email/mailer";
import { logCommunicationInDb, updateCandidateInDb } from "@/lib/db/repository";
import { getSupabaseClient, isDatabaseConfigured } from "@/lib/db/supabase";

export const dynamic = "force-dynamic";

export async function GET() {
  const status = getEmailProviderStatus();
  return NextResponse.json({
    configured: status.configured,
    provider: status.provider,
    label: status.label,
    from: status.from,
  });
}

export async function POST(request) {
  try {
    const payload = await request.json();
    const {
      candidateId,
      candidateName,
      candidateEmail,
      jobTitle,
      templateId,
      templateName,
      subject,
      body,
    } = payload || {};

    if (!candidateEmail || !subject || !body) {
      return NextResponse.json(
        { success: false, error: "candidateEmail, subject, and body are required." },
        { status: 400 }
      );
    }

    const delivery = await sendCandidateEmail({
      to: candidateEmail,
      subject,
      body,
    });

    const logRecord = {
      id: `comm-${Date.now()}`,
      candidateId: candidateId || "",
      candidateName: candidateName || candidateEmail,
      candidateEmail,
      jobTitle: jobTitle || "Requisition",
      templateId: templateId || "custom",
      templateName: templateName || "Custom Message",
      subject,
      body,
      sentAt: new Date().toISOString(),
      status: delivery.status,
      mode: delivery.mode,
      provider: delivery.provider,
      messageId: delivery.messageId,
      errorMessage: "",
    };

    let savedLog = logRecord;
    if (isDatabaseConfigured()) {
      savedLog = await logCommunicationInDb(logRecord);

      if (candidateId) {
        try {
          const db = getSupabaseClient();
          const { data: candRow } = await db
            .from("candidates")
            .select("timeline")
            .eq("id", candidateId)
            .maybeSingle();

          const timeline = [
            {
              action: `Email ${delivery.simulated ? "Simulated" : "Sent"}: ${logRecord.templateName}`,
              date: logRecord.sentAt,
            },
            ...(Array.isArray(candRow?.timeline) ? candRow.timeline : []),
          ];
          await updateCandidateInDb(candidateId, { timeline });
        } catch (timelineErr) {
          console.warn("Could not update candidate timeline in DB:", timelineErr.message);
        }
      }
    }

    return NextResponse.json({
      success: true,
      simulated: delivery.simulated,
      provider: delivery.provider,
      log: savedLog,
    });
  } catch (err) {
    return NextResponse.json(
      {
        success: false,
        error: err.message || "Failed to send email.",
      },
      { status: 500 }
    );
  }
}
