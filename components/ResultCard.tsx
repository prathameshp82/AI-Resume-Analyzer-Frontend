"use client";

import { Card, CardHeader } from "@/components/ui/Card";
import { ScoreBadge, ScoreRing } from "@/components/ui/Score";
import Icon from "@/components/ui/Icon";
import { bandStyle, getScoreBand } from "@/lib/score";
import { cn } from "@/lib/cn";

interface ResultCardProps {
  score: number;
  missingSkills: string[];
  suggestions: string[];
  /** Heading shown above the score, e.g. "Resume #12". */
  title?: string;
  /** Action buttons (export, next steps …). */
  actions?: React.ReactNode;
}

const SUMMARY: Record<ReturnType<typeof getScoreBand>, string> = {
  excellent: "Your resume is well optimised for applicant tracking systems.",
  good: "A solid resume — a few targeted changes can push it higher.",
  fair: "Your resume may be filtered out by some ATS. Apply the suggestions below.",
  low: "Your resume needs significant work to pass ATS screening.",
  none: "Score pending.",
};

export default function ResultCard({ score, missingSkills, suggestions, title = "ATS Analysis", actions }: ResultCardProps) {
  const band = getScoreBand(score);

  return (
    <div className="w-full space-y-5">
      <div className="grid gap-5 lg:grid-cols-5">
        {/* Score */}
        <Card className={cn("animate-scale-in border bg-gradient-to-br lg:col-span-2", bandStyle(score).soft)}>
          <p className="text-xs font-semibold uppercase tracking-widest text-slate-500">{title}</p>
          <div className="mt-5 flex flex-col items-center text-center">
            <ScoreRing score={score} size={150} stroke={6} animated showMax />
            <ScoreBadge score={score} className="mt-4" />
            <p className="mt-3 max-w-xs text-sm leading-relaxed text-slate-600">{SUMMARY[band]}</p>
          </div>
          {actions && <div className="mt-6 flex flex-wrap justify-center gap-2 border-t border-slate-200/70 pt-5">{actions}</div>}
        </Card>

        {/* Missing skills */}
        <Card className="animate-fade-in-up lg:col-span-3" style={{ animationFillMode: "both" }}>
          <CardHeader
            icon="cursor"
            tone="rose"
            title="Missing Skills"
            description={
              missingSkills.length
                ? `${missingSkills.length} keyword${missingSkills.length === 1 ? "" : "s"} recruiters may look for`
                : "Keyword coverage"
            }
          />
          {missingSkills.length > 0 ? (
            <ul className="flex flex-wrap gap-2">
              {missingSkills.map((skill, i) => (
                <li
                  key={`${skill}-${i}`}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-rose-100 bg-rose-50 px-3 py-1.5 text-sm font-medium text-rose-700"
                  style={{ animation: `fade-in-up 0.4s ease-out ${i * 0.05}s both` }}
                >
                  <Icon name="plus" className="h-3.5 w-3.5" strokeWidth={2.25} />
                  {skill}
                </li>
              ))}
            </ul>
          ) : (
            <div className="flex items-center gap-3 rounded-xl bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-700">
              <Icon name="checkCircle" className="h-5 w-5" />
              No missing skills detected — great keyword coverage!
            </div>
          )}
          {missingSkills.length > 0 && (
            <p className="mt-4 text-xs text-slate-500">
              Tip: add the skills you genuinely have to your skills section and back them up in your experience bullets.
            </p>
          )}
        </Card>
      </div>

      {/* Suggestions */}
      <Card className="animate-fade-in-up delay-100" style={{ animationFillMode: "both" }}>
        <CardHeader icon="bulb" tone="indigo" title="Improvement Suggestions" description="Actionable changes ranked by the AI" />
        {suggestions.length > 0 ? (
          <ol className="grid gap-3 md:grid-cols-2">
            {suggestions.map((s, i) => (
              <li
                key={i}
                className="flex items-start gap-3 rounded-xl border border-slate-100 bg-slate-50/60 p-4 transition-colors hover:border-indigo-200 hover:bg-indigo-50/30"
                style={{ animation: `slide-in-right 0.4s ease-out ${i * 0.06}s both` }}
              >
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-indigo-600 text-xs font-bold text-white">
                  {i + 1}
                </span>
                <span className="text-sm leading-relaxed text-slate-700">{s}</span>
              </li>
            ))}
          </ol>
        ) : (
          <p className="text-sm text-slate-500">No suggestions returned for this resume.</p>
        )}
      </Card>
    </div>
  );
}
