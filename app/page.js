"use client";

import React, { useRef, useEffect, useState } from "react";
import Link from "next/link";
import gsap from "gsap";
import {
  Sparkles,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  FileCheck2,
  Sliders,
  ChevronDown,
  Layers,
  Cpu,
  Mail,
  Users,
  Briefcase,
  UploadCloud,
  BarChart3,
  Search,
  Zap,
  HelpCircle,
  MessageSquare,
  Globe,
  Terminal,
  Compass,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";

export default function RootLandingPage() {
  const heroRef = useRef(null);
  const headlineRef = useRef(null);
  const subheadRef = useRef(null);
  const ctaRef = useRef(null);
  const featuresRef = useRef(null);
  const metricsRef = useRef(null);
  const faqRef = useRef(null);
  const contactRef = useRef(null);

  const [openFaq, setOpenFaq] = useState(null);
  const [contactSubmitted, setContactSubmitted] = useState(false);
  const [contactForm, setContactForm] = useState({ name: "", email: "", message: "", company: "" });

  useEffect(() => {
    const ctx = gsap.context(() => {
      // Hero timeline animation
      const tl = gsap.timeline({ defaults: { ease: "power3.out" } });

      tl.fromTo(
        heroRef.current?.querySelector(".hero-badge"),
        { opacity: 0, y: -20, scale: 0.95 },
        { opacity: 1, y: 0, scale: 1, duration: 0.6 }
      )
        .fromTo(
          headlineRef.current,
          { opacity: 0, y: 30 },
          { opacity: 1, y: 0, duration: 0.8 },
          "-=0.3"
        )
        .fromTo(
          subheadRef.current,
          { opacity: 0, y: 20 },
          { opacity: 1, y: 0, duration: 0.7 },
          "-=0.4"
        )
        .fromTo(
          ctaRef.current,
          { opacity: 0, y: 20 },
          { opacity: 1, y: 0, duration: 0.6 },
          "-=0.3"
        )
        .fromTo(
          ".metric-pill",
          { opacity: 0, scale: 0.9 },
          { opacity: 1, scale: 1, duration: 0.5, stagger: 0.1 },
          "-=0.2"
        );

      // Feature cards stagger animation
      if (featuresRef.current) {
        gsap.fromTo(
          featuresRef.current.querySelectorAll(".feature-card"),
          { opacity: 0, y: 40 },
          {
            opacity: 1,
            y: 0,
            duration: 0.7,
            stagger: 0.12,
            ease: "power2.out",
            scrollTrigger: {
              trigger: featuresRef.current,
              start: "top 80%",
            },
          }
        );
      }
    });

    return () => ctx.revert();
  }, []);

  const toggleFaq = (index) => {
    setOpenFaq(openFaq === index ? null : index);
  };

  const handleContactSubmit = (e) => {
    e.preventDefault();
    setContactSubmitted(true);
    setTimeout(() => {
      setContactForm({ name: "", email: "", message: "", company: "" });
    }, 4000);
  };

  const faqs = [
    {
      q: "What makes HRMS different from generic ATS software?",
      a: "Traditional ATS systems rely on naive string matching or hallucinating black-box LLMs. HRMS uses a dual-engine architecture: Google Gemini extracts structured verifiable facts directly from resume text, while a deterministic 4-factor scoring engine calculates mathematical, transparent match scores without prejudice or hallucinations.",
    },
    {
      q: "How does the automated candidate ranking and scoring work?",
      a: "Every candidate is evaluated against four configurable weighted dimensions: Skills Match (40%), Experience Proximity (30%), Domain Relevance (20%), and Education Qualification (10%). Weights can be modified dynamically on the Settings page to suit engineering, product, or leadership requisitions.",
    },
    {
      q: "Is candidate resume data secure and private?",
      a: "Yes. Document extraction occurs locally in the browser via PDF.js and Mammoth. Plain document text is parsed server-side using Google Gemini with strict zero-storage, zero-fabrication instructions. No external tracking, third-party databases, or social platforms are connected.",
    },
    {
      q: "What document formats are supported for resume screening?",
      a: "HRMS supports PDF (.pdf), Microsoft Word (.docx), and Plain Text (.txt) formats, supporting individual uploads as well as bulk resume batches.",
    },
    {
      q: "Can I try the working platform right away?",
      a: "Yes. Click 'Enter Working Workspace' at any time to open the live recruitment dashboard loaded with authentic engineering candidate seed records and active job openings.",
    },
  ];

  return (
    <div className="bg-white text-slate-900 min-h-screen selection:bg-blue-100 selection:text-blue-900 flex flex-col justify-between">
      {/* Top Navbar */}
      <header className="sticky top-0 z-50 bg-white/90 backdrop-blur-md border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded bg-blue-600 flex items-center justify-center text-white font-bold text-xs tracking-wider shadow-sm">
              HR
            </div>
            <div className="flex items-center gap-2">
              <span className="text-base font-bold text-slate-950 tracking-tight">
                HRMS
              </span>
              <span className="text-[10px] font-mono px-1.5 py-0.5 bg-blue-50 text-blue-700 rounded border border-blue-200 font-semibold">
                Autonomous Talent Intelligence
              </span>
            </div>
          </div>

          <nav className="hidden md:flex items-center gap-7 text-xs font-medium text-slate-600">
            <a href="#architecture" className="hover:text-blue-600 transition-colors">
              Architecture
            </a>
            <a href="#features" className="hover:text-blue-600 transition-colors">
              Features
            </a>
            <a href="#workflow" className="hover:text-blue-600 transition-colors">
              Automation Flow
            </a>
            <a href="#faqs" className="hover:text-blue-600 transition-colors">
              FAQ
            </a>
            <a href="#contact" className="hover:text-blue-600 transition-colors">
              Contact
            </a>
          </nav>

          <div className="flex items-center gap-3">
            <Link href="/dashboard">
              <Button variant="primary" size="sm" className="shadow-sm">
                Enter Working Workspace
                <ArrowRight className="w-3.5 h-3.5 ml-1" />
              </Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section ref={heroRef} className="pt-20 pb-16 px-6 max-w-5xl mx-auto text-center space-y-6">
        <div className="hero-badge inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-50 border border-blue-200 text-xs text-blue-800 font-mono shadow-sm">
          <span className="w-2 h-2 rounded-full bg-blue-600 animate-pulse" />
          ENTERPRISE HR RECRUITMENT AUTOMATION & SCREENING PLATFORM
        </div>

        <h1
          ref={headlineRef}
          className="text-4xl sm:text-6xl md:text-7xl font-extrabold text-slate-950 tracking-tight leading-[1.08] max-w-4xl mx-auto"
        >
          Replace 40 Hours of Manual Resume Screening in{" "}
          <span className="relative inline-block font-display italic font-normal text-blue-600">
            30 Seconds
            <svg
              className="absolute -bottom-2.5 sm:-bottom-3.5 left-0 w-full text-blue-500 overflow-visible pointer-events-none"
              viewBox="0 0 250 20"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M3 13C60 3 180 3 247 14"
                stroke="currentColor"
                strokeWidth="5"
                strokeLinecap="round"
                className="opacity-90"
              />
              <path
                d="M15 16C75 7 175 7 235 17"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                className="opacity-50"
              />
            </svg>
          </span>
          .
        </h1>

        <p
          ref={subheadRef}
          className="text-base sm:text-lg text-slate-600 max-w-3xl mx-auto leading-relaxed"
        >
          An independent recruitment management platform engineered with client-side document extraction, Google Gemini AI structured parsing, and deterministic 4-factor candidate scoring.
        </p>

        {/* Primary CTA Buttons */}
        <div ref={ctaRef} className="flex flex-wrap items-center justify-center gap-4 pt-4">
          <Link href="/dashboard">
            <Button variant="primary" size="lg" className="h-12 px-7 text-sm font-semibold shadow-md bg-blue-600 hover:bg-blue-700 text-white">
              Enter Working Workspace
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </Link>

          <Link href="/screening">
            <Button variant="secondary" size="lg" className="h-12 px-6 text-sm bg-white border border-slate-200 text-slate-800 hover:bg-slate-50">
              <Sparkles className="w-4 h-4 text-blue-600 mr-2" />
              Inspect AI Screening Engine
            </Button>
          </Link>
        </div>

        {/* Floating Stat Badges */}
        <div ref={metricsRef} className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-10 max-w-4xl mx-auto">
          <div className="metric-pill p-4 bg-slate-50 rounded-lg border border-slate-200 text-center shadow-sm">
            <div className="text-2xl font-bold text-slate-900 font-mono">100%</div>
            <div className="text-xs text-slate-500 mt-0.5">Factual Extraction</div>
          </div>
          <div className="metric-pill p-4 bg-slate-50 rounded-lg border border-slate-200 text-center shadow-sm">
            <div className="text-2xl font-bold text-blue-600 font-mono">4-Factor</div>
            <div className="text-xs text-slate-500 mt-0.5">Scoring Model</div>
          </div>
          <div className="metric-pill p-4 bg-slate-50 rounded-lg border border-slate-200 text-center shadow-sm">
            <div className="text-2xl font-bold text-slate-900 font-mono">0.3s</div>
            <div className="text-xs text-slate-500 mt-0.5">Scoring Latency</div>
          </div>
          <div className="metric-pill p-4 bg-slate-50 rounded-lg border border-slate-200 text-center shadow-sm">
            <div className="text-2xl font-bold text-blue-600 font-mono">Zero</div>
            <div className="text-xs text-slate-500 mt-0.5">External Vendor Lock</div>
          </div>
        </div>
      </section>

      {/* Interactive Flow Architecture Section */}
      <section id="architecture" className="py-16 bg-slate-50 border-y border-slate-200 px-6">
        <div className="max-w-6xl mx-auto space-y-10">
          <div className="text-center space-y-2">
            <span className="text-[11px] font-mono uppercase text-blue-700 font-semibold tracking-wider">
              System Architecture Specification
            </span>
            <h2 className="text-2xl sm:text-4xl font-bold font-display text-slate-950 tracking-tight">
              Dual-Engine Talent Intelligence Framework
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 max-w-2xl mx-auto">
              How client-side text parsing, Google Gemini structured extraction, and a deterministic mathematical engine collaborate without hallucinations.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-xs">
            <div className="p-5 bg-white rounded-lg border border-slate-200 shadow-sm space-y-3 relative">
              <div className="w-8 h-8 rounded bg-blue-50 text-blue-700 flex items-center justify-center font-mono font-bold text-sm border border-blue-200">
                01
              </div>
              <h3 className="font-bold text-sm text-slate-900">Document Parsing</h3>
              <p className="text-slate-600 leading-relaxed text-[11px]">
                Browser-native text extraction using <strong>pdfjs-dist</strong> and <strong>mammoth.js</strong>. Scans PDF/DOCX resumes locally in memory without uploading files to untrusted third parties.
              </p>
            </div>

            <div className="p-5 bg-white rounded-lg border border-slate-200 shadow-sm space-y-3 relative">
              <div className="w-8 h-8 rounded bg-blue-50 text-blue-700 flex items-center justify-center font-mono font-bold text-sm border border-blue-200">
                02
              </div>
              <h3 className="font-bold text-sm text-slate-900">Gemini Structured AI</h3>
              <p className="text-slate-600 leading-relaxed text-[11px]">
                Plain text is parsed server-side by <strong>Google Gemini</strong> via strict schema prompts. Extracts candidate name, contacts, verified skills, and chronological roles with null guarantees.
              </p>
            </div>

            <div className="p-5 bg-white rounded-lg border border-slate-200 shadow-sm space-y-3 relative">
              <div className="w-8 h-8 rounded bg-blue-50 text-blue-700 flex items-center justify-center font-mono font-bold text-sm border border-blue-200">
                03
              </div>
              <h3 className="font-bold text-sm text-slate-900">Deterministic Scoring</h3>
              <p className="text-slate-600 leading-relaxed text-[11px]">
                Transparent 4-factor scoring algorithm evaluates verified skills (40%), experience delta (30%), domain overlap (20%), and education (10%). Produces objective 0–100% scores.
              </p>
            </div>

            <div className="p-5 bg-white rounded-lg border border-slate-200 shadow-sm space-y-3 relative">
              <div className="w-8 h-8 rounded bg-blue-50 text-blue-700 flex items-center justify-center font-mono font-bold text-sm border border-blue-200">
                04
              </div>
              <h3 className="font-bold text-sm text-slate-900">Pipeline Automation</h3>
              <p className="text-slate-600 leading-relaxed text-[11px]">
                Candidates are automatically classified into <em>Strong Hire</em> (&ge;88%), <em>Hire</em>, and <em>Do Not Proceed</em>. 1-click batch actions trigger personalized interview or shortlist notifications.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Feature Showcase Grid */}
      <section id="features" ref={featuresRef} className="py-20 px-6 max-w-7xl mx-auto space-y-12">
        <div className="text-center space-y-2">
          <span className="text-[11px] font-mono uppercase text-blue-700 font-semibold tracking-wider">
            Operational Capabilities
          </span>
          <h2 className="text-2xl sm:text-4xl font-bold font-display text-slate-950 tracking-tight">
            Comprehensive Suite for Modern Talent Teams
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 max-w-2xl mx-auto">
            Everything an enterprise recruiting team needs from job specification to final offer dispatch.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div className="feature-card p-6 bg-white border border-slate-200 rounded-lg shadow-sm space-y-3">
            <div className="p-2.5 w-9 h-9 rounded bg-blue-50 text-blue-600 flex items-center justify-center">
              <Briefcase className="w-4 h-4" />
            </div>
            <h3 className="text-sm font-bold text-slate-950">Job Requirements Architecture</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Create structured job requisitions with required vs. optional skills, tenure limits, salary bands in INR, vacancies, and work modes.
            </p>
            <div className="pt-2 border-t border-slate-100">
              <Link href="/jobs" className="text-xs text-blue-600 font-medium hover:underline inline-flex items-center gap-1">
                Explore Jobs Module <ArrowRight className="w-3 h-3" />
              </Link>
            </div>
          </div>

          <div className="feature-card p-6 bg-white border border-slate-200 rounded-lg shadow-sm space-y-3">
            <div className="p-2.5 w-9 h-9 rounded bg-blue-50 text-blue-600 flex items-center justify-center">
              <UploadCloud className="w-4 h-4" />
            </div>
            <h3 className="text-sm font-bold text-slate-950">Batch Resume Hub</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Drag-and-drop 50+ resumes at once. Instant duplicate detection cross-references applicant email and identity to eliminate duplicate screening effort.
            </p>
            <div className="pt-2 border-t border-slate-100">
              <Link href="/resumes" className="text-xs text-blue-600 font-medium hover:underline inline-flex items-center gap-1">
                Upload Resumes <ArrowRight className="w-3 h-3" />
              </Link>
            </div>
          </div>

          <div className="feature-card p-6 bg-white border border-slate-200 rounded-lg shadow-sm space-y-3">
            <div className="p-2.5 w-9 h-9 rounded bg-blue-50 text-blue-600 flex items-center justify-center">
              <Sparkles className="w-4 h-4" />
            </div>
            <h3 className="text-sm font-bold text-slate-950">AI Resume Screening</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Flagship ranking workspace with verified skills tagging, missing skill identification, score breakdowns, and transparent written rationale.
            </p>
            <div className="pt-2 border-t border-slate-100">
              <Link href="/screening" className="text-xs text-blue-600 font-medium hover:underline inline-flex items-center gap-1">
                Run Screening Engine <ArrowRight className="w-3 h-3" />
              </Link>
            </div>
          </div>

          <div className="feature-card p-6 bg-white border border-slate-200 rounded-lg shadow-sm space-y-3">
            <div className="p-2.5 w-9 h-9 rounded bg-blue-50 text-blue-600 flex items-center justify-center">
              <Users className="w-4 h-4" />
            </div>
            <h3 className="text-sm font-bold text-slate-950">Candidate Dossier Drawer</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              In-depth profile viewer displaying complete career history, university credentials, normalized phone numbers, and live HR notes logging.
            </p>
            <div className="pt-2 border-t border-slate-100">
              <Link href="/candidates" className="text-xs text-blue-600 font-medium hover:underline inline-flex items-center gap-1">
                Browse Candidates <ArrowRight className="w-3 h-3" />
              </Link>
            </div>
          </div>

          <div className="feature-card p-6 bg-white border border-slate-200 rounded-lg shadow-sm space-y-3">
            <div className="p-2.5 w-9 h-9 rounded bg-blue-50 text-blue-600 flex items-center justify-center">
              <Mail className="w-4 h-4" />
            </div>
            <h3 className="text-sm font-bold text-slate-950">Personalized Communications</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Automated template interpolation with candidate variables. Dispatch interview invites, shortlist notices, and respectful rejections seamlessly.
            </p>
            <div className="pt-2 border-t border-slate-100">
              <Link href="/communications" className="text-xs text-blue-600 font-medium hover:underline inline-flex items-center gap-1">
                Open Outreach Hub <ArrowRight className="w-3 h-3" />
              </Link>
            </div>
          </div>

          <div className="feature-card p-6 bg-white border border-slate-200 rounded-lg shadow-sm space-y-3">
            <div className="p-2.5 w-9 h-9 rounded bg-blue-50 text-blue-600 flex items-center justify-center">
              <BarChart3 className="w-4 h-4" />
            </div>
            <h3 className="text-sm font-bold text-slate-950">Hiring Pipeline Analytics</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Interactive Recharts visualizations covering recruitment funnels, candidate score distributions, and vacancy fulfillment velocity.
            </p>
            <div className="pt-2 border-t border-slate-100">
              <Link href="/analytics" className="text-xs text-blue-600 font-medium hover:underline inline-flex items-center gap-1">
                View Analytics <ArrowRight className="w-3 h-3" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Manual vs Automated Workflow Comparison */}
      <section id="workflow" className="py-16 bg-slate-50 border-y border-slate-200 px-6">
        <div className="max-w-5xl mx-auto space-y-8">
          <div className="text-center space-y-2">
            <span className="text-[11px] font-mono uppercase text-blue-700 font-semibold tracking-wider">
              Productivity Impact
            </span>
            <h2 className="text-2xl sm:text-4xl font-bold font-display text-slate-950 tracking-tight">
              Manual Hiring vs. HRMS Automation
            </h2>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left border border-slate-200 rounded-lg overflow-hidden bg-white shadow-sm">
              <thead className="bg-slate-100 text-slate-800 border-b border-slate-200">
                <tr>
                  <th className="p-3.5 font-semibold">Recruitment Stage</th>
                  <th className="p-3.5 font-semibold text-rose-700">Manual Process (Traditional ATS)</th>
                  <th className="p-3.5 font-semibold text-blue-700">HRMS Automation Platform</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-600">
                <tr>
                  <td className="p-3.5 font-medium text-slate-950">Document Reading</td>
                  <td className="p-3.5">20–40 hours opening PDFs one-by-one</td>
                  <td className="p-3.5 font-semibold text-blue-700">Instant batch ingestion in 30 seconds</td>
                </tr>
                <tr>
                  <td className="p-3.5 font-medium text-slate-950">Data Entry & Extraction</td>
                  <td className="p-3.5">Copy-pasting names, phone, degrees into Excel</td>
                  <td className="p-3.5 font-semibold text-blue-700">100% structured JSON extraction via Gemini</td>
                </tr>
                <tr>
                  <td className="p-3.5 font-medium text-slate-950">Skill & Tenure Verification</td>
                  <td className="p-3.5">Manual eye scan for keywords (fatigue & errors)</td>
                  <td className="p-3.5 font-semibold text-blue-700">Fuzzy normalization & tenure alignment checks</td>
                </tr>
                <tr>
                  <td className="p-3.5 font-medium text-slate-950">Candidate Ranking</td>
                  <td className="p-3.5">Subjective memory & recruiter bias</td>
                  <td className="p-3.5 font-semibold text-blue-700">Deterministic 4-factor score (0–100%)</td>
                </tr>
                <tr>
                  <td className="p-3.5 font-medium text-slate-950">Candidate Outreach</td>
                  <td className="p-3.5">Drafting 100 individual rejection & invite emails</td>
                  <td className="p-3.5 font-semibold text-blue-700">1-click personalized variable batch dispatch</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Frequently Asked Questions */}
      <section id="faqs" ref={faqRef} className="py-20 px-6 max-w-4xl mx-auto space-y-10">
        <div className="text-center space-y-2">
          <span className="text-[11px] font-mono uppercase text-blue-700 font-semibold tracking-wider">
            Clear Answers
          </span>
          <h2 className="text-2xl sm:text-4xl font-bold font-display text-slate-950 tracking-tight">
            Frequently Asked Questions
          </h2>
        </div>

        <div className="space-y-3">
          {faqs.map((faq, idx) => (
            <div
              key={idx}
              className="border border-slate-200 rounded-lg bg-white overflow-hidden shadow-sm transition-all duration-200"
            >
              <button
                onClick={() => toggleFaq(idx)}
                className="w-full p-4 text-left flex items-center justify-between text-xs sm:text-sm font-semibold text-slate-900 hover:bg-slate-50 transition-colors"
              >
                <span>{faq.q}</span>
                <ChevronDown
                  className={`w-4 h-4 text-slate-500 transition-transform duration-200 shrink-0 ml-2 ${
                    openFaq === idx ? "rotate-180 text-blue-600" : ""
                  }`}
                />
              </button>
              {openFaq === idx && (
                <div className="px-4 pb-4 pt-1 text-xs text-slate-600 leading-relaxed border-t border-slate-100">
                  {faq.a}
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Contact & Inquiries Section */}
      <section id="contact" ref={contactRef} className="py-16 bg-slate-50 border-t border-slate-200 px-6">
        <div className="max-w-4xl mx-auto space-y-8">
          <div className="text-center space-y-2">
            <span className="text-[11px] font-mono uppercase text-blue-700 font-semibold tracking-wider">
              Get in Touch
            </span>
            <h2 className="text-2xl sm:text-4xl font-bold font-display text-slate-950 tracking-tight">
              Inquire About HRMS Platform Deployment
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 max-w-xl mx-auto">
              Interested in architectural technical details, custom scoring weighting, or enterprise hosting? Send a direct note below.
            </p>
          </div>

          <div className="max-w-xl mx-auto p-6 bg-white rounded-lg border border-slate-200 shadow-sm">
            {contactSubmitted ? (
              <div className="p-6 text-center space-y-3">
                <div className="w-10 h-10 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center mx-auto border border-blue-200">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
                <h4 className="text-sm font-bold text-slate-900">Message Received</h4>
                <p className="text-xs text-slate-600">
                  Thank you for your interest! Your note has been simulated into the platform inquiry log.
                </p>
              </div>
            ) : (
              <form onSubmit={handleContactSubmit} className="space-y-4 text-xs">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="font-semibold text-slate-900">Your Full Name</label>
                    <input
                      required
                      type="text"
                      placeholder="e.g. Priya Sharma"
                      value={contactForm.name}
                      onChange={(e) => setContactForm({ ...contactForm, name: e.target.value })}
                      className="w-full px-3 py-2 border border-slate-200 rounded bg-white text-slate-900 focus:outline-none focus:border-blue-600"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="font-semibold text-slate-900">Work Email</label>
                    <input
                      required
                      type="email"
                      placeholder="priya@company.com"
                      value={contactForm.email}
                      onChange={(e) => setContactForm({ ...contactForm, email: e.target.value })}
                      className="w-full px-3 py-2 border border-slate-200 rounded bg-white text-slate-900 focus:outline-none focus:border-blue-600"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="font-semibold text-slate-900">Organization / Team</label>
                  <input
                    type="text"
                    placeholder="e.g. Engineering Leadership / Talent Acquisition"
                    value={contactForm.company}
                    onChange={(e) => setContactForm({ ...contactForm, company: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded bg-white text-slate-900 focus:outline-none focus:border-blue-600"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-semibold text-slate-900">Message or Technical Question</label>
                  <textarea
                    required
                    rows={3}
                    placeholder="Tell us about your team size, hiring goals, or custom pipeline questions..."
                    value={contactForm.message}
                    onChange={(e) => setContactForm({ ...contactForm, message: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded bg-white text-slate-900 focus:outline-none focus:border-blue-600"
                  />
                </div>

                <Button variant="primary" size="md" type="submit" className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold">
                  Send Platform Inquiry
                </Button>
              </form>
            )}
          </div>
        </div>
      </section>

      {/* Bottom Sticky Floating Access Bar */}
      <section className="p-8 bg-slate-950 text-white text-center space-y-4">
        <h3 className="text-xl sm:text-2xl font-bold tracking-tight">
          Ready to Test the Live Working System?
        </h3>
        <p className="text-xs text-slate-300 max-w-xl mx-auto">
          The recruitment platform is completely built and loaded with engineering candidate profiles ready for evaluation.
        </p>
        <div className="pt-2">
          <Link href="/dashboard">
            <Button variant="secondary" size="lg" className="h-12 px-8 font-semibold text-slate-950 bg-white hover:bg-slate-100">
              Enter Working Workspace Console
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-6 px-6 border-t border-slate-200 bg-white text-center text-xs text-slate-500">
        <p>
          HRMS Platform &copy; {new Date().getFullYear()} — Built with Next.js, Google Gemini, Tailwind CSS, and GSAP.
        </p>
      </footer>
    </div>
  );
}
