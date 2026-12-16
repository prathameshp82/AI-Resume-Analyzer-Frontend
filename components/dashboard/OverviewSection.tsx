"use client";

import { useMemo } from "react";
import { useDashboard } from "./DashboardContext";
import StatCard from "./StatCard";
import ScoreTrendChart from "./ScoreTrendChart";
import { DASHBOARD_TABS, type DashboardTab } from "./tabs";
import { Card, CardHeader, IconBadge, type Tone } from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import Icon, { type IconName } from "@/components/ui/Icon";
import { EmptyState, Skeleton } from "@/components/ui/Feedback";
import { ScoreBadge } from "@/components/ui/Score";
import { average, BAND_STYLES, getScoreBand, type ScoreBand } from "@/lib/score";
import { formatDate, formatDateTime, timeAgo } from "@/lib/format";

const QUICK_ACTIONS: { tab: DashboardTab; tone: Tone }[] = [
  { tab: "analyze", tone: "indigo" },
  { tab: "jobmatch", tone: "violet" },
  { tab: "improve", tone: "teal" },
  { tab: "optimize", tone: "amber" },
];

const DISTRIBUTION: { band: ScoreBand; label: string; range: string }[] = [
  { band: "excellent", label: "Excellent", range: "80–100" },
  { band: "good", label: "Good", range: "60–79" },
  { band: "fair", label: "Fair", range: "40–59" },
  { band: "low", label: "Needs work", range: "0–39" },
];

interface Activity {
  key: string;
  date: string;
  icon: IconName;
  tone: Tone;
  title: string;
  detail?: string;
  score?: number | null;
  scoreKind?: "ats" | "match";
  tab: DashboardTab;
}

export default function OverviewSection() {
  const { username, resumes, matches, matchStats, optimized, navigate } = useDashboard();

  const scored = useMemo(() => resumes.items.filter((r) => typeof r.score === "number") as { id: number; score: number; created_at: string }[], [resumes.items]);
  const avgAts = average(scored.map((r) => r.score));
  const bestAts = scored.length ? Math.max(...scored.map((r) => r.score)) : null;
  const latest = scored[0] ?? null;
  const previous = scored[1] ?? null;
  const delta = latest && previous ? latest.score - previous.score : null;

  const trend = useMemo(
    () =>
      [...scored]
        .reverse()
        .slice(-15)
        .map((r) => ({ label: formatDate(r.created_at, { month: "short", day: "numeric" }), score: r.score })),
    [scored]
  );

  const distribution = useMemo(() => {
    const counts: Record<ScoreBand, number> = { excellent: 0, good: 0, fair: 0, low: 0, none: 0 };
    scored.forEach((r) => counts[getScoreBand(r.score)]++);
    return counts;
  }, [scored]);

  const activity = useMemo<Activity[]>(() => {
    const items: Activity[] = [
      ...resumes.items.map((r) => ({
        key: `r${r.id}`,
        date: r.created_at,
        icon: "docSearch" as IconName,
        tone: "indigo" as Tone,
        title: `Analyzed resume #${r.id}`,
        score: r.score,
        scoreKind: "ats" as const,
        tab: "analyze" as DashboardTab,
      })),
      ...matches.items.map((m) => ({
        key: `m${m.id}`,
        date: m.created_at,
        icon: "switch" as IconName,
        tone: "violet" as Tone,
        title: `Job match for resume #${m.resume_id}`,
        score: m.score,
        scoreKind: "match" as const,
        tab: "jobmatch" as DashboardTab,
      })),
      ...optimized.items.map((o) => ({
        key: `o${o.id}`,
        date: o.created_at,
        icon: "sparkles" as IconName,
        tone: "amber" as Tone,
        title: `Optimized resume #${o.id}`,
        detail: o.job_description.slice(0, 90) + (o.job_description.length > 90 ? "…" : ""),
        tab: "optimize" as DashboardTab,
      })),
    ];
    return items.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()).slice(0, 8);
  }, [resumes.items, matches.items, optimized.items]);

  const initialLoading = resumes.loading && !resumes.data;
  const isNewUser = !initialLoading && resumes.items.length === 0;
  const greeting = (() => {
    const h = new Date().getHours();
    return h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening";
  })();

  return (
    <div className="space-y-6">
      {/* Welcome banner */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-indigo-600 via-indigo-600 to-violet-600 p-6 text-white shadow-lg shadow-indigo-600/20 sm:p-8">
        <div className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-white/10 blur-2xl" aria-hidden="true" />
        <div className="pointer-events-none absolute -bottom-20 right-24 h-48 w-48 rounded-full bg-cyan-300/20 blur-2xl" aria-hidden="true" />
        <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-medium text-indigo-100">{greeting},</p>
            <h2 className="mt-0.5 text-2xl font-bold tracking-tight sm:text-3xl">{username ?? "there"}</h2>
            <p className="mt-2 max-w-lg text-sm text-indigo-100">
              {isNewUser
                ? "Upload your first resume to get an ATS score and personalised suggestions."
                : latest
                  ? `Your latest ATS score is ${latest.score}/100${delta !== null && delta !== 0 ? ` (${delta > 0 ? "+" : ""}${delta} vs previous)` : ""}. Keep improving!`
                  : "Track your resume progress and job matches here."}
            </p>
          </div>
          <Button variant="secondary" icon="upload" onClick={() => navigate("analyze")} className="w-full sm:w-auto">
            {isNewUser ? "Upload resume" : "Analyze new resume"}
          </Button>
        </div>
      </div>

      {/* KPIs */}
      {initialLoading ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[0, 1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-[112px] rounded-2xl" />
          ))}
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard icon="document" tone="indigo" label="Resumes analyzed" value={resumes.items.length} hint={latest ? `Last: ${timeAgo(latest.created_at)}` : "No uploads yet"} />
          <StatCard icon="chart" tone="teal" label="Average ATS score" value={avgAts ?? "—"} score={avgAts} hint={bestAts !== null ? `Best: ${bestAts}/100` : undefined} />
          <StatCard
            icon="switch"
            tone="violet"
            label="Job matches"
            value={matchStats.data?.total_matches ?? matches.items.length}
            hint={matchStats.data && matchStats.data.total_matches > 0 ? `Avg match ${Math.round(matchStats.data.average_score)}%` : "Compare with a job posting"}
          />
          <StatCard icon="sparkles" tone="amber" label="Optimized resumes" value={optimized.items.length} hint={optimized.items[0] ? `Last: ${timeAgo(optimized.items[0].created_at)}` : "Tailor one for a job"} />
        </div>
      )}

      {/* Charts */}
      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader icon="trend" tone="indigo" title="ATS score trend" description="Your resume scores over time (latest 15)" />
          {initialLoading ? (
            <Skeleton className="h-[240px] w-full" />
          ) : trend.length > 1 ? (
            <ScoreTrendChart data={trend} seriesName="ATS score" />
          ) : (
            <EmptyState
              icon="trend"
              title={trend.length === 1 ? "One analysis so far" : "No scores yet"}
              description="Analyze at least two resumes to see your progress trend."
              className="h-[240px]"
            />
          )}
        </Card>

        <Card>
          <CardHeader icon="chart" tone="teal" title="Score distribution" description="Analyses by ATS rating" />
          {initialLoading ? (
            <Skeleton className="h-[200px] w-full" />
          ) : scored.length === 0 ? (
            <EmptyState icon="chart" title="No data yet" className="h-[200px]" />
          ) : (
            <ul className="space-y-4" aria-label="Score distribution">
              {DISTRIBUTION.map((d) => {
                const count = distribution[d.band];
                const pct = Math.round((count / scored.length) * 100);
                return (
                  <li key={d.band} title={`${d.label} (${d.range}): ${count} analys${count === 1 ? "is" : "es"}, ${pct}%`}>
                    <div className="mb-1.5 flex items-center justify-between text-sm">
                      <span className="flex items-center gap-2 font-medium text-slate-700">
                        <span className={`h-2.5 w-2.5 rounded-full ${BAND_STYLES[d.band].bar}`} aria-hidden="true" />
                        {d.label}
                        <span className="text-xs font-normal text-slate-400">{d.range}</span>
                      </span>
                      <span className="tabular-nums text-slate-600">
                        {count} <span className="text-xs text-slate-400">({pct}%)</span>
                      </span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                      <div className={`h-full rounded-full ${BAND_STYLES[d.band].bar} transition-all duration-700`} style={{ width: `${pct}%` }} />
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Recent activity */}
        <Card className="lg:col-span-2">
          <CardHeader icon="clock" tone="slate" title="Recent activity" description="Your latest analyses, job matches and optimizations" />
          {initialLoading ? (
            <div className="space-y-3">
              {[0, 1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-12 w-full" />
              ))}
            </div>
          ) : activity.length === 0 ? (
            <EmptyState icon="clock" title="No activity yet" description="Your actions will appear here." />
          ) : (
            <ol className="relative space-y-1">
              {activity.map((a, i) => (
                <li key={a.key} className="relative">
                  {i < activity.length - 1 && <span className="absolute left-[19px] top-11 h-[calc(100%-28px)] w-px bg-slate-200" aria-hidden="true" />}
                  <button
                    type="button"
                    onClick={() => navigate(a.tab)}
                    className="flex w-full items-start gap-3 rounded-xl p-2 text-left transition-colors hover:bg-slate-50"
                  >
                    <IconBadge icon={a.icon} tone={a.tone} />
                    <div className="min-w-0 flex-1 pt-0.5">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                        <p className="text-sm font-medium text-slate-900">{a.title}</p>
                        {a.score !== undefined && a.score !== null && (
                          <>
                            <span className="text-sm font-semibold tabular-nums text-slate-700">{a.score}</span>
                            <ScoreBadge score={a.score} kind={a.scoreKind} />
                          </>
                        )}
                      </div>
                      {a.detail && <p className="mt-0.5 truncate text-xs text-slate-500">{a.detail}</p>}
                    </div>
                    <time className="shrink-0 pt-1 text-xs text-slate-400" dateTime={a.date} title={formatDateTime(a.date)}>
                      {timeAgo(a.date)}
                    </time>
                  </button>
                </li>
              ))}
            </ol>
          )}
        </Card>

        {/* Quick actions */}
        <Card>
          <CardHeader icon="bolt" tone="amber" title="Quick actions" />
          <div className="space-y-2">
            {QUICK_ACTIONS.map(({ tab, tone }) => {
              const t = DASHBOARD_TABS.find((x) => x.id === tab)!;
              return (
                <button
                  key={tab}
                  type="button"
                  onClick={() => navigate(tab)}
                  className="group flex w-full items-center gap-3 rounded-xl border border-slate-200 p-3 text-left transition-all hover:border-indigo-200 hover:bg-indigo-50/40 hover:shadow-sm"
                >
                  <IconBadge icon={t.icon} tone={tone} size="sm" />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-slate-900">{t.label}</p>
                    <p className="truncate text-xs text-slate-500">{t.description}</p>
                  </div>
                  <Icon name="chevronRight" className="h-4 w-4 text-slate-300 transition-transform group-hover:translate-x-0.5 group-hover:text-indigo-500" strokeWidth={2} />
                </button>
              );
            })}
          </div>
        </Card>
      </div>
    </div>
  );
}
