"use client";

import { useMemo, useState } from "react";
import ResumePreview from "@/components/ResumePreview";
import type { OptimizedItem } from "@/lib/types";
import { Card, CardHeader } from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import Icon from "@/components/ui/Icon";
import Modal from "@/components/ui/Modal";
import { Alert, EmptyState, Skeleton } from "@/components/ui/Feedback";
import { useToast } from "@/components/ui/Toast";
import { formatDate, formatDateTime, timeAgo } from "@/lib/format";
import { downloadOptimizedResumePdf, downloadOptimizedResumeTxt } from "@/utils/resumeDownload";
import { copyToClipboard } from "@/utils/clipboard";

const PAGE = 6;

function downloadBaseName(item: OptimizedItem) {
  const d = new Date(item.created_at);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `optimized_resume_${item.id}_${y}${m}${day}`;
}

interface OptimizedHistoryProps {
  items: OptimizedItem[];
  loading: boolean;
  error: string | null;
  onReload: () => void;
}

export default function OptimizedHistory({ items, loading, error, onReload }: OptimizedHistoryProps) {
  const toast = useToast();
  const [query, setQuery] = useState("");
  const [visibleCount, setVisibleCount] = useState(PAGE);
  const [selectedItem, setSelectedItem] = useState<OptimizedItem | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter((i) => i.job_description.toLowerCase().includes(q) || `#${i.id}`.includes(q) || formatDate(i.created_at).toLowerCase().includes(q));
  }, [items, query]);

  const pdf = (item: OptimizedItem) => {
    downloadOptimizedResumePdf(item.optimized_text, downloadBaseName(item));
    toast.success("PDF downloaded");
  };

  return (
    <Card>
      <CardHeader
        icon="clock"
        tone="slate"
        title="Optimization history"
        description={items.length ? `${items.length} optimized resume${items.length === 1 ? "" : "s"} saved` : "Your saved optimized resumes"}
        actions={
          <Button size="sm" variant="ghost" icon="refresh" onClick={onReload} loading={loading && items.length > 0}>
            Refresh
          </Button>
        }
      />

      {error ? (
        <Alert
          tone="error"
          title="Could not load optimization history"
          action={
            <Button size="sm" variant="secondary" onClick={onReload}>
              Retry
            </Button>
          }
        >
          {error}
        </Alert>
      ) : loading && items.length === 0 ? (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {[0, 1, 2].map((i) => (
            <Skeleton key={i} className="h-40 rounded-xl" />
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-200">
          <EmptyState icon="sparkles" title="No optimized resumes yet" description="Optimize your resume above — every version is saved here so you can download it later." />
        </div>
      ) : (
        <>
          <div className="relative mb-4 sm:max-w-xs">
            <Icon name="search" className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setVisibleCount(PAGE);
              }}
              placeholder="Search job descriptions"
              aria-label="Search job descriptions"
              className="h-9 w-full rounded-lg border border-slate-200 bg-white pl-9 pr-3 text-sm placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-4 focus:ring-indigo-500/10"
            />
          </div>

          {filtered.length === 0 ? (
            <EmptyState icon="search" title="No matching results" description={`Nothing matches “${query}”.`} />
          ) : (
            <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {filtered.slice(0, visibleCount).map((item, index) => (
                <li
                  key={item.id}
                  className="group flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white transition-all duration-200 hover:-translate-y-0.5 hover:border-amber-300 hover:shadow-lg hover:shadow-amber-500/10"
                  style={{ animation: `fade-in-up 0.35s ease-out ${Math.min(index, 6) * 0.05}s both` }}
                >
                  <button
                    type="button"
                    onClick={() => setSelectedItem(item)}
                    className="flex-1 p-4 text-left focus:outline-none focus-visible:bg-amber-50/50"
                    aria-label={`Preview optimized resume #${item.id} from ${formatDate(item.created_at)}`}
                  >
                    <div className="mb-3 flex items-center justify-between gap-2">
                      <span className="text-sm font-semibold text-slate-900">#{item.id}</span>
                      <span className="text-xs text-slate-500" title={formatDateTime(item.created_at)}>
                        {timeAgo(item.created_at)}
                      </span>
                    </div>
                    <p className="mb-1 text-[11px] font-semibold uppercase tracking-wider text-slate-400">Target job</p>
                    <p className="line-clamp-3 text-sm leading-relaxed text-slate-600">{item.job_description}</p>
                    <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-amber-700 opacity-80 transition-opacity group-hover:opacity-100">
                      <Icon name="eye" className="h-3.5 w-3.5" strokeWidth={2} />
                      Preview
                    </span>
                  </button>
                  <div className="flex justify-end gap-1.5 border-t border-slate-100 bg-slate-50/60 px-3 py-2">
                    <Button size="sm" variant="ghost" icon="document" onClick={() => downloadOptimizedResumeTxt(item.optimized_text, downloadBaseName(item))}>
                      TXT
                    </Button>
                    <Button size="sm" variant="secondary" icon="download" onClick={() => pdf(item)}>
                      PDF
                    </Button>
                  </div>
                </li>
              ))}
            </ul>
          )}

          {filtered.length > visibleCount && (
            <div className="mt-4 flex justify-center">
              <Button variant="secondary" size="sm" icon="chevronDown" onClick={() => setVisibleCount((c) => c + PAGE)}>
                Show more ({filtered.length - visibleCount} remaining)
              </Button>
            </div>
          )}
        </>
      )}

      <Modal open={!!selectedItem} onClose={() => setSelectedItem(null)} size="full" labelledBy="optimized-resume-title">
        {selectedItem && (
          <>
            <div className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-4 py-3 sm:px-6 sm:py-4">
              <div className="flex min-w-0 items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-600 ring-1 ring-amber-100">
                  <Icon name="sparkles" className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <h3 id="optimized-resume-title" className="truncate text-base font-semibold text-slate-900 sm:text-lg">
                    Optimized resume #{selectedItem.id}
                  </h3>
                  <p className="text-xs text-slate-500">{formatDateTime(selectedItem.created_at)}</p>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                <Button
                  size="sm"
                  variant="ghost"
                  icon="copy"
                  onClick={async () => {
                    if (await copyToClipboard(selectedItem.optimized_text)) toast.success("Copied to clipboard");
                    else toast.error("Copy failed");
                  }}
                >
                  Copy
                </Button>
                <Button size="sm" variant="secondary" icon="document" onClick={() => downloadOptimizedResumeTxt(selectedItem.optimized_text, downloadBaseName(selectedItem))}>
                  TXT
                </Button>
                <Button size="sm" icon="download" onClick={() => pdf(selectedItem)}>
                  PDF
                </Button>
                <button
                  type="button"
                  onClick={() => setSelectedItem(null)}
                  className="ml-1 rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-800"
                  aria-label="Close preview"
                >
                  <Icon name="x" className="h-5 w-5" strokeWidth={2} />
                </button>
              </div>
            </div>
            <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
              <div className="border-b border-slate-100 bg-slate-50/60 px-4 py-4 sm:px-6">
                <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">Target job description</p>
                <p className="whitespace-pre-line text-sm leading-relaxed text-slate-600">{selectedItem.job_description}</p>
              </div>
              <div className="p-3 sm:p-6">
                <ResumePreview text={selectedItem.optimized_text} variant="optimized" fillParent />
              </div>
            </div>
          </>
        )}
      </Modal>
    </Card>
  );
}
