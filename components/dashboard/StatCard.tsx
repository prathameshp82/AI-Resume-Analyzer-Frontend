import { IconBadge, type Tone } from "@/components/ui/Card";
import type { IconName } from "@/components/ui/Icon";
import { ScoreBadge } from "@/components/ui/Score";
import { cn } from "@/lib/cn";

interface StatCardProps {
  icon: IconName;
  tone?: Tone;
  label: string;
  value: React.ReactNode;
  suffix?: string;
  /** When given, shows the score band label beside the value. */
  score?: number | null;
  hint?: React.ReactNode;
  className?: string;
}

export default function StatCard({ icon, tone = "indigo", label, value, suffix, score, hint, className }: StatCardProps) {
  return (
    <div
      className={cn(
        "card-hover rounded-2xl border border-slate-200/70 bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04),0_8px_24px_-12px_rgba(15,23,42,0.08)]",
        className
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <p className="text-sm font-medium text-slate-500">{label}</p>
        <IconBadge icon={icon} tone={tone} size="sm" />
      </div>
      <div className="mt-2 flex flex-wrap items-baseline gap-x-2 gap-y-1">
        <p className="text-3xl font-bold tracking-tight text-slate-900 tabular-nums">
          {value}
          {suffix && value !== "—" && <span className="ml-0.5 text-lg font-semibold text-slate-400">{suffix}</span>}
        </p>
        {score !== undefined && score !== null && <ScoreBadge score={score} />}
      </div>
      {hint && <p className="mt-1 text-xs text-slate-500">{hint}</p>}
    </div>
  );
}
