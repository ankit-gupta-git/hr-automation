"use client";

import React, { useState, useEffect, useRef, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import {
  Briefcase,
  Plus,
  Search,
  Filter,
  Sparkles,
  MapPin,
  MoreVertical,
  Edit2,
  Trash2,
  Users,
} from "lucide-react";
import { useAppStore } from "@/lib/store/useAppStore";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Input } from "@/components/ui/Input";
import { JobFormModal } from "@/components/jobs/JobFormModal";
import { JobDetailDrawer } from "@/components/jobs/JobDetailDrawer";
import { formatINR, formatDate } from "@/lib/utils";
import { animatePageIn } from "@/lib/animations";

function JobsPageContent() {
  const containerRef = useRef(null);
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialJobId = searchParams.get("id");

  const { jobs, candidates, addJob, updateJob, deleteJob, setSelectedJobId } =
    useAppStore();

  const [search, setSearch] = useState("");
  const [selectedDept, setSelectedDept] = useState("All");
  const [selectedStatus, setSelectedStatus] = useState("All");

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingJob, setEditingJob] = useState(null);

  const [activeDrawerJobId, setActiveDrawerJobId] = useState(initialJobId || null);

  useEffect(() => {
    animatePageIn(containerRef.current);
  }, []);

  useEffect(() => {
    if (initialJobId) {
      setActiveDrawerJobId(initialJobId);
    }
  }, [initialJobId]);

  // Departments list
  const departments = ["All", ...Array.from(new Set(jobs.map((j) => j.department)))];

  // Filtered jobs
  const filteredJobs = jobs.filter((job) => {
    const matchesSearch =
      job.title.toLowerCase().includes(search.toLowerCase()) ||
      job.location.toLowerCase().includes(search.toLowerCase()) ||
      job.requiredSkills?.some((s) => s.toLowerCase().includes(search.toLowerCase()));

    const matchesDept = selectedDept === "All" || job.department === selectedDept;
    const matchesStatus =
      selectedStatus === "All" || job.status === selectedStatus;

    return matchesSearch && matchesDept && matchesStatus;
  });

  const handleCreateOrEditSubmit = (data) => {
    if (editingJob) {
      updateJob(editingJob.id, data);
    } else {
      addJob(data);
    }
    setEditingJob(null);
  };

  return (
    <div ref={containerRef} className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-surface-border">
        <div>
          <h1 className="text-xl font-bold text-charcoal-900 tracking-tight">
            Job Requisitions
          </h1>
          <p className="text-xs text-charcoal-500 mt-0.5">
            Configure hiring criteria, experience levels, and competencies for screening.
          </p>
        </div>

        <Button
          variant="primary"
          size="sm"
          onClick={() => {
            setEditingJob(null);
            setIsFormOpen(true);
          }}
        >
          <Plus className="w-3.5 h-3.5" />
          Create Job Requirement
        </Button>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-surface p-3 rounded-lg border border-surface-border shadow-subtle">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-charcoal-400 absolute left-3 top-2.5" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter by title, stack, location..."
            className="w-full pl-9 pr-3 py-1.5 text-xs bg-background-subtle border border-surface-border rounded text-charcoal-900 placeholder:text-charcoal-400 focus:outline-none focus:ring-1 focus:ring-sage-700"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          {/* Department Select */}
          <select
            value={selectedDept}
            onChange={(e) => setSelectedDept(e.target.value)}
            className="h-8 px-2.5 text-xs bg-surface border border-surface-border text-charcoal-800 rounded focus:outline-none focus:ring-1 focus:ring-sage-700"
          >
            {departments.map((d) => (
              <option key={d} value={d}>
                {d === "All" ? "All Departments" : d}
              </option>
            ))}
          </select>

          {/* Status Select */}
          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="h-8 px-2.5 text-xs bg-surface border border-surface-border text-charcoal-800 rounded focus:outline-none focus:ring-1 focus:ring-sage-700"
          >
            <option value="All">All Statuses</option>
            <option value="Active">Active</option>
            <option value="Draft">Draft</option>
            <option value="Closed">Closed</option>
          </select>
        </div>
      </div>

      {/* Job Requisitions Table */}
      <div className="bg-surface border border-surface-border rounded-lg shadow-subtle overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-surface-border bg-background-subtle/60 text-[11px] font-mono uppercase text-charcoal-500">
                <th className="py-2.5 px-4 font-semibold">Position & Department</th>
                <th className="py-2.5 px-4 font-semibold">Location</th>
                <th className="py-2.5 px-4 font-semibold">Experience</th>
                <th className="py-2.5 px-4 font-semibold">Compensation (INR)</th>
                <th className="py-2.5 px-4 font-semibold text-center">Vacancies</th>
                <th className="py-2.5 px-4 font-semibold text-center">Candidates</th>
                <th className="py-2.5 px-4 font-semibold">Status</th>
                <th className="py-2.5 px-4 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-border text-xs">
              {filteredJobs.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-charcoal-400">
                    No job requirements found matching your search criteria.
                  </td>
                </tr>
              ) : (
                filteredJobs.map((job) => {
                  const jobCandidates = candidates.filter(
                    (c) => c.jobId === job.id
                  );
                  const shortlistedCount = jobCandidates.filter(
                    (c) =>
                      c.status === "Shortlisted" ||
                      c.status === "Interview" ||
                      c.status === "Offered"
                  ).length;

                  return (
                    <tr
                      key={job.id}
                      className="hover:bg-background-subtle/50 transition-colors group cursor-pointer"
                      onClick={() => setActiveDrawerJobId(job.id)}
                    >
                      {/* Title & Department */}
                      <td className="py-3 px-4">
                        <div className="font-semibold text-charcoal-900 group-hover:text-sage-800 transition-colors">
                          {job.title}
                        </div>
                        <div className="text-[11px] text-charcoal-500 mt-0.5">
                          {job.department}
                        </div>
                      </td>

                      {/* Location & Model */}
                      <td className="py-3 px-4">
                        <div className="text-charcoal-700">{job.workplaceType}</div>
                        <div className="text-[11px] text-charcoal-400 truncate max-w-[140px]">
                          {job.location}
                        </div>
                      </td>

                      {/* Experience */}
                      <td className="py-3 px-4 font-mono text-charcoal-800">
                        {job.experienceMin} – {job.experienceMax} yrs
                      </td>

                      {/* Salary INR */}
                      <td className="py-3 px-4 font-mono font-medium text-charcoal-900">
                        {formatINR(job.salaryMin)} – {formatINR(job.salaryMax)}
                      </td>

                      {/* Vacancies */}
                      <td className="py-3 px-4 text-center font-mono text-charcoal-700">
                        {job.vacancies}
                      </td>

                      {/* Candidates count */}
                      <td className="py-3 px-4 text-center">
                        <span className="font-mono font-semibold text-charcoal-900">
                          {jobCandidates.length}
                        </span>
                        {shortlistedCount > 0 && (
                          <span className="text-[10px] text-sage-800 block font-mono">
                            ({shortlistedCount} qual)
                          </span>
                        )}
                      </td>

                      {/* Status */}
                      <td className="py-3 px-4">
                        <Badge
                          variant={job.status === "Active" ? "sage" : "neutral"}
                          size="sm"
                        >
                          {job.status}
                        </Badge>
                      </td>

                      {/* Actions */}
                      <td
                        className="py-3 px-4 text-right"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <div className="flex items-center justify-end gap-1.5">
                          <Button
                            variant="sageSubtle"
                            size="xs"
                            onClick={() => {
                              setSelectedJobId(job.id);
                              router.push(`/screening?jobId=${job.id}`);
                            }}
                            title="Screen candidates for this job"
                          >
                            <Sparkles className="w-3 h-3" />
                            Screen
                          </Button>

                          <button
                            onClick={() => {
                              setEditingJob(job);
                              setIsFormOpen(true);
                            }}
                            className="p-1 rounded text-charcoal-400 hover:text-charcoal-700 hover:bg-surface-active transition-colors"
                            title="Edit Requisition"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>

                          <button
                            onClick={() => {
                              if (confirm(`Delete requirement "${job.title}"?`)) {
                                deleteJob(job.id);
                              }
                            }}
                            className="p-1 rounded text-charcoal-400 hover:text-rose-DEFAULT hover:bg-rose-subtle transition-colors"
                            title="Delete Requisition"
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

      {/* Drawer */}
      <JobDetailDrawer
        jobId={activeDrawerJobId}
        isOpen={Boolean(activeDrawerJobId)}
        onClose={() => setActiveDrawerJobId(null)}
        onEdit={(job) => {
          setActiveDrawerJobId(null);
          setEditingJob(job);
          setIsFormOpen(true);
        }}
        onCandidateSelect={(candId) => {
          router.push(`/candidates?id=${candId}`);
        }}
      />

      {/* Job Form Modal */}
      <JobFormModal
        isOpen={isFormOpen}
        onClose={() => {
          setIsFormOpen(false);
          setEditingJob(null);
        }}
        onSubmit={handleCreateOrEditSubmit}
        initialData={editingJob}
      />
    </div>
  );
}

export default function JobsPage() {
  return (
    <Suspense fallback={<div className="p-8 text-xs text-charcoal-400 font-mono">Loading job requisitions...</div>}>
      <JobsPageContent />
    </Suspense>
  );
}
