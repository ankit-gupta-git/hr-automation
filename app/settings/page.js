"use client";

import React, { useState, useRef, useEffect } from "react";
import {
  Settings,
  RotateCcw,
  Sliders,
  Building,
  Mail,
  ShieldCheck,
  Check,
  Download,
  Upload,
  Sparkles,
} from "lucide-react";
import { useAppStore } from "@/lib/store/useAppStore";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Badge } from "@/components/ui/Badge";
import { DEFAULT_WEIGHTS } from "@/lib/seedData";
import { animatePageIn } from "@/lib/animations";

export default function SettingsPage() {
  const containerRef = useRef(null);
  const {
    weights,
    updateWeights,
    resetToSeedData,
    clearAllData,
    candidates,
    jobs,
    dbConnected,
    dbConfigured,
    dbError,
    emailStatus,
    elevenLabsStatus,
  } = useAppStore();

  const [localWeights, setLocalWeights] = useState(weights);
  const [saveFeedback, setSaveFeedback] = useState(false);
  const [resetFeedback, setResetFeedback] = useState(false);
  const [clearFeedback, setClearFeedback] = useState(false);
  const [aiStatus, setAiStatus] = useState({ available: false, mode: "demo", message: "Checking AI service status..." });

  useEffect(() => {
    setLocalWeights(weights);
  }, [weights]);

  useEffect(() => {
    animatePageIn(containerRef.current);
    fetch("/api/ai/status")
      .then((res) => res.json())
      .then((data) => setAiStatus(data))
      .catch(() => setAiStatus({ available: false, mode: "demo", message: "Demo Mode active. Local deterministic engine running." }));
  }, []);

  const handleSaveWeights = (e) => {
    e.preventDefault();
    updateWeights(localWeights);
    setSaveFeedback(true);
    setTimeout(() => setSaveFeedback(false), 2000);
  };

  const handleResetData = async () => {
    if (confirm("Load sample demonstration jobs and candidates into the workspace?")) {
      await resetToSeedData();
      setLocalWeights(DEFAULT_WEIGHTS);
      setResetFeedback(true);
      setTimeout(() => setResetFeedback(false), 2000);
    }
  };

  const handleClearData = async () => {
    if (confirm("Remove all dummy/sample jobs, candidates, resumes, and logs to start with a clean workspace?")) {
      await clearAllData();
      setClearFeedback(true);
      setTimeout(() => setClearFeedback(false), 2000);
    }
  };

  const exportStateJSON = () => {
    const data = {
      jobs,
      candidates,
      weights,
      exportedAt: new Date().toISOString(),
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `hrms_data_${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div ref={containerRef} className="space-y-6 max-w-4xl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-surface-border">
        <div>
          <h1 className="text-xl font-bold text-charcoal-900 tracking-tight">
            Platform Settings & Configuration
          </h1>
          <p className="text-xs text-charcoal-500 mt-0.5">
            Screening weights, demonstration state control, and workspace parameters.
          </p>
        </div>

        <Badge variant={dbConnected ? "sage" : "amber"} size="md">
          {dbConnected ? "Live PostgreSQL DB" : "Local Demo Sandbox"}
        </Badge>
      </div>

      {/* Section 1: Screening Engine Defaults */}
      <div className="bg-surface p-5 rounded-lg border border-surface-border shadow-subtle space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-surface-border">
          <div className="flex items-center gap-2">
            <Sliders className="w-4 h-4 text-sage-700" />
            <h3 className="text-sm font-bold text-charcoal-900">
              Deterministic Screening Weights
            </h3>
          </div>
          <span className="text-[11px] font-mono text-charcoal-500">
            Total sum must equal 100%
          </span>
        </div>

        <form onSubmit={handleSaveWeights} className="space-y-4 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-charcoal-700 mb-1">
                Core Skills Matching Weight (%)
              </label>
              <input
                type="number"
                min="0"
                max="100"
                value={localWeights.skillsWeight}
                onChange={(e) =>
                  setLocalWeights((w) => ({
                    ...w,
                    skillsWeight: Number(e.target.value),
                  }))
                }
                className="w-full h-9 px-3 text-sm bg-background-subtle border border-surface-border rounded text-charcoal-900 focus:outline-none focus:ring-1 focus:ring-sage-700 font-mono"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-charcoal-700 mb-1">
                Experience & Tenure Weight (%)
              </label>
              <input
                type="number"
                min="0"
                max="100"
                value={localWeights.experienceWeight}
                onChange={(e) =>
                  setLocalWeights((w) => ({
                    ...w,
                    experienceWeight: Number(e.target.value),
                  }))
                }
                className="w-full h-9 px-3 text-sm bg-background-subtle border border-surface-border rounded text-charcoal-900 focus:outline-none focus:ring-1 focus:ring-sage-700 font-mono"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-charcoal-700 mb-1">
                Domain & Role Relevance Weight (%)
              </label>
              <input
                type="number"
                min="0"
                max="100"
                value={localWeights.domainWeight}
                onChange={(e) =>
                  setLocalWeights((w) => ({
                    ...w,
                    domainWeight: Number(e.target.value),
                  }))
                }
                className="w-full h-9 px-3 text-sm bg-background-subtle border border-surface-border rounded text-charcoal-900 focus:outline-none focus:ring-1 focus:ring-sage-700 font-mono"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-charcoal-700 mb-1">
                Education Tier Weight (%)
              </label>
              <input
                type="number"
                min="0"
                max="100"
                value={localWeights.educationWeight}
                onChange={(e) =>
                  setLocalWeights((w) => ({
                    ...w,
                    educationWeight: Number(e.target.value),
                  }))
                }
                className="w-full h-9 px-3 text-sm bg-background-subtle border border-surface-border rounded text-charcoal-900 focus:outline-none focus:ring-1 focus:ring-sage-700 font-mono"
              />
            </div>
          </div>

          <div className="pt-2 flex items-center justify-between">
            <span className="text-[11px] font-mono text-charcoal-500">
              Current Sum:{" "}
              <strong>
                {Number(localWeights.skillsWeight) +
                  Number(localWeights.experienceWeight) +
                  Number(localWeights.domainWeight) +
                  Number(localWeights.educationWeight)}
                %
              </strong>
            </span>

            <Button variant="primary" size="sm" type="submit">
              {saveFeedback ? <Check className="w-3.5 h-3.5" /> : null}
              {saveFeedback ? "Weights Saved" : "Update Default Weights"}
            </Button>
          </div>
        </form>
      </div>

      {/* Section 2: Demo Environment & Data Management */}
      <div className="bg-surface p-5 rounded-lg border border-surface-border shadow-subtle space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-surface-border">
          <div className="flex items-center gap-2">
            <RotateCcw className="w-4 h-4 text-charcoal-700" />
            <h3 className="text-sm font-bold text-charcoal-900">
              Demonstration State Management
            </h3>
          </div>
          <Badge variant="amber" size="sm">
            Demo Control
          </Badge>
        </div>

        <p className="text-xs text-charcoal-600 leading-relaxed">
          {dbConnected
            ? "Connected to Supabase PostgreSQL. Changes persist across browsers and devices. Use Clear Workspace to remove all records, or load sample profiles for testing."
            : "Currently using browser LocalStorage because Supabase is not configured yet. You can clear all dummy data right now or connect Supabase in .env for persistent real data."}
        </p>

        <div className="flex flex-wrap items-center gap-3 pt-2">
          <Button
            variant="primary"
            size="sm"
            onClick={handleClearData}
          >
            {clearFeedback ? <Check className="w-3.5 h-3.5" /> : null}
            {clearFeedback ? "Workspace Cleared" : "Clear All Dummy Data (Start Clean)"}
          </Button>

          <Button
            variant="secondary"
            size="sm"
            onClick={handleResetData}
          >
            <RotateCcw className="w-3.5 h-3.5" />
            {resetFeedback ? "Sample Data Loaded" : "Load Sample Records"}
          </Button>

          <Button
            variant="outline"
            size="sm"
            onClick={exportStateJSON}
          >
            <Download className="w-3.5 h-3.5" />
            Export State (.JSON)
          </Button>
        </div>
      </div>

      {/* Section 3: Integrations & Delivery Architecture */}
      <div className="bg-surface p-5 rounded-lg border border-surface-border shadow-subtle space-y-3">
        <div className="flex items-center justify-between pb-3 border-b border-surface-border">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-sage-700" />
            <h3 className="text-sm font-bold text-charcoal-900">
              Database, Email &amp; Voice AI Connections
            </h3>
          </div>
          <Badge variant={dbConnected && emailStatus?.configured ? "sage" : "amber"} size="sm">
            {dbConnected && emailStatus?.configured ? "Production Ready" : "Setup Pending"}
          </Badge>
        </div>

        <div className="space-y-2 text-xs">
          <div className="p-3 bg-background-subtle rounded border border-surface-border flex items-center justify-between gap-4">
            <div>
              <span className="font-semibold text-charcoal-900">PostgreSQL Database (Supabase):</span>
              <p className="text-charcoal-500 text-[11px]">
                {dbConnected
                  ? "Connected to Supabase PostgreSQL — jobs, candidates, resumes, and audit logs persist on server."
                  : dbError
                  ? `Configured in .env, but schema error: ${dbError}`
                  : "Not configured yet. Add SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY to .env."}
              </p>
            </div>
            <Badge variant={dbConnected ? "sage" : "amber"} size="sm">
              {dbConnected ? "Connected" : dbConfigured ? "Schema Error" : "Local Only"}
            </Badge>
          </div>

          <div className="p-3 bg-background-subtle rounded border border-surface-border flex items-center justify-between gap-4">
            <div>
              <span className="font-semibold text-charcoal-900">Email Gateway:</span>
              <p className="text-charcoal-500 text-[11px]">
                {emailStatus?.configured
                  ? `Live delivery active via ${emailStatus.label}.`
                  : "Running in Sandbox Mode. Add Gmail SMTP (SMTP_USER + SMTP_PASS) or RESEND_API_KEY in .env."}
              </p>
            </div>
            <Badge variant={emailStatus?.configured ? "sage" : "neutral"} size="sm">
              {emailStatus?.configured ? emailStatus.label : "Sandbox Active"}
            </Badge>
          </div>

          <div className="p-3 bg-background-subtle rounded border border-surface-border flex items-center justify-between gap-4">
            <div>
              <span className="font-semibold text-charcoal-900">ElevenLabs Voice AI (11Labs):</span>
              <p className="text-charcoal-500 text-[11px]">
                {elevenLabsStatus?.agentConfigured
                  ? "Live Conversational AI Voice Agent & Flash v2.5 TTS active."
                  : elevenLabsStatus?.ttsConfigured
                  ? "ElevenLabs Flash v2.5 TTS active (add ELEVENLABS_AGENT_ID for live voice agent)."
                  : "Using free Browser Web Speech fallback. Add ELEVENLABS_API_KEY (and ELEVENLABS_AGENT_ID) in .env."}
              </p>
            </div>
            <Badge
              variant={
                elevenLabsStatus?.agentConfigured || elevenLabsStatus?.ttsConfigured
                  ? "sage"
                  : "neutral"
              }
              size="sm"
            >
              {elevenLabsStatus?.agentConfigured
                ? "Agent + TTS Active"
                : elevenLabsStatus?.ttsConfigured
                ? "TTS Active"
                : "Browser Fallback"}
            </Badge>
          </div>

          <div className="p-3 bg-background-subtle rounded border border-surface-border flex items-center justify-between">
            <div>
              <span className="font-semibold text-charcoal-900">Document Parsing Engine:</span>
              <p className="text-charcoal-500 text-[11px]">
                In-browser extraction via <strong>pdfjs-dist</strong> & <strong>mammoth.js</strong>.
              </p>
            </div>
            <Badge variant="sage" size="sm">
              Local Browser Execution
            </Badge>
          </div>

          <div className="p-3 bg-background-subtle rounded border border-surface-border flex items-center justify-between">
            <div>
              <span className="font-semibold text-charcoal-900">Screening Engine:</span>
              <p className="text-charcoal-500 text-[11px]">
                Deterministic multi-factor rule engine with configurable scoring weights.
              </p>
            </div>
            <Badge variant="sage" size="sm">
              Zero External Latency
            </Badge>
          </div>
        </div>
      </div>

      {/* Section 4: AI Configuration Status */}
      <div className="bg-surface p-5 rounded-lg border border-surface-border shadow-subtle space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-surface-border">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-sage-700" />
            <h3 className="text-sm font-bold text-charcoal-900">
              AI Configuration Status (Google Gemini)
            </h3>
          </div>
          <Badge variant={aiStatus.available ? "sage" : "amber"} size="sm">
            {aiStatus.available ? "AI Active" : "Demo / Fallback Mode"}
          </Badge>
        </div>

        <div className="space-y-3 text-xs">
          <p className="text-charcoal-600 leading-relaxed">
            {aiStatus.message}
          </p>

          <div className="p-3 bg-background-subtle rounded border border-surface-border space-y-1.5 font-mono text-[11px] text-charcoal-700">
            <div><strong>Active Mode:</strong> {aiStatus.mode?.toUpperCase()}</div>
            <div><strong>Server-Side Variable:</strong> GEMINI_API_KEY</div>
            <div><strong>Status:</strong> {aiStatus.available ? "Connected & Verified" : "Not configured (Running in Demo Mode)"}</div>
          </div>

          {!aiStatus.available && (
            <p className="text-[11px] text-charcoal-500">
              To enable Gemini AI extraction and semantic job matching, add your key to <code className="bg-surface-border px-1 py-0.5 rounded">.env</code>:
              <br />
              <code className="block mt-1 p-2 bg-charcoal-900 text-charcoal-100 rounded font-mono">
                GEMINI_API_KEY=your_gemini_api_key_here
              </code>
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

