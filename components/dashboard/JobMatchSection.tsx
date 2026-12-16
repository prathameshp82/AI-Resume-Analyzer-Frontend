"use client";

import { useMemo, useRef, useState } from "react";
import JobMatch from "@/components/JobMatch";
import JobMatchResult from "@/components/JobMatchResult";
import JobMatchDashboard from "@/components/JobMatchDashboard";
import ActiveResumePicker from "./ActiveResumePicker";
import { useDashboard } from "./DashboardContext";
import { Card, CardHeader } from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import DataTable, { FilterSelect, type Column } from "@/components/ui/DataTable";
import { Alert, Skeleton } from "@/components/ui/Feedback";
import { ScoreBadge, ScoreRing } from "@/components/ui/Score";
import { useToast } from "@/components/ui/Toast";
import { formatDate, formatTime } from "@/lib/format";
import { getScoreBand, getScoreLabel } from "@/lib/score";
import type { JobMatchData, JobMatchHistoryItem } from "@/lib/types";
import { downloadCsv, downloadReportPdf } from "@/utils/reportExport";

const BAND_FILTERS = [
  { value: "all", label: "All matches" },
  { value: "excellent", label: "Strong (80+)" },
  { value: "good", label: "Moderate (60–79)" },
  { value: "fair", label: "Partial (40–59)" },
  { value: "low", label: "Weak (<40)" },
];

export default function JobMatchSection() {
  const { username, activeResumeId, matches, matchStats, navigate } = useDashboard();
  const toast = useToast();
  const [result, setResult] = useState<{ data: JobMatchData; resumeId: number } | null>(null);
  const [band, setBand] = useState("all");
  const resultRef = useRef<HTMLDivElement>(null);

  const handleResult = (data: JobMatchData) => {
    if (activeResumeId === null) return;
    setResult({ data, resumeId: activeResumeId });
    void matches.reload();
    void matchStats.reload();
    toast.success("Job match complete", `Match score: ${data.match_score}/100.`);
    setTimeout(() => resultRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 150);
  };

  const exportPdf = () => {
    if (!result) return;
    downloadReportPdf({
      title: "Job Match Report",
      subtitle: `Resume #${result.resumeId}`,
      scoreLabel: "Job Match Score",
      score: result.data.match_score,
      scoreKind: "match",
      username,
      fileName: `job_match_resume_${result.resumeId}`,
      sections: [
        { title: "Missing Keywords", items: result.data.missing_keywords, emptyText: "No missing keywords." },
        { title: "Recommendations", items: result.data.recommendations, numbered: true, emptyText: "No recommendations." },
      ],
    });
    toast.success("Report downloaded");
  };

  const rows = useMemo(
    () => (band === "all" ? matches.items : matches.items.filter((m) => getScoreBand(m.score) === band)),
    [matches.items, band]
  );

  const columns: Column<JobMatchHistoryItem>[] = [
    { key: "id", header: "Match", sortValue: (m) => m.id, render: (m) => <span className="font-semibold text-slate-900">#{m.id}</span> },
    { key: "resume", header: "Resume", sortValue: (m) => m.resume_id, render: (m) => <span className="text-slate-600">Resume #{m.resume_id}</span> },
    {
      key: "score",
      header: "Match score",
      sortValue: (m) => m.score ?? -1,
      render: (m) => (
        <span className="inline-flex items-center gap-2.5">
          <ScoreRing score={m.score} size={36} stroke={8} />
          <ScoreBadge score={m.score} kind="match" />
        </span>
      ),
    },
    {
      key: "date",
      header: "Date",
      sortValue: (m) => new Date(m.created_at).getTime(),
      render: (m) => (
        <span>
          {formatDate(m.created_at)} <span className="text-slate-400">· {formatTime(m.created_at)}</span>
        </span>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <JobMatchDashboard data={matchStats.data} loading={matchStats.loading} error={matchStats.error} />

      <JobMatch resumeId={activeResumeId} onResult={handleResult} header={<ActiveResumePicker />} />

      {result && (
        <div ref={resultRef} className="scroll-mt-24">
          <JobMatchResult
            data={result.data}
            actions={
              <>
                <Button size="sm" variant="secondary" icon="download" onClick={exportPdf}>
                  Export PDF
                </Button>
                <Button size="sm" icon="sparkles" onClick={() => navigate("optimize")}>
                  Optimize resume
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
          title="Match history"
          description="Every job you have compared your resume against"
          actions={
            <Button size="sm" variant="ghost" icon="refresh" onClick={() => void matches.reload()} loading={matches.loading && !!matches.data}>
              Refresh
            </Button>
          }
        />
        {matches.error ? (
          <Alert
            tone="error"
            title="Could not load match history"
            action={
              <Button size="sm" variant="secondary" onClick={() => void matches.reload()}>
                Retry
              </Button>
            }
          >
            {matches.error}
          </Alert>
        ) : matches.loading && !matches.data ? (
          <div className="space-y-2">
            {[0, 1, 2].map((i) => (
              <Skeleton key={i} className="h-14 w-full" />
            ))}
          </div>
        ) : (
          <DataTable
            rows={rows}
            columns={columns}
            rowKey={(m) => m.id}
            searchText={(m) => `#${m.id} resume #${m.resume_id} ${formatDate(m.created_at)} ${getScoreLabel(m.score, "match")}`}
            searchPlaceholder="Search by ID, resume or date"
            initialSort={{ key: "date", dir: "desc" }}
            itemLabel="matches"
            emptyTitle={band === "all" ? "No job matches yet" : "No matches in this range"}
            emptyDescription={band === "all" ? "Paste a job description above to get started." : "Try a different filter."}
            toolbar={
              <>
                <FilterSelect label="Filter by match strength" value={band} onChange={setBand} options={BAND_FILTERS} />
                <Button
                  size="sm"
                  variant="secondary"
                  icon="download"
                  disabled={rows.length === 0}
                  onClick={() => {
                    downloadCsv(
                      "job_match_history",
                      ["Match ID", "Resume ID", "Match Score", "Rating", "Date", "Time"],
                      rows.map((m) => [m.id, m.resume_id, m.score, getScoreLabel(m.score, "match"), formatDate(m.created_at), formatTime(m.created_at)])
                    );
                    toast.success("Export ready", `${rows.length} record(s) exported to CSV.`);
                  }}
                >
                  Export CSV
                </Button>
              </>
            }
          />
        )}
      </Card>
    </div>
  );
}
