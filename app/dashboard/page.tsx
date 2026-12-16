"use client";

import { Suspense, useCallback, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useProtectedRoute } from "@/utils/protectRoute";
import { getSession } from "@/utils/auth";
import { cn } from "@/lib/cn";
import Icon from "@/components/ui/Icon";
import Spinner from "@/components/ui/Spinner";
import { DashboardProvider, useDashboard } from "@/components/dashboard/DashboardContext";
import { DASHBOARD_TABS, isDashboardTab, type DashboardTab } from "@/components/dashboard/tabs";
import OverviewSection from "@/components/dashboard/OverviewSection";
import AnalysisSection from "@/components/dashboard/AnalysisSection";
import JobMatchSection from "@/components/dashboard/JobMatchSection";
import ImproveResume from "@/components/ImproveResume";
import OptimizeResume from "@/components/OptimizeResume";
import OptimizedHistory from "@/components/OptimizedHistory";
import ActiveResumePicker from "@/components/dashboard/ActiveResumePicker";

function DashboardLoading() {
  return (
    <div className="flex min-h-[calc(100vh-64px)] items-center justify-center">
      <div className="flex flex-col items-center gap-3 text-slate-500">
        <Spinner className="h-8 w-8 text-indigo-600" />
        <p className="text-sm font-medium">Loading your dashboard…</p>
      </div>
    </div>
  );
}

export default function DashboardPage() {
  return (
    <Suspense fallback={<DashboardLoading />}>
      <Dashboard />
    </Suspense>
  );
}

function Dashboard() {
  const isReady = useProtectedRoute();
  const searchParams = useSearchParams();
  const [username, setUsername] = useState<string | null>(null);
  const tabParam = searchParams.get("tab");
  const activeTab: DashboardTab = isDashboardTab(tabParam) ? tabParam : "overview";

  useEffect(() => {
    void getSession().then((s) => setUsername(s.username));
  }, []);

  // Tab lives in the URL (?tab=…) so refresh, back/forward and deep links work.
  const navigate = useCallback((tab: DashboardTab) => {
    const url = tab === "overview" ? "/dashboard" : `/dashboard?tab=${tab}`;
    window.history.pushState(null, "", url);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  if (!isReady) return <DashboardLoading />;

  const current = DASHBOARD_TABS.find((t) => t.id === activeTab)!;

  return (
    <DashboardProvider username={username} navigate={navigate}>
      <div className="mx-auto flex w-full max-w-7xl gap-8 px-4 py-6 sm:px-6 lg:py-8">
        {/* Desktop sidebar */}
        <aside className="hidden w-60 shrink-0 lg:block">
          <nav aria-label="Dashboard sections" className="sticky top-24 space-y-1">
            <p className="px-3 pb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">Workspace</p>
            {DASHBOARD_TABS.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => navigate(t.id)}
                aria-current={activeTab === t.id ? "page" : undefined}
                className={cn(
                  "group flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all",
                  activeTab === t.id
                    ? "bg-white text-indigo-700 shadow-sm ring-1 ring-slate-200"
                    : "text-slate-600 hover:bg-white/70 hover:text-slate-900"
                )}
              >
                <Icon
                  name={t.icon}
                  className={cn("h-5 w-5 transition-colors", activeTab === t.id ? "text-indigo-600" : "text-slate-400 group-hover:text-slate-600")}
                />
                {t.label}
              </button>
            ))}
            <SidebarResumeCard />
          </nav>
        </aside>

        <main className="min-w-0 flex-1">
          {/* Mobile / tablet tab bar */}
          <nav aria-label="Dashboard sections" className="-mx-4 mb-5 overflow-x-auto px-4 pb-1 sm:-mx-6 sm:px-6 lg:hidden">
            <div className="flex w-max gap-1.5 rounded-2xl bg-white p-1.5 shadow-sm ring-1 ring-slate-200">
              {DASHBOARD_TABS.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => navigate(t.id)}
                  aria-current={activeTab === t.id ? "page" : undefined}
                  className={cn(
                    "flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-semibold whitespace-nowrap transition-all",
                    activeTab === t.id ? "bg-indigo-600 text-white shadow-sm" : "text-slate-600 hover:bg-slate-100"
                  )}
                >
                  <Icon name={t.icon} className="h-4 w-4" />
                  {t.short}
                </button>
              ))}
            </div>
          </nav>

          {/* Page heading */}
          <header className="mb-6">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">{current.label}</h1>
            <p className="mt-1 text-sm text-slate-500">{current.description}</p>
          </header>

          {/* Sections stay mounted so form input survives tab switches */}
          <div className={activeTab === "overview" ? "animate-fade-in" : "hidden"}>
            <OverviewSection />
          </div>
          <div className={activeTab === "analyze" ? "animate-fade-in" : "hidden"}>
            <AnalysisSection />
          </div>
          <div className={activeTab === "jobmatch" ? "animate-fade-in" : "hidden"}>
            <JobMatchSection />
          </div>
          <div className={activeTab === "improve" ? "animate-fade-in" : "hidden"}>
            <ImproveSection />
          </div>
          <div className={activeTab === "optimize" ? "animate-fade-in" : "hidden"}>
            <OptimizeSection />
          </div>
        </main>
      </div>
    </DashboardProvider>
  );
}

function ImproveSection() {
  const { activeResumeId } = useDashboard();
  return <ImproveResume resumeId={activeResumeId} header={<ActiveResumePicker />} />;
}

function OptimizeSection() {
  const { activeResumeId, optimized } = useDashboard();
  return (
    <div className="space-y-6">
      <OptimizeResume resumeId={activeResumeId} header={<ActiveResumePicker />} onOptimized={() => void optimized.reload()} />
      <OptimizedHistory items={optimized.items} loading={optimized.loading} error={optimized.error} onReload={() => void optimized.reload()} />
    </div>
  );
}

/** Small card in the sidebar showing the active resume. */
function SidebarResumeCard() {
  const { activeResumeId, resumes, navigate } = useDashboard();
  const active = resumes.items.find((r) => r.id === activeResumeId);
  return (
    <div className="mt-6 rounded-xl border border-slate-200 bg-white p-4">
      <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Active resume</p>
      {activeResumeId ? (
        <>
          <p className="mt-1.5 text-sm font-semibold text-slate-900">Resume #{activeResumeId}</p>
          {active?.score !== null && active?.score !== undefined && <p className="text-xs text-slate-500">ATS score {active.score}/100</p>}
        </>
      ) : (
        <p className="mt-1.5 text-sm text-slate-500">None yet</p>
      )}
      <button type="button" onClick={() => navigate("analyze")} className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-700">
        {activeResumeId ? "Change or upload" : "Upload a resume"}
        <Icon name="arrowRight" className="h-3.5 w-3.5" strokeWidth={2} />
      </button>
    </div>
  );
}
