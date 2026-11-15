"use client";

import React, { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Modal } from "@/components/ui/Modal";
import { Input, Textarea } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";

const jobSchema = z.object({
  title: z.string().min(3, "Title must be at least 3 characters"),
  department: z.string().min(2, "Department is required"),
  location: z.string().min(2, "Location is required"),
  workplaceType: z.enum(["Remote", "Hybrid", "On-site"]),
  experienceMin: z.coerce.number().min(0, "Min exp cannot be negative"),
  experienceMax: z.coerce.number().min(0, "Max exp cannot be negative"),
  salaryMin: z.coerce.number().min(100000, "Minimum salary must be at least ₹1 LPA"),
  salaryMax: z.coerce.number().min(100000, "Maximum salary must be at least ₹1 LPA"),
  vacancies: z.coerce.number().min(1, "At least 1 vacancy required"),
  education: z.string().min(3, "Education qualification required"),
  requiredSkills: z.string().min(2, "Provide at least one required skill"),
  optionalSkills: z.string().optional(),
  description: z.string().min(20, "Description must be at least 20 characters"),
  status: z.enum(["Active", "Draft", "Closed"]),
});

export function JobFormModal({ isOpen, onClose, onSubmit, initialData = null }) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(jobSchema),
    defaultValues: {
      title: "",
      department: "Engineering",
      location: "Bengaluru, Karnataka (Hybrid)",
      workplaceType: "Hybrid",
      experienceMin: 4,
      experienceMax: 8,
      salaryMin: 2500000,
      salaryMax: 4000000,
      vacancies: 2,
      education: "B.Tech / B.E. in Computer Science or equivalent",
      requiredSkills: "React, Node.js, TypeScript, PostgreSQL",
      optionalSkills: "AWS, Docker, Redis",
      description: "Join our engineering squad to design, architect and deploy scalable microservices and user workflows.",
      status: "Active",
    },
  });

  useEffect(() => {
    if (initialData) {
      reset({
        ...initialData,
        requiredSkills: Array.isArray(initialData.requiredSkills)
          ? initialData.requiredSkills.join(", ")
          : initialData.requiredSkills || "",
        optionalSkills: Array.isArray(initialData.optionalSkills)
          ? initialData.optionalSkills.join(", ")
          : initialData.optionalSkills || "",
      });
    } else {
      reset({
        title: "",
        department: "Engineering",
        location: "Bengaluru, Karnataka (Hybrid)",
        workplaceType: "Hybrid",
        experienceMin: 4,
        experienceMax: 8,
        salaryMin: 2500000,
        salaryMax: 4000000,
        vacancies: 2,
        education: "B.Tech / B.E. in Computer Science or equivalent",
        requiredSkills: "React, Node.js, TypeScript, PostgreSQL",
        optionalSkills: "AWS, Docker, Redis",
        description: "Join our team to build mission-critical products with high standards of technical excellence.",
        status: "Active",
      });
    }
  }, [initialData, reset, isOpen]);

  const onFormSubmit = (data) => {
    const formattedData = {
      ...data,
      requiredSkills: data.requiredSkills
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      optionalSkills: data.optionalSkills
        ? data.optionalSkills.split(",").map((s) => s.trim()).filter(Boolean)
        : [],
    };
    onSubmit(formattedData);
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={initialData ? "Edit Job Requirement" : "Create New Job Opening"}
      description="Define role competencies, experience thresholds, and compensation."
      maxWidth="max-w-2xl"
    >
      <form onSubmit={handleSubmit(onFormSubmit)} className="space-y-4">
        {/* Title & Department */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Input
            label="Job Title *"
            placeholder="e.g. Senior Full-Stack Engineer"
            {...register("title")}
            error={errors.title?.message}
          />
          <div>
            <label className="block text-xs font-medium text-charcoal-700 mb-1">
              Department *
            </label>
            <select
              {...register("department")}
              className="w-full h-9 px-3 text-sm bg-surface border border-surface-border text-charcoal-900 rounded focus:outline-none focus:ring-1 focus:ring-sage-700"
            >
              <option value="Engineering">Engineering</option>
              <option value="AI Research & Labs">AI Research & Labs</option>
              <option value="Product Design">Product Design</option>
              <option value="Core Infrastructure">Core Infrastructure</option>
              <option value="Product">Product</option>
              <option value="Data Science">Data Science</option>
              <option value="Operations">Operations</option>
            </select>
          </div>
        </div>

        {/* Location & Workplace Type */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Input
            label="Location *"
            placeholder="e.g. Bengaluru, Karnataka"
            {...register("location")}
            error={errors.location?.message}
          />
          <div>
            <label className="block text-xs font-medium text-charcoal-700 mb-1">
              Workplace Model *
            </label>
            <select
              {...register("workplaceType")}
              className="w-full h-9 px-3 text-sm bg-surface border border-surface-border text-charcoal-900 rounded focus:outline-none focus:ring-1 focus:ring-sage-700"
            >
              <option value="Hybrid">Hybrid</option>
              <option value="Remote">Remote</option>
              <option value="On-site">On-site</option>
            </select>
          </div>
        </div>

        {/* Experience & Vacancies */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <Input
            label="Min Experience (Yrs)"
            type="number"
            {...register("experienceMin")}
            error={errors.experienceMin?.message}
          />
          <Input
            label="Max Experience (Yrs)"
            type="number"
            {...register("experienceMax")}
            error={errors.experienceMax?.message}
          />
          <Input
            label="Open Vacancies"
            type="number"
            {...register("vacancies")}
            error={errors.vacancies?.message}
          />
        </div>

        {/* Salary Range in INR */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Input
            label="Min Salary (INR per annum) *"
            type="number"
            step="50000"
            placeholder="e.g. 2500000 (₹25 LPA)"
            {...register("salaryMin")}
            error={errors.salaryMin?.message}
          />
          <Input
            label="Max Salary (INR per annum) *"
            type="number"
            step="50000"
            placeholder="e.g. 4000000 (₹40 LPA)"
            {...register("salaryMax")}
            error={errors.salaryMax?.message}
          />
        </div>

        {/* Education Qualification */}
        <Input
          label="Education Qualification *"
          placeholder="e.g. B.Tech / B.E. / M.Tech in CS or equivalent"
          {...register("education")}
          error={errors.education?.message}
        />

        {/* Required & Optional Skills */}
        <div className="space-y-3">
          <Input
            label="Required Skills (comma separated) *"
            placeholder="React, Next.js, Node.js, TypeScript, PostgreSQL"
            {...register("requiredSkills")}
            error={errors.requiredSkills?.message}
          />
          <Input
            label="Optional / Preferred Skills (comma separated)"
            placeholder="GraphQL, Docker, AWS, Redis"
            {...register("optionalSkills")}
          />
        </div>

        {/* Description & Status */}
        <Textarea
          label="Job Description & Responsibilities *"
          rows={3}
          placeholder="Brief description of the role and key deliverables..."
          {...register("description")}
          error={errors.description?.message}
        />

        <div className="flex items-center justify-between pt-3 border-t border-surface-border">
          <div className="flex items-center gap-2">
            <span className="text-xs font-medium text-charcoal-700">Status:</span>
            <select
              {...register("status")}
              className="h-8 px-2 text-xs bg-surface border border-surface-border text-charcoal-900 rounded"
            >
              <option value="Active">Active</option>
              <option value="Draft">Draft</option>
              <option value="Closed">Closed</option>
            </select>
          </div>

          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={onClose}>
              Cancel
            </Button>
            <Button variant="primary" size="sm" type="submit" isLoading={isSubmitting}>
              {initialData ? "Save Changes" : "Create Requirement"}
            </Button>
          </div>
        </div>
      </form>
    </Modal>
  );
}

