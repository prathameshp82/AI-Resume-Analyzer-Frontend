"use client";

import { Suspense, useEffect, useState, type FormEvent } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { loginUser, isAuthenticated } from "@/utils/auth";
import AuthShell from "@/components/AuthShell";
import { TextInput } from "@/components/ui/Field";
import { Alert } from "@/components/ui/Feedback";
import Button from "@/components/ui/Button";

/** Only allow same-site relative redirects (prevents open-redirect via ?next=). */
function safeNext(next: string | null) {
  return next && next.startsWith("/") && !next.startsWith("//") ? next : "/dashboard";
}

export default function LoginPage() {
  return (
    <Suspense>
      <LoginForm />
    </Suspense>
  );
}

function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const next = safeNext(params.get("next"));
  const expired = params.get("expired") === "1";
  const registered = params.get("registered") === "1";

  const [username, setUsername] = useState(params.get("username") ?? "");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<{ username?: string; password?: string }>({});
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    void isAuthenticated().then((authed) => {
      if (authed) router.replace(next);
    });
  }, [router, next]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    const v: typeof errors = {};
    if (!username.trim()) v.username = "Username is required.";
    if (!password) v.password = "Password is required.";
    setErrors(v);
    if (Object.keys(v).length) return;

    setLoading(true);
    try {
      await loginUser(username.trim(), password);
      router.push(next);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed");
      setLoading(false);
    }
  };

  return (
    <AuthShell
      icon="user"
      title="Welcome back"
      subtitle="Sign in to continue improving your resume."
      footer={
        <>
          Don&apos;t have an account?{" "}
          <Link href="/signup" className="font-semibold text-indigo-600 hover:text-indigo-700">
            Create one
          </Link>
        </>
      }
    >
      <div className="space-y-4">
        {registered && !error && (
          <Alert tone="success" title="Account created">
            Sign in with your new credentials to get started.
          </Alert>
        )}
        {expired && !registered && !error && (
          <Alert tone="warning" title="Session expired">
            Please sign in again to continue where you left off.
          </Alert>
        )}
        {error && <Alert tone="error">{error}</Alert>}

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <TextInput
            label="Username"
            icon="user"
            required
            autoComplete="username"
            autoFocus={!username}
            value={username}
            onChange={(e) => {
              setUsername(e.target.value);
              if (errors.username) setErrors((x) => ({ ...x, username: undefined }));
            }}
            placeholder="Enter your username"
            error={errors.username}
          />
          <TextInput
            label="Password"
            type="password"
            required
            autoComplete="current-password"
            autoFocus={!!username}
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
              if (errors.password) setErrors((x) => ({ ...x, password: undefined }));
            }}
            placeholder="Enter your password"
            error={errors.password}
          />
          <Button type="submit" fullWidth size="lg" loading={loading} className="mt-2">
            {loading ? "Signing in…" : "Sign in"}
          </Button>
        </form>
      </div>
    </AuthShell>
  );
}
