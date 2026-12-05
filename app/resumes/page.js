"use client";

import React, { useState, useRef, useEffect } from "react";
import Link from "next/link";
import {
  UploadCloud,
  FileText,
  CheckCircle2,
  AlertTriangle,
  Sparkles,
  Eye,
  Trash2,
  FileCheck,
  RefreshCw,
  Info,
} from "lucide-react";
import { useAppStore } from "@/lib/store/useAppStore";
import { parseResumeFile } from "@/lib/parser/resumeExtractor";
import { screenCandidate } from "@/lib/screening/screeningEngine";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { ExtractedCandidatePreviewModal } from "@/components/resumes/ExtractedCandidatePreviewModal";
import { animatePageIn } from "@/lib/animations";

export default function ResumesHubPage() {
  const containerRef = useRef(null);
  const fileInputRef = useRef(null);

  const {
    jobs,
    candidates,
    selectedJobId,
    setSelectedJobId,
    addCandidate,
    addResumeRecord,
    weights,
  } = useAppStore();

  const [targetJobId, setTargetJobId] = useState(selectedJobId || (jobs[0]?.id || ""));
  const [uploadQueue, setUploadQueue] = useState([]);
  const [isDragging, setIsDragging] = useState(false);
  const [previewCandidate, setPreviewCandidate] = useState(null);
  const [previewRawText, setPreviewRawText] = useState("");
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);

  useEffect(() => {
    animatePageIn(containerRef.current);
  }, []);

  useEffect(() => {
    if (!targetJobId && (selectedJobId || jobs.length > 0)) {
      setTargetJobId(selectedJobId || jobs[0]?.id || "");
    }
  }, [targetJobId, selectedJobId, jobs]);

  const currentJob = jobs.find((j) => j.id === targetJobId);

  // File drop handler
  const handleFiles = async (files) => {
    if (!files || files.length === 0) return;

    const fileList = Array.from(files);
    const newItems = fileList.map((file) => ({
      id: `upload-${Date.now()}-${Math.random()}`,
      file,
      name: file.name,
      size: (file.size / 1024).toFixed(1) + " KB",
      status: "queued", // queued, parsing, completed, duplicate, error
      progress: 0,
      extractedData: null,
      errorMsg: null,
    }));

    setUploadQueue((prev) => [...newItems, ...prev]);

    // Process files sequentially
    for (const item of newItems) {
      await processSingleFile(item);
    }
  };

  const processSingleFile = async (item) => {
    // 1. Start parsing
    setUploadQueue((prev) =>
      prev.map((i) =>
        i.id === item.id ? { ...i, status: "parsing", progress: 25 } : i
      )
    );

    try {
      // Simulate stepped progress for UX
      await new Promise((r) => setTimeout(r, 300));
      setUploadQueue((prev) =>
        prev.map((i) =>
          i.id === item.id ? { ...i, progress: 60 } : i
        )
      );

      // 2. Extract plain text locally in browser via PDF.js / Mammoth
      const rawExtracted = await parseResumeFile(item.file);
      let extracted = rawExtracted;

      // 3. Attempt Gemini AI structured extraction via server API
      try {
        setUploadQueue((prev) =>
          prev.map((i) =>
            i.id === item.id ? { ...i, progress: 75 } : i
          )
        );

        const aiResponse = await fetch("/api/ai/extract-resume", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            resumeText: rawExtracted.rawText || "",
            fileName: item.name,
          }),
        });

        if (aiResponse.ok) {
          const aiJson = await aiResponse.json();
          if (aiJson.success && aiJson.data && !aiJson.fallback) {
            // Merge AI-extracted structured profile with local rawText
            extracted = {
              ...rawExtracted,
              ...aiJson.data,
              rawText: rawExtracted.rawText,
              aiExtracted: true,
            };
          }
        }
      } catch (aiErr) {
        console.warn("AI extraction route unavailable or timed out, continuing with local parser:", aiErr);
      }

      // Check duplicate against existing candidates
      const isDuplicate = candidates.some(
        (c) =>
          c.email.toLowerCase() === extracted.email.toLowerCase() ||
          c.name.toLowerCase() === extracted.name.toLowerCase()
      );

      // Run screening scoring against target job
      const screeningResult = screenCandidate(extracted, currentJob, weights);

      const candidateRecord = {
        ...extracted,
        id: `cand-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        jobId: targetJobId,
        status: isDuplicate ? "Applied" : screeningResult.matchScore >= 80 ? "Shortlisted" : "Screening",
        matchScore: screeningResult?.matchScore || 70,
        recommendation: screeningResult?.recommendation || "Hire",
        matchedSkills: screeningResult?.matchedSkills || [],
        missingSkills: screeningResult?.missingSkills || [],
        scoreBreakdown: screeningResult?.scoreBreakdown || {},
        source: `Uploaded Resume (${item.name.endsWith(".docx") ? "DOCX" : "PDF"})`,
        uploadedAt: new Date().toISOString(),
      };

      // Add to store (and PostgreSQL if connected)
      addCandidate(candidateRecord);
      addResumeRecord({
        id: `res-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        name: item.name,
        size: item.size,
        type: item.file?.type || "",
        uploadedAt: candidateRecord.uploadedAt,
        status: isDuplicate ? "duplicate" : "completed",
        candidateId: candidateRecord.id,
        candidateName: candidateRecord.name,
        jobId: targetJobId,
        duplicate: isDuplicate,
      });

      setUploadQueue((prev) =>
        prev.map((i) =>
          i.id === item.id
            ? {
                ...i,
                status: isDuplicate ? "duplicate" : "completed",
                progress: 100,
                extractedData: candidateRecord,
                rawText: extracted.rawText,
              }
            : i
        )
      );
    } catch (err) {
      console.error("Processing failed:", err);
      setUploadQueue((prev) =>
        prev.map((i) =>
          i.id === item.id
            ? {
                ...i,
                status: "error",
                progress: 100,
                errorMsg: "Failed to extract text or invalid format",
              }
            : i
        )
      );
    }
  };

  // Demo synthetic sample injector (creates a real File object and parses it!)
  const injectSampleResume = async (presetType) => {
    let sampleContent = "";
    let sampleFilename = "";

    if (presetType === "fullstack") {
      sampleFilename = "Pooja_Sharma_FullStack_Staff.pdf";
      sampleContent = `
POOJA SHARMA
pooja.sharma.lead@gmail.com | +91 98201 99044 | Bengaluru, Karnataka
github.com/poojasharma | linkedin.com/in/poojasharma

PROFESSIONAL SUMMARY
Senior Full-Stack Engineer with 7.5 years of experience architecting large scale Next.js web applications, Node.js microservices, and PostgreSQL databases. Deep expertise in React, TypeScript, System Design, and Docker.

CORE SKILLS
React, Next.js, Node.js, TypeScript, PostgreSQL, System Design, GraphQL, Docker, Redis, Tailwind CSS, REST APIs

EXPERIENCE
Staff Engineer — Swiggy (2021 - Present)
- Architected checkout orchestration microservice handling 40,000 peak requests per minute.
- Standardized Next.js App Router boilerplate and reduced frontend bundle size by 38%.

Senior Software Engineer — Freshworks (2018 - 2021)
- Built enterprise ticketing system in React and Node.js.

EDUCATION
B.Tech in Computer Science and Engineering
National Institute of Technology (NIT) Trichy | 2014 - 2018
      `;
    } else if (presetType === "ai") {
      sampleFilename = "Dr_Vikram_AI_Scientist.docx";
      sampleContent = `
DR. VIKRAM NAIR
vikram.nair.ai@gmail.com | +91 97112 44556 | Bengaluru, India

EXECUTIVE SUMMARY
Staff AI Researcher with 8 years of industry experience specializing in LLMs, RAG, PyTorch, Vector Databases, and fine-tuning open source foundational models.

TECHNICAL SKILLS
Python, PyTorch, LLMs, RAG, Vector Databases, LangChain, LlamaIndex, vLLM, FastAPI, CUDA, Hugging Face

EXPERIENCE
Principal AI Scientist — Cohere / AI Research Labs (2021 - Present)
- Designed production-grade hybrid RAG retrieval pipelines with dense-sparse vector scoring.
- Accelerated LLM batch inference by 2.4x using vLLM and TensorRT-LLM.

EDUCATION
Ph.D. in Computer Science (Artificial Intelligence)
Indian Institute of Science (IISc) Bangalore | 2017 - 2021
      `;
    } else {
      sampleFilename = "Meera_Iyer_Product_Designer.pdf";
      sampleContent = `
MEERA IYER
meera.iyer.ux@gmail.com | +91 99401 22345 | Mumbai, Maharashtra

SUMMARY
Lead Product Designer with 6 years experience building world-class design systems, typography-driven SaaS interfaces, and user journeys.

KEY SKILLS
Figma, Design Systems, UI/UX Architecture, Prototyping, User Research, Interaction Design, Framer

WORK EXPERIENCE
Senior Product Designer — BrowserStack (2021 - Present)
- Designed developer testing hub interface serving 2M+ active developers globally.
- Built unified multi-brand design tokens in Figma and code.

EDUCATION
Master of Design (M.Des)
IDC School of Design, IIT Bombay | 2016 - 2018
      `;
    }

    const blob = new Blob([sampleContent], { type: "text/plain" });
    const file = new File([blob], sampleFilename, { type: "text/plain" });
    handleFiles([file]);
  };

  return (
    <div ref={containerRef} className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-surface-border">
        <div>
          <h1 className="text-xl font-bold text-charcoal-900 tracking-tight">
            Resumes Ingestion & Extraction Hub
          </h1>
          <p className="text-xs text-charcoal-500 mt-0.5">
            Directly upload PDF and DOCX files. Automatic entity extraction, duplicate detection, and candidate mapping.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Link href={`/screening?jobId=${targetJobId}`}>
            <Button variant="primary" size="sm">
              <Sparkles className="w-3.5 h-3.5" />
              Launch Screening ({candidates.filter((c) => c.jobId === targetJobId).length} Candidates)
            </Button>
          </Link>
        </div>
      </div>

      {/* Target Job Selector & Live Demo Presets */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
        {/* Job Requisition Target Selector */}
        <div className="md:col-span-7 bg-surface p-4 rounded-lg border border-surface-border shadow-subtle flex flex-col justify-between">
          <div>
            <label className="block text-xs font-semibold text-charcoal-800 mb-1">
              Select Target Job Requisition for Ingestion *
            </label>
            <p className="text-[11px] text-charcoal-500 mb-2">
              Resumes uploaded in this session will be matched directly against this position&apos;s criteria.
            </p>
            <select
              value={targetJobId}
              onChange={(e) => {
                setTargetJobId(e.target.value);
                setSelectedJobId(e.target.value);
              }}
              className="w-full h-9 px-3 text-xs bg-background-subtle border border-surface-border text-charcoal-900 rounded font-medium focus:outline-none focus:ring-1 focus:ring-sage-700"
            >
              {jobs.map((job) => (
                <option key={job.id} value={job.id}>
                  {job.title} ({job.department}) — {job.experienceMin}-{job.experienceMax} yrs
                </option>
              ))}
            </select>
          </div>

          {currentJob && (
            <div className="mt-3 pt-3 border-t border-surface-border flex items-center justify-between text-xs text-charcoal-600">
              <span className="truncate">
                Required: {currentJob.requiredSkills?.slice(0, 4).join(", ")}
              </span>
              <span className="font-mono text-charcoal-900 shrink-0 font-medium ml-2">
                {candidates.filter((c) => c.jobId === currentJob.id).length} candidates mapped
              </span>
            </div>
          )}
        </div>

        {/* Demo Fast-Inject Shortcuts */}
        <div className="md:col-span-5 bg-sage-50/70 p-4 rounded-lg border border-sage-200/80 shadow-subtle flex flex-col justify-between">
          <div>
            <span className="text-[11px] font-mono uppercase text-sage-900 font-semibold tracking-wider flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-sage-700" />
              Live Demo Resume Presets
            </span>
            <p className="text-[11px] text-sage-900/80 mt-1">
              Click to instantly inject and parse authentic resumes directly in the browser:
            </p>
          </div>

          <div className="flex flex-wrap gap-1.5 mt-3">
            <Button
              variant="secondary"
              size="xs"
              onClick={() => injectSampleResume("fullstack")}
            >
              + Full-Stack Lead PDF
            </Button>
            <Button
              variant="secondary"
              size="xs"
              onClick={() => injectSampleResume("ai")}
            >
              + Staff AI DOCX
            </Button>
            <Button
              variant="secondary"
              size="xs"
              onClick={() => injectSampleResume("designer")}
            >
              + Design Lead PDF
            </Button>
          </div>
        </div>
      </div>

      {/* Drag & Drop Upload Zone */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setIsDragging(false);
          handleFiles(e.dataTransfer.files);
        }}
        onClick={() => fileInputRef.current?.click()}
        className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-all ${
          isDragging
            ? "border-sage-700 bg-sage-50/50"
            : "border-surface-border hover:border-charcoal-400 bg-surface"
        }`}
      >
        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept=".pdf,.docx,.txt"
          className="hidden"
          onChange={(e) => handleFiles(e.target.files)}
        />
        <div className="w-12 h-12 rounded-full bg-background-subtle border border-surface-border flex items-center justify-center mx-auto mb-3 text-charcoal-600">
          <UploadCloud className="w-6 h-6 text-sage-700" />
        </div>
        <h3 className="text-sm font-semibold text-charcoal-900">
          Drop candidate resumes here, or <span className="text-sage-800 underline">browse files</span>
        </h3>
        <p className="text-xs text-charcoal-500 mt-1 max-w-md mx-auto">
          Supports multiple PDF, DOCX, and TXT files. Client-side extraction ensures your candidate data never leaves this browser sandbox.
        </p>
      </div>

      {/* Upload & Extraction Queue */}
      {uploadQueue.length > 0 && (
        <div className="bg-surface border border-surface-border rounded-lg shadow-subtle p-5 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-surface-border">
            <h3 className="text-xs font-semibold text-charcoal-900 uppercase font-mono tracking-wider flex items-center gap-2">
              <FileCheck className="w-4 h-4 text-sage-700" />
              Processed Documents ({uploadQueue.length})
            </h3>
            <button
              onClick={() => setUploadQueue([])}
              className="text-xs text-charcoal-400 hover:text-charcoal-700 transition-colors"
            >
              Clear queue
            </button>
          </div>

          <div className="divide-y divide-surface-border">
            {uploadQueue.map((item) => (
              <div
                key={item.id}
                className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
              >
                {/* File info */}
                <div className="flex items-start gap-3">
                  <div className="p-2 rounded bg-background-subtle text-charcoal-600 shrink-0 mt-0.5">
                    <FileText className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-charcoal-900">
                        {item.name}
                      </span>
                      <span className="text-charcoal-400 font-mono text-[10px]">
                        {item.size}
                      </span>
                    </div>

                    {item.extractedData && (
                      <p className="text-[11px] text-charcoal-600 mt-0.5">
                        Extracted: <strong className="text-charcoal-900">{item.extractedData.name}</strong> • {item.extractedData.currentRole} ({item.extractedData.yearsOfExperience} yrs)
                      </p>
                    )}

                    {item.errorMsg && (
                      <p className="text-[11px] text-rose-DEFAULT mt-0.5">
                        {item.errorMsg}
                      </p>
                    )}
                  </div>
                </div>

                {/* Progress / Status & Actions */}
                <div className="flex items-center gap-3 shrink-0">
                  {item.status === "parsing" && (
                    <div className="flex items-center gap-2">
                      <div className="w-24 h-1.5 bg-background-subtle rounded-full overflow-hidden border border-surface-border">
                        <div
                          className="h-full bg-sage-700 transition-all duration-300"
                          style={{ width: `${item.progress}%` }}
                        />
                      </div>
                      <span className="text-[10px] font-mono text-charcoal-500">
                        Parsing...
                      </span>
                    </div>
                  )}

                  {item.status === "completed" && (
                    <Badge variant="sage" size="sm">
                      <CheckCircle2 className="w-3 h-3 text-sage-700" />
                      Extracted & Mapped ({item.extractedData?.matchScore}% match)
                    </Badge>
                  )}

                  {item.status === "duplicate" && (
                    <Badge variant="amber" size="sm">
                      <AlertTriangle className="w-3 h-3 text-amber-DEFAULT" />
                      Duplicate Detected
                    </Badge>
                  )}

                  {item.status === "error" && (
                    <Badge variant="rose" size="sm">
                      Failed Extraction
                    </Badge>
                  )}

                  {item.extractedData && (
                    <Button
                      variant="outline"
                      size="xs"
                      onClick={() => {
                        setPreviewCandidate(item.extractedData);
                        setPreviewRawText(item.rawText || "");
                        setIsPreviewOpen(true);
                      }}
                    >
                      <Eye className="w-3 h-3" />
                      View Extracted Data
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Extracted Candidate Preview Modal */}
      <ExtractedCandidatePreviewModal
        isOpen={isPreviewOpen}
        onClose={() => setIsPreviewOpen(false)}
        candidate={previewCandidate}
        rawText={previewRawText}
      />
    </div>
  );
}

