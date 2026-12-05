-- ============================================================================
-- HRMS — Supabase PostgreSQL Schema
-- Run this entire script inside Supabase Dashboard -> SQL Editor -> New Query
-- ============================================================================

-- 1. Job Requisitions
CREATE TABLE IF NOT EXISTS public.jobs (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  department TEXT NOT NULL DEFAULT 'Engineering',
  location TEXT NOT NULL DEFAULT 'Remote',
  type TEXT NOT NULL DEFAULT 'Full-time',
  workplace_type TEXT NOT NULL DEFAULT 'Hybrid',
  experience_min NUMERIC NOT NULL DEFAULT 0,
  experience_max NUMERIC NOT NULL DEFAULT 10,
  salary_min NUMERIC DEFAULT 0,
  salary_max NUMERIC DEFAULT 0,
  vacancies INTEGER NOT NULL DEFAULT 1,
  status TEXT NOT NULL DEFAULT 'Active',
  education TEXT DEFAULT '',
  required_skills JSONB NOT NULL DEFAULT '[]'::jsonb,
  optional_skills JSONB NOT NULL DEFAULT '[]'::jsonb,
  description TEXT DEFAULT '',
  responsibilities JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Candidates & AI Screening Profiles
CREATE TABLE IF NOT EXISTS public.candidates (
  id TEXT PRIMARY KEY,
  job_id TEXT,
  name TEXT NOT NULL,
  email TEXT NOT NULL DEFAULT '',
  phone TEXT DEFAULT '',
  location TEXT DEFAULT '',
  candidate_role TEXT DEFAULT '',
  current_company TEXT DEFAULT '',
  years_of_experience NUMERIC NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'Applied',
  match_score NUMERIC NOT NULL DEFAULT 0,
  recommendation TEXT DEFAULT 'Review',
  source TEXT DEFAULT 'Uploaded Resume',
  uploaded_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  education JSONB NOT NULL DEFAULT '[]'::jsonb,
  skills JSONB NOT NULL DEFAULT '[]'::jsonb,
  matched_skills JSONB NOT NULL DEFAULT '[]'::jsonb,
  missing_skills JSONB NOT NULL DEFAULT '[]'::jsonb,
  score_breakdown JSONB NOT NULL DEFAULT '{}'::jsonb,
  match_explanation TEXT DEFAULT '',
  summary TEXT DEFAULT '',
  experience JSONB NOT NULL DEFAULT '[]'::jsonb,
  projects JSONB NOT NULL DEFAULT '[]'::jsonb,
  certifications JSONB NOT NULL DEFAULT '[]'::jsonb,
  notes JSONB NOT NULL DEFAULT '[]'::jsonb,
  timeline JSONB NOT NULL DEFAULT '[]'::jsonb,
  raw_text TEXT DEFAULT ''
);

-- 3. Uploaded Resume Audit Records
CREATE TABLE IF NOT EXISTS public.resumes (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  size TEXT DEFAULT '',
  type TEXT DEFAULT '',
  uploaded_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  status TEXT NOT NULL DEFAULT 'completed',
  candidate_id TEXT,
  candidate_name TEXT DEFAULT '',
  job_id TEXT,
  duplicate BOOLEAN NOT NULL DEFAULT FALSE
);

-- 4. Email Templates
CREATE TABLE IF NOT EXISTS public.email_templates (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  type TEXT NOT NULL DEFAULT 'Custom',
  subject TEXT NOT NULL,
  body TEXT NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. Real Email Communications Audit Log
CREATE TABLE IF NOT EXISTS public.communications (
  id TEXT PRIMARY KEY,
  candidate_id TEXT,
  candidate_name TEXT NOT NULL,
  candidate_email TEXT NOT NULL,
  job_title TEXT DEFAULT 'Requisition',
  template_id TEXT,
  template_name TEXT DEFAULT 'Custom Message',
  subject TEXT NOT NULL,
  body TEXT DEFAULT '',
  status TEXT NOT NULL DEFAULT 'Delivered',
  mode TEXT NOT NULL DEFAULT 'Live Email',
  provider TEXT DEFAULT 'smtp',
  message_id TEXT DEFAULT '',
  error_message TEXT DEFAULT '',
  sent_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 6. Workspace Settings & Scoring Weights
CREATE TABLE IF NOT EXISTS public.app_settings (
  id TEXT PRIMARY KEY,
  weights JSONB NOT NULL DEFAULT '{"skillsWeight":40,"experienceWeight":30,"domainWeight":20,"educationWeight":10,"minPassingScore":70}'::jsonb,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 7. ElevenLabs AI Voice Screening Interviews
CREATE TABLE IF NOT EXISTS public.voice_interviews (
  id TEXT PRIMARY KEY,
  candidate_id TEXT NOT NULL,
  candidate_name TEXT NOT NULL,
  job_id TEXT DEFAULT '',
  job_title TEXT DEFAULT 'Requisition',
  provider TEXT NOT NULL DEFAULT 'elevenlabs',
  voice_score NUMERIC NOT NULL DEFAULT 0,
  communication_score NUMERIC NOT NULL DEFAULT 0,
  technical_score NUMERIC NOT NULL DEFAULT 0,
  recommendation TEXT DEFAULT 'Review',
  summary TEXT DEFAULT '',
  strengths JSONB NOT NULL DEFAULT '[]'::jsonb,
  concerns JSONB NOT NULL DEFAULT '[]'::jsonb,
  transcript JSONB NOT NULL DEFAULT '[]'::jsonb,
  duration_seconds INTEGER NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'Completed',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Helpful Indexes
CREATE INDEX IF NOT EXISTS idx_candidates_job_id ON public.candidates (job_id);
CREATE INDEX IF NOT EXISTS idx_candidates_status ON public.candidates (status);
CREATE INDEX IF NOT EXISTS idx_candidates_email ON public.candidates (email);
CREATE INDEX IF NOT EXISTS idx_communications_candidate_id ON public.communications (candidate_id);
CREATE INDEX IF NOT EXISTS idx_voice_interviews_candidate_id ON public.voice_interviews (candidate_id);

-- Default Settings Row
INSERT INTO public.app_settings (id, weights)
VALUES (
  'default',
  '{"skillsWeight":40,"experienceWeight":30,"domainWeight":20,"educationWeight":10,"minPassingScore":70}'::jsonb
)
ON CONFLICT (id) DO NOTHING;

-- Default Email Templates (no fake candidates/jobs — clean production workspace)
INSERT INTO public.email_templates (id, name, type, subject, body)
VALUES
  (
    'tpl-1',
    'Shortlisted Notification',
    'Shortlist',
    'Update on your application for {job_title}',
    E'Dear {candidate_name},\n\nThank you for applying for the {job_title} role.\n\nWe were impressed by your background, particularly your experience with {top_skills} and your work at {current_company}. We would love to invite you to the next stage of our interview process.\n\nA member of our recruitment team will reach out shortly with scheduling options.\n\nWarm regards,\nTalent Acquisition Team'
  ),
  (
    'tpl-2',
    'Technical Interview Invitation',
    'Interview',
    'Interview Invitation: {job_title} (Technical Round)',
    E'Hi {candidate_name},\n\nWe are excited to move forward with your application for the {job_title} position!\n\nThe next step is a 60-minute technical session focusing on your recent projects at {current_company} and system problem solving.\n\nPlease reply with your availability over the next 3 business days.\n\nBest regards,\nRecruitment Team'
  ),
  (
    'tpl-3',
    'Polite Rejection Notification',
    'Rejection',
    'Regarding your application for {job_title}',
    E'Dear {candidate_name},\n\nThank you for taking the time to apply for the {job_title} opening.\n\nWhile your background is strong, we have decided to move forward with candidates whose experience more closely aligns with the immediate requirements of this role.\n\nWe appreciate your interest and wish you every success ahead.\n\nSincerely,\nTalent Acquisition Team'
  ),
  (
    'tpl-4',
    'Offer Letter Discussion',
    'Offer',
    'Offer Discussion: {job_title}',
    E'Dear {candidate_name},\n\nWe are thrilled to extend an offer for the {job_title} position!\n\nWe would love to schedule a brief call to walk through the compensation details and start date.\n\nCongratulations!\n\nWarm regards,\nTalent Acquisition Team'
  )
ON CONFLICT (id) DO NOTHING;
