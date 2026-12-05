/**
 * Database Repository Layer (PostgreSQL via Supabase)
 * Maps application camelCase domain objects to PostgreSQL snake_case tables.
 */

import { getSupabaseClient, isDatabaseConfigured } from "./supabase";
import { DEFAULT_WEIGHTS, SEED_TEMPLATES } from "@/lib/seedData";

function requireDb() {
  const client = getSupabaseClient();
  if (!client) {
    throw new Error("Database is not configured. Add SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY to .env");
  }
  return client;
}

// ---------- Row <-> Domain Mappers ----------

export function mapJobFromRow(row) {
  if (!row) return null;
  return {
    id: row.id,
    title: row.title,
    department: row.department,
    location: row.location,
    type: row.type,
    workplaceType: row.workplace_type,
    experienceMin: Number(row.experience_min ?? 0),
    experienceMax: Number(row.experience_max ?? 10),
    salaryMin: Number(row.salary_min ?? 0),
    salaryMax: Number(row.salary_max ?? 0),
    vacancies: Number(row.vacancies ?? 1),
    status: row.status || "Active",
    education: row.education || "",
    requiredSkills: Array.isArray(row.required_skills) ? row.required_skills : [],
    optionalSkills: Array.isArray(row.optional_skills) ? row.optional_skills : [],
    description: row.description || "",
    responsibilities: Array.isArray(row.responsibilities) ? row.responsibilities : [],
    createdAt: row.created_at,
  };
}

export function mapJobToRow(job) {
  const row = {};
  if (job.id !== undefined) row.id = job.id;
  if (job.title !== undefined) row.title = job.title;
  if (job.department !== undefined) row.department = job.department;
  if (job.location !== undefined) row.location = job.location;
  if (job.type !== undefined) row.type = job.type;
  if (job.workplaceType !== undefined) row.workplace_type = job.workplaceType;
  if (job.experienceMin !== undefined) row.experience_min = Number(job.experienceMin) || 0;
  if (job.experienceMax !== undefined) row.experience_max = Number(job.experienceMax) || 10;
  if (job.salaryMin !== undefined) row.salary_min = Number(job.salaryMin) || 0;
  if (job.salaryMax !== undefined) row.salary_max = Number(job.salaryMax) || 0;
  if (job.vacancies !== undefined) row.vacancies = Number(job.vacancies) || 1;
  if (job.status !== undefined) row.status = job.status;
  if (job.education !== undefined) row.education = job.education;
  if (job.requiredSkills !== undefined) row.required_skills = job.requiredSkills;
  if (job.optionalSkills !== undefined) row.optional_skills = job.optionalSkills;
  if (job.description !== undefined) row.description = job.description;
  if (job.responsibilities !== undefined) row.responsibilities = job.responsibilities;
  if (job.createdAt !== undefined) row.created_at = job.createdAt;
  return row;
}

export function mapCandidateFromRow(row) {
  if (!row) return null;
  return {
    id: row.id,
    jobId: row.job_id || "",
    name: row.name,
    email: row.email || "",
    phone: row.phone || "",
    location: row.location || "",
    currentRole: row.candidate_role || "",
    currentCompany: row.current_company || "",
    yearsOfExperience: Number(row.years_of_experience ?? 0),
    status: row.status || "Applied",
    matchScore: Number(row.match_score ?? 0),
    recommendation: row.recommendation || "Review",
    source: row.source || "Uploaded Resume",
    uploadedAt: row.uploaded_at,
    education: Array.isArray(row.education) ? row.education : [],
    skills: Array.isArray(row.skills) ? row.skills : [],
    matchedSkills: Array.isArray(row.matched_skills) ? row.matched_skills : [],
    missingSkills: Array.isArray(row.missing_skills) ? row.missing_skills : [],
    scoreBreakdown: row.score_breakdown || {},
    matchExplanation: row.match_explanation || "",
    summary: row.summary || "",
    experience: Array.isArray(row.experience) ? row.experience : [],
    projects: Array.isArray(row.projects) ? row.projects : [],
    certifications: Array.isArray(row.certifications) ? row.certifications : [],
    notes: Array.isArray(row.notes) ? row.notes : [],
    timeline: Array.isArray(row.timeline) ? row.timeline : [],
    rawText: row.raw_text || "",
  };
}

export function mapCandidateToRow(cand) {
  const row = {};
  if (cand.id !== undefined) row.id = cand.id;
  if (cand.jobId !== undefined) row.job_id = cand.jobId;
  if (cand.name !== undefined) row.name = cand.name;
  if (cand.email !== undefined) row.email = cand.email;
  if (cand.phone !== undefined) row.phone = cand.phone;
  if (cand.location !== undefined) row.location = cand.location;
  if (cand.currentRole !== undefined) row.candidate_role = cand.currentRole;
  if (cand.currentCompany !== undefined) row.current_company = cand.currentCompany;
  if (cand.yearsOfExperience !== undefined) row.years_of_experience = Number(cand.yearsOfExperience) || 0;
  if (cand.status !== undefined) row.status = cand.status;
  if (cand.matchScore !== undefined) row.match_score = Number(cand.matchScore) || 0;
  if (cand.recommendation !== undefined) row.recommendation = cand.recommendation;
  if (cand.source !== undefined) row.source = cand.source;
  if (cand.uploadedAt !== undefined) row.uploaded_at = cand.uploadedAt;
  if (cand.education !== undefined) row.education = cand.education;
  if (cand.skills !== undefined) row.skills = cand.skills;
  if (cand.matchedSkills !== undefined) row.matched_skills = cand.matchedSkills;
  if (cand.missingSkills !== undefined) row.missing_skills = cand.missingSkills;
  if (cand.scoreBreakdown !== undefined) row.score_breakdown = cand.scoreBreakdown;
  if (cand.matchExplanation !== undefined) row.match_explanation = cand.matchExplanation;
  if (cand.summary !== undefined) row.summary = cand.summary;
  if (cand.experience !== undefined) row.experience = cand.experience;
  if (cand.projects !== undefined) row.projects = cand.projects;
  if (cand.certifications !== undefined) row.certifications = cand.certifications;
  if (cand.notes !== undefined) row.notes = cand.notes;
  if (cand.timeline !== undefined) row.timeline = cand.timeline;
  if (cand.rawText !== undefined) row.raw_text = cand.rawText;
  return row;
}

export function mapResumeFromRow(row) {
  if (!row) return null;
  return {
    id: row.id,
    name: row.name,
    size: row.size || "",
    type: row.type || "",
    uploadedAt: row.uploaded_at,
    status: row.status || "completed",
    candidateId: row.candidate_id || "",
    candidateName: row.candidate_name || "",
    jobId: row.job_id || "",
    duplicate: Boolean(row.duplicate),
  };
}

export function mapCommunicationFromRow(row) {
  if (!row) return null;
  return {
    id: row.id,
    candidateId: row.candidate_id,
    candidateName: row.candidate_name,
    candidateEmail: row.candidate_email,
    jobTitle: row.job_title,
    templateId: row.template_id,
    templateName: row.template_name,
    subject: row.subject,
    body: row.body,
    status: row.status,
    mode: row.mode,
    provider: row.provider,
    messageId: row.message_id,
    errorMessage: row.error_message,
    sentAt: row.sent_at,
  };
}

export function mapVoiceInterviewFromRow(row) {
  if (!row) return null;
  return {
    id: row.id,
    candidateId: row.candidate_id,
    candidateName: row.candidate_name,
    jobId: row.job_id || "",
    jobTitle: row.job_title || "Requisition",
    provider: row.provider || "elevenlabs",
    voiceScore: Number(row.voice_score ?? 0),
    communicationScore: Number(row.communication_score ?? 0),
    technicalScore: Number(row.technical_score ?? 0),
    recommendation: row.recommendation || "Review",
    summary: row.summary || "",
    strengths: Array.isArray(row.strengths) ? row.strengths : [],
    concerns: Array.isArray(row.concerns) ? row.concerns : [],
    transcript: Array.isArray(row.transcript) ? row.transcript : [],
    durationSeconds: Number(row.duration_seconds ?? 0),
    status: row.status || "Completed",
    createdAt: row.created_at,
  };
}

// ---------- Workspace Snapshot ----------

export async function fetchWorkspaceData() {
  if (!isDatabaseConfigured()) {
    return { dbConnected: false };
  }

  const db = requireDb();

  const [jobsRes, candsRes, resumesRes, templatesRes, commsRes, settingsRes, voiceRes] =
    await Promise.all([
      db.from("jobs").select("*").order("created_at", { ascending: false }),
      db.from("candidates").select("*").order("uploaded_at", { ascending: false }),
      db.from("resumes").select("*").order("uploaded_at", { ascending: false }),
      db.from("email_templates").select("*").order("id", { ascending: true }),
      db.from("communications").select("*").order("sent_at", { ascending: false }),
      db.from("app_settings").select("*").eq("id", "default").maybeSingle(),
      db.from("voice_interviews").select("*").order("created_at", { ascending: false }),
    ]);

  const firstError =
    jobsRes.error ||
    candsRes.error ||
    resumesRes.error ||
    templatesRes.error ||
    commsRes.error ||
    settingsRes.error;

  if (firstError) {
    throw new Error(firstError.message || "Failed to query Supabase tables");
  }

  return {
    dbConnected: true,
    jobs: (jobsRes.data || []).map(mapJobFromRow),
    candidates: (candsRes.data || []).map(mapCandidateFromRow),
    resumes: (resumesRes.data || []).map(mapResumeFromRow),
    templates:
      templatesRes.data && templatesRes.data.length > 0
        ? templatesRes.data
        : SEED_TEMPLATES,
    sentCommunications: (commsRes.data || []).map(mapCommunicationFromRow),
    weights: settingsRes.data?.weights || DEFAULT_WEIGHTS,
    voiceInterviews: voiceRes.error ? [] : (voiceRes.data || []).map(mapVoiceInterviewFromRow),
  };
}

// ---------- Jobs CRUD ----------

export async function createJobInDb(job) {
  const db = requireDb();
  const payload = mapJobToRow({
    ...job,
    id: job.id || `job-${Date.now()}`,
    createdAt: job.createdAt || new Date().toISOString(),
    status: job.status || "Active",
  });
  const { data, error } = await db.from("jobs").insert(payload).select("*").single();
  if (error) throw new Error(error.message);
  return mapJobFromRow(data);
}

export async function updateJobInDb(id, updates) {
  const db = requireDb();
  const payload = mapJobToRow(updates);
  const { data, error } = await db.from("jobs").update(payload).eq("id", id).select("*").single();
  if (error) throw new Error(error.message);
  return mapJobFromRow(data);
}

export async function deleteJobInDb(id) {
  const db = requireDb();
  const { error } = await db.from("jobs").delete().eq("id", id);
  if (error) throw new Error(error.message);
  return true;
}

// ---------- Candidates CRUD ----------

export async function createCandidateInDb(candidate) {
  const db = requireDb();
  const payload = mapCandidateToRow({
    ...candidate,
    id: candidate.id || `cand-${Date.now()}`,
    uploadedAt: candidate.uploadedAt || new Date().toISOString(),
  });
  const { data, error } = await db.from("candidates").upsert(payload).select("*").single();
  if (error) throw new Error(error.message);
  return mapCandidateFromRow(data);
}

export async function updateCandidateInDb(id, updates) {
  const db = requireDb();
  const payload = mapCandidateToRow(updates);
  const { data, error } = await db.from("candidates").update(payload).eq("id", id).select("*").single();
  if (error) throw new Error(error.message);
  return mapCandidateFromRow(data);
}

export async function bulkUpdateCandidatesInDb(ids, status) {
  const db = requireDb();
  const { data: existing, error: fetchErr } = await db
    .from("candidates")
    .select("id, timeline")
    .in("id", ids);
  if (fetchErr) throw new Error(fetchErr.message);

  const timestamp = new Date().toISOString();
  await Promise.all(
    (existing || []).map((row) =>
      db
        .from("candidates")
        .update({
          status,
          timeline: [
            { action: `Bulk updated to ${status}`, date: timestamp },
            ...(Array.isArray(row.timeline) ? row.timeline : []),
          ],
        })
        .eq("id", row.id)
    )
  );
  return true;
}

export async function deleteCandidateInDb(id) {
  const db = requireDb();
  const { error } = await db.from("candidates").delete().eq("id", id);
  if (error) throw new Error(error.message);
  return true;
}

// ---------- Resumes CRUD ----------

export async function createResumeInDb(record) {
  const db = requireDb();
  const { data, error } = await db
    .from("resumes")
    .upsert({
      id: record.id || `res-${Date.now()}`,
      name: record.name,
      size: record.size || "",
      type: record.type || "",
      uploaded_at: record.uploadedAt || new Date().toISOString(),
      status: record.status || "completed",
      candidate_id: record.candidateId || "",
      candidate_name: record.candidateName || "",
      job_id: record.jobId || "",
      duplicate: Boolean(record.duplicate),
    })
    .select("*")
    .single();
  if (error) throw new Error(error.message);
  return mapResumeFromRow(data);
}

// ---------- Templates & Communications ----------

export async function updateTemplateInDb(id, updates) {
  const db = requireDb();
  const { data, error } = await db
    .from("email_templates")
    .update({ ...updates, updated_at: new Date().toISOString() })
    .eq("id", id)
    .select("*")
    .single();
  if (error) throw new Error(error.message);
  return data;
}

export async function logCommunicationInDb(log) {
  const db = requireDb();
  const { data, error } = await db
    .from("communications")
    .insert({
      id: log.id || `comm-${Date.now()}`,
      candidate_id: log.candidateId || "",
      candidate_name: log.candidateName,
      candidate_email: log.candidateEmail,
      job_title: log.jobTitle || "Requisition",
      template_id: log.templateId || "custom",
      template_name: log.templateName || "Custom Message",
      subject: log.subject,
      body: log.body || "",
      status: log.status || "Delivered",
      mode: log.mode || "Live Email",
      provider: log.provider || "smtp",
      message_id: log.messageId || "",
      error_message: log.errorMessage || "",
      sent_at: log.sentAt || new Date().toISOString(),
    })
    .select("*")
    .single();
  if (error) throw new Error(error.message);
  return mapCommunicationFromRow(data);
}

// ---------- Settings ----------

export async function updateWeightsInDb(weights) {
  const db = requireDb();
  const { data, error } = await db
    .from("app_settings")
    .upsert({
      id: "default",
      weights,
      updated_at: new Date().toISOString(),
    })
    .select("*")
    .single();
  if (error) throw new Error(error.message);
  return data.weights;
}

// ---------- Clear / Seed Utilities ----------

export async function clearWorkspaceDataInDb() {
  const db = requireDb();
  await Promise.all([
    db.from("voice_interviews").delete().neq("id", ""),
    db.from("communications").delete().neq("id", ""),
    db.from("resumes").delete().neq("id", ""),
    db.from("candidates").delete().neq("id", ""),
    db.from("jobs").delete().neq("id", ""),
  ]);
  return true;
}

export async function createVoiceInterviewInDb(interview) {
  const db = requireDb();
  const { data, error } = await db
    .from("voice_interviews")
    .insert({
      id: interview.id || `voice-${Date.now()}`,
      candidate_id: interview.candidateId,
      candidate_name: interview.candidateName,
      job_id: interview.jobId || "",
      job_title: interview.jobTitle || "Requisition",
      provider: interview.provider || "elevenlabs",
      voice_score: Number(interview.voiceScore ?? 0),
      communication_score: Number(interview.communicationScore ?? 0),
      technical_score: Number(interview.technicalScore ?? 0),
      recommendation: interview.recommendation || "Review",
      summary: interview.summary || "",
      strengths: interview.strengths || [],
      concerns: interview.concerns || [],
      transcript: interview.transcript || [],
      duration_seconds: Number(interview.durationSeconds ?? 0),
      status: interview.status || "Completed",
      created_at: interview.createdAt || new Date().toISOString(),
    })
    .select("*")
    .single();
  if (error) throw new Error(error.message);
  return mapVoiceInterviewFromRow(data);
}

export async function seedWorkspaceDataInDb(seedJobs, seedCandidates) {
  const db = requireDb();
  if (seedJobs?.length) {
    await db.from("jobs").upsert(seedJobs.map(mapJobToRow));
  }
  if (seedCandidates?.length) {
    await db.from("candidates").upsert(seedCandidates.map(mapCandidateToRow));
  }
  return true;
}
