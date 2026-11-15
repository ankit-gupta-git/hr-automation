"use client";

import React, { useState } from "react";
import { Modal } from "@/components/ui/Modal";
import { Badge } from "@/components/ui/Badge";
import { Tabs } from "@/components/ui/Tabs";
import { Mail, Phone, MapPin, Briefcase, GraduationCap, FileText, CheckCircle2 } from "lucide-react";

export function ExtractedCandidatePreviewModal({ isOpen, onClose, candidate, rawText }) {
  const [activeTab, setActiveTab] = useState("extracted");

  if (!candidate) return null;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Extracted Resume Data"
      description={`Parsed from document for ${candidate.name}`}
      maxWidth="max-w-2xl"
    >
      <div className="space-y-4">
        <Tabs
          tabs={[
            { id: "extracted", label: "Structured Entities", icon: <CheckCircle2 className="w-3.5 h-3.5" /> },
            { id: "raw", label: "Raw Extracted Text", icon: <FileText className="w-3.5 h-3.5" /> },
          ]}
          activeTab={activeTab}
          onChange={setActiveTab}
        />

        {activeTab === "extracted" ? (
          <div className="space-y-4 text-xs">
            {/* Header info */}
            <div className="p-3 bg-background-subtle rounded border border-surface-border flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <div className="flex items-center gap-2">
                  <h4 className="text-sm font-bold text-charcoal-900">{candidate.name}</h4>
                  {candidate.aiExtracted && (
                    <Badge variant="sage" size="sm">
                      Gemini AI Extracted
                    </Badge>
                  )}
                </div>
                <p className="text-charcoal-600">{candidate.currentRole} • {candidate.currentCompany}</p>
              </div>
              <Badge variant="sage" size="md">
                {candidate.yearsOfExperience ? `${candidate.yearsOfExperience} Years Exp` : "Fresher / Intern"}
              </Badge>
            </div>

            {/* Contact details */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 p-3 bg-surface border border-surface-border rounded">
              <div className="flex items-center gap-1.5 text-charcoal-700">
                <Mail className="w-3.5 h-3.5 text-charcoal-400 shrink-0" />
                <span className="truncate">{candidate.email}</span>
              </div>
              <div className="flex items-center gap-1.5 text-charcoal-700">
                <Phone className="w-3.5 h-3.5 text-charcoal-400 shrink-0" />
                <span className="truncate">{candidate.phone}</span>
              </div>
              <div className="flex items-center gap-1.5 text-charcoal-700">
                <MapPin className="w-3.5 h-3.5 text-charcoal-400 shrink-0" />
                <span className="truncate">{candidate.location}</span>
              </div>
            </div>

            {/* Skills detected */}
            <div>
              <p className="font-semibold text-charcoal-900 mb-1.5 uppercase font-mono tracking-wider text-[11px]">
                Detected Technical & Soft Skills ({candidate.skills?.length || 0})
              </p>
              <div className="flex flex-wrap gap-1.5">
                {candidate.skills?.map((skill, idx) => (
                  <Badge key={idx} variant="sage" size="sm">
                    {skill}
                  </Badge>
                ))}
              </div>
            </div>

            {/* Education */}
            {candidate.education?.length > 0 && (
              <div>
                <p className="font-semibold text-charcoal-900 mb-1.5 uppercase font-mono tracking-wider text-[11px]">
                  Education Credentials
                </p>
                <div className="space-y-1.5">
                  {candidate.education.map((edu, idx) => (
                    <div key={idx} className="p-2 bg-background-subtle rounded border border-surface-border">
                      <div className="font-medium text-charcoal-900">{edu.degree}</div>
                      <div className="text-charcoal-500 text-[11px]">{edu.institution} ({edu.year})</div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Summary */}
            {candidate.summary && (
              <div>
                <p className="font-semibold text-charcoal-900 mb-1 uppercase font-mono tracking-wider text-[11px]">
                  Professional Synthesis
                </p>
                <p className="p-2.5 bg-background-subtle rounded border border-surface-border text-charcoal-700 leading-relaxed">
                  {candidate.summary}
                </p>
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-2">
            <p className="text-[11px] text-charcoal-400">
              Raw plain text extracted by client-side PDF.js / Mammoth parser:
            </p>
            <pre className="p-3 bg-charcoal-900 text-charcoal-100 font-mono text-[11px] rounded h-72 overflow-y-auto whitespace-pre-wrap leading-relaxed select-text">
              {rawText || candidate.rawText || "No raw text available."}
            </pre>
          </div>
        )}
      </div>
    </Modal>
  );
}

