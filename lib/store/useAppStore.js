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

export const useAppStore = create(
  persist(
    (set, get) => ({
      // State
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

      // Actions: Jobs
      setSelectedJobId: (id) => set({ selectedJobId: id }),

      addJob: (job) => {
        const newJob = {
          ...job,
          id: `job-${Date.now()}`,
          createdAt: new Date().toISOString(),
          status: job.status || "Active",
        };
        set((state) => ({ jobs: [newJob, ...state.jobs] }));
        return newJob;
      },

      updateJob: (id, updates) => {
        set((state) => ({
          jobs: state.jobs.map((j) => (j.id === id ? { ...j, ...updates } : j)),
        }));
      },

      deleteJob: (id) => {
        set((state) => ({
          jobs: state.jobs.filter((j) => j.id !== id),
          selectedJobId: state.selectedJobId === id ? (state.jobs.find((j) => j.id !== id)?.id || null) : state.selectedJobId,
        }));
      },

      // Actions: Candidates
      addCandidate: (candidate) => {
        const newCandidate = {
          ...candidate,
          id: candidate.id || `cand-${Date.now()}`,
          uploadedAt: candidate.uploadedAt || new Date().toISOString(),
          timeline: candidate.timeline || [
            { action: "Resume Uploaded & Parsed", date: new Date().toISOString() },
            { action: `Initial Match Score: ${candidate.matchScore || 0}%`, date: new Date().toISOString() },
          ],
          notes: candidate.notes || [],
        };

        set((state) => ({
          candidates: [newCandidate, ...state.candidates],
        }));
        return newCandidate;
      },

      updateCandidate: (id, updates) => {
        set((state) => ({
          candidates: state.candidates.map((c) =>
            c.id === id ? { ...c, ...updates } : c
          ),
        }));
      },

      updateCandidateStatus: (id, newStatus, note = "") => {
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
                return {
                  ...c,
                  status: newStatus,
                  timeline: updatedTimeline,
                  notes: updatedNotes,
                };
              }
              return c;
            }),
          };
        });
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
      },

      addCandidateNote: (candidateId, content, author = "HR Lead") => {
        const newNote = {
          id: `note-${Date.now()}`,
          author,
          date: new Date().toISOString(),
          content,
        };
        set((state) => ({
          candidates: state.candidates.map((c) =>
            c.id === candidateId
              ? { ...c, notes: [newNote, ...(c.notes || [])] }
              : c
          ),
        }));
      },

      deleteCandidate: (id) => {
        set((state) => ({
          candidates: state.candidates.filter((c) => c.id !== id),
        }));
      },

      // Actions: Resumes
      addResumeRecord: (record) => {
        set((state) => ({
          resumes: [record, ...state.resumes],
        }));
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
      },

      sendSimulatedEmail: ({
        candidateId,
        candidateName,
        candidateEmail,
        jobTitle,
        templateId,
        templateName,
        subject,
        body,
      }) => {
        const newLog = {
          id: `comm-${Date.now()}`,
          candidateId,
          candidateName,
          candidateEmail,
          jobTitle,
          templateId,
          templateName,
          subject,
          body,
          sentAt: new Date().toISOString(),
          status: "Simulated Delivered",
          mode: "Demo Sandbox",
        };

        set((state) => ({
          sentCommunications: [newLog, ...state.sentCommunications],
          candidates: state.candidates.map((c) => {
            if (c.id === candidateId) {
              return {
                ...c,
                timeline: [
                  { action: `Email Sent: ${templateName}`, date: new Date().toISOString() },
                  ...(c.timeline || []),
                ],
              };
            }
            return c;
          }),
        }));
        return newLog;
      },

      // Actions: Settings & Weights
      updateWeights: (newWeights) => {
        set((state) => ({
          weights: { ...state.weights, ...newWeights },
        }));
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

      resetToSeedData: () => {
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
        resumes: state.resumes,
        weights: state.weights,
        selectedJobId: state.selectedJobId,
      }),
    }
  )
);

