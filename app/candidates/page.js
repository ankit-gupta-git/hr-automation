"use client";

import React, { useState, useEffect, useRef, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import {
  Users,
  Search,
  Filter,
  Mail,
  Eye,
  Trash2,
  Sparkles,
  UserCheck,
  Building,
  MapPin,
  Calendar,
} from "lucide-react";
import { useAppStore } from "@/lib/store/useAppStore";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { CandidateProfileDrawer } from "@/components/candidates/CandidateProfileDrawer";
import { formatDate } from "@/lib/utils";
import { animatePageIn } from "@/lib/animations";

function CandidatesPageContent() {
  const containerRef = useRef(null);
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialCandId = searchParams.get("id");

  const {
    candidates,
    jobs,
    deleteCandidate,
    updateCandidateStatus,
    setSelectedJobId,
  } = useAppStore();

  const [search, setSearch] = useState("");
  const [selectedJob, setSelectedJob] = useState("all");
  const [selectedStatus, setSelectedStatus] = useState("all");
  const [activeProfileId, setActiveProfileId] = useState(initialCandId || null);

  useEffect(() => {
    animatePageIn(containerRef.current);
  }, []);

  useEffect(() => {
    if (initialCandId) {
      setActiveProfileId(initialCandId);
    }
  }, [initialCandId]);

  const filteredCandidates = candidates.filter((c) => {
    const matchesSearch =
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.email.toLowerCase().includes(search.toLowerCase()) ||
      c.currentCompany?.toLowerCase().includes(search.toLowerCase()) ||
      c.currentRole?.toLowerCase().includes(search.toLowerCase()) ||
      c.skills?.some((s) => s.toLowerCase().includes(search.toLowerCase()));

    const matchesJob = selectedJob === "all" || c.jobId === selectedJob;
    const matchesStatus =
      selectedStatus === "all" || c.status === selectedStatus;

    return matchesSearch && matchesJob && matchesStatus;
  });

  return (
    <div ref={containerRef} className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-surface-border">
        <div>
          <h1 className="text-xl font-bold text-charcoal-900 tracking-tight">
            Candidates Directory
          </h1>
          <p className="text-xs text-charcoal-500 mt-0.5">
            Master talent repository with skill profiles, work history, and pipeline stages.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => router.push("/resumes")}
          >
            Upload More Resumes
          </Button>
          <Button
            variant="primary"
            size="sm"
            onClick={() => router.push("/screening")}
          >
            <Sparkles className="w-3.5 h-3.5" />
            AI Screening Workspace
          </Button>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-surface p-3 rounded-lg border border-surface-border shadow-subtle">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-charcoal-400 absolute left-3 top-2.5" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search candidates by name, company, skill..."
            className="w-full pl-9 pr-3 py-1.5 text-xs bg-background-subtle border border-surface-border rounded text-charcoal-900 placeholder:text-charcoal-400 focus:outline-none focus:ring-1 focus:ring-sage-700"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto flex-wrap">
          <select
            value={selectedJob}
            onChange={(e) => setSelectedJob(e.target.value)}
            className="h-8 px-2.5 text-xs bg-surface border border-surface-border text-charcoal-800 rounded focus:outline-none focus:ring-1 focus:ring-sage-700"
          >
            <option value="all">All Job Requisitions</option>
            {jobs.map((j) => (
              <option key={j.id} value={j.id}>
                {j.title}
              </option>
            ))}
          </select>

          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="h-8 px-2.5 text-xs bg-surface border border-surface-border text-charcoal-800 rounded focus:outline-none focus:ring-1 focus:ring-sage-700"
          >
            <option value="all">All Stages</option>
            <option value="Applied">Applied</option>
            <option value="Screening">Screening</option>
            <option value="Shortlisted">Shortlisted</option>
            <option value="Interview">Interview</option>
            <option value="Offered">Offered</option>
            <option value="Rejected">Rejected</option>
          </select>
        </div>
      </div>

      {/* Candidates Table */}
      <div className="bg-surface border border-surface-border rounded-lg shadow-subtle overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-surface-border bg-background-subtle/60 text-[11px] font-mono uppercase text-charcoal-500">
                <th className="py-2.5 px-4 font-semibold">Candidate</th>
                <th className="py-2.5 px-4 font-semibold">Target Opening</th>
                <th className="py-2.5 px-4 font-semibold">Current Organization</th>
                <th className="py-2.5 px-3 font-semibold">Experience</th>
                <th className="py-2.5 px-3 font-semibold text-center">AI Match</th>
                <th className="py-2.5 px-3 font-semibold">Pipeline Stage</th>
                <th className="py-2.5 px-3 font-semibold">Applied Date</th>
                <th className="py-2.5 px-4 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-border text-xs">
              {filteredCandidates.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-charcoal-400">
                    No candidates found matching the selected filters.
                  </td>
                </tr>
              ) : (
                filteredCandidates.map((cand) => {
                  const job = jobs.find((j) => j.id === cand.jobId);
                  const score = cand.matchScore || 0;

                  return (
                    <tr
                      key={cand.id}
                      onClick={() => setActiveProfileId(cand.id)}
                      className="hover:bg-background-subtle/50 transition-colors group cursor-pointer"
                    >
                      {/* Name & Contact */}
                      <td className="py-3 px-4">
                        <div className="font-semibold text-charcoal-900 group-hover:text-sage-800 transition-colors">
                          {cand.name}
                        </div>
                        <div className="text-[11px] text-charcoal-400 truncate max-w-[200px]">
                          {cand.email}
                        </div>
                      </td>

                      {/* Target Job */}
                      <td className="py-3 px-4">
                        <span className="font-medium text-charcoal-800">
                          {job ? job.title : "Unassigned"}
                        </span>
                        <span className="text-[11px] text-charcoal-400 block">
                          {job?.department}
                        </span>
                      </td>

                      {/* Current Role & Company */}
                      <td className="py-3 px-4">
                        <div className="text-charcoal-800 font-medium">
                          {cand.currentRole}
                        </div>
                        <div className="text-[11px] text-charcoal-500">
                          {cand.currentCompany}
                        </div>
                      </td>

                      {/* Experience */}
                      <td className="py-3 px-3 font-mono text-charcoal-700">
                        {cand.yearsOfExperience} yrs
                      </td>

                      {/* Match Score */}
                      <td className="py-3 px-3 text-center">
                        <span
                          className={`font-mono font-bold text-xs px-2 py-0.5 rounded ${
                            score >= 88
                              ? "bg-sage-100 text-sage-900"
                              : score >= 75
                              ? "bg-sage-50 text-sage-800"
                              : score >= 65
                              ? "bg-amber-subtle text-amber-DEFAULT"
                              : "bg-rose-subtle text-rose-DEFAULT"
                          }`}
                        >
                          {score}%
                        </span>
                      </td>

                      {/* Stage status */}
                      <td className="py-3 px-3">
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
                      </td>

                      {/* Date */}
                      <td className="py-3 px-3 font-mono text-charcoal-400 text-[11px]">
                        {formatDate(cand.uploadedAt)}
                      </td>

                      {/* Actions */}
                      <td
                        className="py-3 px-4 text-right"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <div className="flex items-center justify-end gap-1.5">
                          <Button
                            variant="outline"
                            size="xs"
                            onClick={() =>
                              router.push(
                                `/communications?candidateId=${cand.id}`
                              )
                            }
                            title="Compose simulated email"
                          >
                            <Mail className="w-3 h-3" />
                          </Button>

                          <button
                            onClick={() => {
                              if (
                                confirm(
                                  `Delete candidate "${cand.name}" from platform?`
                                )
                              ) {
                                deleteCandidate(cand.id);
                              }
                            }}
                            className="p-1 rounded text-charcoal-400 hover:text-rose-DEFAULT hover:bg-rose-subtle transition-colors"
                            title="Delete Candidate"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Candidate Profile Drawer */}
      <CandidateProfileDrawer
        candidateId={activeProfileId}
        isOpen={Boolean(activeProfileId)}
        onClose={() => setActiveProfileId(null)}
        onOpenEmailModal={(cand) => {
          setActiveProfileId(null);
          router.push(`/communications?candidateId=${cand.id}`);
        }}
      />
    </div>
  );
}

export default function CandidatesDirectoryPage() {
  return (
    <Suspense fallback={<div className="p-8 text-xs text-charcoal-400 font-mono">Loading candidates directory...</div>}>
      <CandidatesPageContent />
    </Suspense>
  );
}
