"use client";

import React from "react";
import Link from "next/link";
import {
  MapPin,
  Briefcase,
  IndianRupee,
  GraduationCap,
  Sparkles,
  Users,
  Edit2,
  Trash2,
  CheckCircle,
} from "lucide-react";
import { useAppStore } from "@/lib/store/useAppStore";
import { Drawer } from "@/components/ui/Drawer";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { formatINR, formatDate } from "@/lib/utils";

export function JobDetailDrawer({
  jobId,
  isOpen,
  onClose,
  onEdit,
  onCandidateSelect,
}) {
  const { jobs, candidates, deleteJob, setSelectedJobId } = useAppStore();

  const job = jobs.find((j) => j.id === jobId);
  if (!job) return null;

  const jobCandidates = candidates.filter((c) => c.jobId === job.id);
  const shortlisted = jobCandidates.filter(
    (c) => c.status === "Shortlisted" || c.status === "Interview" || c.status === "Offered"
  );

  return (
    <Drawer
      isOpen={isOpen}
      onClose={onClose}
      title={job.title}
      subtitle={`${job.department} • Created ${formatDate(job.createdAt)}`}
      width="max-w-3xl"
      footer={
        <div className="flex items-center justify-between">
          <Button
            variant="danger"
            size="sm"
            onClick={() => {
              if (confirm(`Are you sure you want to delete "${job.title}"?`)) {
                deleteJob(job.id);
                onClose();
              }
            }}
          >
            <Trash2 className="w-3.5 h-3.5" />
            Delete Requisition
          </Button>

          <div className="flex items-center gap-2">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => {
                onEdit(job);
              }}
            >
              <Edit2 className="w-3.5 h-3.5" />
              Edit Job
            </Button>
            <Link
              href={`/screening?jobId=${job.id}`}
              onClick={() => {
                setSelectedJobId(job.id);
                onClose();
              }}
            >
              <Button variant="primary" size="sm">
                <Sparkles className="w-3.5 h-3.5" />
                Launch AI Screening ({jobCandidates.length})
              </Button>
            </Link>
          </div>
        </div>
      }
    >
      <div className="space-y-6">
        {/* Key Metrics Banner */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-4 bg-background-subtle rounded-lg border border-surface-border">
          <div>
            <span className="text-[11px] text-charcoal-400 font-medium block">
              Compensation (INR)
            </span>
            <span className="text-sm font-semibold font-mono text-charcoal-900 mt-0.5 block">
              {formatINR(job.salaryMin)} – {formatINR(job.salaryMax)}
            </span>
          </div>

          <div>
            <span className="text-[11px] text-charcoal-400 font-medium block">
              Experience Level
            </span>
            <span className="text-sm font-semibold text-charcoal-900 mt-0.5 block">
              {job.experienceMin} – {job.experienceMax} Yrs
            </span>
          </div>

          <div>
            <span className="text-[11px] text-charcoal-400 font-medium block">
              Location & Model
            </span>
            <span className="text-sm font-semibold text-charcoal-900 mt-0.5 block truncate">
              {job.workplaceType}
            </span>
          </div>

          <div>
            <span className="text-[11px] text-charcoal-400 font-medium block">
              Vacancies / Status
            </span>
            <div className="flex items-center gap-1.5 mt-0.5">
              <span className="text-sm font-semibold font-mono text-charcoal-900">
                {job.vacancies} open
              </span>
              <Badge
                variant={job.status === "Active" ? "sage" : "neutral"}
                size="sm"
              >
                {job.status}
              </Badge>
            </div>
          </div>
        </div>

        {/* Education & Location */}
        <div className="space-y-2 text-xs">
          <div className="flex items-start gap-2">
            <GraduationCap className="w-4 h-4 text-charcoal-400 shrink-0 mt-0.5" />
            <div>
              <span className="font-semibold text-charcoal-700">Education: </span>
              <span className="text-charcoal-600">{job.education}</span>
            </div>
          </div>
          <div className="flex items-start gap-2">
            <MapPin className="w-4 h-4 text-charcoal-400 shrink-0 mt-0.5" />
            <div>
              <span className="font-semibold text-charcoal-700">Office: </span>
              <span className="text-charcoal-600">{job.location}</span>
            </div>
          </div>
        </div>

        {/* Skill Sets */}
        <div className="space-y-3">
          <div>
            <h4 className="text-xs font-semibold text-charcoal-900 mb-1.5 uppercase font-mono tracking-wider">
              Required Core Skills ({job.requiredSkills?.length || 0})
            </h4>
            <div className="flex flex-wrap gap-1.5">
              {job.requiredSkills?.map((skill, idx) => (
                <Badge key={idx} variant="sage" size="md">
                  {skill}
                </Badge>
              ))}
            </div>
          </div>

          {job.optionalSkills?.length > 0 && (
            <div>
              <h4 className="text-xs font-semibold text-charcoal-500 mb-1.5 uppercase font-mono tracking-wider">
                Preferred / Nice-to-Have Skills
              </h4>
              <div className="flex flex-wrap gap-1.5">
                {job.optionalSkills.map((skill, idx) => (
                  <Badge key={idx} variant="outline" size="md">
                    {skill}
                  </Badge>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Description & Responsibilities */}
        <div className="space-y-3">
          <h4 className="text-xs font-semibold text-charcoal-900 uppercase font-mono tracking-wider">
            Job Overview
          </h4>
          <p className="text-xs text-charcoal-700 leading-relaxed bg-surface border border-surface-border p-3.5 rounded">
            {job.description}
          </p>

          {job.responsibilities?.length > 0 && (
            <div>
              <h4 className="text-xs font-semibold text-charcoal-900 mb-2 uppercase font-mono tracking-wider">
                Key Responsibilities
              </h4>
              <ul className="list-disc list-inside space-y-1.5 text-xs text-charcoal-700">
                {job.responsibilities.map((resp, idx) => (
                  <li key={idx} className="leading-relaxed">
                    {resp}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* Attached Applicants Table */}
        <div className="space-y-3 pt-2">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-semibold text-charcoal-900 uppercase font-mono tracking-wider flex items-center gap-1.5">
              <Users className="w-3.5 h-3.5 text-sage-700" />
              Applied Candidates ({jobCandidates.length})
            </h4>
            <span className="text-[11px] text-charcoal-500 font-mono">
              {shortlisted.length} Shortlisted
            </span>
          </div>

          {jobCandidates.length === 0 ? (
            <p className="text-xs text-charcoal-400 p-4 text-center bg-background-subtle rounded border border-surface-border">
              No resumes mapped to this opening yet. Upload candidates or run screening.
            </p>
          ) : (
            <div className="border border-surface-border rounded divide-y divide-surface-border overflow-hidden">
              {jobCandidates.map((cand) => (
                <div
                  key={cand.id}
                  onClick={() => {
                    onClose();
                    if (onCandidateSelect) onCandidateSelect(cand.id);
                  }}
                  className="p-3 flex items-center justify-between hover:bg-background-subtle cursor-pointer transition-colors"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-semibold text-charcoal-900">
                        {cand.name}
                      </span>
                      <Badge
                        variant={
                          cand.status === "Shortlisted"
                            ? "sage"
                            : cand.status === "Interview"
                            ? "sage"
                            : cand.status === "Offered"
                            ? "sky"
                            : cand.status === "Rejected"
                            ? "rose"
                            : "neutral"
                        }
                        size="sm"
                      >
                        {cand.status}
                      </Badge>
                    </div>
                    <span className="text-[11px] text-charcoal-500">
                      {cand.currentRole} • {cand.yearsOfExperience} yrs exp
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono font-semibold text-sage-800">
                      {cand.matchScore}%
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </Drawer>
  );
}

