"use client";

import React from "react";
import { cn } from "@/lib/utils";

export function Tabs({ tabs, activeTab, onChange, className }) {
  return (
    <div
      className={cn(
        "flex items-center gap-1 border-b border-surface-border",
        className
      )}
    >
      {tabs.map((tab) => {
        const isActive = activeTab === tab.id;
        return (
          <button
            key={tab.id}
            onClick={() => onChange(tab.id)}
            className={cn(
              "px-3 py-2 text-xs font-medium transition-colors border-b-2 -mb-px flex items-center gap-1.5",
              isActive
                ? "border-sage-700 text-charcoal-900 font-semibold"
                : "border-transparent text-charcoal-500 hover:text-charcoal-800 hover:border-charcoal-300"
            )}
          >
            {tab.icon && <span className="w-3.5 h-3.5">{tab.icon}</span>}
            {tab.label}
            {tab.count !== undefined && (
              <span
                className={cn(
                  "px-1.5 py-0.2 text-[10px] rounded-full",
                  isActive
                    ? "bg-sage-100 text-sage-800"
                    : "bg-surface-active text-charcoal-500"
                )}
              >
                {tab.count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}

