"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Mail,
  Phone,
  MapPin,
  Briefcase,
  GraduationCap,
  Sparkles,
  Calendar,
  FileText,
  Clock,
  Plus,
  Send,
  UserCheck,
  UserX,
  ExternalLink,
  MessageSquare,
  Mic,
  Volume2,
  Square,
} from "lucide-react";
import { useAppStore } from "@/lib/store/useAppStore";
import { Drawer } from "@/components/ui/Drawer";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Tabs } from "@/components/ui/Tabs";
import { formatDate, timeAgo } from "@/lib/utils";

export function CandidateProfileDrawer({
  candidateId,
  isOpen,
  onClose,
  onOpenEmailModal,
}) {
  const {
    candidates,
    jobs,
    updateCandidateStatus,
    addCandidateNote,
    deleteCandidate,
  } = useAppStore();

  const [activeTab, setActiveTab] = useState("overview");
  const [newNote, setNewNote] = useState("");
  const [isSpeakingBrief, setIsSpeakingBrief] = useState(false);
  const [briefAudioRef] = useState(() => ({ current: null }));

  const candidate = candidates.find((c) => c.id === candidateId);
  const targetJob = jobs.find((j) => j.id === candidate?.jobId);

  if (!candidate) return null;

  const stopBriefAudio = () => {
    if (briefAudioRef.current) {
      briefAudioRef.current.pause();
      briefAudioRef.current = null;
    }
    if (typeof window !== "undefined" && window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
    setIsSpeakingBrief(false);
  };

  const handlePlayCandidateBrief = async () => {
    if (isSpeakingBrief) {
      stopBriefAudio();
      return;
    }

    const briefText = `Candidate Briefing for ${candidate.name}. Current role: ${
      candidate.currentRole || "Applicant"
    } at ${candidate.currentCompany || "their current organization"}, with ${
      candidate.yearsOfExperience || 0
    } years of experience. Target position: ${
      targetJob ? targetJob.title : "Open Requisition"
    }. Overall match score is ${candidate.matchScore || 0} percent, recommended as ${
      candidate.recommendation || "Review"
    }. Top skills include ${(candidate.skills || []).slice(0, 5).join(", ")}. ${
      candidate.summary || ""
    }`;

    setIsSpeakingBrief(true);
    try {
      const res = await fetch("/api/elevenlabs/tts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: briefText }),
      });

      if (res.ok) {
        const blob = await res.blob();
        const url = URL.createObjectURL(blob);
        const audio = new Audio(url);
        briefAudioRef.current = audio;
        audio.onended = () => {
          URL.revokeObjectURL(url);
          setIsSpeakingBrief(false);
        };
        audio.onerror = () => {
          URL.revokeObjectURL(url);
          setIsSpeakingBrief(false);
        };
        await audio.play();
        return;
      }
    } catch {
      // Fallback cleanly to browser Web Speech API
    }

    if (typeof window !== "undefined" && window.speechSynthesis) {
      const utterance = new SpeechSynthesisUtterance(briefText);
      utterance.rate = 1.02;
      utterance.onend = () => setIsSpeakingBrief(false);
      utterance.onerror = () => setIsSpeakingBrief(false);
      window.speechSynthesis.speak(utterance);
    } else {
      setIsSpeakingBrief(false);
    }
  };

  const handleAddNote = (e) => {
    e.preventDefault();
    if (!newNote.trim()) return;
    addCandidateNote(candidate.id, newNote.trim(), "Pooja Sharma");
    setNewNote("");
  };

  const handleStatusChange = (newStatus) => {
    updateCandidateStatus(candidate.id, newStatus);
  };

  return (
    <Drawer
      isOpen={isOpen}
      onClose={onClose}
      title={candidate.name}
      subtitle={`${candidate.currentRole} at ${candidate.currentCompany}`}
      width="max-w-3xl"
      footer={
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-xs font-medium text-charcoal-700">Status:</span>
            <select
              value={candidate.status}
              onChange={(e) => handleStatusChange(e.target.value)}
              className="h-8 px-2.5 text-xs bg-surface border border-surface-border text-charcoal-900 rounded font-medium focus:outline-none focus:ring-1 focus:ring-sage-700"
            >
              <option value="Applied">Applied</option>
              <option value="Screening">Screening</option>
              <option value="Shortlisted">Shortlisted</option>
              <option value="Interview">Interview</option>
              <option value="Offered">Offered</option>
              <option value="Rejected">Rejected</option>
            </select>
          </div>

          <div className="flex items-center gap-2">
            <Link href={`/voice-screening?candidateId=${encodeURIComponent(candidate.id)}`}>
              <Button variant="outline" size="sm" onClick={onClose}>
                <Mic className="w-3.5 h-3.5" />
                Voice Interview
              </Button>
            </Link>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => {
                if (onOpenEmailModal) onOpenEmailModal(candidate);
              }}
            >
              <Mail className="w-3.5 h-3.5" />
              Compose Email
            </Button>
            {candidate.status !== "Shortlisted" && candidate.status !== "Offered" && (
              <Button
                variant="primary"
                size="sm"
                onClick={() => handleStatusChange("Shortlisted")}
              >
                <UserCheck className="w-3.5 h-3.5" />
                Shortlist Candidate
              </Button>
            )}
          </div>
        </div>
      }
    >
      <div className="space-y-6">
        {/* Profile Card Header */}
        <div className="p-4 bg-background-subtle border border-surface-border rounded-lg space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-bold text-charcoal-900">
                  {candidate.name}
                </h3>
                <Badge
                  variant={
                    candidate.status === "Shortlisted"
                      ? "sage"
                      : candidate.status === "Interview"
                      ? "sage"
                      : candidate.status === "Offered"
                      ? "sky"
                      : candidate.status === "Rejected"
                      ? "rose"
                      : "neutral"
                  }
                  size="sm"
                >
                  {candidate.status}
                </Badge>
                {candidate.matchScore && (
                  <Badge variant="sage" size="sm">
                    {candidate.matchScore}% AI Match
                  </Badge>
                )}
              </div>
              <p className="text-xs text-charcoal-600 mt-0.5">
                Target Role:{" "}
                <strong className="text-charcoal-900 font-semibold">
                  {targetJob ? targetJob.title : "General Talent Pool"}
                </strong>
              </p>
            </div>

            <div className="flex items-center gap-1.5 text-xs text-charcoal-400 font-mono">
              <Clock className="w-3.5 h-3.5" />
              <span>Uploaded {formatDate(candidate.uploadedAt)}</span>
            </div>
          </div>

          {/* Contact Strip */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-2 border-t border-surface-border/80 text-xs">
            <div className="flex items-center gap-1.5 text-charcoal-700 truncate">
              <Mail className="w-3.5 h-3.5 text-charcoal-400 shrink-0" />
              <a href={`mailto:${candidate.email}`} className="hover:underline truncate">
                {candidate.email}
              </a>
            </div>
            <div className="flex items-center gap-1.5 text-charcoal-700 truncate">
              <Phone className="w-3.5 h-3.5 text-charcoal-400 shrink-0" />
              <span>{candidate.phone}</span>
            </div>
            <div className="flex items-center gap-1.5 text-charcoal-700 truncate">
              <MapPin className="w-3.5 h-3.5 text-charcoal-400 shrink-0" />
              <span>{candidate.location}</span>
            </div>
          </div>
        </div>

        {/* Editorial Sub Tabs */}
        <Tabs
          tabs={[
            { id: "overview", label: "Profile & History" },
            { id: "matching", label: "Match Analysis" },
            { id: "notes", label: "HR Notes", count: candidate.notes?.length || 0 },
            { id: "raw", label: "Resume Document" },
          ]}
          activeTab={activeTab}
          onChange={setActiveTab}
        />

        {/* Tab 1: Overview */}
        {activeTab === "overview" && (
          <div className="space-y-6 text-xs">
            {/* Professional Summary */}
            {candidate.summary && (
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <h4 className="font-semibold text-charcoal-900 uppercase font-mono text-[11px] tracking-wider">
                    Professional Summary
                  </h4>
                  <button
                    type="button"
                    onClick={handlePlayCandidateBrief}
                    className="inline-flex items-center gap-1.5 px-2 py-1 rounded text-[11px] font-medium border border-sage-200 bg-sage-50 text-sage-900 hover:bg-sage-100 transition-colors"
                  >
                    {isSpeakingBrief ? (
                      <>
                        <Square className="w-3 h-3" />
                        Stop Audio Brief
                      </>
                    ) : (
                      <>
                        <Volume2 className="w-3 h-3" />
                        Listen to AI Brief
                      </>
                    )}
                  </button>
                </div>
                <p className="p-3 bg-surface border border-surface-border rounded text-charcoal-800 leading-relaxed">
                  {candidate.summary}
                </p>
              </div>
            )}

            {/* Skills */}
            <div>
              <h4 className="font-semibold text-charcoal-900 uppercase font-mono text-[11px] tracking-wider mb-2">
                Technical & Domain Skills ({candidate.skills?.length || 0})
              </h4>
              <div className="flex flex-wrap gap-1.5">
                {candidate.skills?.map((skill, idx) => (
                  <Badge key={idx} variant="sage" size="md">
                    {skill}
                  </Badge>
                ))}
              </div>
            </div>

            {/* Work Experience */}
            <div>
              <h4 className="font-semibold text-charcoal-900 uppercase font-mono text-[11px] tracking-wider mb-2 flex items-center gap-1.5">
                <Briefcase className="w-3.5 h-3.5 text-charcoal-400" />
                Work Experience ({candidate.yearsOfExperience} yrs total)
              </h4>
              <div className="space-y-3">
                {candidate.experience?.length > 0 ? (
                  candidate.experience.map((exp, idx) => (
                    <div
                      key={idx}
                      className="p-3 bg-surface border border-surface-border rounded space-y-1.5"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-charcoal-900">
                          {exp.role}
                        </span>
                        <span className="font-mono text-charcoal-400 text-[11px]">
                          {exp.period}
                        </span>
                      </div>
                      <div className="text-charcoal-600 font-medium">
                        {exp.company} • {exp.location}
                      </div>
                      {exp.highlights?.length > 0 && (
                        <ul className="list-disc list-inside space-y-1 text-charcoal-700 pt-1">
                          {exp.highlights.map((h, hIdx) => (
                            <li key={hIdx} className="leading-relaxed">
                              {h}
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  ))
                ) : (
                  <p className="text-charcoal-500 italic">
                    {candidate.currentRole} at {candidate.currentCompany} ({candidate.yearsOfExperience} yrs verified).
                  </p>
                )}
              </div>
            </div>

            {/* Education */}
            {candidate.education?.length > 0 && (
              <div>
                <h4 className="font-semibold text-charcoal-900 uppercase font-mono text-[11px] tracking-wider mb-2 flex items-center gap-1.5">
                  <GraduationCap className="w-3.5 h-3.5 text-charcoal-400" />
                  Education Credentials
                </h4>
                <div className="space-y-2">
                  {candidate.education.map((edu, idx) => (
                    <div
                      key={idx}
                      className="p-3 bg-surface border border-surface-border rounded"
                    >
                      <div className="font-bold text-charcoal-900">
                        {edu.degree}
                      </div>
                      <div className="text-charcoal-600 text-[11px] mt-0.5">
                        {edu.institution} • {edu.year}
                      </div>
                      {edu.grade && (
                        <div className="text-charcoal-400 text-[10px] font-mono mt-0.5">
                          Grade / Score: {edu.grade}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Projects */}
            {candidate.projects?.length > 0 && (
              <div>
                <h4 className="font-semibold text-charcoal-900 uppercase font-mono text-[11px] tracking-wider mb-2">
                  Key Projects & Open Source
                </h4>
                <div className="space-y-2">
                  {candidate.projects.map((proj, idx) => (
                    <div
                      key={idx}
                      className="p-3 bg-surface border border-surface-border rounded space-y-1"
                    >
                      <span className="font-bold text-charcoal-900">
                        {proj.name}
                      </span>
                      <p className="text-charcoal-700 leading-relaxed">
                        {proj.description}
                      </p>
                      {proj.tech?.length > 0 && (
                        <div className="flex flex-wrap gap-1 pt-1">
                          {proj.tech.map((t, tIdx) => (
                            <span
                              key={tIdx}
                              className="text-[10px] font-mono px-1.5 py-0.2 bg-background-subtle rounded text-charcoal-600 border border-surface-border"
                            >
                              {t}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Activity History Timeline */}
            <div>
              <h4 className="font-semibold text-charcoal-900 uppercase font-mono text-[11px] tracking-wider mb-2">
                Candidate Activity History
              </h4>
              <div className="border border-surface-border rounded divide-y divide-surface-border bg-surface">
                {candidate.timeline?.map((item, idx) => (
                  <div key={idx} className="p-2.5 flex items-center justify-between">
                    <span className="text-charcoal-800 font-medium">
                      {item.action}
                    </span>
                    <span className="text-[10px] text-charcoal-400 font-mono">
                      {formatDate(item.date)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Tab 2: Match Analysis */}
        {activeTab === "matching" && (
          <div className="space-y-4 text-xs">
            <div className="p-4 bg-background-subtle border border-surface-border rounded-lg flex items-center justify-between">
              <div>
                <h4 className="font-bold text-charcoal-900">
                  Target Opening: {targetJob?.title || "Requisition"}
                </h4>
                <p className="text-charcoal-500 mt-0.5">
                  Evaluated using Orbit&apos;s 4-factor deterministic scoring engine.
                </p>
              </div>
              <div className="text-right">
                <span className="text-2xl font-bold font-mono text-sage-800">
                  {candidate.matchScore || 0}%
                </span>
                <span className="text-[10px] uppercase font-mono text-charcoal-400 block">
                  Overall Score
                </span>
              </div>
            </div>

            {/* Matched vs Missing */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-3 bg-surface border border-surface-border rounded space-y-2">
                <h5 className="font-semibold text-sage-900 flex items-center gap-1.5">
                  Verified Required Skills ({candidate.matchedSkills?.length || 0})
                </h5>
                <div className="flex flex-wrap gap-1">
                  {candidate.matchedSkills?.map((s, idx) => (
                    <Badge key={idx} variant="sage" size="sm">
                      {s}
                    </Badge>
                  ))}
                </div>
              </div>

              <div className="p-3 bg-surface border border-surface-border rounded space-y-2">
                <h5 className="font-semibold text-charcoal-800 flex items-center gap-1.5">
                  Missing Or Unverified Skills ({candidate.missingSkills?.length || 0})
                </h5>
                <div className="flex flex-wrap gap-1">
                  {candidate.missingSkills?.length > 0 ? (
                    candidate.missingSkills.map((s, idx) => (
                      <Badge key={idx} variant="amber" size="sm">
                        {s}
                      </Badge>
                    ))
                  ) : (
                    <span className="text-sage-800 font-medium">None missing</span>
                  )}
                </div>
              </div>
            </div>

            {/* AI Narrative */}
            <div className="p-3.5 bg-surface border border-surface-border rounded space-y-1.5">
              <h5 className="font-semibold text-charcoal-900 uppercase font-mono text-[11px]">
                Screening Recommendation Summary
              </h5>
              <p className="text-charcoal-700 leading-relaxed">
                {candidate.rationale || candidate.summary}
              </p>
            </div>
          </div>
        )}

        {/* Tab 3: HR Notes */}
        {activeTab === "notes" && (
          <div className="space-y-4 text-xs">
            <form onSubmit={handleAddNote} className="space-y-2">
              <textarea
                value={newNote}
                onChange={(e) => setNewNote(e.target.value)}
                placeholder="Add private evaluation notes, interview impressions, or follow-up tasks..."
                rows={3}
                className="w-full p-3 text-xs bg-surface border border-surface-border rounded text-charcoal-900 placeholder:text-charcoal-400 focus:outline-none focus:ring-1 focus:ring-sage-700 resize-none"
              />
              <div className="flex justify-end">
                <Button variant="primary" size="sm" type="submit">
                  <Send className="w-3 h-3" />
                  Post HR Note
                </Button>
              </div>
            </form>

            <div className="space-y-2 pt-2 border-t border-surface-border">
              {candidate.notes?.length === 0 ? (
                <p className="text-charcoal-400 text-center py-6">
                  No notes recorded yet. Use the field above to add recruiter notes.
                </p>
              ) : (
                candidate.notes?.map((n) => (
                  <div
                    key={n.id}
                    className="p-3 bg-surface border border-surface-border rounded space-y-1"
                  >
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="font-semibold text-charcoal-900">
                        {n.author}
                      </span>
                      <span className="text-charcoal-400 font-mono">
                        {timeAgo(n.date)}
                      </span>
                    </div>
                    <p className="text-charcoal-700 leading-relaxed">{n.content}</p>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* Tab 4: Raw Resume Document */}
        {activeTab === "raw" && (
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs text-charcoal-500">
              <span>Source: {candidate.source || "PDF Document"}</span>
              <span className="font-mono text-[10px]">Client-side extracted text</span>
            </div>
            <pre className="p-3 bg-charcoal-900 text-charcoal-100 font-mono text-[11px] rounded h-80 overflow-y-auto whitespace-pre-wrap leading-relaxed select-text">
              {candidate.rawText || candidate.summary || "No document text available."}
            </pre>
          </div>
        )}
      </div>
    </Drawer>
  );
}

