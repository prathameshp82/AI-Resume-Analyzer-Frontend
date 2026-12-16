import type { IconName } from "@/components/ui/Icon";

export type DashboardTab = "overview" | "analyze" | "jobmatch" | "improve" | "optimize";

export const DASHBOARD_TABS: { id: DashboardTab; label: string; short: string; icon: IconName; description: string }[] = [
  { id: "overview", label: "Overview", short: "Overview", icon: "grid", description: "Your progress at a glance" },
  { id: "analyze", label: "Resume Analysis", short: "Analyze", icon: "docSearch", description: "ATS score, missing skills and suggestions" },
  { id: "jobmatch", label: "Job Match", short: "Match", icon: "switch", description: "Compare your resume with a job description" },
  { id: "improve", label: "Improve Resume", short: "Improve", icon: "wand", description: "AI rewrites your content for a target role" },
  { id: "optimize", label: "Optimize Resume", short: "Optimize", icon: "sparkles", description: "Generate an ATS-ready tailored resume" },
];

export function isDashboardTab(value: string | null): value is DashboardTab {
  return !!value && DASHBOARD_TABS.some((t) => t.id === value);
}
