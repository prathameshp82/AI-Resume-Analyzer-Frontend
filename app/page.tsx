import Link from "next/link";
import HeroActions from "@/components/HeroActions";
import Icon, { type IconName } from "@/components/ui/Icon";
import { IconBadge, type Tone } from "@/components/ui/Card";

const FEATURES: { icon: IconName; tone: Tone; title: string; text: string }[] = [
  {
    icon: "docSearch",
    tone: "indigo",
    title: "ATS Resume Analysis",
    text: "Upload a PDF and get a 0–100 ATS score, the skills you are missing and prioritised improvement suggestions.",
  },
  {
    icon: "switch",
    tone: "violet",
    title: "Job Match Scoring",
    text: "Paste any job description to see your match score, missing keywords and how to close the gap.",
  },
  {
    icon: "wand",
    tone: "teal",
    title: "AI Resume Improver",
    text: "Rewrite your summary and experience bullets for a target role, with newly relevant skills highlighted.",
  },
  {
    icon: "sparkles",
    tone: "amber",
    title: "One-click Optimization",
    text: "Generate an ATS-friendly tailored resume, edit it side-by-side with the original and download as PDF.",
  },
  {
    icon: "chart",
    tone: "emerald",
    title: "Progress Dashboard",
    text: "Track ATS and match scores over time with charts, history tables, search and CSV export.",
  },
  {
    icon: "shield",
    tone: "rose",
    title: "Secure by Design",
    text: "JWT authentication in httpOnly cookies, automatic session refresh and server-side API proxying.",
  },
];

const STEPS = [
  { title: "Upload your resume", text: "Drag and drop a PDF (up to 5 MB)." },
  { title: "Get your AI report", text: "ATS score, missing skills and suggestions in seconds." },
  { title: "Tailor for each job", text: "Match, improve and optimize for the roles you want." },
];

export default function Home() {
  return (
    <div className="overflow-hidden">
      {/* Hero */}
      <section className="relative">
        <div className="mesh-gradient pointer-events-none absolute inset-0 -z-10" aria-hidden="true" />
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 pb-16 pt-12 sm:px-6 sm:pt-20 lg:grid-cols-2 lg:pb-24">
          <div className="text-center lg:text-left">
            <div className="animate-fade-in-up mb-6 inline-flex items-center gap-2 rounded-full border border-indigo-200 bg-white/80 px-3 py-1 text-xs font-medium text-indigo-700 shadow-sm backdrop-blur sm:text-sm">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-indigo-400 opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-indigo-500" />
              </span>
              AI-powered resume analysis
            </div>
            <h1
              className="animate-fade-in-up delay-100 text-4xl font-extrabold leading-[1.1] tracking-tight text-slate-900 sm:text-5xl xl:text-6xl"
              style={{ animationFillMode: "both" }}
            >
              Land more interviews with an <span className="gradient-text">ATS-ready resume</span>
            </h1>
            <p
              className="animate-fade-in-up delay-200 mx-auto mt-6 max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg lg:mx-0"
              style={{ animationFillMode: "both" }}
            >
              Analyze your resume like an applicant tracking system, compare it with real job descriptions, and let AI tailor it for every
              application.
            </p>
            <div className="animate-fade-in-up delay-300 mt-8 flex justify-center lg:justify-start" style={{ animationFillMode: "both" }}>
              <HeroActions />
            </div>
            <ul
              className="animate-fade-in delay-400 mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm text-slate-500 lg:justify-start"
              style={{ animationFillMode: "both" }}
            >
              {["Free to use", "Results in seconds", "PDF & CSV export"].map((t) => (
                <li key={t} className="flex items-center gap-1.5">
                  <Icon name="checkCircle" className="h-4 w-4 text-emerald-500" strokeWidth={2} />
                  {t}
                </li>
              ))}
            </ul>
          </div>

          {/* Product preview (illustrative sample) */}
          <div className="animate-scale-in delay-200 relative mx-auto w-full max-w-md lg:max-w-none" style={{ animationFillMode: "both" }} aria-hidden="true">
            <div className="absolute -inset-4 -z-10 rounded-[2rem] bg-gradient-to-tr from-indigo-200/60 via-violet-200/40 to-cyan-200/50 blur-2xl" />
            <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xl shadow-indigo-900/10 sm:p-6">
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold uppercase tracking-widest text-slate-400">Sample report</p>
                <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700 ring-1 ring-inset ring-emerald-600/20">Excellent</span>
              </div>
              <div className="mt-5 flex items-center gap-5">
                <div className="relative h-24 w-24 shrink-0">
                  <svg className="h-full w-full -rotate-90" viewBox="0 0 100 100">
                    <circle cx="50" cy="50" r="44" fill="none" strokeWidth="8" className="stroke-slate-100" />
                    <circle cx="50" cy="50" r="44" fill="none" strokeWidth="8" strokeLinecap="round" className="stroke-emerald-500" strokeDasharray={276.5} strokeDashoffset={44} />
                  </svg>
                  <span className="absolute inset-0 flex items-center justify-center text-2xl font-bold text-emerald-600">84</span>
                </div>
                <div className="min-w-0 flex-1 space-y-3">
                  <div>
                    <p className="text-sm font-semibold text-slate-900">ATS score</p>
                    <p className="text-xs text-slate-500">Well optimised for applicant tracking systems</p>
                  </div>
                  <div>
                    <div className="mb-1 flex justify-between text-xs font-medium text-slate-500">
                      <span>Job match · Backend Developer</span>
                      <span>76%</span>
                    </div>
                    <div className="h-1.5 rounded-full bg-slate-100">
                      <div className="h-full w-[76%] rounded-full bg-amber-500" />
                    </div>
                  </div>
                </div>
              </div>
              <div className="mt-5 border-t border-slate-100 pt-4">
                <p className="mb-2 text-xs font-semibold text-slate-500">Missing skills</p>
                <div className="flex flex-wrap gap-1.5">
                  {["Docker", "CI/CD", "System Design", "AWS"].map((s) => (
                    <span key={s} className="rounded-md bg-rose-50 px-2 py-1 text-xs font-medium text-rose-700">
                      + {s}
                    </span>
                  ))}
                </div>
              </div>
              <div className="mt-4 flex items-start gap-2.5 rounded-xl bg-indigo-50/70 p-3">
                <Icon name="bulb" className="mt-0.5 h-4 w-4 shrink-0 text-indigo-600" />
                <p className="text-xs leading-relaxed text-slate-600">Quantify achievements — e.g. “reduced API latency by 35%”.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="border-t border-slate-200/70 bg-white py-16 sm:py-24" id="features">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-sm font-semibold uppercase tracking-wider text-indigo-600">Everything in one place</p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">A complete toolkit for your job search</h2>
            <p className="mt-4 text-slate-600">From the first upload to a tailored resume for every application.</p>
          </div>
          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((f) => (
              <div key={f.title} className="card-hover rounded-2xl border border-slate-200 bg-white p-6">
                <IconBadge icon={f.icon} tone={f.tone} size="lg" />
                <h3 className="mt-5 text-lg font-semibold text-slate-900">{f.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{f.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="bg-slate-50 py-16 sm:py-24">
        <div className="mx-auto max-w-5xl px-4 sm:px-6">
          <div className="text-center">
            <h2 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">How it works</h2>
            <p className="mt-3 text-slate-600">Three simple steps to a stronger resume</p>
          </div>
          <ol className="mt-12 grid gap-8 sm:grid-cols-3">
            {STEPS.map((s, i) => (
              <li key={s.title} className="relative text-center">
                {i < STEPS.length - 1 && <span className="absolute left-[calc(50%+32px)] top-6 hidden h-px w-[calc(100%-64px)] bg-slate-300 sm:block" aria-hidden="true" />}
                <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-indigo-600 text-lg font-bold text-white shadow-lg shadow-indigo-600/25">
                  {i + 1}
                </span>
                <h3 className="mt-4 font-semibold text-slate-900">{s.title}</h3>
                <p className="mt-1 text-sm text-slate-600">{s.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 sm:py-24">
        <div className="mx-auto max-w-5xl px-4 sm:px-6">
          <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-indigo-600 to-violet-700 px-6 py-12 text-center shadow-xl shadow-indigo-600/20 sm:px-12 sm:py-16">
            <div className="pointer-events-none absolute -right-20 -top-20 h-72 w-72 rounded-full bg-white/10 blur-3xl" aria-hidden="true" />
            <h2 className="relative text-3xl font-bold tracking-tight text-white sm:text-4xl">Ready to improve your resume?</h2>
            <p className="relative mx-auto mt-3 max-w-xl text-indigo-100">Get your ATS score in under a minute.</p>
            <div className="relative mt-8 flex justify-center">
              <HeroActions variant="onDark" />
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 py-8 text-sm text-slate-500 sm:flex-row sm:px-6">
          <p>© {new Date().getFullYear()} ResumeAI · AI Resume Analyzer</p>
          <nav className="flex gap-6" aria-label="Footer">
            <Link href="/#features" className="hover:text-slate-900">
              Features
            </Link>
            <Link href="/dashboard" className="hover:text-slate-900">
              Dashboard
            </Link>
            <Link href="/login" className="hover:text-slate-900">
              Sign in
            </Link>
          </nav>
        </div>
      </footer>
    </div>
  );
}
