import { NextResponse } from "next/server";
import { generateStructuredContent } from "@/lib/ai/gemini";

export async function POST(request) {
  try {
    const { candidate, job, transcript, questionIndex } = await request.json();

    const candidateName = candidate?.name || "Candidate";
    const jobTitle = job?.title || "the open position";
    const missingSkills = (candidate?.missingSkills || []).slice(0, 3);
    const matchedSkills = (candidate?.matchedSkills || candidate?.skills || []).slice(0, 4);

    const formattedTranscript = Array.isArray(transcript)
      ? transcript
          .map((t) => `${t.role === "agent" ? "Interviewer" : candidateName}: ${t.text}`)
          .join("\n")
      : "";

    const aiResult = await generateStructuredContent({
      systemInstruction:
        "You are an experienced technical recruiter conducting a concise spoken 5-minute Level-1 screening interview. Respond strictly in JSON with keys: message (string, 1-2 short natural spoken sentences + 1 focused question) and shouldEnd (boolean, true after 4 candidate answers).",
      prompt: `
Candidate: ${candidateName} (${candidate?.currentRole || "Applicant"}, ${candidate?.yearsOfExperience || 0} yrs exp)
Target Role: ${jobTitle}
Matched Skills: ${matchedSkills.join(", ") || "N/A"}
Skill Gaps to Probe: ${missingSkills.join(", ") || "None identified"}
Turn Count (candidate replies so far): ${questionIndex || 0}

Conversation so far:
${formattedTranscript || "(Start of interview — greet candidate warmly and ask the first screening question.)"}

Return JSON:
{
  "message": "concise spoken question or wrap-up",
  "shouldEnd": ${Number(questionIndex || 0) >= 4 ? "true" : "false"}
}
`,
    });

    if (aiResult.success && aiResult.data?.message) {
      return NextResponse.json({
        message: aiResult.data.message,
        shouldEnd: Boolean(aiResult.data.shouldEnd),
        provider: "gemini",
      });
    }

    // Deterministic fallback questions when Gemini isn't available
    const idx = Number(questionIndex || 0);
    const fallbackScript = [
      `Hi ${candidateName}, thanks for joining this quick voice screening for ${jobTitle}. To start, could you briefly walk me through your most impactful project using ${matchedSkills[0] || "your core stack"}?`,
      `That's helpful context. For this ${jobTitle} role, we rely heavily on ${missingSkills[0] || job?.requiredSkills?.[0] || "production scalability"}. What hands-on exposure or similar architecture work have you done there?`,
      `Got it. Could you share a specific technical challenge or production bottleneck you solved recently and how you measured the outcome?`,
      `Thanks! Lastly, what interests you most about stepping into ${jobTitle}, and what is your notice period or target start availability?`,
      `Thank you so much for your time today, ${candidateName}. That wraps up our Level-1 voice screening—our hiring team will review your transcript shortly.`,
    ];

    return NextResponse.json({
      message: fallbackScript[Math.min(idx, fallbackScript.length - 1)],
      shouldEnd: idx >= 4,
      provider: "heuristic",
    });
  } catch (err) {
    return NextResponse.json(
      { error: err.message || "Failed to generate interview turn." },
      { status: 500 }
    );
  }
}
