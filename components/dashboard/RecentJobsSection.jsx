"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, Sparkles, Users, MapPin } from "lucide-react";
import { useAppStore } from "@/lib/store/useAppStore";
import { formatINR } from "@/lib/utils";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";

export function RecentJobsSection() {
  const { jobs, candidates, setSelectedJobId } = useAppStore();

  const activeJobs = jobs.filter((j) => j.status === "Active").slice(0, 4);

  return (
    <div className="bg-surface border border-surface-border rounded-lg p-5 shadow-subtle flex flex-col justify-between">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-sm font-semibold text-charcoal-900 tracking-tight">
            Active Requisitions
          </h3>
          <p className="text-xs text-charcoal-500">
            Open hiring positions and screening pipeline
          </p>
        </div>
        <Link
          href="/jobs"
          className="text-xs text-sage-700 hover:text-sage-800 font-medium flex items-center gap-1 transition-colors"
        >
          View all jobs
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      <div className="divide-y divide-surface-border">
        {activeJobs.map((job) => {
          const jobCandidates = candidates.filter((c) => c.jobId === job.id);
          const shortlisted = jobCandidates.filter(
            (c) => c.status === "Shortlisted" || c.status === "Interview" || c.status === "Offered"
          ).length;

          return (
            <div
              key={job.id}
              className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 group"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <Link
                    href={`/jobs?id=${job.id}`}
                    className="text-xs font-semibold text-charcoal-900 group-hover:text-sage-800 transition-colors"
                  >
                    {job.title}
                  </Link>
                  <Badge variant="sage" size="sm">
                    {job.department}
                  </Badge>
                </div>

                <div className="flex items-center gap-3 text-[11px] text-charcoal-500 flex-wrap">
                  <span className="flex items-center gap-1">
                    <MapPin className="w-3 h-3 text-charcoal-400" />
                    {job.location}
                  </span>
                  <span>•</span>
                  <span className="font-mono text-charcoal-700 font-medium">
                    {formatINR(job.salaryMin)} – {formatINR(job.salaryMax)}
                  </span>
                  <span>•</span>
                  <span className="flex items-center gap-1">
                    <Users className="w-3 h-3 text-charcoal-400" />
                    {jobCandidates.length} applicants ({shortlisted} qualified)
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <Link
                  href={`/screening?jobId=${job.id}`}
                  onClick={() => setSelectedJobId(job.id)}
                >
                  <Button variant="sageSubtle" size="xs">
                    <Sparkles className="w-3 h-3" />
                    Screen
                  </Button>
                </Link>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

