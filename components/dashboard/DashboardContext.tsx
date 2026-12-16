"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { apiFetch, errorMessage } from "@/lib/apiClient";
import type { DashboardTab } from "./tabs";
import type { AnalysisResult, JobMatchDashboardData, JobMatchHistoryItem, OptimizedItem, ResumeHistoryItem } from "@/lib/types";

interface Resource<T> {
  data: T | null;
  loading: boolean;
  error: string | null;
}

function useResource<T>(path: string, enabled: boolean) {
  const [state, setState] = useState<Resource<T>>({ data: null, loading: true, error: null });

  const load = useCallback(async () => {
    setState((s) => ({ ...s, loading: true, error: null }));
    try {
      const data = await apiFetch<T>(path, { fallbackError: "Could not load data." });
      setState({ data, loading: false, error: null });
    } catch (err) {
      setState((s) => ({ ...s, loading: false, error: errorMessage(err) }));
    }
  }, [path]);

  useEffect(() => {
    if (enabled) void load();
  }, [enabled, load]);

  return { ...state, reload: load };
}

const byNewest = <T extends { created_at: string }>(items: T[] | null) =>
  items ? [...items].sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()) : [];

export interface CurrentAnalysis {
  resumeId: number;
  result: AnalysisResult;
}

interface DashboardContextValue {
  username: string | null;
  resumes: Resource<ResumeHistoryItem[]> & { items: ResumeHistoryItem[]; reload: () => Promise<void> };
  matches: Resource<JobMatchHistoryItem[]> & { items: JobMatchHistoryItem[]; reload: () => Promise<void> };
  matchStats: Resource<JobMatchDashboardData> & { reload: () => Promise<void> };
  optimized: Resource<OptimizedItem[]> & { items: OptimizedItem[]; reload: () => Promise<void> };
  /** Resume used by Job Match / Improve / Optimize. Persisted per user in localStorage. */
  activeResumeId: number | null;
  setActiveResumeId: (id: number | null) => void;
  /** Analysis currently displayed in the Analysis tab. */
  currentAnalysis: CurrentAnalysis | null;
  setCurrentAnalysis: (a: CurrentAnalysis | null) => void;
  /** Switch dashboard section. */
  navigate: (tab: DashboardTab) => void;
}

const DashboardContext = createContext<DashboardContextValue | null>(null);

const storageKey = (username: string | null) => `resumeai.activeResume.${username ?? "anon"}`;

export function DashboardProvider({
  username,
  navigate,
  children,
}: {
  username: string | null;
  navigate: (tab: DashboardTab) => void;
  children: React.ReactNode;
}) {
  const resumes = useResource<ResumeHistoryItem[]>("/api/backend/history", true);
  const matches = useResource<JobMatchHistoryItem[]>("/api/backend/job-match/history", true);
  const matchStats = useResource<JobMatchDashboardData>("/api/backend/job-match/dashboard", true);
  const optimized = useResource<OptimizedItem[]>("/api/backend/resume/optimized/history", true);

  // Explicit user choice in this session (undefined = not chosen yet → fall back to stored / newest).
  const [chosenResumeId, setActiveState] = useState<number | null | undefined>(undefined);
  const [currentAnalysis, setCurrentAnalysis] = useState<CurrentAnalysis | null>(null);

  const resumeItems = useMemo(() => byNewest(resumes.data), [resumes.data]);
  const matchItems = useMemo(() => byNewest(matches.data), [matches.data]);
  const optimizedItems = useMemo(() => byNewest(optimized.data), [optimized.data]);

  const setActiveResumeId = useCallback(
    (id: number | null) => {
      setActiveState(id);
      try {
        if (id === null) localStorage.removeItem(storageKey(username));
        else localStorage.setItem(storageKey(username), String(id));
      } catch {
        /* storage unavailable (private mode) – keep in memory only */
      }
    },
    [username]
  );

  // Until the user picks one: the stored choice if it still exists, otherwise the newest resume.
  const restoredResumeId = useMemo(() => {
    if (typeof window === "undefined") return null;
    let stored: number | null = null;
    try {
      const raw = localStorage.getItem(storageKey(username));
      stored = raw ? Number(raw) : null;
    } catch {
      stored = null;
    }
    return resumeItems.find((r) => r.id === stored)?.id ?? resumeItems[0]?.id ?? null;
  }, [resumeItems, username]);

  const activeResumeId = chosenResumeId !== undefined ? chosenResumeId : restoredResumeId;

  const value: DashboardContextValue = {
    username,
    resumes: { ...resumes, items: resumeItems },
    matches: { ...matches, items: matchItems },
    matchStats,
    optimized: { ...optimized, items: optimizedItems },
    activeResumeId,
    setActiveResumeId,
    currentAnalysis,
    setCurrentAnalysis,
    navigate,
  };

  return <DashboardContext.Provider value={value}>{children}</DashboardContext.Provider>;
}

export function useDashboard() {
  const ctx = useContext(DashboardContext);
  if (!ctx) throw new Error("useDashboard must be used inside <DashboardProvider>");
  return ctx;
}
