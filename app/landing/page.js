"use client";

import React, { useRef, useEffect } from "react";
import Link from "next/link";
import {
  Layers,
  Cpu,
  FileCheck2,
  Sparkles,
  Sliders,
  ShieldCheck,
  ArrowRight,
  Database,
  Lock,
  Workflow,
  Zap,
  Users,
  Briefcase,
  Mail,
  BarChart3,
  CheckCircle2,
  AlertCircle,
  FileText,
  Clock,
  Terminal,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { animatePageIn } from "@/lib/animations";

export default function LandingPage() {
  const containerRef = useRef(null);

  useEffect(() => {
    animatePageIn(containerRef.current);
  }, []);

  return (
    <div ref={containerRef} className="space-y-12 max-w-5xl mx-auto py-4">
      {/* Hero Section */}
      <section className="text-center space-y-4 pt-4 pb-8 border-b border-surface-border">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded bg-sage-50 border border-sage-200 text-xs text-sage-900 font-mono">
          <span className="w-2 h-2 rounded-full bg-sage-700 animate-pulse" />
          SYSTEM BLUEPRINT & ARCHITECTURE SPECIFICATION
        </div>

        <h1 className="text-3xl sm:text-4xl font-extrabold text-charcoal-900 tracking-tight max-w-3xl mx-auto leading-tight">
          HRMS: Independent Talent Intelligence & Screening Architecture
        </h1>

        <p className="text-sm text-charcoal-600 max-w-2xl mx-auto leading-relaxed">
          An editorial, high-precision recruitment management platform engineered for talent acquisition teams. Built with client-side document extraction, deterministic multi-factor weighted scoring, and end-to-end candidate lifecycle orchestration without external vendor dependencies.
        </p>

        <div className="flex flex-wrap items-center justify-center gap-3 pt-3">
          <Link href="/">
            <Button variant="primary" size="md">
              Launch Recruitment Console
              <ArrowRight className="w-4 h-4" />
            </Button>
          </Link>

          <Link href="/screening">
            <Button variant="secondary" size="md">
              <Sparkles className="w-4 h-4 text-sage-700" />
              Test Screening Engine
            </Button>
          </Link>
        </div>
      </section>

      {/* 1. Purpose & Problem Space */}
      <section className="space-y-4">
        <div>
          <span className="text-[11px] font-mono uppercase text-sage-800 font-semibold tracking-wider">
            01. System Purpose & Industry Context
          </span>
          <h2 className="text-xl font-bold text-charcoal-900 tracking-tight mt-1">
            Why HRMS Exists: Solving the Modern ATS Dilemma
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          {/* Traditional ATS Pitfalls */}
          <div className="p-5 bg-surface border border-surface-border rounded-lg shadow-subtle space-y-3">
            <div className="flex items-center gap-2 text-rose-DEFAULT font-bold text-sm">
              <AlertCircle className="w-4 h-4" />
              Traditional ATS Limitations
            </div>
            <ul className="space-y-2 text-charcoal-600">
              <li className="flex items-start gap-2">
                <span className="text-rose-DEFAULT font-bold">•</span>
                <span><strong>Naive Keyword Matching:</strong> Misses qualified candidates who use synonyms (e.g. &quot;Go&quot; vs &quot;Golang&quot;, &quot;Postgres&quot; vs &quot;PostgreSQL&quot;).</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-rose-DEFAULT font-bold">•</span>
                <span><strong>Black-Box Hallucination:</strong> Generic LLM screening often invents reasons or fails to explain why an applicant was rejected.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-rose-DEFAULT font-bold">•</span>
                <span><strong>Third-Party Vendor Lock-in:</strong> Heavy reliance on external APIs (Indeed, LinkedIn) and recurring subscription friction.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-rose-DEFAULT font-bold">•</span>
                <span><strong>Data Leakage:</strong> Candidate resumes and PII uploaded indiscriminately to external cloud AI models.</span>
              </li>
            </ul>
          </div>

          {/* Orbit HR Solution */}
          <div className="p-5 bg-surface border border-surface-border rounded-lg shadow-subtle space-y-3">
            <div className="flex items-center gap-2 text-sage-800 font-bold text-sm">
              <CheckCircle2 className="w-4 h-4 text-sage-700" />
              The Orbit HR Architecture
            </div>
            <ul className="space-y-2 text-charcoal-600">
              <li className="flex items-start gap-2">
                <span className="text-sage-800 font-bold">•</span>
                <span><strong>Deterministic Evaluation:</strong> Transparent, auditable scoring rubric based on verified technical tokens, tenure, and degree tier.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-sage-800 font-bold">•</span>
                <span><strong>Configurable Weights:</strong> HR teams control the exact balance (Skills %, Experience %, Domain %, Education %).</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-sage-800 font-bold">•</span>
                <span><strong>100% In-Browser Extraction:</strong> PDF & DOCX byte streams are parsed on the client side via PDF.js and Mammoth.js. Zero candidate data leaves the browser.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-sage-800 font-bold">•</span>
                <span><strong>Direct Ingestion:</strong> HR uploads resumes downloaded from any source with zero platform lock-in.</span>
              </li>
            </ul>
          </div>
        </div>
      </section>

      {/* 2. System Architecture Blueprint */}
      <section className="space-y-4">
        <div>
          <span className="text-[11px] font-mono uppercase text-sage-800 font-semibold tracking-wider">
            02. Architecture & Data Flow
          </span>
          <h2 className="text-xl font-bold text-charcoal-900 tracking-tight mt-1">
            Multi-Tier Technical Architecture
          </h2>
          <p className="text-xs text-charcoal-500 mt-0.5">
            Decoupled presentation, parsing, heuristic scoring, and persistent state layers.
          </p>
        </div>

        {/* Visual Architecture Diagram Box */}
        <div className="bg-charcoal-900 text-charcoal-100 p-6 rounded-lg font-mono text-xs overflow-x-auto shadow-elevated border border-charcoal-700">
          <div className="flex items-center justify-between pb-3 border-b border-charcoal-800 mb-4 text-[11px]">
            <span className="text-sage-300 flex items-center gap-2">
              <Terminal className="w-3.5 h-3.5" />
              ORBIT_HR_DATA_PIPELINE_SCHEMATIC
            </span>
            <span className="text-charcoal-400">Client-Side Runtime Flow</span>
          </div>

          <div className="space-y-3 leading-relaxed text-charcoal-300">
            <div className="p-3 bg-charcoal-800/80 rounded border border-charcoal-700">
              <span className="text-white font-bold">[1. INGESTION LAYER]</span>
              <p className="text-charcoal-400 mt-1">
                Raw Resume (.PDF, .DOCX, .TXT) ──&gt; Drag-and-Drop Zone ──&gt; Binary ArrayBuffer
              </p>
            </div>

            <div className="text-center text-sage-400 font-bold">▼</div>

            <div className="p-3 bg-charcoal-800/80 rounded border border-charcoal-700">
              <span className="text-white font-bold">[2. CLIENT-SIDE EXTRACTION ENGINE]</span>
              <p className="text-charcoal-400 mt-1">
                pdfjs-dist (PDF Stream) / mammoth.js (DOCX AST) ──&gt; Raw Unicode Text ──&gt; Semantic Entity Parser (Regex + Heuristics for Email, Phone, Skills Dictionary, Experience Span, Degree Tier)
              </p>
            </div>

            <div className="text-center text-sage-400 font-bold">▼</div>

            <div className="p-3 bg-charcoal-800/80 rounded border border-charcoal-700">
              <span className="text-white font-bold">[3. HEURISTIC SCREENING MATRIX]</span>
              <p className="text-charcoal-400 mt-1">
                Candidate Profile + Target Job Requisition ──&gt; Fuzzy Skill Normalization (Aliases: ReactJS-&gt;React, Postgres-&gt;PostgreSQL) ──&gt; Weighted Score Matrix (Skills 40% + Exp 30% + Domain 20% + Edu 10%) ──&gt; Rationale Generator
              </p>
            </div>

            <div className="text-center text-sage-400 font-bold">▼</div>

            <div className="p-3 bg-charcoal-800/80 rounded border border-charcoal-700">
              <span className="text-white font-bold">[4. STATE FABRIC & ORCHESTRATION]</span>
              <p className="text-charcoal-400 mt-1">
                Zustand Store ──&gt; LocalStorage Persistence ──&gt; Reactivity across Overview Dashboard, Ranking Table, Candidate Dossier, and Simulated Email Dispatch
              </p>
            </div>
          </div>
        </div>

        {/* Technical Stack Specifications */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
          <div className="p-4 bg-surface border border-surface-border rounded-lg space-y-1.5">
            <div className="flex items-center gap-2 text-charcoal-900 font-bold">
              <Layers className="w-4 h-4 text-sage-700" />
              Presentation Layer
            </div>
            <p className="text-charcoal-500 text-[11px] leading-relaxed">
              Next.js 14 App Router, pure JavaScript (ES6+), Tailwind CSS, GSAP for restrained animations.
            </p>
          </div>

          <div className="p-4 bg-surface border border-surface-border rounded-lg space-y-1.5">
            <div className="flex items-center gap-2 text-charcoal-900 font-bold">
              <Cpu className="w-4 h-4 text-sage-700" />
              Parsing Subsystem
            </div>
            <p className="text-charcoal-500 text-[11px] leading-relaxed">
              <code>pdfjs-dist</code> legacy worker + <code>mammoth.js</code> in-browser DOCX raw text extraction.
            </p>
          </div>

          <div className="p-4 bg-surface border border-surface-border rounded-lg space-y-1.5">
            <div className="flex items-center gap-2 text-charcoal-900 font-bold">
              <Sliders className="w-4 h-4 text-sage-700" />
              Scoring Matrix
            </div>
            <p className="text-charcoal-500 text-[11px] leading-relaxed">
              Deterministic 4-factor formula with configurable weights and alias dictionary normalization.
            </p>
          </div>

          <div className="p-4 bg-surface border border-surface-border rounded-lg space-y-1.5">
            <div className="flex items-center gap-2 text-charcoal-900 font-bold">
              <Database className="w-4 h-4 text-sage-700" />
              State & Persistence
            </div>
            <p className="text-charcoal-500 text-[11px] leading-relaxed">
              Zustand persistent store backed by <code>localStorage</code> with instant JSON backup/restore.
            </p>
          </div>
        </div>
      </section>

      {/* 3. Feature Capabilities Breakdown */}
      <section className="space-y-4">
        <div>
          <span className="text-[11px] font-mono uppercase text-sage-800 font-semibold tracking-wider">
            03. Platform Feature Spectrum
          </span>
          <h2 className="text-xl font-bold text-charcoal-900 tracking-tight mt-1">
            Complete Recruitment Capabilities
          </h2>
          <p className="text-xs text-charcoal-500 mt-0.5">
            Every module is functionally interactive and designed for live executive demonstrations.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
          {/* Card 1 */}
          <div className="p-5 bg-surface border border-surface-border rounded-lg shadow-subtle space-y-2.5">
            <div className="p-2 w-8 h-8 rounded bg-background-subtle flex items-center justify-center text-sage-700 font-bold">
              <Briefcase className="w-4 h-4" />
            </div>
            <h3 className="font-bold text-charcoal-900 text-sm">
              Job Requirements Management
            </h3>
            <p className="text-charcoal-500 leading-relaxed text-[11px]">
              Create and edit requisitions with Indian Rupee (INR) salary bands, required/optional skill chips, experience spans, vacancies, and detail drawers.
            </p>
            <div className="pt-2 border-t border-surface-border">
              <Link href="/jobs" className="text-sage-700 font-medium hover:underline text-[11px]">
                Explore Job Management →
              </Link>
            </div>
          </div>

          {/* Card 2 */}
          <div className="p-5 bg-surface border border-surface-border rounded-lg shadow-subtle space-y-2.5">
            <div className="p-2 w-8 h-8 rounded bg-background-subtle flex items-center justify-center text-sage-700 font-bold">
              <FileCheck2 className="w-4 h-4" />
            </div>
            <h3 className="font-bold text-charcoal-900 text-sm">
              Resume Ingestion & Parsing
            </h3>
            <p className="text-charcoal-500 leading-relaxed text-[11px]">
              Multi-file PDF and DOCX drag-and-drop with live extraction progress, duplicate detection, failure indicators, and one-click demo file injection.
            </p>
            <div className="pt-2 border-t border-surface-border">
              <Link href="/resumes" className="text-sage-700 font-medium hover:underline text-[11px]">
                Explore Resumes Hub →
              </Link>
            </div>
          </div>

          {/* Card 3 */}
          <div className="p-5 bg-surface border border-surface-border rounded-lg shadow-subtle space-y-2.5">
            <div className="p-2 w-8 h-8 rounded bg-background-subtle flex items-center justify-center text-sage-700 font-bold">
              <Sparkles className="w-4 h-4" />
            </div>
            <h3 className="font-bold text-charcoal-900 text-sm">
              AI Resume Screening Workspace
            </h3>
            <p className="text-charcoal-500 leading-relaxed text-[11px]">
              Flagship ranking workspace with configurable scoring weights, animated match breakdown, verified vs. missing skills, and bulk shortlist actions.
            </p>
            <div className="pt-2 border-t border-surface-border">
              <Link href="/screening" className="text-sage-700 font-medium hover:underline text-[11px]">
                Launch AI Screening →
              </Link>
            </div>
          </div>

          {/* Card 4 */}
          <div className="p-5 bg-surface border border-surface-border rounded-lg shadow-subtle space-y-2.5">
            <div className="p-2 w-8 h-8 rounded bg-background-subtle flex items-center justify-center text-sage-700 font-bold">
              <Users className="w-4 h-4" />
            </div>
            <h3 className="font-bold text-charcoal-900 text-sm">
              Candidate Dossier & Profile Drawer
            </h3>
            <p className="text-charcoal-500 leading-relaxed text-[11px]">
              Comprehensive profiles featuring contact information, work history highlights, degree credentials, raw resume viewer, and real-time HR note logging.
            </p>
            <div className="pt-2 border-t border-surface-border">
              <Link href="/candidates" className="text-sage-700 font-medium hover:underline text-[11px]">
                View Candidates Directory →
              </Link>
            </div>
          </div>

          {/* Card 5 */}
          <div className="p-5 bg-surface border border-surface-border rounded-lg shadow-subtle space-y-2.5">
            <div className="p-2 w-8 h-8 rounded bg-background-subtle flex items-center justify-center text-sage-700 font-bold">
              <Mail className="w-4 h-4" />
            </div>
            <h3 className="font-bold text-charcoal-900 text-sm">
              Outreach & Communications
            </h3>
            <p className="text-charcoal-500 leading-relaxed text-[11px]">
              Dynamic variable interpolation (name, role, skills), customizable templates (Shortlist, Interview, Rejection, Offer), and simulated sandbox dispatch.
            </p>
            <div className="pt-2 border-t border-surface-border">
              <Link href="/communications" className="text-sage-700 font-medium hover:underline text-[11px]">
                Open Communications →
              </Link>
            </div>
          </div>

          {/* Card 6 */}
          <div className="p-5 bg-surface border border-surface-border rounded-lg shadow-subtle space-y-2.5">
            <div className="p-2 w-8 h-8 rounded bg-background-subtle flex items-center justify-center text-sage-700 font-bold">
              <BarChart3 className="w-4 h-4" />
            </div>
            <h3 className="font-bold text-charcoal-900 text-sm">
              Recruitment Analytics
            </h3>
            <p className="text-charcoal-500 leading-relaxed text-[11px]">
              Interactive Recharts funnel, requisition inflow vs. shortlist rate comparison, score distribution tiers, and full vacancy performance tables.
            </p>
            <div className="pt-2 border-t border-surface-border">
              <Link href="/analytics" className="text-sage-700 font-medium hover:underline text-[11px]">
                View Hiring Intelligence →
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Live Demonstration Call-to-Action */}
      <section className="p-8 bg-surface border border-surface-border rounded-lg shadow-elevated text-center space-y-4">
        <h2 className="text-2xl font-bold text-charcoal-900 tracking-tight">
          Ready to Experience the Platform in Action?
        </h2>
        <p className="text-xs text-charcoal-600 max-w-xl mx-auto leading-relaxed">
          The recruitment platform is fully compiled, loaded with realistic engineering and product candidates, and serving live on your local environment.
        </p>

        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <Link href="/">
            <Button variant="primary" size="lg">
              Enter Workspace Console
              <ArrowRight className="w-4 h-4" />
            </Button>
          </Link>
          <Link href="/settings">
            <Button variant="secondary" size="lg">
              View Scoring Configuration & State
            </Button>
          </Link>
        </div>
      </section>
    </div>
  );
}

