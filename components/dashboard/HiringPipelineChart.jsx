"use client";

import React from "react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Cell,
} from "recharts";
import { useAppStore } from "@/lib/store/useAppStore";

const STAGES = [
  { key: "Applied", label: "Applied", color: "#8B8F9C" },
  { key: "Screening", label: "Screening", color: "#52765E" },
  { key: "Shortlisted", label: "Shortlisted", color: "#3D5A46" },
  { key: "Interview", label: "Interview", color: "#2B3F31" },
  { key: "Offered", label: "Offered", color: "#1E2C22" },
  { key: "Rejected", label: "Rejected", color: "#BE123C" },
];

export function HiringPipelineChart() {
  const { candidates } = useAppStore();

  const data = STAGES.map((stage) => {
    const count = candidates.filter((c) => c.status === stage.key).length;
    return {
      name: stage.label,
      count,
      color: stage.color,
    };
  });

  const total = candidates.length;

  return (
    <div className="bg-surface border border-surface-border rounded-lg p-5 shadow-subtle flex flex-col justify-between">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-sm font-semibold text-charcoal-900 tracking-tight">
            Recruitment Funnel
          </h3>
          <p className="text-xs text-charcoal-500">
            Active candidate stage progression
          </p>
        </div>
        <span className="text-xs font-mono text-charcoal-500 bg-background-subtle px-2 py-1 rounded border border-surface-border">
          {total} Candidates Total
        </span>
      </div>

      {/* Visual Pipeline Metric Cards */}
      <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 mb-4">
        {data.map((item) => (
          <div
            key={item.name}
            className="p-2.5 rounded bg-background-subtle border border-surface-border/70 text-center"
          >
            <div className="text-[11px] text-charcoal-500 truncate font-medium">
              {item.name}
            </div>
            <div className="text-lg font-bold font-mono text-charcoal-900 mt-0.5">
              {item.count}
            </div>
            <div className="text-[10px] text-charcoal-400 font-mono">
              {total > 0 ? `${Math.round((item.count / total) * 100)}%` : "0%"}
            </div>
          </div>
        ))}
      </div>

      {/* Chart */}
      <div className="h-44 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={data}
            margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
          >
            <XAxis
              dataKey="name"
              stroke="#8B8F9C"
              fontSize={11}
              tickLine={false}
              axisLine={{ stroke: "#E7E7E4" }}
            />
            <YAxis
              stroke="#8B8F9C"
              fontSize={11}
              tickLine={false}
              axisLine={{ stroke: "#E7E7E4" }}
              allowDecimals={false}
            />
            <Tooltip
              content={({ active, payload }) => {
                if (active && payload && payload.length) {
                  const p = payload[0].payload;
                  return (
                    <div className="bg-charcoal-900 text-white text-xs px-2.5 py-1.5 rounded shadow-elevated">
                      <span className="font-semibold">{p.name}: </span>
                      <span className="font-mono">{p.count} candidates</span>
                    </div>
                  );
                }
                return null;
              }}
            />
            <Bar dataKey="count" radius={[4, 4, 0, 0]}>
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

