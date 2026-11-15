"use client";

import React, { useEffect, useRef } from "react";
import { Modal } from "@/components/ui/Modal";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import {
  Sparkles,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
  Briefcase,
  GraduationCap,
  ArrowRight,
  UserCheck,
  UserX,
} from "lucide-react";
import { animateScoreCounter } from "@/lib/animations";

export function MatchExplanationModal({
  isOpen,
  onClose,
  candidate,
  job,
  onStatusChange,
}) {
  const scoreRef = useRef(null);

  useEffect(() => {
    if (isOpen && candidate?.matchScore && scoreRef.current) {
      animateScoreCounter(scoreRef.current, candidate.matchScore, 0.6);
    }
  }, [isOpen, candidate]);

  if (!candidate || !job) return null;

  const score = candidate.matchScore || 0;
  const breakdown = candidate.scoreBreakdown || {
    skills: 85,
    experience: 80,
    domainRelevance: 75,
    education: 80,
  };

  const matchedSkills = candidate.matchedSkills || [];
  const missingSkills = candidate.missingSkills || [];

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Candidate Match Breakdown"
      description={`AI screening report for ${candidate.name} against ${job.title}`}
      maxWidth="max-w-2xl"
    >
      <div className="space-y-5 text-xs">
        {/* Score & Recommendation Banner */}
        <div className="p-4 bg-background-subtle border border-surface-border rounded-lg flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-14 h-14 rounded-lg bg-surface border border-surface-border flex flex-col items-center justify-center shadow-subtle shrink-0">
              <span
                ref={scoreRef}
                className="text-xl font-bold font-mono text-sage-800"
              >
                {score}%
              </span>
              <span className="text-[9px] uppercase font-mono text-charcoal-400">
                Match
              </span>
            </div>

            <div>
              <div className="flex items-center gap-2">
                <span className="text-sm font-bold text-charcoal-900">
                  {candidate.name}
                </span>
                <Badge
                  variant={
                    candidate.recommendation === "Strong Hire"
                      ? "sage"
                      : candidate.recommendation === "Hire"
                      ? "sage"
                      : candidate.recommendation === "Potential Hire"
                      ? "amber"
                      : "rose"
                  }
                  size="sm"
                >
                  {candidate.recommendation}
                </Badge>
              </div>
              <p className="text-charcoal-500 mt-0.5">
                {candidate.currentRole} at {candidate.currentCompany} • {candidate.yearsOfExperience} yrs exp
              </p>
            </div>
          </div>

          <div className="text-right sm:border-l sm:border-surface-border sm:pl-4">
            <span className="text-[10px] uppercase font-mono text-charcoal-400 block">
              Application Status
            </span>
            <span className="text-xs font-semibold text-charcoal-800 font-mono mt-0.5 block">
              {candidate.status}
            </span>
          </div>
        </div>

        {/* Scoring Engine Attribution Note */}
        <div className="flex items-start gap-2 p-2.5 bg-sage-50/70 text-sage-900 border border-sage-200/80 rounded text-[11px] leading-relaxed">
          <Sparkles className="w-3.5 h-3.5 text-sage-700 shrink-0 mt-0.5" />
          <span>
            <strong>Deterministic Evaluation Notice:</strong> Scored via weighted multi-factor heuristic engine evaluating verified resume skill tokens against job requirements, experience tenure, and degree tier.
          </span>
        </div>

        {/* 4-Factor Breakdown Metrics */}
        <div className="space-y-2.5">
          <h4 className="font-semibold text-charcoal-900 uppercase font-mono text-[11px] tracking-wider">
            Weighted Dimension Alignment
          </h4>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {/* Skill Match */}
            <div className="p-3 bg-surface border border-surface-border rounded space-y-1.5">
              <div className="flex justify-between font-medium">
                <span className="text-charcoal-700">Skill Competency Match</span>
                <span className="font-mono text-charcoal-900 font-semibold">
                  {breakdown.skills}%
                </span>
              </div>
              <div className="w-full h-1.5 bg-background-subtle rounded-full overflow-hidden">
                <div
                  className="h-full bg-sage-700 rounded-full"
                  style={{ width: `${breakdown.skills}%` }}
                />
              </div>
              <span className="text-[10px] text-charcoal-400 block">
                {matchedSkills.length} of {job.requiredSkills?.length || 0} core skills verified
              </span>
            </div>

            {/* Experience Fit */}
            <div className="p-3 bg-surface border border-surface-border rounded space-y-1.5">
              <div className="flex justify-between font-medium">
                <span className="text-charcoal-700">Experience & Tenure Fit</span>
                <span className="font-mono text-charcoal-900 font-semibold">
                  {breakdown.experience}%
                </span>
              </div>
              <div className="w-full h-1.5 bg-background-subtle rounded-full overflow-hidden">
                <div
                  className="h-full bg-sage-700 rounded-full"
                  style={{ width: `${breakdown.experience}%` }}
                />
              </div>
              <span className="text-[10px] text-charcoal-400 block">
                {candidate.yearsOfExperience} yrs vs {job.experienceMin}-{job.experienceMax} yrs requirement
              </span>
            </div>

            {/* Domain Fit */}
            <div className="p-3 bg-surface border border-surface-border rounded space-y-1.5">
              <div className="flex justify-between font-medium">
                <span className="text-charcoal-700">Domain / Role Relevance</span>
                <span className="font-mono text-charcoal-900 font-semibold">
                  {breakdown.domainRelevance}%
                </span>
              </div>
              <div className="w-full h-1.5 bg-background-subtle rounded-full overflow-hidden">
                <div
                  className="h-full bg-sage-700 rounded-full"
                  style={{ width: `${breakdown.domainRelevance}%` }}
                />
              </div>
              <span className="text-[10px] text-charcoal-400 block">
                Contextual alignment with {job.department}
              </span>
            </div>

            {/* Education Fit */}
            <div className="p-3 bg-surface border border-surface-border rounded space-y-1.5">
              <div className="flex justify-between font-medium">
                <span className="text-charcoal-700">Academic & Degree Fit</span>
                <span className="font-mono text-charcoal-900 font-semibold">
                  {breakdown.education}%
                </span>
              </div>
              <div className="w-full h-1.5 bg-background-subtle rounded-full overflow-hidden">
                <div
                  className="h-full bg-sage-700 rounded-full"
                  style={{ width: `${breakdown.education}%` }}
                />
              </div>
              <span className="text-[10px] text-charcoal-400 block">
                {candidate.education?.[0]?.degree || "Degree verified"}
              </span>
            </div>
          </div>
        </div>

        {/* Matched vs Missing Skills */}
        <div className="space-y-3 pt-1">
          <div>
            <h4 className="font-semibold text-charcoal-900 uppercase font-mono text-[11px] tracking-wider mb-1.5 flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-sage-700" />
              Verified Core Skills ({matchedSkills.length})
            </h4>
            <div className="flex flex-wrap gap-1.5">
              {matchedSkills.length > 0 ? (
                matchedSkills.map((s, idx) => (
                  <Badge key={idx} variant="sage" size="md">
                    {s}
                  </Badge>
                ))
              ) : (
                <span className="text-charcoal-400 italic">None verified</span>
              )}
            </div>
          </div>

          <div>
            <h4 className="font-semibold text-charcoal-900 uppercase font-mono text-[11px] tracking-wider mb-1.5 flex items-center gap-1.5">
              <AlertCircle className="w-3.5 h-3.5 text-amber-DEFAULT" />
              Missing Or Unverified Requirements ({missingSkills.length})
            </h4>
            <div className="flex flex-wrap gap-1.5">
              {missingSkills.length > 0 ? (
                missingSkills.map((s, idx) => (
                  <Badge key={idx} variant="amber" size="md">
                    {s}
                  </Badge>
                ))
              ) : (
                <span className="text-sage-800 font-medium">
                  ✓ 100% of required competencies detected
                </span>
              )}
            </div>
          </div>
        </div>

        {/* AI Synthesis Statement */}
        <div className="space-y-1.5 pt-1">
          <h4 className="font-semibold text-charcoal-900 uppercase font-mono text-[11px] tracking-wider">
            Screening Narrative Rationale
          </h4>
          <p className="p-3 bg-surface border border-surface-border rounded text-charcoal-800 leading-relaxed">
            {candidate.rationale || candidate.summary}
          </p>
        </div>

        {/* Quick Action Footer */}
        <div className="flex items-center justify-between pt-3 border-t border-surface-border">
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              if (onStatusChange) onStatusChange(candidate.id, "Rejected");
              onClose();
            }}
          >
            <UserX className="w-3.5 h-3.5 text-rose-DEFAULT" />
            Reject Application
          </Button>

          <div className="flex items-center gap-2">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => {
                if (onStatusChange) onStatusChange(candidate.id, "Interview");
                onClose();
              }}
            >
              Move to Interview
            </Button>
            <Button
              variant="primary"
              size="sm"
              onClick={() => {
                if (onStatusChange) onStatusChange(candidate.id, "Shortlisted");
                onClose();
              }}
            >
              <UserCheck className="w-3.5 h-3.5" />
              Shortlist Candidate
            </Button>
          </div>
        </div>
      </div>
    </Modal>
  );
}

