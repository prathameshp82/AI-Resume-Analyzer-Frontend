"use client";

import { useEffect } from "react";
import Button, { ButtonLink } from "@/components/ui/Button";
import Icon from "@/components/ui/Icon";

/** Route-level error boundary: shows a friendly message instead of a blank screen. */
export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="flex min-h-[calc(100vh-64px)] flex-col items-center justify-center px-4 text-center">
      <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-50 text-rose-600 ring-1 ring-rose-100">
        <Icon name="warning" className="h-7 w-7" />
      </div>
      <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">Something went wrong</h1>
      <p className="mt-3 max-w-md text-slate-600">An unexpected error occurred. You can try again, or return to the home page.</p>
      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        <ButtonLink href="/" variant="secondary" icon="home">
          Home
        </ButtonLink>
        <Button icon="refresh" onClick={reset}>
          Try again
        </Button>
      </div>
    </div>
  );
}
