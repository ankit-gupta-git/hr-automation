import React from "react";
import { cn } from "@/lib/utils";

export function MetricCard({
  title,
  value,
  subtext,
  delta,
  deltaType = "positive",
  icon: Icon,
  className,
}) {
  return (
    <div
      className={cn(
        "bg-surface border border-surface-border rounded-lg p-4 shadow-subtle flex flex-col justify-between hover:border-charcoal-300 transition-colors",
        className
      )}
    >
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium text-charcoal-500 tracking-tight">
          {title}
        </span>
        {Icon && (
          <div className="p-1.5 rounded bg-background-subtle text-charcoal-500">
            <Icon className="w-4 h-4" />
          </div>
        )}
      </div>

      <div className="mt-3">
        <div className="text-2xl font-bold text-charcoal-900 tracking-tight font-mono">
          {value}
        </div>
        {(subtext || delta) && (
          <div className="flex items-center gap-1.5 mt-1 text-xs">
            {delta && (
              <span
                className={cn(
                  "font-medium font-mono text-[11px] px-1 py-0.2 rounded",
                  deltaType === "positive"
                    ? "bg-sage-50 text-sage-800"
                    : deltaType === "negative"
                    ? "bg-rose-subtle text-rose-DEFAULT"
                    : "bg-surface-active text-charcoal-600"
                )}
              >
                {delta}
              </span>
            )}
            {subtext && <span className="text-charcoal-400">{subtext}</span>}
          </div>
        )}
      </div>
    </div>
  );
}

