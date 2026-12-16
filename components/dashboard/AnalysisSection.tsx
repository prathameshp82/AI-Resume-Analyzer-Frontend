"use client";

import { useMemo, useRef, useState } from "react";
import UploadResume from "@/components/UploadResume";
import ResultCard from "@/components/ResultCard";
import { useDashboard } from "./DashboardContext";
import { Card, CardHeader } from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import DataTable, { FilterSelect, type Column } from "@/components/ui/DataTable";
import { Alert, Skeleton } from "@/components/ui/Feedback";
import { ScoreBadge, ScoreRing } from "@/components/ui/Score";
import { useToast } from "@/components/ui/Toast";
import { apiFetch, errorMessage } from "@/lib/apiClient";
import { formatDate, formatTime } from "@/lib/format";
import { getScoreBand, getScoreLabel } from "@/lib/score";
import type { AnalysisResult, AnalyzeResponse, ResumeHistoryItem } from "@/lib/types";
import { downloadCsv, downloadReportPdf } from "@/utils/reportExport";
import { copyToClipboard } from "@/utils/clipboard";

const BAND_FILTERS = [
  { value: "all", label: "All scores" },
  { value: "excellent", label: "Excellent (80+)" },
  { value: "good", label: "Good (60–79)" },
  { value: "fair", label: "Fair (40–59)" },
  { value: "low", label: "Needs work (<40)" },
];

export default function AnalysisSection() {
  const { username, resumes, activeResumeId, setActiveResumeId, currentAnalysis, setCurrentAnalysis, navigate } = useDashboard();
  const toast = useToast();
  const resultRef = useRef<HTMLDivElement>(null);
  const [viewingId, setViewingId] = useState<number | null>(null);
  const [band, setBand] = useState("all");

  const scrollToResult = () =>
    setTimeout(() => resultRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 150);

  const handleResult = (result: AnalysisResult, resumeId: number) => {
    setCurrentAnalysis({ resumeId, result });
    setActiveResumeId(resumeId);
    void resumes.reload();
    toast.success("Analysis complete", `Your ATS score is ${result.score}/100.`);
    scrollToResult();
  };

  const viewAnalysis = async (id: number) => {
    setViewingId(id);
    try {
      const data = await apiFetch<AnalyzeResponse>("/api/backend/analyze", {
        body: { resume_id: id },
        fallbackError: "Could not load this analysis.",
      });
      setCurrentAnalysis({
        resumeId: id,
        result: { score: data.score, missingSkills: data.missing_skills ?? [], suggestions: data.suggestions ?? [] },
      });
      scrollToResult();
    } catch (err) {
      toast.error("Could not load analysis", errorMessage(err));
    } finally {
      setViewingId(null);
    }
  };

  const exportPdf = () => {
    if (!currentAnalysis) return;
    const { resumeId, result } = currentAnalysis;
    downloadReportPdf({
      title: "Resume ATS Analysis Report",
      subtitle: `Resume #${resumeId}`,
      scoreLabel: "ATS Score",
      score: result.score,
      scoreKind: "ats",
      username,
      fileName: `ats_report_resume_${resumeId}`,
      sections: [
        { title: "Missing Skills", items: result.missingSkills, emptyText: "No missing skills detected." },
        { title: "Improvement Suggestions", items: result.suggestions, numbered: true },
      ],
    });
    toast.success("Report downloaded", "Your PDF report has been saved.");
  };

  const copySuggestions = async () => {
    if (!currentAnalysis) return;
    const { result } = currentAnalysis;
    const text = [
      `ATS Score: ${result.score}/100 (${getScoreLabel(result.score)})`,
      "",
      "Missing skills:",
      ...(result.missingSkills.length ? result.missingSkills.map((s) => `- ${s}`) : ["- None"]),
      "",
      "Suggestions:",
      ...result.suggestions.map((s, i) => `${i + 1}. ${s}`),
    ].join("\n");
    if (await copyToClipboard(text)) toast.success("Copied to clipboard");
    else toast.error("Copy failed", "Your browser blocked clipboard access.");
  };

  const filteredRows = useMemo(
    () => (band === "all" ? resumes.items : resumes.items.filter((r) => getScoreBand(r.score) === band)),
    [resumes.items, band]
  );

  const exportCsv = () => {
    downloadCsv(
      "resume_analysis_history",
      ["Resume ID", "ATS Score", "Rating", "Date", "Time"],
      filteredRows.map((r) => [r.id, r.score, getScoreLabel(r.score), formatDate(r.created_at), formatTime(r.created_at)])
    );
    toast.success("Export ready", `${filteredRows.length} record(s) exported to CSV.`);
  };

  const columns: Column<ResumeHistoryItem>[] = [
    {
      key: "id",
      header: "Resume",
      sortValue: (r) => r.id,
      render: (r) => (
        <span className="inline-flex items-center gap-2 font-semibold text-slate-900">
          #{r.id}
          {r.id === activeResumeId && (
            <span className="rounded-full bg-indigo-50 px-2 py-0.5 text-[11px] font-semibold text-indigo-700 ring-1 ring-inset ring-indigo-600/20">
              Active
            </span>
          )}
        </span>
      ),
    },
    {
      key: "score",
      header: "ATS Score",
      sortValue: (r) => r.score ?? -1,
      render: (r) => (
        <span className="inline-flex items-center gap-2.5">
          <ScoreRing score={r.score} size={36} stroke={8} />
          <ScoreBadge score={r.score} />
        </span>
      ),
    },
    {
      key: "date",
      header: "Analyzed",
      sortValue: (r) => new Date(r.created_at).getTime(),
      render: (r) => (
        <span>
          {formatDate(r.created_at)} <span className="text-slate-400">· {formatTime(r.created_at)}</span>
        </span>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader
          icon="upload"
          tone="indigo"
          title="Upload your resume"
          description="Get an instant ATS score, missing skills and tailored suggestions"
        />
        <UploadResume onResult={handleResult} />
      </Card>

      {currentAnalysis && (
        <div ref={resultRef} className="scroll-mt-24">
          <ResultCard
            title={`Resume #${currentAnalysis.resumeId} · ATS Score`}
            score={currentAnalysis.result.score}
            missingSkills={currentAnalysis.result.missingSkills}
            suggestions={currentAnalysis.result.suggestions}
            actions={
              <>
                <Button size="sm" variant="secondary" icon="download" onClick={exportPdf}>
                  Export PDF
                </Button>
                <Button size="sm" variant="secondary" icon="copy" onClick={copySuggestions}>
                  Copy
                </Button>
                <Button
                  size="sm"
                  icon="switch"
                  onClick={() => {
                    setActiveResumeId(currentAnalysis.resumeId);
                    navigate("jobmatch");
                  }}
                >
                  Match a job
                </Button>
              </>
            }
          />
        </div>
      )}

      <Card>
        <CardHeader
          icon="clock"
          tone="slate"
          title="Analysis history"
          description="All resumes you have uploaded. Open any analysis or make it the active resume."
          actions={
            <Button size="sm" variant="ghost" icon="refresh" onClick={() => void resumes.reload()} loading={resumes.loading && !!resumes.data}>
              Refresh
            </Button>
          }
        />
        {resumes.error ? (
          <Alert
            tone="error"
            title="Could not load history"
            action={
              <Button size="sm" variant="secondary" onClick={() => void resumes.reload()}>
                Retry
              </Button>
            }
          >
            {resumes.error}
          </Alert>
        ) : resumes.loading && !resumes.data ? (
          <div className="space-y-2">
            {[0, 1, 2].map((i) => (
              <Skeleton key={i} className="h-14 w-full" />
            ))}
          </div>
        ) : (
          <DataTable
            rows={filteredRows}
            columns={columns}
            rowKey={(r) => r.id}
            searchText={(r) => `#${r.id} ${r.id} ${formatDate(r.created_at)} ${getScoreLabel(r.score)}`}
            searchPlaceholder="Search by ID, date or rating"
            initialSort={{ key: "date", dir: "desc" }}
            itemLabel="analyses"
            emptyTitle={band === "all" ? "No analyses yet" : "No analyses in this score range"}
            emptyDescription={band === "all" ? "Upload a resume above to get your first ATS score." : "Try a different filter."}
            toolbar={
              <>
                <FilterSelect label="Filter by score" value={band} onChange={setBand} options={BAND_FILTERS} />
                <Button size="sm" variant="secondary" icon="download" onClick={exportCsv} disabled={filteredRows.length === 0}>
                  Export CSV
                </Button>
              </>
            }
            rowActions={(r) => (
              <>
                {r.id !== activeResumeId && (
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => {
                      setActiveResumeId(r.id);
                      toast.info(`Resume #${r.id} is now active`, "Job Match, Improve and Optimize will use it.");
                    }}
                  >
                    Set active
                  </Button>
                )}
                <Button size="sm" variant="subtle" icon="eye" loading={viewingId === r.id} disabled={viewingId !== null} onClick={() => void viewAnalysis(r.id)}>
                  View
                </Button>
              </>
            )}
          />
        )}
      </Card>
    </div>
  );
}
