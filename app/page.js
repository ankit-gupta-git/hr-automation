"use client";

import React, { useEffect, useRef } from "react";
import Link from "next/link";
import {
  Briefcase,
  Users,
  FileCheck2,
  Sparkles,
  ArrowRight,
  UploadCloud,
  CheckCircle,
  Layers,
} from "lucide-react";
import { useAppStore } from "@/lib/store/useAppStore";
import { MetricCard } from "@/components/dashboard/MetricCard";
import { HiringPipelineChart } from "@/components/dashboard/HiringPipelineChart";
import { RecentJobsSection } from "@/components/dashboard/RecentJobsSection";
import { ActivityFeedSection } from "@/components/dashboard/ActivityFeedSection";
import { Button } from "@/components/ui/Button";
import { animatePageIn } from "@/lib/animations";

export default function OverviewPage() {
  const containerRef = useRef(null);
  const { jobs, candidates, resumes } = useAppStore();

  useEffect(() => {
    animatePageIn(containerRef.current);
  }, []);

  const activeJobs = jobs.filter((j) => j.status === "Active");
  const totalVacancies = activeJobs.reduce((acc, j) => acc + (j.vacancies || 1), 0);
  const shortlistedCandidates = candidates.filter(
    (c) => c.status === "Shortlisted" || c.status === "Interview" || c.status === "Offered"
  );
  const shortlistRate =
    candidates.length > 0
      ? `${Math.round((shortlistedCandidates.length / candidates.length) * 100)}%`
      : "0%";

  return (
    <div ref={containerRef} className="space-y-6">
      {/* Editorial Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-surface-border">
        <div>
          <h1 className="text-xl font-bold text-charcoal-900 tracking-tight">
            Recruitment Command Overview
          </h1>
          <p className="text-xs text-charcoal-500 mt-0.5">
            Real-time pipeline analytics, applicant screening metrics, and requisitions.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Link href="/resumes">
            <Button variant="secondary" size="sm">
              <UploadCloud className="w-3.5 h-3.5" />
              Upload Resumes
            </Button>
          </Link>
          <Link href="/screening">
            <Button variant="primary" size="sm">
              <Sparkles className="w-3.5 h-3.5" />
              AI Resume Screening
            </Button>
          </Link>
        </div>
      </div>

      {/* System Architecture Callout Banner */}
      <div className="p-3 bg-surface border border-surface-border rounded-lg shadow-subtle flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-2.5">
          <div className="p-1.5 rounded bg-sage-50 text-sage-800 border border-sage-200 shrink-0">
            <Layers className="w-4 h-4" />
          </div>
          <div>
            <span className="font-semibold text-charcoal-900">
              System Architecture & Platform Documentation
            </span>
            <p className="text-charcoal-500 text-[11px] mt-0.5">
              Explore the client-side document parsing pipeline, deterministic 4-factor scoring rubric, and complete feature specification.
            </p>
          </div>
        </div>

        <Link href="/landing" className="shrink-0">
          <Button variant="outline" size="xs">
            Read System Blueprint →
          </Button>
        </Link>
      </div>

      {/* Metric Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          title="Active Openings"
          value={activeJobs.length}
          subtext={`${totalVacancies} total vacancies`}
          delta="+2 this month"
          deltaType="positive"
          icon={Briefcase}
        />
        <MetricCard
          title="Total Candidates"
          value={candidates.length}
          subtext="Across all requisitions"
          delta="+5 this week"
          deltaType="positive"
          icon={Users}
        />
        <MetricCard
          title="Resumes Processed"
          value={resumes.length + candidates.length}
          subtext="100% extraction rate"
          delta="PDF & DOCX"
          deltaType="neutral"
          icon={FileCheck2}
        />
        <MetricCard
          title="Shortlisted Rate"
          value={shortlistRate}
          subtext={`${shortlistedCandidates.length} high-match profiles`}
          delta=">= 70% match"
          deltaType="positive"
          icon={CheckCircle}
        />
      </div>

      {/* Main Charts & Pipeline Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7">
          <HiringPipelineChart />
        </div>
        <div className="lg:col-span-5">
          <ActivityFeedSection />
        </div>
      </div>

      {/* Active Requisitions Row */}
      <div>
        <RecentJobsSection />
      </div>
    </div>
  );
}

