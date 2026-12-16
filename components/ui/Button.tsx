"use client";

import { forwardRef } from "react";
import Link from "next/link";
import { cn } from "@/lib/cn";
import Icon, { type IconName } from "./Icon";
import Spinner from "./Spinner";

type Variant = "primary" | "secondary" | "ghost" | "danger" | "subtle";
type Size = "sm" | "md" | "lg";

const VARIANTS: Record<Variant, string> = {
  primary:
    "bg-indigo-600 text-white shadow-sm shadow-indigo-600/20 hover:bg-indigo-500 hover:shadow-md hover:shadow-indigo-600/25 active:bg-indigo-700 focus-visible:outline-indigo-600",
  secondary:
    "bg-white text-slate-700 ring-1 ring-inset ring-slate-200 shadow-sm hover:bg-slate-50 hover:text-slate-900 hover:ring-slate-300 focus-visible:outline-indigo-600",
  subtle: "bg-indigo-50 text-indigo-700 hover:bg-indigo-100 focus-visible:outline-indigo-600",
  ghost: "text-slate-600 hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-indigo-600",
  danger: "bg-rose-600 text-white shadow-sm hover:bg-rose-500 active:bg-rose-700 focus-visible:outline-rose-600",
};

const SIZES: Record<Size, string> = {
  sm: "h-8 gap-1.5 rounded-lg px-3 text-xs",
  md: "h-10 gap-2 rounded-xl px-4 text-sm",
  lg: "h-12 gap-2 rounded-xl px-6 text-sm sm:text-base",
};

const BASE =
  "inline-flex shrink-0 items-center justify-center font-semibold whitespace-nowrap transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 disabled:pointer-events-none disabled:opacity-50 cursor-pointer";

interface CommonProps {
  variant?: Variant;
  size?: Size;
  icon?: IconName;
  iconRight?: IconName;
  loading?: boolean;
  fullWidth?: boolean;
}

export type ButtonProps = CommonProps & React.ButtonHTMLAttributes<HTMLButtonElement>;

export function buttonClasses({ variant = "primary", size = "md", fullWidth }: CommonProps = {}) {
  return cn(BASE, VARIANTS[variant], SIZES[size], fullWidth && "w-full");
}

const iconSize = (size: Size) => (size === "sm" ? "h-3.5 w-3.5" : "h-4 w-4");

const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variant = "primary", size = "md", icon, iconRight, loading, fullWidth, className, children, disabled, type = "button", ...rest },
  ref
) {
  return (
    <button
      ref={ref}
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={cn(buttonClasses({ variant, size, fullWidth }), className)}
      {...rest}
    >
      {loading ? <Spinner className={iconSize(size)} /> : icon && <Icon name={icon} className={iconSize(size)} strokeWidth={2} />}
      {children}
      {iconRight && !loading && <Icon name={iconRight} className={iconSize(size)} strokeWidth={2} />}
    </button>
  );
});

export default Button;

/** Next.js <Link> styled as a button. */
export function ButtonLink({
  href,
  variant = "primary",
  size = "md",
  icon,
  iconRight,
  fullWidth,
  className,
  children,
  ...rest
}: CommonProps & { href: string; className?: string; children: React.ReactNode } & Omit<
    React.AnchorHTMLAttributes<HTMLAnchorElement>,
    "href"
  >) {
  return (
    <Link href={href} className={cn(buttonClasses({ variant, size, fullWidth }), className)} {...rest}>
      {icon && <Icon name={icon} className={iconSize(size)} strokeWidth={2} />}
      {children}
      {iconRight && <Icon name={iconRight} className={iconSize(size)} strokeWidth={2} />}
    </Link>
  );
}
