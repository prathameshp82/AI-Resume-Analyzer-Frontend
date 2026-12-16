"use client";

import { useDashboard } from "./DashboardContext";
import Icon from "@/components/ui/Icon";
import Button from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Feedback";
import { ScoreBadge } from "@/components/ui/Score";
import { formatDate } from "@/lib/format";

/**
 * Shows which resume the AI features will use and lets the user switch to any previously uploaded resume.
 */
export default function ActiveResumePicker() {
  const { resumes, activeResumeId, setActiveResumeId, navigate } = useDashboard();

  if (resumes.loading && !resumes.data) {
    return <Skeleton className="h-[62px] w-full rounded-xl" />;
  }

  if (resumes.items.length === 0 && activeResumeId === null) {
    return (
      <div className="flex flex-col gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <Icon name="warning" className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
          <div>
            <p className="text-sm font-semibold text-amber-900">No resume uploaded yet</p>
            <p className="text-xs text-amber-800/80">Upload and analyze a PDF resume first — then come back here.</p>
          </div>
        </div>
        <Button size="sm" variant="secondary" icon="upload" onClick={() => navigate("analyze")}>
          Upload resume
        </Button>
      </div>
    );
  }

  const active = resumes.items.find((r) => r.id === activeResumeId);

  return (
    <div className="flex flex-col gap-3 rounded-xl border border-indigo-100 bg-indigo-50/50 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex min-w-0 items-center gap-3">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white text-indigo-600 ring-1 ring-indigo-100">
          <Icon name="document" className="h-5 w-5" />
        </div>
        <div className="min-w-0">
          <p className="text-xs font-medium text-slate-500">Using resume</p>
          <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm font-semibold text-slate-900">
            Resume #{activeResumeId}
            {active && (
              <>
                <span className="font-normal text-slate-500">· {formatDate(active.created_at)}</span>
                {active.score !== null && <ScoreBadge score={active.score} />}
              </>
            )}
          </p>
        </div>
      </div>
      {resumes.items.length > 1 && (
        <div className="relative">
          <label htmlFor="active-resume" className="sr-only">
            Choose resume
          </label>
          <select
            id="active-resume"
            value={activeResumeId ?? ""}
            onChange={(e) => setActiveResumeId(Number(e.target.value))}
            className="h-9 w-full appearance-none rounded-lg border border-slate-200 bg-white pl-3 pr-8 text-sm font-medium text-slate-700 transition hover:border-slate-300 focus:border-indigo-500 focus:outline-none focus:ring-4 focus:ring-indigo-500/10 sm:w-56"
          >
            {resumes.items.map((r) => (
              <option key={r.id} value={r.id}>
                #{r.id} · {formatDate(r.created_at)} · {r.score !== null ? `ATS ${r.score}` : "Pending"}
              </option>
            ))}
          </select>
          <Icon name="chevronDown" className="pointer-events-none absolute right-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" strokeWidth={2} />
        </div>
      )}
    </div>
  );
}
