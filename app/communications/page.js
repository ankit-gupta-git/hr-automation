"use client";

import React, { useState, useEffect, useRef, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import {
  Mail,
  Send,
  Eye,
  FileText,
  Clock,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  User,
  RotateCcw,
  Check,
} from "lucide-react";
import { useAppStore } from "@/lib/store/useAppStore";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Tabs } from "@/components/ui/Tabs";
import { Input, Textarea } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import { formatDate, timeAgo } from "@/lib/utils";
import { animatePageIn } from "@/lib/animations";

function CommunicationsPageContent() {
  const containerRef = useRef(null);
  const searchParams = useSearchParams();
  const queryCandidateId = searchParams.get("candidateId");

  const {
    candidates,
    jobs,
    templates,
    sentCommunications,
    sendEmail,
    emailStatus,
  } = useAppStore();

  const [activeTab, setActiveTab] = useState("composer");

  // Composer state
  const [selectedCandidateId, setSelectedCandidateId] = useState(
    queryCandidateId || (candidates[0]?.id || "")
  );
  const [selectedTemplateId, setSelectedTemplateId] = useState(
    templates[0]?.id || ""
  );

  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [sendFeedback, setSendFeedback] = useState(null);
  const [sendError, setSendError] = useState("");

  useEffect(() => {
    animatePageIn(containerRef.current);
  }, []);

  useEffect(() => {
    if (!selectedCandidateId && candidates.length > 0) {
      setSelectedCandidateId(queryCandidateId || candidates[0].id);
    }
  }, [candidates, selectedCandidateId, queryCandidateId]);

  const activeCandidate = candidates.find((c) => c.id === selectedCandidateId);
  const activeJob = jobs.find((j) => j.id === activeCandidate?.jobId);
  const activeTemplate = templates.find((t) => t.id === selectedTemplateId);

  // Template variable interpolation helper
  const interpolate = (text) => {
    if (!text || !activeCandidate) return text || "";
    return text
      .replace(/{candidate_name}/g, activeCandidate.name)
      .replace(/{job_title}/g, activeJob ? activeJob.title : "Position")
      .replace(/{current_company}/g, activeCandidate.currentCompany || "your current team")
      .replace(
        /{top_skills}/g,
        activeCandidate.skills?.slice(0, 3).join(", ") || "software engineering"
      );
  };

  // Populate editor when template or candidate changes
  useEffect(() => {
    if (activeTemplate) {
      setSubject(interpolate(activeTemplate.subject));
      setBody(interpolate(activeTemplate.body));
    }
  }, [selectedTemplateId, selectedCandidateId]);

  const handleSendEmail = async () => {
    if (!activeCandidate || isSending) return;
    setIsSending(true);
    setSendError("");
    setSendFeedback(null);

    try {
      const result = await sendEmail({
        candidateId: activeCandidate.id,
        candidateName: activeCandidate.name,
        candidateEmail: activeCandidate.email,
        jobTitle: activeJob ? activeJob.title : "Requisition",
        templateId: activeTemplate?.id || "custom",
        templateName: activeTemplate?.name || "Custom Message",
        subject,
        body,
      });

      setSendFeedback({
        email: activeCandidate.email,
        simulated: Boolean(result?.simulated),
        provider: result?.provider || "demo",
      });
      setTimeout(() => setSendFeedback(null), 5000);
    } catch (err) {
      setSendError(err.message || "Failed to send email.");
    } finally {
      setIsSending(false);
    }
  };

  const isLiveEmail = Boolean(emailStatus?.configured);

  return (
    <div ref={containerRef} className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-surface-border">
        <div>
          <h1 className="text-xl font-bold text-charcoal-900 tracking-tight">
            Candidate Communications
          </h1>
          <p className="text-xs text-charcoal-500 mt-0.5">
            Personalized candidate outreach, template lifecycle management, and delivery audit history.
          </p>
        </div>

        {/* Live vs Demo Mode Notice */}
        <div className="flex items-center gap-2 px-3 py-1.5 rounded bg-sage-50 border border-sage-200 text-xs text-sage-900">
          <Sparkles className="w-3.5 h-3.5 text-sage-700 shrink-0" />
          <span>
            {isLiveEmail ? (
              <>
                <strong>Live Email Active:</strong> Sending real emails via {emailStatus.label}.
              </>
            ) : (
              <>
                <strong>Simulated Dispatch:</strong> Configure SMTP or Resend in <code className="font-mono">.env</code> to send real emails.
              </>
            )}
          </span>
        </div>
      </div>

      {/* Tabs */}
      <Tabs
        tabs={[
          { id: "composer", label: "Email Outreach & Composer", icon: <Mail className="w-3.5 h-3.5" /> },
          { id: "templates", label: "Email Templates Library", count: templates.length },
          { id: "history", label: "Dispatched Audit Log", count: sentCommunications.length },
        ]}
        activeTab={activeTab}
        onChange={setActiveTab}
      />

      {/* Success Toast Banner */}
      {sendFeedback && (
        <div className="p-3 bg-sage-50 text-sage-900 border border-sage-200 rounded-lg flex items-center justify-between text-xs animate-fadeIn">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-sage-700" />
            <span>
              {sendFeedback.simulated ? "Simulated email logged for" : "Real email delivered to"}{" "}
              <strong>{sendFeedback.email}</strong> ({sendFeedback.provider.toUpperCase()}). Activity timeline updated!
            </span>
          </div>
          <button
            onClick={() => setSendFeedback(null)}
            className="text-sage-700 hover:text-sage-900 text-xs font-semibold"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Error Banner */}
      {sendError && (
        <div className="p-3 bg-rose-50 text-rose-900 border border-rose-200 rounded-lg flex items-center justify-between text-xs">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-rose-700" />
            <span>
              <strong>Delivery Error:</strong> {sendError}
            </span>
          </div>
          <button
            onClick={() => setSendError("")}
            className="text-rose-700 hover:text-rose-900 text-xs font-semibold"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Tab 1: Email Composer */}
      {activeTab === "composer" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Form Side */}
          <div className="lg:col-span-7 bg-surface p-5 rounded-lg border border-surface-border shadow-subtle space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {/* Recipient Candidate */}
              <div>
                <label className="block text-xs font-semibold text-charcoal-700 mb-1">
                  Recipient Candidate *
                </label>
                <select
                  value={selectedCandidateId}
                  onChange={(e) => setSelectedCandidateId(e.target.value)}
                  className="w-full h-9 px-3 text-xs bg-surface border border-surface-border text-charcoal-900 rounded focus:outline-none focus:ring-1 focus:ring-sage-700 font-medium"
                >
                  {candidates.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} ({c.email}) — {c.status}
                    </option>
                  ))}
                </select>
              </div>

              {/* Template Preset */}
              <div>
                <label className="block text-xs font-semibold text-charcoal-700 mb-1">
                  Template Preset *
                </label>
                <select
                  value={selectedTemplateId}
                  onChange={(e) => setSelectedTemplateId(e.target.value)}
                  className="w-full h-9 px-3 text-xs bg-surface border border-surface-border text-charcoal-900 rounded focus:outline-none focus:ring-1 focus:ring-sage-700 font-medium"
                >
                  {templates.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.name} ({t.type})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Recipient Details Card */}
            {activeCandidate && (
              <div className="p-3 bg-background-subtle rounded border border-surface-border text-xs flex items-center justify-between">
                <div>
                  <span className="font-semibold text-charcoal-900">
                    To: {activeCandidate.name} &lt;{activeCandidate.email}&gt;
                  </span>
                  <p className="text-charcoal-500 text-[11px] mt-0.5">
                    Target: {activeJob ? activeJob.title : "General Requisition"} • Stage: {activeCandidate.status}
                  </p>
                </div>
                <Badge variant="sage" size="sm">
                  {activeCandidate.matchScore}% Match
                </Badge>
              </div>
            )}

            {/* Subject */}
            <Input
              label="Email Subject *"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="e.g. Update regarding your application..."
            />

            {/* Body */}
            <div>
              <label className="block text-xs font-medium text-charcoal-700 mb-1">
                Email Message Body *
              </label>
              <textarea
                rows={9}
                value={body}
                onChange={(e) => setBody(e.target.value)}
                className="w-full p-3 text-xs bg-surface border border-surface-border text-charcoal-900 rounded focus:outline-none focus:ring-1 focus:ring-sage-700 resize-y font-sans leading-relaxed"
              />
              <p className="text-[11px] text-charcoal-400 mt-1">
                Variables supported: <code className="font-mono text-sage-800">{"{candidate_name}"}</code>, <code className="font-mono text-sage-800">{"{job_title}"}</code>, <code className="font-mono text-sage-800">{"{current_company}"}</code>, <code className="font-mono text-sage-800">{"{top_skills}"}</code>
              </p>
            </div>

            {/* Actions */}
            <div className="flex items-center justify-between pt-3 border-t border-surface-border">
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  if (activeTemplate) {
                    setSubject(interpolate(activeTemplate.subject));
                    setBody(interpolate(activeTemplate.body));
                  }
                }}
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset Template
              </Button>

              <div className="flex items-center gap-2">
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => setIsPreviewOpen(true)}
                >
                  <Eye className="w-3.5 h-3.5" />
                  Full Preview
                </Button>
                <Button
                  variant="primary"
                  size="sm"
                  disabled={isSending || !activeCandidate}
                  onClick={handleSendEmail}
                >
                  <Send className="w-3.5 h-3.5" />
                  {isSending
                    ? "Sending..."
                    : isLiveEmail
                    ? "Send Real Email"
                    : "Send Simulated Email"}
                </Button>
              </div>
            </div>
          </div>

          {/* Live Preview Side */}
          <div className="lg:col-span-5 bg-surface p-5 rounded-lg border border-surface-border shadow-subtle space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-surface-border">
              <h3 className="text-xs font-semibold text-charcoal-900 uppercase font-mono tracking-wider flex items-center gap-1.5">
                <Eye className="w-3.5 h-3.5 text-sage-700" />
                Client-Rendered Email Preview
              </h3>
              <Badge variant={isLiveEmail ? "sage" : "amber"} size="sm">
                {isLiveEmail ? emailStatus.label : "Sandbox Mode"}
              </Badge>
            </div>

            <div className="bg-background-subtle p-4 rounded border border-surface-border/80 space-y-3 text-xs">
              <div className="space-y-1 pb-2 border-b border-surface-border">
                <div className="text-charcoal-500 text-[11px]">
                  <strong className="text-charcoal-700">From:</strong> HRMS Talent Acquisition
                </div>
                <div className="text-charcoal-500 text-[11px]">
                  <strong className="text-charcoal-700">To:</strong> {activeCandidate?.name} &lt;{activeCandidate?.email}&gt;
                </div>
                <div className="text-charcoal-900 font-semibold pt-1">
                  {subject || "No subject provided"}
                </div>
              </div>

              <div className="text-charcoal-800 whitespace-pre-wrap leading-relaxed font-sans min-h-[220px]">
                {body || "Select a candidate and template to preview message content."}
              </div>
            </div>

            <div className="p-3 bg-amber-subtle text-amber-DEFAULT border border-amber-border rounded text-[11px] leading-relaxed">
              {isLiveEmail ? (
                <>
                  <strong>Live Delivery:</strong> Clicking Send will deliver an actual email to <strong>{activeCandidate?.email || "the candidate"}</strong> via {emailStatus.label} and log it to the audit trail.
                </>
              ) : (
                <>
                  <strong>Notice:</strong> No SMTP or Resend credentials detected. Messages log locally in sandbox mode until <code className="font-mono">SMTP_USER</code>/<code className="font-mono">SMTP_PASS</code> or <code className="font-mono">RESEND_API_KEY</code> is added.
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: Templates Library */}
      {activeTab === "templates" && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {templates.map((tpl) => (
            <div
              key={tpl.id}
              className="bg-surface p-5 rounded-lg border border-surface-border shadow-subtle space-y-3 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-sm font-bold text-charcoal-900">
                    {tpl.name}
                  </h3>
                  <Badge
                    variant={
                      tpl.type === "Shortlist"
                        ? "sage"
                        : tpl.type === "Interview"
                        ? "sky"
                        : tpl.type === "Offer"
                        ? "sage"
                        : "rose"
                    }
                    size="sm"
                  >
                    {tpl.type}
                  </Badge>
                </div>

                <div className="text-xs font-semibold text-charcoal-700 mb-1">
                  Subject: <span className="font-normal text-charcoal-600">{tpl.subject}</span>
                </div>

                <pre className="p-3 bg-background-subtle rounded border border-surface-border text-charcoal-700 font-sans text-xs whitespace-pre-wrap leading-relaxed max-h-40 overflow-y-auto">
                  {tpl.body}
                </pre>
              </div>

              <div className="pt-2 border-t border-surface-border flex justify-end">
                <Button
                  variant="secondary"
                  size="xs"
                  onClick={() => {
                    setSelectedTemplateId(tpl.id);
                    setActiveTab("composer");
                  }}
                >
                  Use Template in Composer
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Tab 3: Dispatched Communications Audit Log */}
      {activeTab === "history" && (
        <div className="bg-surface border border-surface-border rounded-lg shadow-subtle overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-surface-border bg-background-subtle/60 text-[11px] font-mono uppercase text-charcoal-500">
                  <th className="py-2.5 px-4 font-semibold">Recipient Candidate</th>
                  <th className="py-2.5 px-4 font-semibold">Job Requisition</th>
                  <th className="py-2.5 px-4 font-semibold">Template Used</th>
                  <th className="py-2.5 px-4 font-semibold">Subject Line</th>
                  <th className="py-2.5 px-3 font-semibold">Delivery Mode</th>
                  <th className="py-2.5 px-3 font-semibold">Dispatched At</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-surface-border">
                {sentCommunications.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-12 text-center text-charcoal-400">
                      No communications sent yet. Use the composer tab to dispatch emails.
                    </td>
                  </tr>
                ) : (
                  sentCommunications.map((comm) => (
                    <tr
                      key={comm.id}
                      className="hover:bg-background-subtle/50 transition-colors"
                    >
                      <td className="py-3 px-4">
                        <div className="font-semibold text-charcoal-900">
                          {comm.candidateName}
                        </div>
                        <div className="text-[11px] text-charcoal-500">
                          {comm.candidateEmail}
                        </div>
                      </td>

                      <td className="py-3 px-4 font-medium text-charcoal-800">
                        {comm.jobTitle}
                      </td>

                      <td className="py-3 px-4">
                        <Badge variant="sage" size="sm">
                          {comm.templateName}
                        </Badge>
                      </td>

                      <td className="py-3 px-4 text-charcoal-700 truncate max-w-[240px]">
                        {comm.subject}
                      </td>

                      <td className="py-3 px-3">
                        <span className="inline-flex items-center gap-1 font-mono text-[10px] px-1.5 py-0.5 rounded bg-sage-50 text-sage-800 border border-sage-200">
                          <Check className="w-2.5 h-2.5" />
                          {comm.status}
                        </span>
                      </td>

                      <td className="py-3 px-3 font-mono text-charcoal-400 text-[11px]">
                        {formatDate(comm.sentAt)}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Modal Full Preview */}
      <Modal
        isOpen={isPreviewOpen}
        onClose={() => setIsPreviewOpen(false)}
        title="Email Communication Preview"
        description="Review formatted layout prior to dispatch"
        maxWidth="max-w-xl"
      >
        <div className="space-y-4 text-xs">
          <div className="p-3 bg-background-subtle rounded border border-surface-border space-y-1">
            <div>
              <span className="font-semibold text-charcoal-700">To: </span>
              <span className="text-charcoal-900 font-mono">
                {activeCandidate?.name} &lt;{activeCandidate?.email}&gt;
              </span>
            </div>
            <div>
              <span className="font-semibold text-charcoal-700">Subject: </span>
              <span className="text-charcoal-900 font-semibold">{subject}</span>
            </div>
          </div>

          <div className="p-4 bg-surface border border-surface-border rounded whitespace-pre-wrap text-charcoal-800 leading-relaxed font-sans max-h-72 overflow-y-auto">
            {body}
          </div>

          <div className="flex justify-end gap-2 pt-2 border-t border-surface-border">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setIsPreviewOpen(false)}
            >
              Close
            </Button>
            <Button
              variant="primary"
              size="sm"
              onClick={() => {
                setIsPreviewOpen(false);
                handleSendEmail();
              }}
            >
              <Send className="w-3.5 h-3.5" />
              Confirm & Dispatch
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}

export default function CommunicationsPage() {
  return (
    <Suspense fallback={<div className="p-8 text-xs text-charcoal-400 font-mono">Loading communications center...</div>}>
      <CommunicationsPageContent />
    </Suspense>
  );
}
