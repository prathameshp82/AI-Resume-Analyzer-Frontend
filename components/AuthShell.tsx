import Icon, { type IconName } from "@/components/ui/Icon";

const HIGHLIGHTS: { icon: IconName; title: string; text: string }[] = [
  { icon: "docSearch", title: "Instant ATS score", text: "See how applicant tracking systems read your resume." },
  { icon: "switch", title: "Job match analysis", text: "Find the keywords a specific job posting expects." },
  { icon: "sparkles", title: "AI optimization", text: "Generate a tailored, ATS-friendly resume in one click." },
];

/** Two-column layout for login / signup: brand panel on large screens, form on the right. */
export default function AuthShell({
  icon,
  title,
  subtitle,
  children,
  footer,
}: {
  icon: IconName;
  title: string;
  subtitle: string;
  children: React.ReactNode;
  footer: React.ReactNode;
}) {
  return (
    <div className="grid min-h-[calc(100vh-64px)] lg:grid-cols-2">
      {/* Brand panel */}
      <div className="relative hidden overflow-hidden bg-gradient-to-br from-indigo-700 via-indigo-600 to-violet-700 lg:flex lg:flex-col lg:justify-center lg:px-16">
        <div className="pointer-events-none absolute -left-24 -top-24 h-96 w-96 rounded-full bg-white/10 blur-3xl" aria-hidden="true" />
        <div className="pointer-events-none absolute -bottom-32 right-0 h-96 w-96 rounded-full bg-cyan-400/20 blur-3xl" aria-hidden="true" />
        <div className="relative max-w-md">
          <h2 className="text-3xl font-bold leading-tight tracking-tight text-white xl:text-4xl">Get past the ATS and in front of recruiters.</h2>
          <p className="mt-4 text-indigo-100">ResumeAI analyses your resume like an applicant tracking system and tells you exactly what to fix.</p>
          <ul className="mt-10 space-y-6">
            {HIGHLIGHTS.map((h) => (
              <li key={h.title} className="flex gap-4">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/10 text-white ring-1 ring-white/20">
                  <Icon name={h.icon} className="h-5 w-5" />
                </span>
                <div>
                  <p className="font-semibold text-white">{h.title}</p>
                  <p className="text-sm text-indigo-100">{h.text}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Form panel */}
      <div className="flex items-center justify-center px-4 py-10 sm:px-6">
        <div className="animate-fade-in-up w-full max-w-md">
          <div className="mb-8">
            <span className="mb-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600 ring-1 ring-indigo-100">
              <Icon name={icon} className="h-6 w-6" />
            </span>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">{title}</h1>
            <p className="mt-2 text-sm text-slate-500">{subtitle}</p>
          </div>
          {children}
          <div className="mt-8 text-center text-sm text-slate-500">{footer}</div>
        </div>
      </div>
    </div>
  );
}
