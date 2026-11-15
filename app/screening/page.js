"use client";

import React, { useState, useEffect, useRef, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import {
  Sparkles,
  Sliders,
  Filter,
  Search,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
  Users,
  UserCheck,
  UserX,
  Eye,
  Mail,
  ChevronDown,
  RefreshCw,
  ArrowUpDown,
} from "lucide-react";
import { useAppStore } from "@/lib/store/useAppStore";
import { screenCandidate } from "@/lib/screening/screeningEngine";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { WeightsConfigModal } from "@/components/screening/WeightsConfigModal";
import { MatchExplanationModal } from "@/components/screening/MatchExplanationModal";
import { CandidateProfileDrawer } from "@/components/candidates/CandidateProfileDrawer";
import { animatePageIn } from "@/lib/animations";

function ScreeningPageContent() {
  const containerRef = useRef(null);
  const router = useRouter();
  const searchParams = useSearchParams();
  const queryJobId = searchParams.get("jobId");

  const {
    jobs,
    candidates,
    selectedJobId,
    setSelectedJobId,
    weights,
    updateWeights,
    updateCandidateStatus,
    bulkUpdateCandidateStatus,
    updateCandidate,
  } = useAppStore();

  const [activeJobId, setActiveJobId] = useState(
    queryJobId || selectedJobId || (jobs[0]?.id || "")
  );

  const [search, setSearch] = useState("");
  const [minScoreFilter, setMinScoreFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [expFilter, setExpFilter] = useState("all");

  const [selectedCandidateIds, setSelectedCandidateIds] = useState([]);
  const [isWeightsModalOpen, setIsWeightsModalOpen] = useState(false);

  const [activeExplanationCandidate, setActiveExplanationCandidate] = useState(null);
  const [activeProfileCandidateId, setActiveProfileCandidateId] = useState(null);

  const [isRecalculating, setIsRecalculating] = useState(false);

  useEffect(() => {
    animatePageIn(containerRef.current);
  }, []);

  useEffect(() => {
    if (queryJobId) {
      setActiveJobId(queryJobId);
      setSelectedJobId(queryJobId);
    }
  }, [queryJobId, setSelectedJobId]);

  const activeJob = jobs.find((j) => j.id === activeJobId) || jobs[0];

  // Candidates for this job
  const jobCandidates = candidates.filter((c) => c.jobId === activeJob?.id);

  // Recalculate match scores based on current weights
  const handleRecalculateScores = (newWeights = weights) => {
    setIsRecalculating(true);
    setTimeout(() => {
      jobCandidates.forEach((cand) => {
        const result = screenCandidate(cand, activeJob, newWeights);
        if (result) {
          updateCandidate(cand.id, {
            matchScore: result.matchScore,
            recommendation: result.recommendation,
            matchedSkills: result.matchedSkills,
            missingSkills: result.missingSkills,
            scoreBreakdown: result.scoreBreakdown,
            rationale: result.rationale,
          });
        }
      });
      setIsRecalculating(false);
    }, 400);
  };

  // Filtered & ranked candidates
  const filteredCandidates = jobCandidates
    .filter((c) => {
      const matchesSearch =
        c.name.toLowerCase().includes(search.toLowerCase()) ||
        c.currentCompany?.toLowerCase().includes(search.toLowerCase()) ||
        c.skills?.some((s) => s.toLowerCase().includes(search.toLowerCase()));

      let matchesScore = true;
      if (minScoreFilter === "90") matchesScore = (c.matchScore || 0) >= 90;
      else if (minScoreFilter === "80") matchesScore = (c.matchScore || 0) >= 80;
      else if (minScoreFilter === "70") matchesScore = (c.matchScore || 0) >= 70;

      let matchesStatus = true;
      if (statusFilter !== "all") matchesStatus = c.status === statusFilter;

      let matchesExp = true;
      const exp = c.yearsOfExperience || 0;
      if (expFilter === "lt3") matchesExp = exp < 3;
      else if (expFilter === "3to5") matchesExp = exp >= 3 && exp <= 5;
      else if (expFilter === "5to8") matchesExp = exp > 5 && exp <= 8;
      else if (expFilter === "gt8") matchesExp = exp > 8;

      return matchesSearch && matchesScore && matchesStatus && matchesExp;
    })
    .sort((a, b) => (b.matchScore || 0) - (a.matchScore || 0));

  // Selection handlers
  const handleSelectAll = (e) => {
    if (e.target.checked) {
      setSelectedCandidateIds(filteredCandidates.map((c) => c.id));
    } else {
      setSelectedCandidateIds([]);
    }
  };

  const handleToggleSelect = (id) => {
    setSelectedCandidateIds((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    );
  };

  const handleBulkAction = (newStatus) => {
    bulkUpdateCandidateStatus(selectedCandidateIds, newStatus);
    setSelectedCandidateIds([]);
  };

  return (
    <div ref={containerRef} className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-surface-border">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold text-charcoal-900 tracking-tight">
              AI Resume Screening Workspace
            </h1>
            <Badge variant="sage" size="sm">
              Flagship Engine
            </Badge>
          </div>
          <p className="text-xs text-charcoal-500 mt-0.5">
            Deterministic weighted matching, verified competency checks, and ranking.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => setIsWeightsModalOpen(true)}
          >
            <Sliders className="w-3.5 h-3.5" />
            Scoring Weights ({weights.skillsWeight}/{weights.experienceWeight}/{weights.domainWeight}/{weights.educationWeight})
          </Button>

          <Button
            variant="primary"
            size="sm"
            isLoading={isRecalculating}
            onClick={() => handleRecalculateScores()}
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Re-score All
          </Button>
        </div>
      </div>

      {/* Target Job Selector & Criteria Overview Banner */}
      <div className="p-4 bg-surface border border-surface-border rounded-lg shadow-subtle flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex-1 min-w-0">
          <label className="block text-[11px] font-semibold text-charcoal-500 uppercase font-mono mb-1">
            Active Job Requisition
          </label>
          <div className="flex items-center gap-3">
            <select
              value={activeJobId}
              onChange={(e) => {
                setActiveJobId(e.target.value);
                setSelectedJobId(e.target.value);
              }}
              className="h-9 px-3 text-sm font-semibold bg-background-subtle border border-surface-border text-charcoal-900 rounded focus:outline-none focus:ring-1 focus:ring-sage-700 max-w-md"
            >
              {jobs.map((job) => (
                <option key={job.id} value={job.id}>
                  {job.title} ({job.department})
                </option>
              ))}
            </select>
          </div>

          {activeJob && (
            <div className="flex items-center gap-2 mt-2 flex-wrap text-xs text-charcoal-600">
              <span className="font-semibold text-charcoal-800">Must-Have Skills:</span>
              {activeJob.requiredSkills?.map((s, idx) => (
                <span
                  key={idx}
                  className="px-2 py-0.5 rounded bg-sage-50 text-sage-800 border border-sage-200 text-[11px] font-medium"
                >
                  {s}
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Screening Stats Pill */}
        <div className="flex items-center gap-4 text-xs font-mono shrink-0 pt-2 md:pt-0 border-t md:border-t-0 md:border-l border-surface-border md:pl-5">
          <div>
            <span className="text-[10px] text-charcoal-400 block uppercase">
              Screened
            </span>
            <span className="text-base font-bold text-charcoal-900">
              {jobCandidates.length}
            </span>
          </div>
          <div>
            <span className="text-[10px] text-charcoal-400 block uppercase">
              Qualified (&gt;=70%)
            </span>
            <span className="text-base font-bold text-sage-800">
              {jobCandidates.filter((c) => (c.matchScore || 0) >= 70).length}
            </span>
          </div>
        </div>
      </div>

      {/* Filters & Bulk Action Toolbar */}
      <div className="space-y-3">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-surface p-3 rounded-lg border border-surface-border shadow-subtle">
          {/* Search */}
          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 text-charcoal-400 absolute left-3 top-2.5" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search candidate, skill, role..."
              className="w-full pl-9 pr-3 py-1.5 text-xs bg-background-subtle border border-surface-border rounded text-charcoal-900 placeholder:text-charcoal-400 focus:outline-none focus:ring-1 focus:ring-sage-700"
            />
          </div>

          {/* Filters */}
          <div className="flex items-center gap-2 w-full sm:w-auto flex-wrap">
            <select
              value={minScoreFilter}
              onChange={(e) => setMinScoreFilter(e.target.value)}
              className="h-8 px-2 text-xs bg-surface border border-surface-border text-charcoal-800 rounded focus:outline-none focus:ring-1 focus:ring-sage-700"
            >
              <option value="all">All Match Scores</option>
              <option value="90">90%+ (Top Match)</option>
              <option value="80">80%+ (High Match)</option>
              <option value="70">70%+ (Passing)</option>
            </select>

            <select
              value={expFilter}
              onChange={(e) => setExpFilter(e.target.value)}
              className="h-8 px-2 text-xs bg-surface border border-surface-border text-charcoal-800 rounded focus:outline-none focus:ring-1 focus:ring-sage-700"
            >
              <option value="all">All Experience</option>
              <option value="lt3">&lt; 3 Years</option>
              <option value="3to5">3 - 5 Years</option>
              <option value="5to8">5 - 8 Years</option>
              <option value="gt8">&gt; 8 Years</option>
            </select>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="h-8 px-2 text-xs bg-surface border border-surface-border text-charcoal-800 rounded focus:outline-none focus:ring-1 focus:ring-sage-700"
            >
              <option value="all">All Statuses</option>
              <option value="Applied">Applied</option>
              <option value="Screening">Screening</option>
              <option value="Shortlisted">Shortlisted</option>
              <option value="Interview">Interview</option>
              <option value="Offered">Offered</option>
              <option value="Rejected">Rejected</option>
            </select>
          </div>
        </div>

        {/* Bulk Action Bar (Visible when candidates are selected) */}
        {selectedCandidateIds.length > 0 && (
          <div className="p-2.5 bg-sage-50 border border-sage-200 rounded-lg flex items-center justify-between text-xs animate-fadeIn">
            <span className="font-semibold text-sage-900 font-mono">
              {selectedCandidateIds.length} candidate(s) selected
            </span>

            <div className="flex items-center gap-2">
              <Button
                variant="primary"
                size="xs"
                onClick={() => handleBulkAction("Shortlisted")}
              >
                <UserCheck className="w-3 h-3" />
                Bulk Shortlist
              </Button>

              <Button
                variant="secondary"
                size="xs"
                onClick={() => handleBulkAction("Interview")}
              >
                Move to Interview
              </Button>

              <Button
                variant="danger"
                size="xs"
                onClick={() => handleBulkAction("Rejected")}
              >
                <UserX className="w-3 h-3" />
                Bulk Reject
              </Button>
            </div>
          </div>
        )}
      </div>

      {/* Flagship Screening Candidates Ranking Table */}
      <div className="bg-surface border border-surface-border rounded-lg shadow-subtle overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-surface-border bg-background-subtle/60 text-[11px] font-mono uppercase text-charcoal-500">
                <th className="py-2.5 px-3 w-8">
                  <input
                    type="checkbox"
                    checked={
                      filteredCandidates.length > 0 &&
                      selectedCandidateIds.length === filteredCandidates.length
                    }
                    onChange={handleSelectAll}
                    className="accent-sage-700 rounded cursor-pointer"
                  />
                </th>
                <th className="py-2.5 px-3 w-10 font-semibold text-center">Rank</th>
                <th className="py-2.5 px-4 font-semibold">Candidate Profile</th>
                <th className="py-2.5 px-4 font-semibold">Verified Skills</th>
                <th className="py-2.5 px-3 font-semibold">Experience</th>
                <th className="py-2.5 px-3 font-semibold">Location</th>
                <th className="py-2.5 px-3 font-semibold text-center">Match Score</th>
                <th className="py-2.5 px-3 font-semibold">Recommendation</th>
                <th className="py-2.5 px-4 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-border text-xs">
              {filteredCandidates.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-12 text-center text-charcoal-400">
                    No candidates found matching the current filters.
                  </td>
                </tr>
              ) : (
                filteredCandidates.map((cand, idx) => {
                  const isSelected = selectedCandidateIds.includes(cand.id);
                  const score = cand.matchScore || 0;
                  const matchedSkills = cand.matchedSkills || [];

                  return (
                    <tr
                      key={cand.id}
                      className={`hover:bg-background-subtle/50 transition-colors group ${
                        isSelected ? "bg-sage-50/40" : ""
                      }`}
                    >
                      {/* Checkbox */}
                      <td className="py-3 px-3">
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => handleToggleSelect(cand.id)}
                          className="accent-sage-700 rounded cursor-pointer"
                        />
                      </td>

                      {/* Rank */}
                      <td className="py-3 px-3 text-center">
                        <span
                          className={`font-mono font-bold text-xs ${
                            idx === 0
                              ? "text-sage-800 bg-sage-100 px-1.5 py-0.5 rounded"
                              : idx < 3
                              ? "text-charcoal-900"
                              : "text-charcoal-400"
                          }`}
                        >
                          #{idx + 1}
                        </span>
                      </td>

                      {/* Candidate Name & Current Role */}
                      <td className="py-3 px-4">
                        <div
                          onClick={() => setActiveProfileCandidateId(cand.id)}
                          className="font-bold text-charcoal-900 hover:text-sage-800 cursor-pointer transition-colors"
                        >
                          {cand.name}
                        </div>
                        <div className="text-[11px] text-charcoal-500 mt-0.5">
                          {cand.currentRole} • {cand.currentCompany}
                        </div>
                      </td>

                      {/* Skills match preview */}
                      <td className="py-3 px-4 max-w-[260px]">
                        <div className="flex flex-wrap gap-1">
                          {matchedSkills.slice(0, 3).map((skill, sIdx) => (
                            <Badge key={sIdx} variant="sage" size="sm">
                              {skill}
                            </Badge>
                          ))}
                          {matchedSkills.length > 3 && (
                            <span className="text-[10px] text-charcoal-400 font-mono self-center">
                              +{matchedSkills.length - 3} more
                            </span>
                          )}
                          {cand.missingSkills?.length > 0 && (
                            <span className="text-[10px] text-amber-DEFAULT font-mono self-center" title={`Missing: ${cand.missingSkills.join(", ")}`}>
                              ({cand.missingSkills.length} missing)
                            </span>
                          )}
                        </div>
                      </td>

                      {/* Experience */}
                      <td className="py-3 px-3 font-mono text-charcoal-800">
                        {cand.yearsOfExperience} yrs
                      </td>

                      {/* Location */}
                      <td className="py-3 px-3 text-charcoal-600 truncate max-w-[120px]">
                        {cand.location?.split(",")[0] || "—"}
                      </td>

                      {/* Match Score */}
                      <td className="py-3 px-3 text-center">
                        <div className="inline-flex items-center gap-1.5">
                          <span
                            className={`font-mono font-bold text-sm px-2 py-0.5 rounded ${
                              score >= 88
                                ? "bg-sage-100 text-sage-900 border border-sage-300"
                                : score >= 75
                                ? "bg-sage-50 text-sage-800 border border-sage-200"
                                : score >= 65
                                ? "bg-amber-subtle text-amber-DEFAULT border border-amber-border"
                                : "bg-rose-subtle text-rose-DEFAULT border border-rose-border"
                            }`}
                          >
                            {score}%
                          </span>
                        </div>
                      </td>

                      {/* Recommendation */}
                      <td className="py-3 px-3">
                        <Badge
                          variant={
                            cand.recommendation === "Strong Hire"
                              ? "sage"
                              : cand.recommendation === "Hire"
                              ? "sage"
                              : cand.recommendation === "Potential Hire"
                              ? "amber"
                              : "rose"
                          }
                          size="sm"
                        >
                          {cand.recommendation}
                        </Badge>
                      </td>

                      {/* Actions */}
                      <td className="py-3 px-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <Button
                            variant="secondary"
                            size="xs"
                            onClick={() => setActiveExplanationCandidate(cand)}
                            title="View AI match explanation & skill analysis"
                          >
                            <Sparkles className="w-3 h-3 text-sage-700" />
                            Why Match?
                          </Button>

                          <Button
                            variant="outline"
                            size="xs"
                            onClick={() => setActiveProfileCandidateId(cand.id)}
                            title="View full candidate profile"
                          >
                            <Eye className="w-3 h-3" />
                          </Button>

                          {cand.status !== "Shortlisted" ? (
                            <Button
                              variant="sageSubtle"
                              size="xs"
                              onClick={() =>
                                updateCandidateStatus(cand.id, "Shortlisted")
                              }
                            >
                              Shortlist
                            </Button>
                          ) : (
                            <Badge variant="sage" size="sm">
                              Shortlisted
                            </Badge>
                          )}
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

      {/* Match Explanation Modal */}
      <MatchExplanationModal
        isOpen={Boolean(activeExplanationCandidate)}
        onClose={() => setActiveExplanationCandidate(null)}
        candidate={activeExplanationCandidate}
        job={activeJob}
        onStatusChange={(candidateId, newStatus) => {
          updateCandidateStatus(candidateId, newStatus);
        }}
      />

      {/* Candidate Profile Drawer */}
      <CandidateProfileDrawer
        candidateId={activeProfileCandidateId}
        isOpen={Boolean(activeProfileCandidateId)}
        onClose={() => setActiveProfileCandidateId(null)}
        onOpenEmailModal={(cand) => {
          router.push(`/communications?candidateId=${cand.id}`);
        }}
      />

      {/* Scoring Weights Modal */}
      <WeightsConfigModal
        isOpen={isWeightsModalOpen}
        onClose={() => setIsWeightsModalOpen(false)}
        currentWeights={weights}
        onSave={(newWeights) => {
          updateWeights(newWeights);
          handleRecalculateScores(newWeights);
        }}
      />
    </div>
  );
}

export default function ScreeningPage() {
  return (
    <Suspense fallback={<div className="p-8 text-xs text-charcoal-400 font-mono">Loading screening workspace...</div>}>
      <ScreeningPageContent />
    </Suspense>
  );
}
