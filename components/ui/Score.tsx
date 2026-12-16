import { cn } from "@/lib/cn";
import { bandStyle, getScoreLabel } from "@/lib/score";

/** Circular progress ring showing a 0-100 score. */
export function ScoreRing({
  score,
  size = 56,
  stroke = 5,
  animated = false,
  showMax = false,
  className,
}: {
  score: number | null;
  size?: number;
  stroke?: number;
  animated?: boolean;
  showMax?: boolean;
  className?: string;
}) {
  const r = 50 - stroke;
  const circumference = 2 * Math.PI * r;
  const pct = Math.max(0, Math.min(100, score ?? 0));
  const offset = circumference - (pct / 100) * circumference;
  const style = bandStyle(score);
  const big = size >= 100;

  return (
    <div
      className={cn("relative shrink-0", className)}
      style={{ width: size, height: size }}
      role="img"
      aria-label={score === null ? "Score pending" : `Score ${score} out of 100`}
    >
      <svg className="h-full w-full -rotate-90" viewBox="0 0 100 100">
        <circle cx="50" cy="50" r={r} fill="none" strokeWidth={stroke} className="stroke-slate-100" />
        <circle
          cx="50"
          cy="50"
          r={r}
          fill="none"
          strokeWidth={stroke}
          strokeLinecap="round"
          className={cn(style.stroke, animated && "score-ring-animated")}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          style={{ transition: "stroke-dashoffset 1.2s ease-out", ["--ring-circumference" as string]: circumference }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className={cn("font-bold tabular-nums", style.text, big ? "text-4xl sm:text-5xl" : size >= 48 ? "text-sm" : "text-xs")}>
          {score ?? "—"}
        </span>
        {showMax && <span className="text-xs font-medium text-slate-400">/ 100</span>}
      </div>
    </div>
  );
}

export function ScoreBadge({ score, kind = "ats", className }: { score: number | null; kind?: "ats" | "match"; className?: string }) {
  return (
    <span className={cn("inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset", bandStyle(score).badge, className)}>
      {getScoreLabel(score, kind)}
    </span>
  );
}

export function ScoreBar({ score, className }: { score: number | null; className?: string }) {
  return (
    <div className={cn("h-1.5 w-full overflow-hidden rounded-full bg-slate-100", className)}>
      <div
        className={cn("h-full rounded-full transition-all duration-700", bandStyle(score).bar)}
        style={{ width: `${Math.max(0, Math.min(100, score ?? 0))}%` }}
      />
    </div>
  );
}
