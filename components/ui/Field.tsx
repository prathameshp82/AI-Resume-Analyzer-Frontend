"use client";

import { forwardRef, useId, useState } from "react";
import { cn } from "@/lib/cn";
import Icon, { type IconName } from "./Icon";

const CONTROL =
  "w-full rounded-xl border bg-white px-3.5 text-sm text-slate-900 placeholder:text-slate-400 transition-all focus:outline-none focus:ring-4 disabled:cursor-not-allowed disabled:bg-slate-50";
const OK = "border-slate-200 hover:border-slate-300 focus:border-indigo-500 focus:ring-indigo-500/10";
const BAD = "border-rose-300 focus:border-rose-500 focus:ring-rose-500/10";

interface FieldShellProps {
  id: string;
  label: string;
  required?: boolean;
  error?: string | null;
  hint?: React.ReactNode;
  counter?: React.ReactNode;
  children: React.ReactNode;
}

function FieldShell({ id, label, required, error, hint, counter, children }: FieldShellProps) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 flex items-center gap-1 text-sm font-medium text-slate-700">
        {label}
        {required && (
          <span className="text-rose-500" aria-hidden="true">
            *
          </span>
        )}
      </label>
      {children}
      {(error || hint || counter) && (
        <div className="mt-1.5 flex items-start justify-between gap-3 text-xs">
          {error ? (
            <p id={`${id}-error`} className="flex items-center gap-1 font-medium text-rose-600" role="alert">
              <Icon name="warning" className="h-3.5 w-3.5 shrink-0" strokeWidth={2} />
              {error}
            </p>
          ) : (
            <p id={`${id}-hint`} className="text-slate-500">
              {hint}
            </p>
          )}
          {counter && <span className="shrink-0 tabular-nums text-slate-400">{counter}</span>}
        </div>
      )}
    </div>
  );
}

type InputProps = Omit<React.InputHTMLAttributes<HTMLInputElement>, "id"> & {
  label: string;
  error?: string | null;
  hint?: React.ReactNode;
  icon?: IconName;
  id?: string;
};

export const TextInput = forwardRef<HTMLInputElement, InputProps>(function TextInput(
  { label, error, hint, icon, id, required, className, type = "text", ...rest },
  ref
) {
  const autoId = useId();
  const fieldId = id ?? autoId;
  const [show, setShow] = useState(false);
  const isPassword = type === "password";

  return (
    <FieldShell id={fieldId} label={label} required={required} error={error} hint={hint}>
      <div className="relative">
        {icon && (
          <Icon name={icon} className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        )}
        <input
          ref={ref}
          id={fieldId}
          type={isPassword && show ? "text" : type}
          required={required}
          aria-invalid={!!error || undefined}
          aria-describedby={error ? `${fieldId}-error` : hint ? `${fieldId}-hint` : undefined}
          className={cn(CONTROL, "h-11", error ? BAD : OK, icon && "pl-10", isPassword && "pr-11", className)}
          {...rest}
        />
        {isPassword && (
          <button
            type="button"
            onClick={() => setShow((s) => !s)}
            className="absolute right-1.5 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600"
            aria-label={show ? "Hide password" : "Show password"}
            aria-pressed={show}
          >
            <Icon name={show ? "eyeOff" : "eye"} className="h-4 w-4" />
          </button>
        )}
      </div>
    </FieldShell>
  );
});

type TextareaProps = Omit<React.TextareaHTMLAttributes<HTMLTextAreaElement>, "id"> & {
  label: string;
  error?: string | null;
  hint?: React.ReactNode;
  id?: string;
  /** Show "n / max characters" counter. */
  showCount?: boolean;
  minLength?: number;
};

export function TextArea({ label, error, hint, id, required, className, showCount, value, maxLength, minLength, ...rest }: TextareaProps) {
  const autoId = useId();
  const fieldId = id ?? autoId;
  const length = typeof value === "string" ? value.length : 0;
  const counter = showCount
    ? maxLength
      ? `${length.toLocaleString()} / ${maxLength.toLocaleString()}`
      : minLength && length < minLength
        ? `${length} / min ${minLength}`
        : `${length.toLocaleString()} chars`
    : undefined;

  return (
    <FieldShell id={fieldId} label={label} required={required} error={error} hint={hint} counter={counter}>
      <textarea
        id={fieldId}
        value={value}
        required={required}
        maxLength={maxLength}
        aria-invalid={!!error || undefined}
        aria-describedby={error ? `${fieldId}-error` : hint ? `${fieldId}-hint` : undefined}
        className={cn(CONTROL, "resize-y py-3 leading-relaxed", error ? BAD : OK, className)}
        {...rest}
      />
    </FieldShell>
  );
}
