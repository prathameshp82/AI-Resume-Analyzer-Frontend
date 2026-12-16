/**
 * Single source of truth for score bands (ATS score and job-match score).
 * Previously these helpers were copy-pasted across five components.
 */

export type ScoreBand = "excellent" | "good" | "fair" | "low" | "none";

export function getScoreBand(score: number | null | undefined): ScoreBand {
  if (score === null || score === undefined || Number.isNaN(score)) return "none";
  if (score >= 80) return "excellent";
  if (score >= 60) return "good";
  if (score >= 40) return "fair";
  return "low";
}

const ATS_LABELS: Record<ScoreBand, string> = {
  excellent: "Excellent",
  good: "Good",
  fair: "Fair",
  low: "Needs Work",
  none: "Pending",
};

const MATCH_LABELS: Record<ScoreBand, string> = {
  excellent: "Strong Match",
  good: "Moderate Match",
  fair: "Partial Match",
  low: "Weak Match",
  none: "Pending",
};

export function getScoreLabel(score: number | null | undefined, kind: "ats" | "match" = "ats") {
  const band = getScoreBand(score);
  return kind === "ats" ? ATS_LABELS[band] : MATCH_LABELS[band];
}

/** Tailwind classes per band. Status colours are always shown together with a text label. */
export const BAND_STYLES: Record<
  ScoreBand,
  { text: string; stroke: string; bar: string; badge: string; soft: string; hex: string }
> = {
  excellent: {
    text: "text-emerald-600",
    stroke: "stroke-emerald-500",
    bar: "bg-emerald-500",
    badge: "bg-emerald-50 text-emerald-700 ring-emerald-600/20",
    soft: "from-emerald-50 to-white border-emerald-200/70",
    hex: "#10b981",
  },
  good: {
    text: "text-amber-600",
    stroke: "stroke-amber-500",
    bar: "bg-amber-500",
    badge: "bg-amber-50 text-amber-700 ring-amber-600/20",
    soft: "from-amber-50 to-white border-amber-200/70",
    hex: "#f59e0b",
  },
  fair: {
    text: "text-orange-600",
    stroke: "stroke-orange-500",
    bar: "bg-orange-500",
    badge: "bg-orange-50 text-orange-700 ring-orange-600/20",
    soft: "from-orange-50 to-white border-orange-200/70",
    hex: "#f97316",
  },
  low: {
    text: "text-rose-600",
    stroke: "stroke-rose-500",
    bar: "bg-rose-500",
    badge: "bg-rose-50 text-rose-700 ring-rose-600/20",
    soft: "from-rose-50 to-white border-rose-200/70",
    hex: "#f43f5e",
  },
  none: {
    text: "text-slate-400",
    stroke: "stroke-slate-300",
    bar: "bg-slate-300",
    badge: "bg-slate-100 text-slate-600 ring-slate-500/20",
    soft: "from-slate-50 to-white border-slate-200",
    hex: "#94a3b8",
  },
};

export function bandStyle(score: number | null | undefined) {
  return BAND_STYLES[getScoreBand(score)];
}

export function average(values: number[]): number | null {
  if (values.length === 0) return null;
  return Math.round(values.reduce((a, b) => a + b, 0) / values.length);
}
