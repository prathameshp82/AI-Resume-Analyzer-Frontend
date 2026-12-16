"use client";

import { useRef, useState } from "react";
import { apiFetch, errorMessage } from "@/lib/apiClient";
import { Card, CardHeader } from "@/components/ui/Card";
import { TextArea } from "@/components/ui/Field";
import { Alert } from "@/components/ui/Feedback";
import Button from "@/components/ui/Button";
import Icon from "@/components/ui/Icon";
import { useToast } from "@/components/ui/Toast";
import { cn } from "@/lib/cn";
import { copyToClipboard } from "@/utils/clipboard";
import { downloadOptimizedResumePdf, downloadOptimizedResumeTxt } from "@/utils/resumeDownload";
import { MAX_JOB_DESCRIPTION, validateJobDescription } from "@/components/JobMatch";

interface ImproveResumeProps {
  resumeId: number | null;
  /** Rendered above the form (e.g. the active resume picker). */
  header?: React.ReactNode;
}

interface ExperienceItem {
  title: string;
  company: string | null;
  location: string | null;
  dates: string;
  bullet_points?: string[];
  bullets?: string[];
}

interface ProjectItem {
  title: string;
  technologies: string;
  dates: string;
  bullet_points?: string[];
  bullets?: string[];
}

interface EducationItem {
  degree: string;
  university: string;
  location: string;
  dates: string;
  details: string;
}

interface ContactInfo {
  name: string;
  phone: string;
  email: string;
  linkedin: string;
  github: string;
  location: string;
}

interface SkillItem {
  category: string;
  skills: string;
}

interface FullResume {
  contact_info: ContactInfo;
  summary: string;
  experience: ExperienceItem[];
  projects: ProjectItem[];
  education: EducationItem[];
  skills: Record<string, string> | SkillItem[];
}

interface ImproveResult {
  improved_summary: string;
  improved_experience: ExperienceItem[];
  added_skills: string[];
  full_resume_with_improvements?: FullResume;
}

/** Normalize skills to [category, skillsString][] regardless of API shape */
const normalizeSkills = (skills: Record<string, string> | SkillItem[] | undefined): [string, string][] => {
  if (!skills) return [];
  if (Array.isArray(skills)) return skills.map((s) => [s.category, s.skills]);
  return Object.entries(skills);
};

/** Get bullet points from either field name */
const getBullets = (item: { bullet_points?: string[]; bullets?: string[] }): string[] => item.bullet_points || item.bullets || [];

const joinParts = (...parts: Array<string | null | undefined>) => parts.filter((p) => p && p.trim()).join(" | ");

function buildPlainText(r: FullResume): string {
  const lines: string[] = [];
  const c = r.contact_info ?? ({} as ContactInfo);

  lines.push(c.name || "");
  const contact = joinParts(c.phone, c.email, c.location);
  if (contact) lines.push(contact);
  const links = joinParts(c.linkedin && `LinkedIn: ${c.linkedin}`, c.github && `GitHub: ${c.github}`);
  if (links) lines.push(links);
  lines.push("");

  if (r.summary) {
    lines.push("SUMMARY", r.summary, "");
  }

  if (r.experience?.length) {
    lines.push("EXPERIENCE");
    r.experience.forEach((exp) => {
      lines.push(joinParts(exp.title, exp.company, exp.location));
      if (exp.dates) lines.push(exp.dates);
      getBullets(exp).forEach((bp) => lines.push(`- ${bp}`));
      lines.push("");
    });
  }

  if (r.projects?.length) {
    lines.push("PROJECTS");
    r.projects.forEach((proj) => {
      lines.push(joinParts(proj.title, proj.technologies, proj.dates));
      getBullets(proj).forEach((bp) => lines.push(`- ${bp}`));
      lines.push("");
    });
  }

  if (r.education?.length) {
    lines.push("EDUCATION");
    r.education.forEach((edu) => {
      lines.push(joinParts(edu.degree, edu.university, edu.location));
      if (edu.dates) lines.push(edu.dates);
      if (edu.details) lines.push(edu.details);
      lines.push("");
    });
  }

  const skills = normalizeSkills(r.skills);
  if (skills.length) {
    lines.push("SKILLS");
    skills.forEach(([cat, val]) => lines.push(`${cat}: ${val}`));
  }

  return lines.join("\n").trim();
}

export default function ImproveResume({ resumeId, header }: ImproveResumeProps) {
  const toast = useToast();
  const [jobDesc, setJobDesc] = useState("");
  const [loading, setLoading] = useState(false);
  const [fieldError, setFieldError] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<ImproveResult | null>(null);
  const [activeSection, setActiveSection] = useState<"highlights" | "full">("highlights");
  const resultRef = useRef<HTMLDivElement>(null);

  const handleImprove = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!resumeId) {
      setError("Please upload and analyze a resume first (in the Analysis tab).");
      return;
    }
    const v = validateJobDescription(jobDesc);
    setFieldError(v);
    if (v) return;

    setLoading(true);
    setResult(null);
    try {
      const data = await apiFetch<ImproveResult>("/api/backend/resume/improve", {
        body: { resume_id: resumeId, job_description: jobDesc.trim() },
        fallbackError: "Failed to improve resume. Please try again.",
      });
      setResult({ ...data, improved_experience: data.improved_experience ?? [], added_skills: data.added_skills ?? [] });
      setActiveSection("highlights");
      toast.success("Resume improved", "Review the key changes below.");
      setTimeout(() => resultRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 150);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const full = result?.full_resume_with_improvements;

  const handleCopy = async () => {
    if (!full) return;
    if (await copyToClipboard(buildPlainText(full))) toast.success("Copied to clipboard", "Paste it into your resume editor.");
    else toast.error("Copy failed", "Your browser blocked clipboard access.");
  };

  const fileBase = `improved_resume_${resumeId ?? ""}`;

  return (
    <div className="w-full space-y-6">
      <Card>
        <CardHeader icon="wand" tone="teal" title="AI Resume Improver" description="Rewrite your summary, experience and skills for a target job" />
        <form onSubmit={handleImprove} className="space-y-4" noValidate>
          {header}
          <TextArea
            label="Target job description"
            required
            rows={7}
            value={jobDesc}
            maxLength={MAX_JOB_DESCRIPTION}
            showCount
            onChange={(e) => {
              setJobDesc(e.target.value);
              if (fieldError) setFieldError(null);
            }}
            placeholder="Paste the job description you want to tailor your resume for…"
            error={fieldError}
            hint="AI rewrites your content to match this role — it never invents experience you don't have."
          />
          {error && <Alert tone="error">{error}</Alert>}
          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            {jobDesc && (
              <Button
                variant="ghost"
                disabled={loading}
                onClick={() => {
                  setJobDesc("");
                  setFieldError(null);
                }}
              >
                Clear
              </Button>
            )}
            <Button type="submit" icon="wand" loading={loading} disabled={!resumeId}>
              {loading ? "Improving your resume…" : "Improve my resume"}
            </Button>
          </div>
        </form>
      </Card>

      {result && (
        <div ref={resultRef} className="scroll-mt-24 space-y-5">
          {/* View toggle + actions */}
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            {full ? (
              <div role="tablist" aria-label="Result view" className="inline-flex w-full rounded-xl bg-slate-100 p-1 sm:w-auto">
                {(["highlights", "full"] as const).map((key) => (
                  <button
                    key={key}
                    role="tab"
                    aria-selected={activeSection === key}
                    onClick={() => setActiveSection(key)}
                    className={cn(
                      "flex-1 rounded-lg px-4 py-2 text-sm font-semibold transition-all sm:flex-none",
                      activeSection === key ? "bg-white text-slate-900 shadow-sm" : "text-slate-500 hover:text-slate-700"
                    )}
                  >
                    {key === "highlights" ? "Key changes" : "Full resume"}
                  </button>
                ))}
              </div>
            ) : (
              <span />
            )}
            {full && (
              <div className="flex flex-wrap gap-2">
                <Button size="sm" variant="secondary" icon="copy" onClick={handleCopy}>
                  Copy
                </Button>
                <Button size="sm" variant="secondary" icon="document" onClick={() => downloadOptimizedResumeTxt(buildPlainText(full), fileBase)}>
                  TXT
                </Button>
                <Button
                  size="sm"
                  icon="download"
                  onClick={() => {
                    downloadOptimizedResumePdf(buildPlainText(full), fileBase);
                    toast.success("PDF downloaded");
                  }}
                >
                  Download PDF
                </Button>
              </div>
            )}
          </div>

          {activeSection === "highlights" && (
            <>
              <Card className="animate-fade-in-up">
                <CardHeader icon="chat" tone="teal" title="Improved summary" />
                <p className="rounded-xl border border-teal-100 bg-teal-50/50 p-4 text-sm leading-relaxed text-slate-700">
                  {result.improved_summary || "No summary changes suggested."}
                </p>
              </Card>

              {result.improved_experience.length > 0 && (
                <Card className="animate-fade-in-up delay-100" style={{ animationFillMode: "both" }}>
                  <CardHeader icon="briefcase" tone="indigo" title="Improved experience" description="Stronger, results-focused bullet points" />
                  <div className="space-y-4">
                    {result.improved_experience.map((exp, i) => (
                      <div key={i} className="rounded-xl border border-slate-100 bg-slate-50/50 p-4">
                        <div className="mb-3 flex flex-col gap-1 sm:flex-row sm:items-start sm:justify-between">
                          <div>
                            <h4 className="text-sm font-semibold text-slate-900 sm:text-base">{exp.title}</h4>
                            {(exp.company || exp.location) && <p className="text-xs text-slate-500">{joinParts(exp.company, exp.location)}</p>}
                          </div>
                          {exp.dates && (
                            <span className="inline-flex w-fit rounded-md bg-white px-2 py-0.5 text-xs font-medium text-slate-600 ring-1 ring-slate-200">{exp.dates}</span>
                          )}
                        </div>
                        <ul className="space-y-2">
                          {getBullets(exp).map((bp, j) => (
                            <li key={j} className="flex items-start gap-2.5 text-sm leading-relaxed text-slate-700">
                              <Icon name="check" className="mt-0.5 h-4 w-4 shrink-0 text-teal-500" strokeWidth={2.25} />
                              {bp}
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                </Card>
              )}

              {result.added_skills.length > 0 && (
                <Card className="animate-fade-in-up delay-200" style={{ animationFillMode: "both" }}>
                  <CardHeader icon="plus" tone="emerald" title="Newly added skills" description="Relevant skills highlighted for this role" />
                  <ul className="flex flex-wrap gap-2">
                    {result.added_skills.map((skill, i) => (
                      <li key={i} className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-100 bg-emerald-50 px-3 py-1.5 text-sm font-medium text-emerald-700">
                        <Icon name="checkCircle" className="h-4 w-4" />
                        {skill}
                      </li>
                    ))}
                  </ul>
                </Card>
              )}
            </>
          )}

          {activeSection === "full" && full && (
            <Card className="animate-fade-in-up">
              <div className="space-y-6">
                {(() => {
                  const c = full.contact_info ?? ({} as ContactInfo);
                  return (
                    <div className="border-b border-slate-200 pb-5 text-center">
                      <h2 className="text-xl font-bold text-slate-900 sm:text-2xl">{c.name}</h2>
                      <p className="mt-1 text-sm text-slate-500">{joinParts(c.phone, c.email, c.location)}</p>
                      {(c.linkedin || c.github) && (
                        <p className="mt-0.5 break-all text-xs text-slate-400">{joinParts(c.linkedin && `LinkedIn: ${c.linkedin}`, c.github && `GitHub: ${c.github}`)}</p>
                      )}
                    </div>
                  );
                })()}

                {full.summary && (
                  <ResumeSection title="Summary">
                    <p className="text-sm leading-relaxed text-slate-700">{full.summary}</p>
                  </ResumeSection>
                )}

                {full.experience?.length > 0 && (
                  <ResumeSection title="Experience">
                    <div className="space-y-4">
                      {full.experience.map((exp, i) => (
                        <div key={i} className={i > 0 ? "border-t border-slate-100 pt-4" : ""}>
                          <div className="mb-2 flex flex-col gap-0.5 sm:flex-row sm:items-start sm:justify-between">
                            <div>
                              <p className="text-sm font-semibold text-slate-900">{exp.title}</p>
                              {(exp.company || exp.location) && <p className="text-xs text-slate-500">{joinParts(exp.company, exp.location)}</p>}
                            </div>
                            <span className="text-xs font-medium text-slate-400">{exp.dates}</span>
                          </div>
                          <ul className="list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-slate-700 marker:text-slate-300">
                            {getBullets(exp).map((bp, j) => (
                              <li key={j}>{bp}</li>
                            ))}
                          </ul>
                        </div>
                      ))}
                    </div>
                  </ResumeSection>
                )}

                {full.projects?.length > 0 && (
                  <ResumeSection title="Projects">
                    <div className="space-y-4">
                      {full.projects.map((proj, i) => (
                        <div key={i} className={i > 0 ? "border-t border-slate-100 pt-4" : ""}>
                          <div className="mb-2 flex flex-col gap-0.5 sm:flex-row sm:items-start sm:justify-between">
                            <p className="text-sm font-semibold text-slate-900">{proj.title}</p>
                            <span className="text-xs font-medium text-slate-400">{joinParts(proj.technologies, proj.dates)}</span>
                          </div>
                          <ul className="list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-slate-700 marker:text-slate-300">
                            {getBullets(proj).map((bp, j) => (
                              <li key={j}>{bp}</li>
                            ))}
                          </ul>
                        </div>
                      ))}
                    </div>
                  </ResumeSection>
                )}

                {full.education?.length > 0 && (
                  <ResumeSection title="Education">
                    <div className="space-y-4">
                      {full.education.map((edu, i) => (
                        <div key={i} className={i > 0 ? "border-t border-slate-100 pt-4" : ""}>
                          <div className="mb-1 flex flex-col gap-0.5 sm:flex-row sm:items-start sm:justify-between">
                            <p className="text-sm font-semibold text-slate-900">{edu.degree}</p>
                            <span className="text-xs font-medium text-slate-400">{edu.dates}</span>
                          </div>
                          <p className="text-xs text-slate-500">{joinParts(edu.university, edu.location)}</p>
                          {edu.details && <p className="mt-1 text-xs text-slate-500">{edu.details}</p>}
                        </div>
                      ))}
                    </div>
                  </ResumeSection>
                )}

                {normalizeSkills(full.skills).length > 0 && (
                  <ResumeSection title="Skills">
                    <div className="space-y-3">
                      {normalizeSkills(full.skills).map(([category, skillsStr]) => (
                        <div key={category}>
                          <p className="mb-1.5 text-xs font-semibold text-slate-700">{category}</p>
                          <div className="flex flex-wrap gap-1.5">
                            {String(skillsStr)
                              .split(/,\s*/)
                              .filter(Boolean)
                              .map((skill, i) => {
                                const added = result.added_skills.includes(skill);
                                return (
                                  <span
                                    key={i}
                                    className={cn(
                                      "rounded-md px-2 py-0.5 text-xs font-medium",
                                      added ? "bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-600/20" : "bg-slate-100 text-slate-600"
                                    )}
                                    title={added ? "Newly added skill" : undefined}
                                  >
                                    {added && <span className="mr-0.5 font-bold">+</span>}
                                    {skill}
                                  </span>
                                );
                              })}
                          </div>
                        </div>
                      ))}
                    </div>
                    {result.added_skills.length > 0 && (
                      <p className="mt-3 text-xs text-slate-500">
                        <span className="font-semibold text-emerald-700">+ green</span> skills were added by the AI.
                      </p>
                    )}
                  </ResumeSection>
                )}
              </div>
            </Card>
          )}
        </div>
      )}
    </div>
  );
}

/* Section wrapper for the full resume view */
function ResumeSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section>
      <h3 className="mb-3 border-b border-slate-200 pb-1.5 text-xs font-bold uppercase tracking-[0.14em] text-indigo-700">{title}</h3>
      {children}
    </section>
  );
}
