"use client";

import React from "react";
import { CheckCircle2, Mail, FileText, Sparkles, UserCheck } from "lucide-react";
import { useAppStore } from "@/lib/store/useAppStore";
import { timeAgo } from "@/lib/utils";

export function ActivityFeedSection() {
  const { sentCommunications, candidates } = useAppStore();

  // Combine communications and top candidate events into a chronological feed
  const events = [];

  sentCommunications.forEach((comm) => {
    events.push({
      id: comm.id,
      title: `Email dispatched: ${comm.templateName}`,
      desc: `Sent to ${comm.candidateName} (${comm.jobTitle})`,
      time: comm.sentAt,
      icon: Mail,
      iconColor: "text-sky-DEFAULT bg-sky-subtle",
    });
  });

  candidates.slice(0, 5).forEach((cand) => {
    if (cand.status === "Shortlisted" || cand.status === "Offered") {
      events.push({
        id: `cand-act-${cand.id}`,
        title: `Candidate ${cand.status}`,
        desc: `${cand.name} reached ${cand.status} status (${cand.matchScore}% AI match)`,
        time: cand.uploadedAt,
        icon: UserCheck,
        iconColor: "text-sage-700 bg-sage-50",
      });
    }
  });

  // Sort by time descending
  events.sort((a, b) => new Date(b.time) - new Date(a.time));
  const recentEvents = events.slice(0, 6);

  return (
    <div className="bg-surface border border-surface-border rounded-lg p-5 shadow-subtle flex flex-col justify-between">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-sm font-semibold text-charcoal-900 tracking-tight">
            Recruitment Activity
          </h3>
          <p className="text-xs text-charcoal-500">
            Real-time pipeline transitions and communications audit
          </p>
        </div>
      </div>

      <div className="space-y-3">
        {recentEvents.map((evt) => {
          const Icon = evt.icon;
          return (
            <div key={evt.id} className="flex items-start gap-3">
              <div className={`p-1.5 rounded shrink-0 mt-0.5 ${evt.iconColor}`}>
                <Icon className="w-3.5 h-3.5" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-medium text-charcoal-900 truncate">
                    {evt.title}
                  </p>
                  <span className="text-[10px] text-charcoal-400 font-mono shrink-0 ml-2">
                    {timeAgo(evt.time)}
                  </span>
                </div>
                <p className="text-[11px] text-charcoal-500 truncate">
                  {evt.desc}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

