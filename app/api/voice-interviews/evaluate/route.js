import { NextResponse } from "next/server";
import { generateStructuredContent } from "@/lib/ai/gemini";
import {
  createVoiceInterviewInDb,
  updateCandidateInDb,
} from "@/lib/db/repository";
import { getSupabaseClient, isDatabaseConfigured } from "@/lib/db/supabase";

function computeHeuristicEvaluation(candidate, job, transcript) {
  const userTurns = (transcript || []).filter((t) => t.role === "user");
  const totalWords = userTurns.reduce(
    (sum, t) => sum + String(t.text || "").trim().split(/\s+/).filter(Boolean).length,
    0
  );
  const avgWords = userTurns.length > 0 ? totalWords / userTurns.length : 0;

  const commBase = Math.min(95, Math.max(55, Math.round(52 + avgWords * 1.1)));
  const jobSkills = (job?.requiredSkills || []).map((s) => s.toLowerCase());
  const transcriptLower = userTurns.map((t) => t.text.toLowerCase()).join(" ");
  const mentionedCount = jobSkills.filter((s) => transcriptLower.includes(s)).length;
  const techBase = Math.min(
    96,
    Math.max(52, Math.round((candidate?.matchScore || 68) * 0.7 + mentionedCount * 7))
  );
  const overall = Math.round(commBase * 0.45 + techBase * 0.55);

  const recommendation =
    overall >= 85
      ? "Strong Hire"
      : overall >= 75
      ? "Hire"
      : overall >= 65
      ? "Potential Hire"
      : "Do Not Proceed";

  return {
    voiceScore: overall,
    communicationScore: commBase,
    technicalScore: techBase,
    recommendation,
    summary: `Evaluated ${userTurns.length} candidate spoken responses (${totalWords} words total). Communication clarity scored ${commBase}% and role-specific technical alignment scored ${techBase}%.`,
    strengths:
      mentionedCount > 0
        ? [`Demonstrated familiarity with ${mentionedCount} core role keywords during screening`]
        : ["Completed structured voice screening responses"],
    concerns:
      avgWords < 12
        ? ["Relatively brief answers; recommend deeper technical probing in Round 2"]
        : [],
  };
}

export async function POST(request) {
  try {
    const payload = await request.json();
    const {
      candidateId,
      candidateName,
      jobId,
      jobTitle,
      candidate,
      job,
      transcript = [],
      durationSeconds = 0,
      provider = "elevenlabs",
    } = payload || {};

    if (!candidateId || !Array.isArray(transcript) || transcript.length === 0) {
      return NextResponse.json(
        { error: "candidateId and non-empty transcript are required." },
        { status: 400 }
      );
    }

    const formattedTranscript = transcript
      .map((t) => `${t.role === "agent" ? "AI Interviewer" : candidateName || "Candidate"}: ${t.text}`)
      .join("\n");

    let evaluation = null;
    const aiResult = await generateStructuredContent({
      systemInstruction:
        "You are an objective senior technical hiring panelist evaluating a screening call transcript. Output strict JSON with numeric scores 0-100: communicationScore, technicalScore, voiceScore, recommendation (Strong Hire | Hire | Potential Hire | Do Not Proceed), summary (2 sentences max), strengths (string array), concerns (string array). Ground everything strictly in the transcript.",
      prompt: `
Candidate: ${candidateName || candidate?.name || "Candidate"}
Target Role: ${jobTitle || job?.title || "Position"}
Required Skills: ${(job?.requiredSkills || []).join(", ") || "General"}
Resume Match Score: ${candidate?.matchScore ?? "N/A"}%

Transcript:
${formattedTranscript}
`,
    });

    if (aiResult.success && aiResult.data && typeof aiResult.data.voiceScore === "number") {
      evaluation = {
        voiceScore: Math.min(100, Math.max(0, Math.round(aiResult.data.voiceScore))),
        communicationScore: Math.min(
          100,
          Math.max(0, Math.round(aiResult.data.communicationScore ?? aiResult.data.voiceScore))
        ),
        technicalScore: Math.min(
          100,
          Math.max(0, Math.round(aiResult.data.technicalScore ?? aiResult.data.voiceScore))
        ),
        recommendation: aiResult.data.recommendation || "Review",
        summary: aiResult.data.summary || "Voice screening evaluated via AI.",
        strengths: Array.isArray(aiResult.data.strengths) ? aiResult.data.strengths : [],
        concerns: Array.isArray(aiResult.data.concerns) ? aiResult.data.concerns : [],
      };
    } else {
      evaluation = computeHeuristicEvaluation(candidate, job, transcript);
    }

    const interviewRecord = {
      id: `voice-${Date.now()}`,
      candidateId,
      candidateName: candidateName || candidate?.name || "Candidate",
      jobId: jobId || candidate?.jobId || "",
      jobTitle: jobTitle || job?.title || "Requisition",
      provider,
      ...evaluation,
      transcript,
      durationSeconds: Number(durationSeconds) || 0,
      status: "Completed",
      createdAt: new Date().toISOString(),
    };

    let savedRecord = interviewRecord;
    if (isDatabaseConfigured()) {
      try {
        savedRecord = await createVoiceInterviewInDb(interviewRecord);

        const db = getSupabaseClient();
        const { data: candRow } = await db
          .from("candidates")
          .select("timeline, notes")
          .eq("id", candidateId)
          .maybeSingle();

        if (candRow) {
          const nextTimeline = [
            {
              action: `AI Voice Screening (${provider}): ${evaluation.voiceScore}% (${evaluation.recommendation})`,
              date: interviewRecord.createdAt,
            },
            ...(Array.isArray(candRow.timeline) ? candRow.timeline : []),
          ];
          const nextNotes = [
            {
              id: `note-voice-${Date.now()}`,
              author: `Voice AI (${provider === "elevenlabs" ? "ElevenLabs" : "Browser Speech"})`,
              date: interviewRecord.createdAt,
              content: `Voice Score: ${evaluation.voiceScore}% (Comm: ${evaluation.communicationScore}%, Tech: ${evaluation.technicalScore}%). ${evaluation.summary}`,
            },
            ...(Array.isArray(candRow.notes) ? candRow.notes : []),
          ];
          await updateCandidateInDb(candidateId, {
            timeline: nextTimeline,
            notes: nextNotes,
          });
        }
      } catch (dbErr) {
        console.warn("Voice interview DB save warning:", dbErr.message);
      }
    }

    return NextResponse.json({
      success: true,
      interview: savedRecord,
    });
  } catch (err) {
    return NextResponse.json(
      { success: false, error: err.message || "Failed to evaluate voice interview." },
      { status: 500 }
    );
  }
}
