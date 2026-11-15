"use client";

import React, { useRef, useEffect } from "react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Cell,
  PieChart,
  Pie,
} from "recharts";
import {
  Users,
  CheckCircle,
  Briefcase,
  TrendingUp,
  Sparkles,
  BarChart3,
  Award,
} from "lucide-react";
import { useAppStore } from "@/lib/store/useAppStore";
import { MetricCard } from "@/components/dashboard/MetricCard";
import { Badge } from "@/components/ui/Badge";
import { animatePageIn } from "@/lib/animations";

export default function AnalyticsPage() {
  const containerRef = useRef(null);
  const { jobs, candidates } = useAppStore();

  useEffect(() => {
    animatePageIn(containerRef.current);
  }, []);

  const totalCandidates = candidates.length;
  const shortlistedCount = candidates.filter(
    (c) =>
      c.status === "Shortlisted" ||
      c.status === "Interview" ||
      c.status === "Offered"
  ).length;

  const shortlistRate =
    totalCandidates > 0
      ? `${Math.round((shortlistedCount / totalCandidates) * 100)}%`
      : "0%";

  const avgMatchScore =
    totalCandidates > 0
      ? Math.round(
          candidates.reduce((acc, c) => acc + (c.matchScore || 0), 0) /
            totalCandidates
        )
      : 0;

  // Department distribution data
  const deptMap = {};
  jobs.forEach((j) => {
    deptMap[j.department] = (deptMap[j.department] || 0);
  });
  candidates.forEach((c) => {
    const job = jobs.find((j) => j.id === c.jobId);
    if (job) {
      deptMap[job.department] = (deptMap[job.department] || 0) + 1;
    }
  });

  const deptData = Object.entries(deptMap).map(([name, value]) => ({
    name,
    value: Math.max(1, value),
  }));

  const COLORS = ["#3D5A46", "#52765E", "#70967D", "#2B3F31", "#99B6A3", "#8B8F9C"];

  // Job-wise breakdown
  const jobStats = jobs.map((job) => {
    const applicants = candidates.filter((c) => c.jobId === job.id);
    const qualified = applicants.filter(
      (c) =>
        c.status === "Shortlisted" ||
        c.status === "Interview" ||
        c.status === "Offered"
    );
    const avgScore =
      applicants.length > 0
        ? Math.round(
            applicants.reduce((acc, c) => acc + (c.matchScore || 0), 0) /
              applicants.length
          )
        : 0;

    return {
      title: job.title.length > 18 ? job.title.substring(0, 16) + "..." : job.title,
      fullTitle: job.title,
      department: job.department,
      applied: applicants.length,
      shortlisted: qualified.length,
      avgScore,
      rate:
        applicants.length > 0
          ? `${Math.round((qualified.length / applicants.length) * 100)}%`
          : "0%",
    };
  });

  // Score distribution bins
  const scoreBins = [
    { range: "90-100%", count: candidates.filter((c) => (c.matchScore || 0) >= 90).length, label: "Top Tier", color: "#3D5A46" },
    { range: "80-89%", count: candidates.filter((c) => (c.matchScore || 0) >= 80 && (c.matchScore || 0) < 90).length, label: "High Fit", color: "#52765E" },
    { range: "70-79%", count: candidates.filter((c) => (c.matchScore || 0) >= 70 && (c.matchScore || 0) < 80).length, label: "Passing", color: "#70967D" },
    { range: "<70%", count: candidates.filter((c) => (c.matchScore || 0) < 70).length, label: "Archived", color: "#BE123C" },
  ];

  return (
    <div ref={containerRef} className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-surface-border">
        <div>
          <h1 className="text-xl font-bold text-charcoal-900 tracking-tight">
            Hiring Intelligence & Analytics
          </h1>
          <p className="text-xs text-charcoal-500 mt-0.5">
            Recruitment pipeline velocity, candidate score distributions, and department statistics.
          </p>
        </div>

        <Badge variant="sage" size="md">
          Live Metric Aggregations
        </Badge>
      </div>

      {/* Top Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          title="Total Talent Pool"
          value={totalCandidates}
          subtext="Candidates indexed"
          delta="+18% vs last cycle"
          deltaType="positive"
          icon={Users}
        />
        <MetricCard
          title="Shortlist Ratio"
          value={shortlistRate}
          subtext={`${shortlistedCount} candidates advanced`}
          delta=">= 70% threshold"
          deltaType="positive"
          icon={CheckCircle}
        />
        <MetricCard
          title="Average Match Score"
          value={`${avgMatchScore}%`}
          subtext="Across all requisitions"
          delta="Weighted Multi-factor"
          deltaType="neutral"
          icon={Sparkles}
        />
        <MetricCard
          title="Active Requisitions"
          value={jobs.filter((j) => j.status === "Active").length}
          subtext={`${jobs.length} total openings`}
          delta="100% capacity"
          deltaType="positive"
          icon={Briefcase}
        />
      </div>

      {/* Main Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Job-wise Applicants vs Shortlisted */}
        <div className="lg:col-span-7 bg-surface border border-surface-border rounded-lg p-5 shadow-subtle flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-semibold text-charcoal-900 tracking-tight">
                Requisition Inflow & Shortlist Conversion
              </h3>
              <p className="text-xs text-charcoal-500">
                Total applied vs shortlisted candidates per opening
              </p>
            </div>
            <div className="flex items-center gap-3 text-[11px] font-mono">
              <span className="flex items-center gap-1">
                <span className="w-2.5 h-2.5 bg-charcoal-400 rounded-sm" />
                Applied
              </span>
              <span className="flex items-center gap-1">
                <span className="w-2.5 h-2.5 bg-sage-700 rounded-sm" />
                Shortlisted
              </span>
            </div>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={jobStats}
                margin={{ top: 10, right: 10, left: -20, bottom: 25 }}
              >
                <XAxis
                  dataKey="title"
                  stroke="#8B8F9C"
                  fontSize={10}
                  tickLine={false}
                  interval={0}
                  angle={-15}
                  textAnchor="end"
                />
                <YAxis
                  stroke="#8B8F9C"
                  fontSize={11}
                  tickLine={false}
                  allowDecimals={false}
                />
                <Tooltip
                  content={({ active, payload }) => {
                    if (active && payload && payload.length) {
                      const p = payload[0].payload;
                      return (
                        <div className="bg-charcoal-900 text-white text-xs px-3 py-2 rounded shadow-elevated space-y-1">
                          <p className="font-bold">{p.fullTitle}</p>
                          <p className="text-charcoal-300">
                            Applied: <strong className="text-white">{p.applied}</strong>
                          </p>
                          <p className="text-sage-300">
                            Shortlisted: <strong className="text-white">{p.shortlisted}</strong> ({p.rate})
                          </p>
                        </div>
                      );
                    }
                    return null;
                  }}
                />
                <Bar dataKey="applied" fill="#8B8F9C" radius={[4, 4, 0, 0]} />
                <Bar dataKey="shortlisted" fill="#3D5A46" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Screening Performance & Score Distribution */}
        <div className="lg:col-span-5 bg-surface border border-surface-border rounded-lg p-5 shadow-subtle flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-semibold text-charcoal-900 tracking-tight">
                Screening Score Tiers
              </h3>
              <p className="text-xs text-charcoal-500">
                Match accuracy distribution curve
              </p>
            </div>
            <Award className="w-4 h-4 text-sage-700" />
          </div>

          <div className="space-y-3 mb-2">
            {scoreBins.map((bin) => (
              <div key={bin.range} className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="font-medium text-charcoal-800">
                    {bin.range} <span className="text-charcoal-400">({bin.label})</span>
                  </span>
                  <span className="font-mono text-charcoal-900 font-semibold">
                    {bin.count} ({totalCandidates > 0 ? Math.round((bin.count / totalCandidates) * 100) : 0}%)
                  </span>
                </div>
                <div className="w-full h-2 bg-background-subtle rounded-full overflow-hidden border border-surface-border">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{
                      width: `${totalCandidates > 0 ? (bin.count / totalCandidates) * 100 : 0}%`,
                      backgroundColor: bin.color,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="p-3 bg-background-subtle rounded border border-surface-border text-[11px] text-charcoal-600 mt-2">
            Candidates scoring 80%+ convert at a 4.2x higher rate through technical architecture interview stages.
          </div>
        </div>
      </div>

      {/* Detailed Requisition Performance Breakdown Table */}
      <div className="bg-surface border border-surface-border rounded-lg shadow-subtle overflow-hidden">
        <div className="p-4 border-b border-surface-border flex items-center justify-between">
          <div>
            <h3 className="text-xs font-semibold text-charcoal-900 uppercase font-mono tracking-wider">
              Requisition-Level Performance Audit
            </h3>
            <p className="text-xs text-charcoal-500">
              Detailed hiring funnel throughput by open position
            </p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-surface-border bg-background-subtle/60 text-[11px] font-mono uppercase text-charcoal-500">
                <th className="py-2.5 px-4 font-semibold">Position Title</th>
                <th className="py-2.5 px-4 font-semibold">Department</th>
                <th className="py-2.5 px-3 font-semibold text-center">Applied</th>
                <th className="py-2.5 px-3 font-semibold text-center">Shortlisted</th>
                <th className="py-2.5 px-3 font-semibold text-center">Shortlist Rate</th>
                <th className="py-2.5 px-3 font-semibold text-center">Avg Match Score</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-border">
              {jobStats.map((item, idx) => (
                <tr key={idx} className="hover:bg-background-subtle/50 transition-colors">
                  <td className="py-3 px-4 font-semibold text-charcoal-900">
                    {item.fullTitle}
                  </td>
                  <td className="py-3 px-4 text-charcoal-600">
                    {item.department}
                  </td>
                  <td className="py-3 px-3 text-center font-mono text-charcoal-800">
                    {item.applied}
                  </td>
                  <td className="py-3 px-3 text-center font-mono font-semibold text-sage-800">
                    {item.shortlisted}
                  </td>
                  <td className="py-3 px-3 text-center font-mono text-charcoal-700">
                    {item.rate}
                  </td>
                  <td className="py-3 px-3 text-center">
                    <span className="font-mono font-bold text-charcoal-900 bg-background-subtle px-2 py-0.5 rounded border border-surface-border">
                      {item.avgScore}%
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

