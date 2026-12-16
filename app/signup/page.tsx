"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { registerUser, isAuthenticated } from "@/utils/auth";
import AuthShell from "@/components/AuthShell";
import { TextInput } from "@/components/ui/Field";
import { Alert } from "@/components/ui/Feedback";
import Button from "@/components/ui/Button";
import { cn } from "@/lib/cn";

type Field = "username" | "email" | "password" | "confirm";

// Mirrors Django's default username validator: letters, digits and @/./+/-/_ only, max 150.
const USERNAME_RE = /^[\w.@+-]+$/;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function passwordStrength(pw: string) {
  let score = 0;
  if (pw.length >= 8) score++;
  if (pw.length >= 12) score++;
  if (/[a-z]/.test(pw) && /[A-Z]/.test(pw)) score++;
  if (/\d/.test(pw)) score++;
  if (/[^A-Za-z0-9]/.test(pw)) score++;
  const level = Math.min(4, score);
  return { level, label: ["Too weak", "Weak", "Fair", "Good", "Strong"][level] };
}

function validate(values: Record<Field, string>): Partial<Record<Field, string>> {
  const e: Partial<Record<Field, string>> = {};
  const u = values.username.trim();
  if (!u) e.username = "Username is required.";
  else if (u.length < 3) e.username = "Username must be at least 3 characters.";
  else if (u.length > 150) e.username = "Username must be 150 characters or fewer.";
  else if (!USERNAME_RE.test(u)) e.username = "Use only letters, numbers and @ . + - _ (no spaces).";

  if (!values.email.trim()) e.email = "Email is required.";
  else if (!EMAIL_RE.test(values.email.trim())) e.email = "Enter a valid email address.";

  if (!values.password) e.password = "Password is required.";
  else if (values.password.length < 8) e.password = "Password must be at least 8 characters.";
  else if (/^\d+$/.test(values.password)) e.password = "Password cannot be entirely numeric.";

  if (!values.confirm) e.confirm = "Please confirm your password.";
  else if (values.confirm !== values.password) e.confirm = "Passwords do not match.";
  return e;
}

export default function SignupPage() {
  const router = useRouter();
  const [values, setValues] = useState<Record<Field, string>>({ username: "", email: "", password: "", confirm: "" });
  const [touched, setTouched] = useState<Partial<Record<Field, boolean>>>({});
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    void isAuthenticated().then((authed) => {
      if (authed) router.replace("/dashboard");
    });
  }, [router]);

  const errors = useMemo(() => validate(values), [values]);
  const show = (f: Field) => ((submitted || touched[f]) && errors[f]) || null;
  const strength = passwordStrength(values.password);

  const bind = (f: Field) => ({
    value: values[f],
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => setValues((v) => ({ ...v, [f]: e.target.value })),
    onBlur: () => setTouched((t) => ({ ...t, [f]: true })),
    error: show(f),
  });

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    setError("");
    if (Object.keys(errors).length) return;

    setLoading(true);
    try {
      const username = values.username.trim();
      await registerUser(username, values.email.trim(), values.password);
      router.push(`/login?registered=1&username=${encodeURIComponent(username)}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Registration failed");
      setLoading(false);
    }
  };

  return (
    <AuthShell
      icon="userPlus"
      title="Create your account"
      subtitle="Start analyzing and optimizing your resume for free."
      footer={
        <>
          Already have an account?{" "}
          <Link href="/login" className="font-semibold text-indigo-600 hover:text-indigo-700">
            Sign in
          </Link>
        </>
      }
    >
      {error && <Alert tone="error" className="mb-4">{error}</Alert>}
      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <TextInput label="Username" icon="user" required autoComplete="username" autoFocus placeholder="e.g. priya_sharma" hint="Letters, numbers and @ . + - _ only" maxLength={150} {...bind("username")} />
        <TextInput label="Email" type="email" required autoComplete="email" placeholder="you@example.com" {...bind("email")} />
        <div>
          <TextInput label="Password" type="password" required autoComplete="new-password" placeholder="At least 8 characters" {...bind("password")} />
          {values.password && (
            <div className="mt-2" aria-live="polite">
              <div className="flex gap-1" aria-hidden="true">
                {[1, 2, 3, 4].map((i) => (
                  <span
                    key={i}
                    className={cn(
                      "h-1.5 flex-1 rounded-full transition-colors",
                      i <= strength.level
                        ? strength.level <= 1
                          ? "bg-rose-500"
                          : strength.level === 2
                            ? "bg-amber-500"
                            : "bg-emerald-500"
                        : "bg-slate-200"
                    )}
                  />
                ))}
              </div>
              <p className="mt-1 text-xs text-slate-500">
                Password strength: <span className="font-semibold text-slate-700">{strength.label}</span>
                {strength.level < 3 && " · mix upper & lower case, numbers and symbols"}
              </p>
            </div>
          )}
        </div>
        <TextInput label="Confirm password" type="password" required autoComplete="new-password" placeholder="Re-enter your password" {...bind("confirm")} />
        <Button type="submit" fullWidth size="lg" loading={loading} className="mt-2">
          {loading ? "Creating account…" : "Create account"}
        </Button>
      </form>
    </AuthShell>
  );
}
