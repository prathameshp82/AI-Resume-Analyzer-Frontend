import { cn } from "@/lib/cn";
import Icon, { type IconName } from "./Icon";

type AlertTone = "error" | "warning" | "success" | "info";

const ALERT_STYLES: Record<AlertTone, { box: string; icon: IconName }> = {
  error: { box: "border-rose-200 bg-rose-50 text-rose-700", icon: "xCircle" },
  warning: { box: "border-amber-200 bg-amber-50 text-amber-800", icon: "warning" },
  success: { box: "border-emerald-200 bg-emerald-50 text-emerald-700", icon: "checkCircle" },
  info: { box: "border-indigo-200 bg-indigo-50 text-indigo-700", icon: "info" },
};

export function Alert({
  tone = "error",
  title,
  children,
  action,
  className,
}: {
  tone?: AlertTone;
  title?: string;
  children?: React.ReactNode;
  action?: React.ReactNode;
  className?: string;
}) {
  const s = ALERT_STYLES[tone];
  return (
    <div
      role={tone === "error" ? "alert" : "status"}
      className={cn("animate-fade-in flex items-start gap-3 rounded-xl border px-4 py-3 text-sm", s.box, className)}
    >
      <Icon name={s.icon} className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={2} />
      <div className="min-w-0 flex-1">
        {title && <p className="font-semibold">{title}</p>}
        {children && <div className={cn(title && "mt-0.5", "leading-relaxed")}>{children}</div>}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}

export function EmptyState({
  icon = "document",
  title,
  description,
  action,
  className,
}: {
  icon?: IconName;
  title: string;
  description?: string;
  action?: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex flex-col items-center justify-center px-4 py-10 text-center", className)}>
      <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-50 ring-1 ring-slate-200">
        <Icon name={icon} className="h-7 w-7 text-slate-400" strokeWidth={1.25} />
      </div>
      <p className="font-semibold text-slate-700">{title}</p>
      {description && <p className="mt-1 max-w-sm text-sm text-slate-500">{description}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function Skeleton({ className }: { className?: string }) {
  return <div className={cn("animate-pulse rounded-lg bg-slate-200/70", className)} />;
}
