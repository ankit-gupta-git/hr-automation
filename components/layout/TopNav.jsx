"use client";

import React, { useState, useEffect, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";
import Link from "next/link";
import {
  Search,
  Bell,
  Sparkles,
  RotateCcw,
  Plus,
  Briefcase,
  User,
  Check,
  ChevronRight,
  ExternalLink,
  Layers,
} from "lucide-react";
import { useAppStore } from "@/lib/store/useAppStore";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Modal } from "@/components/ui/Modal";

export function TopNav() {
  const pathname = usePathname();
  const router = useRouter();
  const {
    candidates,
    jobs,
    notifications,
    markNotificationRead,
    clearAllNotifications,
    resetToSeedData,
  } = useAppStore();

  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [isNotifOpen, setIsNotifOpen] = useState(false);
  const [resetFeedback, setResetFeedback] = useState(false);

  const notifRef = useRef(null);

  // Close notifications dropover on click outside
  useEffect(() => {
    function handleClickOutside(event) {
      if (notifRef.current && !notifRef.current.contains(event.target)) {
        setIsNotifOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Keyboard shortcut Cmd/Ctrl + K for search
  useEffect(() => {
    function handleKeyDown(e) {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        setIsSearchOpen((prev) => !prev);
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const unreadCount = notifications.filter((n) => !n.read).length;

  const handleResetData = () => {
    resetToSeedData();
    setResetFeedback(true);
    setTimeout(() => setResetFeedback(false), 2000);
  };

  // Generate breadcrumbs from path
  const getBreadcrumbs = () => {
    const parts = pathname.split("/").filter(Boolean);
    if (parts.length === 0) {
      return [{ label: "Workspace", href: "/" }, { label: "Overview" }];
    }
    const map = {
      jobs: "Jobs Management",
      candidates: "Candidates Directory",
      screening: "AI Resume Screening",
      "voice-screening": "ElevenLabs Voice Screening",
      resumes: "Resumes Hub",
      communications: "Communications",
      analytics: "Recruitment Analytics",
      settings: "Settings",
      landing: "Architecture & Blueprint",
    };
    return [
      { label: "Workspace", href: "/" },
      { label: map[parts[0]] || parts[0] },
    ];
  };

  const breadcrumbs = getBreadcrumbs();

  // Search results
  const filteredCandidates = searchQuery.trim()
    ? candidates.filter(
        (c) =>
          c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          c.currentRole?.toLowerCase().includes(searchQuery.toLowerCase()) ||
          c.skills?.some((s) => s.toLowerCase().includes(searchQuery.toLowerCase()))
      ).slice(0, 5)
    : [];

  const filteredJobs = searchQuery.trim()
    ? jobs.filter(
        (j) =>
          j.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
          j.department.toLowerCase().includes(searchQuery.toLowerCase())
      ).slice(0, 3)
    : [];

  return (
    <>
      <header className="h-14 border-b border-surface-border bg-surface px-6 flex items-center justify-between sticky top-0 z-20">
        {/* Left: Breadcrumbs */}
        <div className="flex items-center gap-1.5 text-xs">
          {breadcrumbs.map((crumb, idx) => (
            <React.Fragment key={idx}>
              {idx > 0 && (
                <ChevronRight className="w-3.5 h-3.5 text-charcoal-400" />
              )}
              {crumb.href ? (
                <Link
                  href={crumb.href}
                  className="text-charcoal-500 hover:text-charcoal-800 transition-colors"
                >
                  {crumb.label}
                </Link>
              ) : (
                <span className="font-semibold text-charcoal-900">
                  {crumb.label}
                </span>
              )}
            </React.Fragment>
          ))}
        </div>

        {/* Right actions */}
        <div className="flex items-center gap-3">
          {/* Quick Search Trigger */}
          <button
            onClick={() => setIsSearchOpen(true)}
            className="flex items-center gap-2 px-2.5 py-1.5 rounded bg-background-subtle border border-surface-border text-charcoal-500 hover:text-charcoal-800 hover:border-charcoal-300 text-xs transition-colors w-48 justify-between"
          >
            <span className="flex items-center gap-1.5">
              <Search className="w-3.5 h-3.5" />
              <span>Search talent, jobs...</span>
            </span>
            <kbd className="text-[10px] font-mono bg-surface border border-surface-border px-1 py-0.2 rounded text-charcoal-400">
              ⌘K
            </kbd>
          </button>

          {/* Demo Sandbox Tag & Reset */}
          <div className="hidden md:flex items-center gap-2 pl-2 border-l border-surface-border">
            <Link
              href="/landing"
              className="flex items-center gap-1.5 text-[11px] font-mono px-2 py-1 rounded bg-background-subtle hover:bg-surface-active text-charcoal-700 border border-surface-border transition-colors"
              title="System Architecture, Purpose & Features Blueprint"
            >
              <Layers className="w-3 h-3 text-sage-700" />
              <span>Architecture</span>
            </Link>

            <span className="inline-flex items-center gap-1 text-[11px] font-mono px-2 py-0.5 rounded bg-amber-subtle text-amber-DEFAULT border border-amber-border">
              <span className="w-1.5 h-1.5 rounded-full bg-amber-DEFAULT animate-pulse" />
              Live Demo
            </span>
            <button
              onClick={handleResetData}
              className="p-1.5 rounded text-charcoal-500 hover:text-charcoal-800 hover:bg-background-subtle transition-colors"
              title="Reset state to initial seed data"
            >
              {resetFeedback ? (
                <Check className="w-3.5 h-3.5 text-sage-700" />
              ) : (
                <RotateCcw className="w-3.5 h-3.5" />
              )}
            </button>
          </div>

          {/* Notifications Dropdown */}
          <div className="relative" ref={notifRef}>
            <button
              onClick={() => setIsNotifOpen((v) => !v)}
              className="relative p-1.5 rounded text-charcoal-600 hover:text-charcoal-900 hover:bg-background-subtle transition-colors"
              aria-label="Notifications"
            >
              <Bell className="w-4 h-4" />
              {unreadCount > 0 && (
                <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-sage-700" />
              )}
            </button>

            {/* Dropover */}
            {isNotifOpen && (
              <div className="absolute right-0 mt-2 w-80 bg-surface border border-surface-border rounded-lg shadow-elevated p-3 z-50">
                <div className="flex items-center justify-between pb-2 mb-2 border-b border-surface-border">
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs font-semibold text-charcoal-900">
                      Notifications
                    </span>
                    {unreadCount > 0 && (
                      <span className="text-[10px] font-mono px-1.5 py-0.2 rounded-full bg-sage-100 text-sage-800">
                        {unreadCount} new
                      </span>
                    )}
                  </div>
                  {unreadCount > 0 && (
                    <button
                      onClick={clearAllNotifications}
                      className="text-[11px] text-sage-700 hover:underline"
                    >
                      Mark all read
                    </button>
                  )}
                </div>

                <div className="space-y-2 max-h-64 overflow-y-auto">
                  {notifications.map((n) => (
                    <div
                      key={n.id}
                      onClick={() => markNotificationRead(n.id)}
                      className={`p-2 rounded cursor-pointer transition-colors text-xs ${
                        n.read
                          ? "bg-transparent text-charcoal-500"
                          : "bg-sage-50/60 text-charcoal-800 font-medium border border-sage-200/50"
                      }`}
                    >
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="font-semibold text-charcoal-900">
                          {n.title}
                        </span>
                        <span className="text-charcoal-400 font-mono text-[10px]">
                          {n.time}
                        </span>
                      </div>
                      <p className="text-[11px] text-charcoal-600 mt-0.5 line-clamp-2">
                        {n.message}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Quick Action: New Job or Upload */}
          <Link href="/jobs">
            <Button size="sm" variant="primary">
              <Plus className="w-3.5 h-3.5" />
              <span>Create Job</span>
            </Button>
          </Link>
        </div>
      </header>

      {/* Global Search Dialog Modal */}
      <Modal
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
        title="Quick Search"
        description="Search candidates, tech stacks, or job requisitions"
        maxWidth="max-w-lg"
      >
        <div className="space-y-4">
          <div className="relative">
            <Search className="w-4 h-4 text-charcoal-400 absolute left-3 top-2.5" />
            <input
              autoFocus
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by name, skill (e.g. Next.js, Python), or role..."
              className="w-full pl-9 pr-3 py-2 text-sm bg-background-subtle border border-surface-border rounded focus:outline-none focus:ring-1 focus:ring-sage-700 text-charcoal-900"
            />
          </div>

          <div className="space-y-3 max-h-72 overflow-y-auto">
            {searchQuery && filteredCandidates.length === 0 && filteredJobs.length === 0 && (
              <p className="text-xs text-charcoal-400 text-center py-6">
                No matching candidate or job found for &quot;{searchQuery}&quot;
              </p>
            )}

            {filteredCandidates.length > 0 && (
              <div>
                <p className="text-[11px] font-mono uppercase text-charcoal-400 px-1 mb-1">
                  Candidates ({filteredCandidates.length})
                </p>
                <div className="space-y-1">
                  {filteredCandidates.map((c) => (
                    <div
                      key={c.id}
                      onClick={() => {
                        setIsSearchOpen(false);
                        router.push(`/candidates?id=${c.id}`);
                      }}
                      className="p-2 rounded hover:bg-background-subtle cursor-pointer flex items-center justify-between text-xs transition-colors"
                    >
                      <div className="flex items-center gap-2">
                        <User className="w-3.5 h-3.5 text-charcoal-400" />
                        <div>
                          <span className="font-medium text-charcoal-900">
                            {c.name}
                          </span>
                          <span className="text-charcoal-500 ml-2">
                            {c.currentRole} • {c.currentCompany}
                          </span>
                        </div>
                      </div>
                      <Badge
                        variant={c.matchScore >= 85 ? "sage" : "neutral"}
                        size="sm"
                      >
                        {c.matchScore}% Match
                      </Badge>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {filteredJobs.length > 0 && (
              <div>
                <p className="text-[11px] font-mono uppercase text-charcoal-400 px-1 mb-1">
                  Jobs ({filteredJobs.length})
                </p>
                <div className="space-y-1">
                  {filteredJobs.map((j) => (
                    <div
                      key={j.id}
                      onClick={() => {
                        setIsSearchOpen(false);
                        router.push(`/jobs?id=${j.id}`);
                      }}
                      className="p-2 rounded hover:bg-background-subtle cursor-pointer flex items-center justify-between text-xs transition-colors"
                    >
                      <div className="flex items-center gap-2">
                        <Briefcase className="w-3.5 h-3.5 text-charcoal-400" />
                        <div>
                          <span className="font-medium text-charcoal-900">
                            {j.title}
                          </span>
                          <span className="text-charcoal-500 ml-2">
                            {j.department}
                          </span>
                        </div>
                      </div>
                      <span className="text-[11px] text-charcoal-400 font-mono">
                        {j.vacancies} open
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </Modal>
    </>
  );
}

