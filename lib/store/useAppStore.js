"use client";

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import {
  SEED_JOBS,
  SEED_CANDIDATES,
  SEED_TEMPLATES,
  SEED_SENT_COMMUNICATIONS,
  DEFAULT_WEIGHTS,
} from "../seedData";

function syncApi(url, method, body) {
  if (typeof window === "undefined") return;
  fetch(url, {
    method,
    headers: { "Content-Type": "application/json" },
    body: body !== undefined ? JSON.stringify(body) : undefined,
  }).catch((err) => {
    console.warn(`Background sync failed (${method} ${url}):`, err);
  });
}

export const useAppStore = create(
  persist(
    (set, get) => ({
      // Connection & Hydration Metadata
      dbConnected: false,
      dbConfigured: false,
      dbError: null,
      emailStatus: {
        configured: false,
        provider: "demo",
        label: "Simulated Sandbox",
      },
      elevenLabsStatus: {
        ttsConfigured: false,
        agentConfigured: false,
        mode: "Browser Web Speech Fallback",
      },
      voiceInterviews: [],
      isHydrating: false,
      hasHydratedServer: false,

      // Domain State
      jobs: SEED_JOBS,
      candidates: SEED_CANDIDATES,
      templates: SEED_TEMPLATES,
      sentCommunications: SEED_SENT_COMMUNICATIONS,
      resumes: [
        {
          id: "res-seed-1",
          name: "Arjun_Venkataraman_Resume.pdf",
          size: "245 KB",
          type: "application/pdf",
          uploadedAt: "2026-11-10T10:14:00Z",
          status: "completed",
          candidateId: "cand-1",
          candidateName: "Arjun Venkataraman",
          jobId: "job-1",
          duplicate: false,
        },
        {
          id: "res-seed-2",
          name: "Ananya_Deshmukh_CV_AI.pdf",
          size: "318 KB",
          type: "application/pdf",
          uploadedAt: "2026-11-09T09:45:00Z",
          status: "completed",
          candidateId: "cand-2",
          candidateName: "Dr. Ananya Deshmukh",
          jobId: "job-2",
          duplicate: false,
        },
        {
          id: "res-seed-3",
          name: "Rohan_Kulkarni_Design_2026.docx",
          size: "182 KB",
          type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
          uploadedAt: "2026-11-08T15:20:00Z",
          status: "completed",
          candidateId: "cand-3",
          candidateName: "Rohan Kulkarni",
          jobId: "job-3",
          duplicate: false,
        },
      ],
      weights: DEFAULT_WEIGHTS,
      selectedJobId: "job-1",
      sidebarCollapsed: false,
      notifications: [
        {
          id: "notif-1",
          title: "New Top Candidate Screened",
          message: "Dr. Ananya Deshmukh scored 96% match for Staff AI / ML Engineer.",
          time: "10m ago",
          read: false,
        },
        {
          id: "notif-2",
          title: "Offer Letter Sent",
          message: "Formal offer rolled out to Devendra Patel for Senior Full-Stack Engineer.",
          time: "1h ago",
          read: false,
        },
        {
          id: "notif-3",
          title: "Bulk Upload Complete",
          message: "Processed 8 resumes with 0 errors and 1 duplicate flagged.",
          time: "3h ago",
          read: true,
        },
      ],

      // Server Hydration (switches automatically to live Postgres when configured)
      hydrateFromServer: async (force = false) => {
        if (typeof window === "undefined") return;
        const { isHydrating, hasHydratedServer } = get();
        if (isHydrating || (hasHydratedServer && !force)) return;

        set({ isHydrating: true });
        try {
          const res = await fetch("/api/workspace", { cache: "no-store" });
          const data = await res.json();

          if (data.dbConnected) {
            const liveJobs = data.jobs || [];
            set({
              dbConnected: true,
              dbConfigured: true,
              dbError: null,
              emailStatus: data.emailStatus || get().emailStatus,
              elevenLabsStatus: data.elevenLabsStatus || get().elevenLabsStatus,
              jobs: liveJobs,
              candidates: data.candidates || [],
              resumes: data.resumes || [],
              templates:
                data.templates && data.templates.length > 0
                  ? data.templates
                  : SEED_TEMPLATES,
              sentCommunications: data.sentCommunications || [],
              voiceInterviews: data.voiceInterviews || [],
              weights: data.weights || DEFAULT_WEIGHTS,
              selectedJobId: liveJobs[0]?.id || "",
              notifications: [],
              isHydrating: false,
              hasHydratedServer: true,
            });
          } else {
            set({
              dbConnected: false,
              dbConfigured: Boolean(data.dbConfigured),
              dbError: data.dbError || null,
              emailStatus: data.emailStatus || get().emailStatus,
              elevenLabsStatus: data.elevenLabsStatus || get().elevenLabsStatus,
              isHydrating: false,
              hasHydratedServer: true,
            });
          }
        } catch (err) {
          set({
            isHydrating: false,
            hasHydratedServer: true,
            dbError: err.message,
          });
        }
      },

      // Actions: Jobs
      setSelectedJobId: (id) => set({ selectedJobId: id }),

      addJob: (job) => {
        const newJob = {
          ...job,
          id: job.id || `job-${Date.now()}`,
          createdAt: new Date().toISOString(),
          status: job.status || "Active",
        };
        set((state) => ({
          jobs: [newJob, ...state.jobs],
          selectedJobId: state.selectedJobId || newJob.id,
        }));
        if (get().dbConnected) {
          syncApi("/api/jobs", "POST", newJob);
        }
        return newJob;
      },

      updateJob: (id, updates) => {
        set((state) => ({
          jobs: state.jobs.map((j) => (j.id === id ? { ...j, ...updates } : j)),
        }));
        if (get().dbConnected) {
          syncApi(`/api/jobs/${encodeURIComponent(id)}`, "PATCH", updates);
        }
      },

      deleteJob: (id) => {
        set((state) => ({
          jobs: state.jobs.filter((j) => j.id !== id),
          selectedJobId:
            state.selectedJobId === id
              ? state.jobs.find((j) => j.id !== id)?.id || ""
              : state.selectedJobId,
        }));
        if (get().dbConnected) {
          syncApi(`/api/jobs/${encodeURIComponent(id)}`, "DELETE");
        }
      },

      // Actions: Candidates
      addCandidate: (candidate) => {
        const newCandidate = {
          ...candidate,
          id: candidate.id || `cand-${Date.now()}`,
          uploadedAt: candidate.uploadedAt || new Date().toISOString(),
          timeline: candidate.timeline || [
            { action: "Resume Uploaded & Parsed", date: new Date().toISOString() },
            {
              action: `Initial Match Score: ${candidate.matchScore || 0}%`,
              date: new Date().toISOString(),
            },
          ],
          notes: candidate.notes || [],
        };

        set((state) => ({
          candidates: [newCandidate, ...state.candidates],
        }));

        if (get().dbConnected) {
          syncApi("/api/candidates", "POST", newCandidate);
        }
        return newCandidate;
      },

      updateCandidate: (id, updates) => {
        set((state) => ({
          candidates: state.candidates.map((c) =>
            c.id === id ? { ...c, ...updates } : c
          ),
        }));
        if (get().dbConnected) {
          syncApi(`/api/candidates/${encodeURIComponent(id)}`, "PATCH", updates);
        }
      },

      updateCandidateStatus: (id, newStatus, note = "") => {
        let updatedPayload = null;
        set((state) => {
          const timestamp = new Date().toISOString();
          return {
            candidates: state.candidates.map((c) => {
              if (c.id === id) {
                const updatedTimeline = [
                  { action: `Status changed to ${newStatus}`, date: timestamp },
                  ...(c.timeline || []),
                ];
                let updatedNotes = [...(c.notes || [])];
                if (note) {
                  updatedNotes.unshift({
                    id: `note-${Date.now()}`,
                    author: "HR Manager",
                    date: timestamp,
                    content: note,
                  });
                }
                updatedPayload = {
                  status: newStatus,
                  timeline: updatedTimeline,
                  notes: updatedNotes,
                };
                return {
                  ...c,
                  ...updatedPayload,
                };
              }
              return c;
            }),
          };
        });
        if (get().dbConnected && updatedPayload) {
          syncApi(`/api/candidates/${encodeURIComponent(id)}`, "PATCH", updatedPayload);
        }
      },

      bulkUpdateCandidateStatus: (ids, newStatus) => {
        const timestamp = new Date().toISOString();
        set((state) => ({
          candidates: state.candidates.map((c) => {
            if (ids.includes(c.id)) {
              return {
                ...c,
                status: newStatus,
                timeline: [
                  { action: `Bulk updated to ${newStatus}`, date: timestamp },
                  ...(c.timeline || []),
                ],
              };
            }
            return c;
          }),
        }));
        if (get().dbConnected && ids.length > 0) {
          syncApi("/api/candidates/bulk", "PATCH", { ids, status: newStatus });
        }
      },

      addCandidateNote: (candidateId, content, author = "HR Lead") => {
        const newNote = {
          id: `note-${Date.now()}`,
          author,
          date: new Date().toISOString(),
          content,
        };
        let nextNotes = null;
        set((state) => ({
          candidates: state.candidates.map((c) => {
            if (c.id === candidateId) {
              nextNotes = [newNote, ...(c.notes || [])];
              return { ...c, notes: nextNotes };
            }
            return c;
          }),
        }));
        if (get().dbConnected && nextNotes) {
          syncApi(`/api/candidates/${encodeURIComponent(candidateId)}`, "PATCH", {
            notes: nextNotes,
          });
        }
      },

      deleteCandidate: (id) => {
        set((state) => ({
          candidates: state.candidates.filter((c) => c.id !== id),
        }));
        if (get().dbConnected) {
          syncApi(`/api/candidates/${encodeURIComponent(id)}`, "DELETE");
        }
      },

      // Actions: Resumes
      addResumeRecord: (record) => {
        set((state) => ({
          resumes: [record, ...state.resumes],
        }));
        if (get().dbConnected) {
          syncApi("/api/resumes", "POST", record);
        }
      },

      updateResumeRecord: (id, updates) => {
        set((state) => ({
          resumes: state.resumes.map((r) => (r.id === id ? { ...r, ...updates } : r)),
        }));
      },

      // Actions: Communications
      updateTemplate: (id, updates) => {
        set((state) => ({
          templates: state.templates.map((t) => (t.id === id ? { ...t, ...updates } : t)),
        }));
        if (get().dbConnected) {
          syncApi(`/api/templates/${encodeURIComponent(id)}`, "PATCH", updates);
        }
      },

      sendEmail: async ({
        candidateId,
        candidateName,
        candidateEmail,
        jobTitle,
        templateId,
        templateName,
        subject,
        body,
      }) => {
        const res = await fetch("/api/communications/send", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            candidateId,
            candidateName,
            candidateEmail,
            jobTitle,
            templateId,
            templateName,
            subject,
            body,
          }),
        });

        const data = await res.json();
        if (!res.ok || !data.success) {
          throw new Error(data.error || "Failed to dispatch email.");
        }

        const newLog = data.log;
        set((state) => ({
          sentCommunications: [newLog, ...state.sentCommunications],
          candidates: state.candidates.map((c) => {
            if (c.id === candidateId) {
              return {
                ...c,
                timeline: [
                  {
                    action: `Email ${data.simulated ? "Simulated" : "Sent"}: ${templateName}`,
                    date: newLog.sentAt || new Date().toISOString(),
                  },
                  ...(c.timeline || []),
                ],
              };
            }
            return c;
          }),
        }));

        return data;
      },

      // Backward-compatible wrapper
      sendSimulatedEmail: (payload) => get().sendEmail(payload),

      // Actions: Voice Interviews
      addVoiceInterview: (interview) => {
        set((state) => ({
          voiceInterviews: [interview, ...state.voiceInterviews],
          candidates: state.candidates.map((c) => {
            if (c.id === interview.candidateId) {
              return {
                ...c,
                timeline: [
                  {
                    action: `AI Voice Screening (${interview.provider}): ${interview.voiceScore}% (${interview.recommendation})`,
                    date: interview.createdAt || new Date().toISOString(),
                  },
                  ...(c.timeline || []),
                ],
                notes: [
                  {
                    id: `note-voice-${Date.now()}`,
                    author:
                      interview.provider === "elevenlabs"
                        ? "Voice AI (ElevenLabs)"
                        : "Voice AI (Browser Speech)",
                    date: interview.createdAt || new Date().toISOString(),
                    content: `Voice Score: ${interview.voiceScore}% (Comm: ${interview.communicationScore}%, Tech: ${interview.technicalScore}%). ${interview.summary}`,
                  },
                  ...(c.notes || []),
                ],
              };
            }
            return c;
          }),
        }));
      },

      // Actions: Settings & Weights
      updateWeights: (newWeights) => {
        let merged = null;
        set((state) => {
          merged = { ...state.weights, ...newWeights };
          return { weights: merged };
        });
        if (get().dbConnected && merged) {
          syncApi("/api/settings", "PATCH", merged);
        }
      },

      toggleSidebar: () => {
        set((state) => ({ sidebarCollapsed: !state.sidebarCollapsed }));
      },

      markNotificationRead: (id) => {
        set((state) => ({
          notifications: state.notifications.map((n) =>
            n.id === id ? { ...n, read: true } : n
          ),
        }));
      },

      clearAllNotifications: () => {
        set((state) => ({
          notifications: state.notifications.map((n) => ({ ...n, read: true })),
        }));
      },

      clearAllData: async () => {
        if (get().dbConnected) {
          await fetch("/api/workspace", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ action: "clear" }),
          });
        }
        set({
          jobs: [],
          candidates: [],
          resumes: [],
          sentCommunications: [],
          voiceInterviews: [],
          notifications: [],
          selectedJobId: "",
        });
      },

      resetToSeedData: async () => {
        if (get().dbConnected) {
          const res = await fetch("/api/workspace", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ action: "seed" }),
          });
          const data = await res.json();
          if (data.success) {
            set({
              jobs: data.jobs || [],
              candidates: data.candidates || [],
              resumes: data.resumes || [],
              templates: data.templates || SEED_TEMPLATES,
              sentCommunications: data.sentCommunications || [],
              weights: data.weights || DEFAULT_WEIGHTS,
              selectedJobId: data.jobs?.[0]?.id || "",
            });
            return;
          }
        }
        set({
          jobs: SEED_JOBS,
          candidates: SEED_CANDIDATES,
          templates: SEED_TEMPLATES,
          sentCommunications: SEED_SENT_COMMUNICATIONS,
          weights: DEFAULT_WEIGHTS,
          selectedJobId: "job-1",
        });
      },
    }),
    {
      name: "orbit_hr_platform_storage",
      storage: createJSONStorage(() => (typeof window !== "undefined" ? localStorage : null)),
      partialize: (state) => ({
        jobs: state.jobs,
        candidates: state.candidates,
        templates: state.templates,
        sentCommunications: state.sentCommunications,
        voiceInterviews: state.voiceInterviews,
        resumes: state.resumes,
        weights: state.weights,
        selectedJobId: state.selectedJobId,
      }),
    }
  )
);
