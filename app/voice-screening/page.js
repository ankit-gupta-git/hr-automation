"use client";

import React, { useState, useEffect, useRef, useCallback, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { ConversationProvider, useConversation } from "@elevenlabs/react";
import {
  Mic,
  MicOff,
  PhoneCall,
  PhoneOff,
  Volume2,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  Clock,
  User,
  Briefcase,
  Send,
  FileText,
  Radio,
  Award,
} from "lucide-react";
import { useAppStore } from "@/lib/store/useAppStore";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Tabs } from "@/components/ui/Tabs";
import { formatDate } from "@/lib/utils";
import { animatePageIn } from "@/lib/animations";

function VoiceScreeningContent() {
  const containerRef = useRef(null);
  const searchParams = useSearchParams();
  const queryCandidateId = searchParams.get("candidateId");

  const {
    candidates,
    jobs,
    elevenLabsStatus,
    voiceInterviews,
    addVoiceInterview,
  } = useAppStore();

  const [activeTab, setActiveTab] = useState("studio");
  const [selectedCandidateId, setSelectedCandidateId] = useState(
    queryCandidateId || candidates[0]?.id || ""
  );
  const [selectedJobId, setSelectedJobId] = useState("");
  const [interviewMode, setInterviewMode] = useState("auto"); // auto | elevenlabs_agent | interactive_voice

  // Active session state
  const [transcript, setTranscript] = useState([]);
  const [connecting, setConnecting] = useState(false);
  const [isBrowserSessionActive, setIsBrowserSessionActive] = useState(false);
  const [isAiThinking, setIsAiThinking] = useState(false);
  const [isAiSpeaking, setIsAiSpeaking] = useState(false);
  const [isListeningMic, setIsListeningMic] = useState(false);
  const [draftAnswer, setDraftAnswer] = useState("");
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [latestEvaluation, setLatestEvaluation] = useState(null);
  const [sessionError, setSessionError] = useState("");
  const [expandedInterviewId, setExpandedInterviewId] = useState(null);

  const audioRef = useRef(null);
  const recognitionRef = useRef(null);
  const transcriptEndRef = useRef(null);

  useEffect(() => {
    animatePageIn(containerRef.current);
  }, []);

  useEffect(() => {
    if (!selectedCandidateId && candidates.length > 0) {
      setSelectedCandidateId(queryCandidateId || candidates[0].id);
    }
  }, [candidates, selectedCandidateId, queryCandidateId]);

  const activeCandidate = candidates.find((c) => c.id === selectedCandidateId);
  const activeJob =
    jobs.find((j) => j.id === (selectedJobId || activeCandidate?.jobId)) || jobs[0];

  useEffect(() => {
    if (activeCandidate?.jobId && !selectedJobId) {
      setSelectedJobId(activeCandidate.jobId);
    }
  }, [activeCandidate, selectedJobId]);

  useEffect(() => {
    transcriptEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [transcript]);

  // ElevenLabs Conversational AI hook
  const conversation = useConversation({
    onConnect: () => {
      setConnecting(false);
      setSessionError("");
    },
    onDisconnect: () => {
      setConnecting(false);
    },
    onMessage: (message) => {
      const text = message?.message || message?.text || "";
      if (!text) return;
      const role =
        message?.role === "user" || message?.source === "user" ? "user" : "agent";
      setTranscript((prev) => [
        ...prev,
        {
          id: `turn-${Date.now()}-${Math.random()}`,
          role,
          text,
          timestamp: new Date().toISOString(),
        },
      ]);
    },
    onError: (err) => {
      setSessionError(
        typeof err === "string" ? err : err?.message || "ElevenLabs connection error."
      );
      setConnecting(false);
    },
  });

  const isElevenLabsLive = conversation.status === "connected";
  const isAnySessionActive = isElevenLabsLive || isBrowserSessionActive;

  // Call timer
  useEffect(() => {
    if (!isAnySessionActive) return;
    const timer = setInterval(() => {
      setElapsedSeconds((s) => s + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [isAnySessionActive]);

  const stopAllAudio = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
    }
    if (typeof window !== "undefined" && window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // ignore
      }
      recognitionRef.current = null;
    }
    setIsAiSpeaking(false);
    setIsListeningMic(false);
  }, []);

  useEffect(() => {
    return () => stopAllAudio();
  }, [stopAllAudio]);

  // Speak text using ElevenLabs TTS (/api/elevenlabs/tts) with Web Speech fallback
  const speakQuestion = async (text) => {
    stopAllAudio();
    setIsAiSpeaking(true);

    try {
      const res = await fetch("/api/elevenlabs/tts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text }),
      });

      if (res.ok) {
        const blob = await res.blob();
        const url = URL.createObjectURL(blob);
        const audio = new Audio(url);
        audioRef.current = audio;
        audio.onended = () => {
          URL.revokeObjectURL(url);
          setIsAiSpeaking(false);
        };
        audio.onerror = () => {
          URL.revokeObjectURL(url);
          setIsAiSpeaking(false);
        };
        await audio.play();
        return;
      }
    } catch {
      // Fallback to browser Web Speech API
    }

    if (typeof window !== "undefined" && window.speechSynthesis) {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 1.02;
      utterance.onend = () => setIsAiSpeaking(false);
      utterance.onerror = () => setIsAiSpeaking(false);
      window.speechSynthesis.speak(utterance);
    } else {
      setIsAiSpeaking(false);
    }
  };

  // Start ElevenLabs Conversational AI Agent Session
  const startElevenLabsAgentSession = async () => {
    if (!activeCandidate) return;
    setConnecting(true);
    setSessionError("");
    setLatestEvaluation(null);
    setTranscript([]);
    setElapsedSeconds(0);

    try {
      const res = await fetch("/api/elevenlabs/signed-url", { cache: "no-store" });
      const data = await res.json();
      if (!res.ok || !data.signedUrl) {
        throw new Error(data.error || "Could not fetch ElevenLabs signed URL.");
      }

      await navigator.mediaDevices.getUserMedia({ audio: true });
      await conversation.startSession({
        signedUrl: data.signedUrl,
        dynamicVariables: {
          candidate_name: activeCandidate.name,
          job_title: activeJob?.title || "Open Position",
          skills: (activeCandidate.skills || []).slice(0, 6).join(", "),
          missing_skills: (activeCandidate.missingSkills || []).slice(0, 4).join(", "),
          experience_years: String(activeCandidate.yearsOfExperience || 0),
        },
      });
    } catch (err) {
      setSessionError(err.message || "Failed to start ElevenLabs agent.");
      setConnecting(false);
    }
  };

  // Start Browser Voice + ElevenLabs TTS / Gemini Interviewer Session
  const startInteractiveSession = async () => {
    if (!activeCandidate) return;
    setSessionError("");
    setLatestEvaluation(null);
    setTranscript([]);
    setElapsedSeconds(0);
    setIsBrowserSessionActive(true);
    setIsAiThinking(true);

    try {
      const res = await fetch("/api/voice-interviews/turn", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          candidate: activeCandidate,
          job: activeJob,
          transcript: [],
          questionIndex: 0,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to start interview.");

      const firstTurn = {
        id: `turn-${Date.now()}`,
        role: "agent",
        text: data.message,
        timestamp: new Date().toISOString(),
      };
      setTranscript([firstTurn]);
      setIsAiThinking(false);
      await speakQuestion(data.message);
    } catch (err) {
      setSessionError(err.message);
      setIsBrowserSessionActive(false);
      setIsAiThinking(false);
    }
  };

  const handleStartInterview = async () => {
    const useAgent =
      interviewMode === "elevenlabs_agent" ||
      (interviewMode === "auto" && elevenLabsStatus?.agentConfigured);

    if (useAgent) {
      await startElevenLabsAgentSession();
    } else {
      await startInteractiveSession();
    }
  };

  // Microphone dictation for browser interactive mode
  const toggleMicInput = () => {
    if (isListeningMic && recognitionRef.current) {
      recognitionRef.current.stop();
      setIsListeningMic(false);
      return;
    }

    const SpeechRecognition =
      typeof window !== "undefined" &&
      (window.SpeechRecognition || window.webkitSpeechRecognition);

    if (!SpeechRecognition) {
      setSessionError(
        "Voice dictation is not supported in this browser. You can type your response below."
      );
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = "en-US";
    recognition.interimResults = true;
    recognition.continuous = true;

    recognition.onresult = (event) => {
      let combined = "";
      for (let i = 0; i < event.results.length; i += 1) {
        combined += event.results[i][0].transcript + " ";
      }
      setDraftAnswer(combined.trim());
    };

    recognition.onerror = () => {
      setIsListeningMic(false);
    };

    recognition.onend = () => {
      setIsListeningMic(false);
    };

    recognitionRef.current = recognition;
    recognition.start();
    setIsListeningMic(true);
  };

  const submitCandidateAnswer = async (e) => {
    e?.preventDefault();
    const answerText = draftAnswer.trim();
    if (!answerText || !isBrowserSessionActive || isAiThinking) return;

    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // ignore
      }
      setIsListeningMic(false);
    }

    const userTurn = {
      id: `turn-${Date.now()}-user`,
      role: "user",
      text: answerText,
      timestamp: new Date().toISOString(),
    };
    const nextTranscript = [...transcript, userTurn];
    setTranscript(nextTranscript);
    setDraftAnswer("");
    setIsAiThinking(true);

    const userAnswerCount = nextTranscript.filter((t) => t.role === "user").length;

    try {
      const res = await fetch("/api/voice-interviews/turn", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          candidate: activeCandidate,
          job: activeJob,
          transcript: nextTranscript,
          questionIndex: userAnswerCount,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to continue interview.");

      const agentTurn = {
        id: `turn-${Date.now()}-agent`,
        role: "agent",
        text: data.message,
        timestamp: new Date().toISOString(),
      };
      const updated = [...nextTranscript, agentTurn];
      setTranscript(updated);
      setIsAiThinking(false);
      await speakQuestion(data.message);

      if (data.shouldEnd) {
        await handleEndAndEvaluate(updated, false);
      }
    } catch (err) {
      setSessionError(err.message);
      setIsAiThinking(false);
    }
  };

  const handleEndAndEvaluate = async (overrideTranscript = null, shouldStopAudio = true) => {
    if (shouldStopAudio) {
      stopAllAudio();
    }

    if (isElevenLabsLive) {
      try {
        await conversation.endSession();
      } catch {
        // ignore
      }
    }
    setIsBrowserSessionActive(false);

    const finalTranscript = overrideTranscript || transcript;
    const hasUserTurns = finalTranscript.some((t) => t.role === "user");
    if (!activeCandidate || !hasUserTurns) {
      return;
    }

    setIsEvaluating(true);
    setSessionError("");
    try {
      const providerUsed = isElevenLabsLive
        ? "elevenlabs"
        : elevenLabsStatus?.ttsConfigured
        ? "elevenlabs_tts"
        : "browser_speech";

      const res = await fetch("/api/voice-interviews/evaluate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          candidateId: activeCandidate.id,
          candidateName: activeCandidate.name,
          jobId: activeJob?.id || "",
          jobTitle: activeJob?.title || "Requisition",
          candidate: activeCandidate,
          job: activeJob,
          transcript: finalTranscript,
          durationSeconds: elapsedSeconds,
          provider: providerUsed,
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Failed to evaluate interview.");
      }

      addVoiceInterview(data.interview);
      setLatestEvaluation(data.interview);
    } catch (err) {
      setSessionError(err.message || "Evaluation failed.");
    } finally {
      setIsEvaluating(false);
    }
  };

  const formatTimer = (secs) => {
    const mins = Math.floor(secs / 60);
    const rem = secs % 60;
    return `${String(mins).padStart(2, "0")}:${String(rem).padStart(2, "0")}`;
  };

  return (
    <div ref={containerRef} className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-surface-border">
        <div>
          <h1 className="text-xl font-bold text-charcoal-900 tracking-tight">
            AI Voice Screening Studio (ElevenLabs)
          </h1>
          <p className="text-xs text-charcoal-500 mt-0.5">
            Conduct automated spoken Level-1 candidate interviews, capture live transcripts, and score communication &amp; technical fit.
          </p>
        </div>

        <div className="flex items-center gap-2 px-3 py-1.5 rounded bg-sage-50 border border-sage-200 text-xs text-sage-900">
          <Radio className="w-3.5 h-3.5 text-sage-700 shrink-0" />
          <span>
            <strong>Voice Mode:</strong> {elevenLabsStatus?.mode || "Browser Web Speech Fallback"}
          </span>
        </div>
      </div>

      {/* Tabs */}
      <Tabs
        tabs={[
          { id: "studio", label: "Voice Interview Studio", icon: <Mic className="w-3.5 h-3.5" /> },
          { id: "history", label: "Completed Voice Screenings", count: voiceInterviews.length },
        ]}
        activeTab={activeTab}
        onChange={setActiveTab}
      />

      {sessionError && (
        <div className="p-3 bg-rose-50 text-rose-900 border border-rose-200 rounded-lg flex items-center justify-between text-xs">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-rose-700 shrink-0" />
            <span>{sessionError}</span>
          </div>
          <button
            onClick={() => setSessionError("")}
            className="text-rose-700 hover:text-rose-900 font-semibold"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Tab 1: Interview Studio */}
      {activeTab === "studio" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Panel: Setup */}
          <div className="lg:col-span-4 space-y-4">
            <div className="bg-surface p-5 rounded-lg border border-surface-border shadow-subtle space-y-4">
              <h3 className="text-xs font-semibold text-charcoal-900 uppercase font-mono tracking-wider pb-2 border-b border-surface-border">
                Session Configuration
              </h3>

              {candidates.length === 0 ? (
                <div className="p-4 bg-background-subtle rounded border border-surface-border text-xs text-charcoal-500">
                  No candidates in workspace yet. Upload a resume in <strong>Resumes Hub</strong> first to run a voice interview.
                </div>
              ) : (
                <>
                  <div>
                    <label className="block text-xs font-semibold text-charcoal-700 mb-1">
                      Candidate *
                    </label>
                    <select
                      value={selectedCandidateId}
                      disabled={isAnySessionActive}
                      onChange={(e) => {
                        setSelectedCandidateId(e.target.value);
                        setSelectedJobId("");
                      }}
                      className="w-full h-9 px-3 text-xs bg-surface border border-surface-border text-charcoal-900 rounded focus:outline-none focus:ring-1 focus:ring-sage-700 font-medium"
                    >
                      {candidates.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name} ({c.matchScore || 0}% Match)
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-charcoal-700 mb-1">
                      Target Job Requisition
                    </label>
                    <select
                      value={activeJob?.id || ""}
                      disabled={isAnySessionActive}
                      onChange={(e) => setSelectedJobId(e.target.value)}
                      className="w-full h-9 px-3 text-xs bg-surface border border-surface-border text-charcoal-900 rounded focus:outline-none focus:ring-1 focus:ring-sage-700 font-medium"
                    >
                      {jobs.map((j) => (
                        <option key={j.id} value={j.id}>
                          {j.title}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-charcoal-700 mb-1">
                      Voice Engine
                    </label>
                    <select
                      value={interviewMode}
                      disabled={isAnySessionActive}
                      onChange={(e) => setInterviewMode(e.target.value)}
                      className="w-full h-9 px-3 text-xs bg-surface border border-surface-border text-charcoal-900 rounded focus:outline-none focus:ring-1 focus:ring-sage-700 font-medium"
                    >
                      <option value="auto">
                        Auto ({elevenLabsStatus?.agentConfigured ? "11Labs Live Agent" : "11Labs TTS / Browser Voice"})
                      </option>
                      <option value="interactive_voice">
                        Interactive Voice + Text (Gemini + 11Labs TTS)
                      </option>
                      <option
                        value="elevenlabs_agent"
                        disabled={!elevenLabsStatus?.agentConfigured}
                      >
                        ElevenLabs Conversational AI Agent {!elevenLabsStatus?.agentConfigured ? "(Add Agent ID)" : ""}
                      </option>
                    </select>
                  </div>
                </>
              )}

              {activeCandidate && (
                <div className="p-3 bg-background-subtle rounded border border-surface-border space-y-2 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-charcoal-900 flex items-center gap-1.5">
                      <User className="w-3.5 h-3.5 text-sage-700" />
                      {activeCandidate.name}
                    </span>
                    <Badge variant="sage" size="sm">
                      {activeCandidate.matchScore || 0}% Resume
                    </Badge>
                  </div>
                  <p className="text-[11px] text-charcoal-500">
                    {activeCandidate.currentRole || "Candidate"} • {activeCandidate.yearsOfExperience || 0} yrs exp
                  </p>
                  {activeCandidate.missingSkills?.length > 0 && (
                    <div className="pt-1 border-t border-surface-border">
                      <span className="text-[10px] font-mono uppercase text-charcoal-400 block mb-1">
                        Skill Gaps Agent Will Probe
                      </span>
                      <div className="flex flex-wrap gap-1">
                        {activeCandidate.missingSkills.slice(0, 4).map((skill) => (
                          <Badge key={skill} variant="amber" size="sm">
                            {skill}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              <div className="pt-2">
                {!isAnySessionActive ? (
                  <Button
                    variant="primary"
                    size="sm"
                    className="w-full justify-center"
                    disabled={!activeCandidate || connecting || isEvaluating}
                    onClick={handleStartInterview}
                  >
                    <PhoneCall className="w-3.5 h-3.5" />
                    {connecting ? "Connecting Voice Session..." : "Start AI Voice Interview"}
                  </Button>
                ) : (
                  <Button
                    variant="outline"
                    size="sm"
                    className="w-full justify-center border-rose-300 text-rose-700 hover:bg-rose-50"
                    disabled={isEvaluating}
                    onClick={() => handleEndAndEvaluate()}
                  >
                    <PhoneOff className="w-3.5 h-3.5" />
                    {isEvaluating ? "Scoring Transcript..." : "End & Evaluate Interview"}
                  </Button>
                )}
              </div>
            </div>
          </div>

          {/* Right Panel: Live Stage + Transcript */}
          <div className="lg:col-span-8 space-y-4">
            <div className="bg-surface p-5 rounded-lg border border-surface-border shadow-subtle space-y-4">
              {/* Top Stage Bar */}
              <div className="flex items-center justify-between pb-3 border-b border-surface-border">
                <div className="flex items-center gap-2.5">
                  <div
                    className={`w-2.5 h-2.5 rounded-full ${
                      isAnySessionActive ? "bg-emerald-500 animate-pulse" : "bg-charcoal-300"
                    }`}
                  />
                  <span className="text-xs font-semibold text-charcoal-900">
                    {isElevenLabsLive
                      ? conversation.isSpeaking
                        ? "ElevenLabs Agent Speaking..."
                        : "ElevenLabs Listening (Speak into Mic)"
                      : isBrowserSessionActive
                      ? isAiSpeaking
                        ? "AI Interviewer Speaking..."
                        : isAiThinking
                        ? "Preparing Next Question..."
                        : isListeningMic
                        ? "Listening to Microphone..."
                        : "Ready for Candidate Response"
                      : "Interview Standby"}
                  </span>
                </div>

                <div className="flex items-center gap-3 text-xs font-mono text-charcoal-500">
                  <span className="flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5" />
                    {formatTimer(elapsedSeconds)}
                  </span>
                </div>
              </div>

              {/* Transcript Feed */}
              <div className="h-[340px] overflow-y-auto p-4 bg-background-subtle rounded border border-surface-border space-y-3 text-xs">
                {transcript.length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center text-center text-charcoal-400 space-y-2">
                    <Volume2 className="w-7 h-7 text-sage-700/60" />
                    <p className="max-w-sm">
                      Click <strong>Start AI Voice Interview</strong> to begin a spoken Level-1 screening call tailored to the selected candidate and job.
                    </p>
                  </div>
                ) : (
                  transcript.map((turn) => (
                    <div
                      key={turn.id}
                      className={`flex ${
                        turn.role === "user" ? "justify-end" : "justify-start"
                      }`}
                    >
                      <div
                        className={`max-w-[82%] rounded-lg px-3.5 py-2.5 space-y-1 ${
                          turn.role === "user"
                            ? "bg-sage-700 text-white"
                            : "bg-surface border border-surface-border text-charcoal-900"
                        }`}
                      >
                        <div className="text-[10px] font-mono uppercase opacity-75">
                          {turn.role === "user"
                            ? activeCandidate?.name || "Candidate"
                            : "AI Recruiter"}
                        </div>
                        <p className="leading-relaxed">{turn.text}</p>
                      </div>
                    </div>
                  ))
                )}
                <div ref={transcriptEndRef} />
              </div>

              {/* Interactive Mic + Text Answer Bar (active during browser mode) */}
              {isBrowserSessionActive && (
                <form
                  onSubmit={submitCandidateAnswer}
                  className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 pt-2 border-t border-surface-border"
                >
                  <Button
                    type="button"
                    variant={isListeningMic ? "primary" : "outline"}
                    size="sm"
                    onClick={toggleMicInput}
                  >
                    {isListeningMic ? (
                      <>
                        <MicOff className="w-3.5 h-3.5" />
                        Stop Mic
                      </>
                    ) : (
                      <>
                        <Mic className="w-3.5 h-3.5" />
                        Speak Answer
                      </>
                    )}
                  </Button>

                  <input
                    type="text"
                    value={draftAnswer}
                    onChange={(e) => setDraftAnswer(e.target.value)}
                    placeholder="Speak using mic or type candidate response..."
                    className="flex-1 h-9 px-3 text-xs bg-surface border border-surface-border text-charcoal-900 rounded focus:outline-none focus:ring-1 focus:ring-sage-700"
                  />

                  <Button
                    type="submit"
                    variant="primary"
                    size="sm"
                    disabled={!draftAnswer.trim() || isAiThinking}
                  >
                    <Send className="w-3.5 h-3.5" />
                    Submit
                  </Button>
                </form>
              )}

              {/* Latest Evaluation Card */}
              {latestEvaluation && (
                <div className="p-4 bg-sage-50 border border-sage-200 rounded-lg space-y-3 text-xs">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-sage-700" />
                      <span className="font-bold text-charcoal-900">
                        Voice Screening Complete — Saved to Candidate Dossier
                      </span>
                    </div>
                    <Badge variant="sage" size="md">
                      {latestEvaluation.voiceScore}% ({latestEvaluation.recommendation})
                    </Badge>
                  </div>

                  <div className="grid grid-cols-3 gap-3">
                    <div className="p-2.5 bg-surface rounded border border-surface-border">
                      <span className="text-[10px] font-mono text-charcoal-500 uppercase">Overall Voice</span>
                      <div className="text-base font-bold text-charcoal-900">{latestEvaluation.voiceScore}%</div>
                    </div>
                    <div className="p-2.5 bg-surface rounded border border-surface-border">
                      <span className="text-[10px] font-mono text-charcoal-500 uppercase">Communication</span>
                      <div className="text-base font-bold text-charcoal-900">{latestEvaluation.communicationScore}%</div>
                    </div>
                    <div className="p-2.5 bg-surface rounded border border-surface-border">
                      <span className="text-[10px] font-mono text-charcoal-500 uppercase">Technical Fit</span>
                      <div className="text-base font-bold text-charcoal-900">{latestEvaluation.technicalScore}%</div>
                    </div>
                  </div>

                  <p className="text-charcoal-700 leading-relaxed">{latestEvaluation.summary}</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: Completed Voice Screenings */}
      {activeTab === "history" && (
        <div className="bg-surface border border-surface-border rounded-lg shadow-subtle overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-surface-border bg-background-subtle/60 text-[11px] font-mono uppercase text-charcoal-500">
                  <th className="py-2.5 px-4 font-semibold">Candidate</th>
                  <th className="py-2.5 px-4 font-semibold">Target Role</th>
                  <th className="py-2.5 px-3 font-semibold">Voice Score</th>
                  <th className="py-2.5 px-3 font-semibold">Comm / Tech</th>
                  <th className="py-2.5 px-3 font-semibold">Recommendation</th>
                  <th className="py-2.5 px-3 font-semibold">Date</th>
                  <th className="py-2.5 px-4 font-semibold">Transcript</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-surface-border">
                {voiceInterviews.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-12 text-center text-charcoal-400">
                      No voice interviews recorded yet. Start a session in the Studio tab.
                    </td>
                  </tr>
                ) : (
                  voiceInterviews.map((item) => (
                    <React.Fragment key={item.id}>
                      <tr className="hover:bg-background-subtle/50 transition-colors">
                        <td className="py-3 px-4 font-semibold text-charcoal-900">
                          {item.candidateName}
                        </td>
                        <td className="py-3 px-4 text-charcoal-700">{item.jobTitle}</td>
                        <td className="py-3 px-3 font-mono font-bold text-sage-800">
                          {item.voiceScore}%
                        </td>
                        <td className="py-3 px-3 font-mono text-charcoal-600">
                          {item.communicationScore}% / {item.technicalScore}%
                        </td>
                        <td className="py-3 px-3">
                          <Badge variant="sage" size="sm">
                            {item.recommendation}
                          </Badge>
                        </td>
                        <td className="py-3 px-3 font-mono text-charcoal-400 text-[11px]">
                          {formatDate(item.createdAt)}
                        </td>
                        <td className="py-3 px-4">
                          <Button
                            variant="outline"
                            size="xs"
                            onClick={() =>
                              setExpandedInterviewId(
                                expandedInterviewId === item.id ? null : item.id
                              )
                            }
                          >
                            <FileText className="w-3 h-3" />
                            {expandedInterviewId === item.id ? "Hide" : "View"}
                          </Button>
                        </td>
                      </tr>
                      {expandedInterviewId === item.id && (
                        <tr>
                          <td colSpan={7} className="p-4 bg-background-subtle space-y-3">
                            <p className="text-xs text-charcoal-700">
                              <strong>AI Summary:</strong> {item.summary}
                            </p>
                            <div className="space-y-1.5 max-h-60 overflow-y-auto">
                              {(item.transcript || []).map((t, idx) => (
                                <div key={idx} className="text-xs text-charcoal-700">
                                  <strong className="font-mono text-[11px] text-charcoal-900">
                                    {t.role === "user" ? item.candidateName : "AI Interviewer"}:
                                  </strong>{" "}
                                  {t.text}
                                </div>
                              ))}
                            </div>
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

export default function VoiceScreeningPage() {
  return (
    <Suspense
      fallback={
        <div className="p-8 text-xs text-charcoal-400 font-mono">
          Loading ElevenLabs Voice Screening Studio...
        </div>
      }
    >
      <ConversationProvider>
        <VoiceScreeningContent />
      </ConversationProvider>
    </Suspense>
  );
}
