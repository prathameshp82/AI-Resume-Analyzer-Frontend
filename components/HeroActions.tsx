"use client";

import { useEffect, useState } from "react";
import { getSession } from "@/utils/auth";
import { ButtonLink } from "@/components/ui/Button";

/**
 * Landing-page CTAs that adapt to whether the visitor is signed in.
 * `onDark` renders white buttons for use on the coloured CTA banner.
 */
export default function HeroActions({ variant = "hero" }: { variant?: "hero" | "onDark" }) {
  const [authed, setAuthed] = useState<boolean | null>(null);

  useEffect(() => {
    void getSession().then((s) => setAuthed(s.authenticated));
  }, []);

  const onDark = variant === "onDark";
  const primaryVariant = onDark ? "secondary" : "primary";
  const secondaryVariant = onDark ? "ghost" : "secondary";
  const secondaryClass = onDark ? "w-full text-white ring-1 ring-inset ring-white/40 hover:bg-white/10 hover:text-white sm:w-auto" : "w-full sm:w-auto";

  const [primary, secondary] = authed
    ? [
        { href: "/dashboard?tab=analyze", label: "Analyze a resume" },
        { href: "/dashboard", label: "Go to dashboard" },
      ]
    : [
        { href: "/signup", label: "Get started — it's free" },
        { href: "/login", label: "Sign in" },
      ];

  return (
    <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
      <ButtonLink href={primary.href} size="lg" variant={primaryVariant} iconRight="arrowRight" className="w-full sm:w-auto">
        {primary.label}
      </ButtonLink>
      <ButtonLink href={secondary.href} size="lg" variant={secondaryVariant} className={secondaryClass}>
        {secondary.label}
      </ButtonLink>
    </div>
  );
}
