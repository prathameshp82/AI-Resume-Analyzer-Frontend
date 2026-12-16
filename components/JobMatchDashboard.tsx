"use client";

import type { JobMatchDashboardData } from "@/lib/types";
import { Card, CardHeader } from "@/components/ui/Card";
import { EmptyState, Skeleton } from "@/components/ui/Feedback";
import StatCard from "@/components/dashboard/StatCard";
import ScoreTrendChart from "@/components/dashboard/ScoreTrendChart";
import { formatDate } from "@/lib/format";

interface JobMatchDashboardProps {
  data: JobMatchDashboardData | null;
  loading: boolean;
  error: string | null;
}

/** Job-match insights: totals, average, best score and score trend (GET /api/job-match/dashboard/). */
export default function JobMatchDashboard({ data, loading, error }: JobMatchDashboardProps) {
  if (loading && !data) {
    return (
      <div className="grid gap-4 sm:grid-cols-3">
        {[0, 1, 2].map((i) => (
          <Skeleton key={i} className="h-[104px] rounded-2xl" />
        ))}
      </div>
    );
  }

  if (error || !data || data.total_matches === 0) {
    return (
      <Card>
        <EmptyState icon="chart" title="No match insights yet" description="Run your first job match below to start tracking your scores over time." />
      </Card>
    );
  }

  const trend = (data.trend ?? []).map((t) => ({ label: formatDate(t.created_at, { month: "short", day: "numeric" }), score: t.match_score }));

  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard icon="switch" tone="violet" label="Total matches" value={data.total_matches} />
        <StatCard icon="chart" tone="indigo" label="Average match" value={Math.round(data.average_score)} suffix="%" score={Math.round(data.average_score)} />
        <StatCard icon="trophy" tone="emerald" label="Best match" value={data.best_score} suffix="%" score={data.best_score} />
      </div>
      {trend.length > 1 && (
        <Card>
          <CardHeader icon="trend" tone="violet" title="Match score trend" description="How your job match scores evolved" />
          <ScoreTrendChart data={trend} color="#7c3aed" seriesName="Match score" />
        </Card>
      )}
    </div>
  );
}
