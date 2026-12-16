"use client";

import { useState } from "react";
import { apiFetch, errorMessage } from "@/lib/apiClient";
import type { JobMatchData } from "@/lib/types";
import { Card, CardHeader } from "@/components/ui/Card";
import { TextArea } from "@/components/ui/Field";
import { Alert } from "@/components/ui/Feedback";
import Button from "@/components/ui/Button";

export const MIN_JOB_DESCRIPTION = 50;
export const MAX_JOB_DESCRIPTION = 15000;

/** Shared validation for every "paste a job description" form. */
export function validateJobDescription(text: string): string | null {
  const t = text.trim();
  if (!t) return "Please paste a job description.";
  if (t.length < MIN_JOB_DESCRIPTION)
    return `The job description looks too short (${t.length} characters). Paste at least ${MIN_JOB_DESCRIPTION} characters for an accurate result.`;
  return null;
}

interface JobMatchProps {
  resumeId: number | null;
  onResult: (data: JobMatchData) => void;
  /** Rendered above the form (e.g. the active resume picker). */
  header?: React.ReactNode;
}

export default function JobMatch({ resumeId, onResult, header }: JobMatchProps) {
  const [jobDesc, setJobDesc] = useState("");
  const [loading, setLoading] = useState(false);
  const [fieldError, setFieldError] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleMatch = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!resumeId) {
      setError("Please upload and analyze a resume first.");
      return;
    }
    const v = validateJobDescription(jobDesc);
    setFieldError(v);
    if (v) return;

    setLoading(true);
    try {
      const data = await apiFetch<JobMatchData>("/api/backend/job-match", {
        body: { resume_id: resumeId, job_description: jobDesc.trim() },
        fallbackError: "Job match failed. Please try again.",
      });
      onResult({
        match_score: data.match_score,
        missing_keywords: data.missing_keywords ?? [],
        recommendations: data.recommendations ?? [],
      });
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card>
      <CardHeader icon="switch" tone="violet" title="Job Match Analysis" description="See how well your resume fits a specific job posting" />
      <form onSubmit={handleMatch} className="space-y-4" noValidate>
        {header}
        <TextArea
          label="Job description"
          required
          rows={7}
          value={jobDesc}
          maxLength={MAX_JOB_DESCRIPTION}
          showCount
          onChange={(e) => {
            setJobDesc(e.target.value);
            if (fieldError) setFieldError(null);
          }}
          placeholder="Paste the full job description — responsibilities, required skills and qualifications…"
          error={fieldError}
          hint="Tip: include the requirements and skills sections for the most accurate score."
        />
        {error && <Alert tone="error">{error}</Alert>}
        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          {jobDesc && (
            <Button
              variant="ghost"
              onClick={() => {
                setJobDesc("");
                setFieldError(null);
              }}
              disabled={loading}
            >
              Clear
            </Button>
          )}
          <Button type="submit" icon="switch" loading={loading} disabled={!resumeId}>
            {loading ? "Matching…" : "Analyze job match"}
          </Button>
        </div>
      </form>
    </Card>
  );
}
