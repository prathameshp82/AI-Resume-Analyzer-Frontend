"use client";

import { useRef, useState } from "react";
import ResumePreview from "@/components/ResumePreview";
import { apiFetch, errorMessage } from "@/lib/apiClient";
import type { OptimizeResult } from "@/lib/types";
import { Card, CardHeader } from "@/components/ui/Card";
import { TextArea } from "@/components/ui/Field";
import { Alert } from "@/components/ui/Feedback";
import Button from "@/components/ui/Button";
import Icon from "@/components/ui/Icon";
import { ConfirmDialog } from "@/components/ui/Modal";
import { useToast } from "@/components/ui/Toast";
import { copyToClipboard } from "@/utils/clipboard";
import { downloadOptimizedResumePdf, downloadOptimizedResumeTxt } from "@/utils/resumeDownload";
import { MAX_JOB_DESCRIPTION, validateJobDescription } from "@/components/JobMatch";

interface OptimizeResumeProps {
  resumeId: number | null;
  header?: React.ReactNode;
  /** Called after a new optimized resume was saved by the backend. */
  onOptimized?: (result: OptimizeResult) => void;
}

export default function OptimizeResume({ resumeId, header, onOptimized }: OptimizeResumeProps) {
  const toast = useToast();
  const [jobDescription, setJobDescription] = useState("");
  const [result, setResult] = useState<OptimizeResult | null>(null);
  const [editedResume, setEditedResume] = useState("");
  const [loading, setLoading] = useState(false);
  const [fieldError, setFieldError] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [isEditing, setIsEditing] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const resultRef = useRef<HTMLDivElement>(null);

  const hasUnsavedEdits = !!result && editedResume !== result.optimized_resume;

  const runOptimize = async () => {
    setLoading(true);
    setError("");
    setResult(null);
    setIsEditing(false);
    try {
      const data = await apiFetch<OptimizeResult>("/api/backend/resume/optimize", {
        body: { resume_id: resumeId, job_description: jobDescription.trim() },
        fallbackError: "Failed to optimize resume. Please try again.",
      });
      setResult(data);
      setEditedResume(data.optimized_resume);
      onOptimized?.(data);
      toast.success("Optimized resume ready", `Saved as optimized resume #${data.optimized_id}.`);
      setTimeout(() => resultRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 300);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!resumeId) {
      setError("Please upload a resume first in the Analysis tab.");
      return;
    }
    const v = validateJobDescription(jobDescription);
    setFieldError(v);
    if (v) return;
    if (hasUnsavedEdits) {
      setConfirmOpen(true);
      return;
    }
    void runOptimize();
  };

  const handleCopy = async () => {
    if (await copyToClipboard(editedResume)) toast.success("Copied to clipboard");
    else toast.error("Copy failed", "Your browser blocked clipboard access.");
  };

  const fileBase = result ? `optimized_resume_${result.optimized_id}` : "optimized_resume_ats";

  return (
    <div className="w-full space-y-6">
      <Card>
        <CardHeader icon="sparkles" tone="amber" title="Optimize Resume" description="Generate an ATS-friendly resume tailored to a specific job posting" />
        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          {header}
          <TextArea
            label="Job description"
            required
            rows={7}
            value={jobDescription}
            maxLength={MAX_JOB_DESCRIPTION}
            showCount
            onChange={(e) => {
              setJobDescription(e.target.value);
              if (fieldError) setFieldError(null);
            }}
            placeholder="Paste the job description here…"
            error={fieldError}
            hint="The optimized version is saved to your history automatically."
          />
          {error && <Alert tone="error">{error}</Alert>}
          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            {jobDescription && (
              <Button
                variant="ghost"
                disabled={loading}
                onClick={() => {
                  setJobDescription("");
                  setFieldError(null);
                }}
              >
                Clear
              </Button>
            )}
            <Button type="submit" icon="sparkles" loading={loading} disabled={!resumeId}>
              {loading ? "Optimizing for this job…" : "Optimize resume with AI"}
            </Button>
          </div>
        </form>
      </Card>

      {loading && (
        <Card className="animate-fade-in">
          <div className="flex flex-col items-center gap-4 py-8 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-50 text-amber-600 ring-1 ring-amber-100 animate-pulse-glow">
              <Icon name="sparkles" className="h-7 w-7 animate-spin-slow" />
            </div>
            <div>
              <p className="font-semibold text-slate-900">Optimizing your resume…</p>
              <p className="mt-1 text-sm text-slate-500">AI is tailoring your resume for this job posting. This can take up to a minute.</p>
            </div>
            <div className="flex gap-1.5" aria-hidden="true">
              {[0, 150, 300].map((d) => (
                <span key={d} className="h-2 w-2 animate-bounce rounded-full bg-amber-400" style={{ animationDelay: `${d}ms` }} />
              ))}
            </div>
          </div>
        </Card>
      )}

      {result && !loading && (
        <div ref={resultRef} className="animate-scale-in scroll-mt-24">
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            {/* Original */}
            <Card padded={false} className="overflow-hidden">
              <div className="flex items-center gap-3 border-b border-slate-100 bg-slate-50/70 px-5 py-4">
                <Icon name="document" className="h-5 w-5 text-slate-500" />
                <div>
                  <h3 className="text-sm font-semibold text-slate-800">Original resume</h3>
                  <p className="text-xs text-slate-500">Your uploaded version</p>
                </div>
              </div>
              <div className="p-3 sm:p-4">
                <ResumePreview text={result.original_resume} variant="original" />
              </div>
            </Card>

            {/* Optimized */}
            <Card padded={false} className="overflow-hidden border-amber-200/70">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-amber-100 bg-amber-50/60 px-5 py-4">
                <div className="flex items-center gap-3">
                  <Icon name="sparkles" className="h-5 w-5 text-amber-600" />
                  <div>
                    <h3 className="text-sm font-semibold text-amber-900">AI optimized resume</h3>
                    <p className="text-xs text-amber-700/80">{hasUnsavedEdits ? "Edited locally — downloads include your edits" : "Tailored for the job"}</p>
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  <Button size="sm" variant={isEditing ? "primary" : "secondary"} icon={isEditing ? "check" : "pencil"} onClick={() => setIsEditing(!isEditing)} aria-pressed={isEditing}>
                    {isEditing ? "Done" : "Edit"}
                  </Button>
                  {hasUnsavedEdits && (
                    <Button size="sm" variant="ghost" icon="refresh" onClick={() => setEditedResume(result.optimized_resume)}>
                      Reset
                    </Button>
                  )}
                  <Button size="sm" variant="secondary" icon="copy" onClick={handleCopy}>
                    Copy
                  </Button>
                  <Button size="sm" variant="secondary" icon="document" onClick={() => downloadOptimizedResumeTxt(editedResume, fileBase)}>
                    TXT
                  </Button>
                  <Button
                    size="sm"
                    icon="download"
                    onClick={() => {
                      downloadOptimizedResumePdf(editedResume, fileBase);
                      toast.success("ATS PDF downloaded");
                    }}
                  >
                    ATS PDF
                  </Button>
                </div>
              </div>
              <div className="p-3 sm:p-4">
                {isEditing ? (
                  <>
                    <label htmlFor="optimized-editor" className="sr-only">
                      Edit optimized resume
                    </label>
                    <textarea
                      id="optimized-editor"
                      value={editedResume}
                      onChange={(e) => setEditedResume(e.target.value)}
                      className="min-h-[420px] w-full resize-y rounded-xl border border-amber-200 bg-white p-4 font-mono text-sm leading-relaxed text-slate-700 focus:border-amber-400 focus:outline-none focus:ring-4 focus:ring-amber-500/10"
                    />
                  </>
                ) : (
                  <ResumePreview text={editedResume} variant="optimized" />
                )}
              </div>
            </Card>
          </div>

          <p className="mt-4 flex items-center justify-center gap-2 text-xs font-medium text-slate-500">
            <Icon name="checkCircle" className="h-4 w-4 text-emerald-500" />
            Saved as optimized resume #{result.optimized_id}
          </p>
        </div>
      )}

      <ConfirmDialog
        open={confirmOpen}
        title="Discard your edits?"
        description="You edited the current optimized resume. Generating a new version will replace it on screen. The original AI version stays in your history."
        confirmLabel="Generate new version"
        tone="danger"
        onCancel={() => setConfirmOpen(false)}
        onConfirm={() => {
          setConfirmOpen(false);
          void runOptimize();
        }}
      />
    </div>
  );
}
