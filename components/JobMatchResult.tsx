"use client";

import type { JobMatchData } from "@/lib/types";
import { Card, CardHeader } from "@/components/ui/Card";
import { ScoreBadge, ScoreRing } from "@/components/ui/Score";
import Icon from "@/components/ui/Icon";
import { bandStyle } from "@/lib/score";
import { cn } from "@/lib/cn";

interface JobMatchResultProps {
  data: JobMatchData;
  actions?: React.ReactNode;
}

export default function JobMatchResult({ data, actions }: JobMatchResultProps) {
  const { match_score, missing_keywords, recommendations } = data;

  return (
    <div className="w-full space-y-5">
      <div className="grid gap-5 lg:grid-cols-5">
        <Card className={cn("animate-scale-in border bg-gradient-to-br lg:col-span-2", bandStyle(match_score).soft)}>
          <p className="text-xs font-semibold uppercase tracking-widest text-slate-500">Job Match Score</p>
          <div className="mt-5 flex flex-col items-center text-center">
            <ScoreRing score={match_score} size={150} stroke={6} animated showMax />
            <ScoreBadge score={match_score} kind="match" className="mt-4" />
            <p className="mt-3 max-w-xs text-sm text-slate-600">
              {missing_keywords.length === 0
                ? "Your resume covers the key terms in this posting."
                : `Add ${missing_keywords.length} missing keyword${missing_keywords.length === 1 ? "" : "s"} to improve your fit.`}
            </p>
          </div>
          {actions && <div className="mt-6 flex flex-wrap justify-center gap-2 border-t border-slate-200/70 pt-5">{actions}</div>}
        </Card>

        <Card className="animate-fade-in-up lg:col-span-3" style={{ animationFillMode: "both" }}>
          <CardHeader icon="cursor" tone="rose" title="Missing Keywords" description="Terms from the job description not found in your resume" />
          {missing_keywords.length > 0 ? (
            <ul className="flex flex-wrap gap-2">
              {missing_keywords.map((k, i) => (
                <li
                  key={`${k}-${i}`}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-rose-100 bg-rose-50 px-3 py-1.5 text-sm font-medium text-rose-700"
                  style={{ animation: `fade-in-up 0.4s ease-out ${i * 0.05}s both` }}
                >
                  <Icon name="plus" className="h-3.5 w-3.5" strokeWidth={2.25} />
                  {k}
                </li>
              ))}
            </ul>
          ) : (
            <div className="flex items-center gap-3 rounded-xl bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-700">
              <Icon name="checkCircle" className="h-5 w-5" />
              No missing keywords — your resume covers all the key terms.
            </div>
          )}
        </Card>
      </div>

      {recommendations.length > 0 && (
        <Card className="animate-fade-in-up delay-100" style={{ animationFillMode: "both" }}>
          <CardHeader icon="bulb" tone="violet" title="Recommendations" description="How to tailor your resume for this role" />
          <ol className="grid gap-3 md:grid-cols-2">
            {recommendations.map((rec, i) => (
              <li
                key={i}
                className="flex items-start gap-3 rounded-xl border border-slate-100 bg-slate-50/60 p-4 transition-colors hover:border-violet-200 hover:bg-violet-50/30"
                style={{ animation: `slide-in-right 0.4s ease-out ${i * 0.06}s both` }}
              >
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-violet-600 text-xs font-bold text-white">{i + 1}</span>
                <span className="text-sm leading-relaxed text-slate-700">{rec}</span>
              </li>
            ))}
          </ol>
        </Card>
      )}
    </div>
  );
}
