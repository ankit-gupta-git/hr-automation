"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Briefcase,
  Users,
  FileCheck2,
  Mail,
  BarChart3,
  Settings,
  Sparkles,
  ChevronLeft,
  ChevronRight,
  UploadCloud,
  Layers,
  BookOpen,
  Mic,
} from "lucide-react";
import { useAppStore } from "@/lib/store/useAppStore";
import { cn } from "@/lib/utils";

const WORKSPACE_NAV = [
  { name: "Overview", href: "/dashboard", icon: LayoutDashboard },
  { name: "Jobs", href: "/jobs", icon: Briefcase },
  { name: "Candidates", href: "/candidates", icon: Users },
  { name: "Resume Screening", href: "/screening", icon: Sparkles, badge: "AI" },
  { name: "Voice Screening", href: "/voice-screening", icon: Mic, badge: "11Labs" },
  { name: "Resumes Hub", href: "/resumes", icon: UploadCloud },
  { name: "Communications", href: "/communications", icon: Mail },
];

const MANAGEMENT_NAV = [
  { name: "Analytics", href: "/analytics", icon: BarChart3 },
  { name: "Settings", href: "/settings", icon: Settings },
];

const DOCS_NAV = [
  { name: "Landing & Architecture", href: "/", icon: Layers, badge: "Home" },
];

export function Sidebar() {
  const pathname = usePathname();
  const { sidebarCollapsed, toggleSidebar, candidates, jobs } = useAppStore();

  const activeCandidatesCount = candidates.filter(
    (c) => c.status !== "Rejected"
  ).length;
  const activeJobsCount = jobs.filter((j) => j.status === "Active").length;

  return (
    <aside
      className={cn(
        "h-screen bg-surface border-r border-surface-border flex flex-col justify-between transition-all duration-200 select-none z-30 sticky top-0 shrink-0",
        sidebarCollapsed ? "w-16" : "w-60"
      )}
    >
      {/* Top Branding */}
      <div>
        <div className="h-14 border-b border-surface-border flex items-center justify-between px-3.5">
          <Link href="/dashboard" className="flex items-center gap-2.5 overflow-hidden">
            <div className="w-7 h-7 rounded bg-sage-700 flex items-center justify-center text-white font-semibold text-xs tracking-wider shrink-0">
              HR
            </div>
            {!sidebarCollapsed && (
              <div className="flex flex-col">
                <span className="text-xs font-bold text-charcoal-900 tracking-tight flex items-center gap-1.5">
                  HRMS
                  <span className="text-[10px] font-mono px-1 py-0.2 bg-sage-50 text-sage-800 rounded border border-sage-200">
                    Pro
                  </span>
                </span>
                <span className="text-[11px] text-charcoal-400 font-normal">
                  Recruitment Platform
                </span>
              </div>
            )}
          </Link>
          <button
            onClick={toggleSidebar}
            className="p-1 rounded text-charcoal-400 hover:text-charcoal-700 hover:bg-background-subtle transition-colors"
            title={sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            {sidebarCollapsed ? (
              <ChevronRight className="w-3.5 h-3.5" />
            ) : (
              <ChevronLeft className="w-3.5 h-3.5" />
            )}
          </button>
        </div>

        {/* Nav list */}
        <div className="p-2 space-y-4 overflow-y-auto max-h-[calc(100vh-120px)]">
          {/* Workspace */}
          <div>
            {!sidebarCollapsed && (
              <p className="px-2 mb-1.5 text-[10px] font-semibold text-charcoal-400 uppercase tracking-wider font-mono">
                Workspace
              </p>
            )}
            <nav className="space-y-0.5">
              {WORKSPACE_NAV.map((item) => {
                const Icon = item.icon;
                const isActive =
                  item.href === "/"
                    ? pathname === "/"
                    : pathname.startsWith(item.href);

                return (
                  <Link
                    key={item.name}
                    href={item.href}
                    title={sidebarCollapsed ? item.name : undefined}
                    className={cn(
                      "flex items-center gap-2.5 px-2.5 py-1.5 rounded text-xs font-medium transition-colors group relative",
                      isActive
                        ? "bg-sage-50 text-sage-900 font-semibold border border-sage-200/80 shadow-subtle"
                        : "text-charcoal-600 hover:text-charcoal-900 hover:bg-background-subtle border border-transparent"
                    )}
                  >
                    <Icon
                      className={cn(
                        "w-4 h-4 shrink-0 transition-colors",
                        isActive
                          ? "text-sage-700"
                          : "text-charcoal-400 group-hover:text-charcoal-700"
                      )}
                    />
                    {!sidebarCollapsed && (
                      <span className="flex-1 truncate">{item.name}</span>
                    )}

                    {!sidebarCollapsed && item.badge && (
                      <span className="px-1 py-0.2 text-[9px] font-mono rounded bg-sage-700 text-white font-medium">
                        {item.badge}
                      </span>
                    )}

                    {!sidebarCollapsed && item.name === "Jobs" && (
                      <span className="text-[10px] text-charcoal-400 font-mono">
                        {activeJobsCount}
                      </span>
                    )}
                    {!sidebarCollapsed && item.name === "Candidates" && (
                      <span className="text-[10px] text-charcoal-400 font-mono">
                        {activeCandidatesCount}
                      </span>
                    )}
                  </Link>
                );
              })}
            </nav>
          </div>

          {/* Management */}
          <div>
            {!sidebarCollapsed && (
              <p className="px-2 mb-1.5 text-[10px] font-semibold text-charcoal-400 uppercase tracking-wider font-mono">
                Management
              </p>
            )}
            <nav className="space-y-0.5">
              {MANAGEMENT_NAV.map((item) => {
                const Icon = item.icon;
                const isActive = pathname.startsWith(item.href);

                return (
                  <Link
                    key={item.name}
                    href={item.href}
                    title={sidebarCollapsed ? item.name : undefined}
                    className={cn(
                      "flex items-center gap-2.5 px-2.5 py-1.5 rounded text-xs font-medium transition-colors group relative",
                      isActive
                        ? "bg-sage-50 text-sage-900 font-semibold border border-sage-200/80 shadow-subtle"
                        : "text-charcoal-600 hover:text-charcoal-900 hover:bg-background-subtle border border-transparent"
                    )}
                  >
                    <Icon
                      className={cn(
                        "w-4 h-4 shrink-0 transition-colors",
                        isActive
                          ? "text-sage-700"
                          : "text-charcoal-400 group-hover:text-charcoal-700"
                      )}
                    />
                    {!sidebarCollapsed && (
                      <span className="flex-1 truncate">{item.name}</span>
                    )}
                  </Link>
                );
              })}
            </nav>
          </div>

          {/* Architecture & Documentation */}
          <div>
            {!sidebarCollapsed && (
              <p className="px-2 mb-1.5 text-[10px] font-semibold text-charcoal-400 uppercase tracking-wider font-mono">
                Documentation
              </p>
            )}
            <nav className="space-y-0.5">
              {DOCS_NAV.map((item) => {
                const Icon = item.icon;
                const isActive = pathname.startsWith(item.href);

                return (
                  <Link
                    key={item.name}
                    href={item.href}
                    title={sidebarCollapsed ? item.name : undefined}
                    className={cn(
                      "flex items-center gap-2.5 px-2.5 py-1.5 rounded text-xs font-medium transition-colors group relative",
                      isActive
                        ? "bg-sage-50 text-sage-900 font-semibold border border-sage-200/80 shadow-subtle"
                        : "text-charcoal-600 hover:text-charcoal-900 hover:bg-background-subtle border border-transparent"
                    )}
                  >
                    <Icon
                      className={cn(
                        "w-4 h-4 shrink-0 transition-colors",
                        isActive
                          ? "text-sage-700"
                          : "text-charcoal-400 group-hover:text-charcoal-700"
                      )}
                    />
                    {!sidebarCollapsed && (
                      <span className="flex-1 truncate">{item.name}</span>
                    )}
                    {!sidebarCollapsed && item.badge && (
                      <span className="px-1 py-0.2 text-[9px] font-mono rounded bg-background-subtle text-charcoal-600 border border-surface-border font-medium">
                        {item.badge}
                      </span>
                    )}
                  </Link>
                );
              })}
            </nav>
          </div>
        </div>
      </div>

      {/* Bottom Profile / Quick Info */}
      <div className="p-2 border-t border-surface-border bg-surface shrink-0">
        <div
          className={cn(
            "flex items-center gap-2 p-1.5 rounded hover:bg-background-subtle transition-colors cursor-pointer",
            sidebarCollapsed ? "justify-center" : ""
          )}
        >
          <div className="w-7 h-7 rounded-full bg-charcoal-800 text-white flex items-center justify-center text-xs font-medium shrink-0">
            PS
          </div>
          {!sidebarCollapsed && (
            <div className="flex flex-col min-w-0">
              <span className="text-xs font-medium text-charcoal-900 truncate">
                Pooja Sharma
              </span>
              <span className="text-[10px] text-charcoal-400 truncate">
                Lead Talent Partner
              </span>
            </div>
          )}
        </div>
      </div>
    </aside>
  );
}
