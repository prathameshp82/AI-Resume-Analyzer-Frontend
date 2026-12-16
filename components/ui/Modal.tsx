"use client";

import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { cn } from "@/lib/cn";
import Button from "./Button";
import Icon, { type IconName } from "./Icon";

interface ModalProps {
  open: boolean;
  onClose: () => void;
  /** Accessible name of the dialog. */
  labelledBy?: string;
  className?: string;
  children: React.ReactNode;
  /** Full-height sheet on mobile, centred dialog on larger screens. */
  size?: "sm" | "lg" | "full";
}

/**
 * Accessible modal rendered in a portal (so parent CSS transforms do not break position:fixed).
 * Handles Escape to close, body scroll lock and focus restore.
 */
export default function Modal({ open, onClose, labelledBy, className, children, size = "sm" }: ModalProps) {
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const previouslyFocused = document.activeElement as HTMLElement | null;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    // Move focus into the dialog
    requestAnimationFrame(() => {
      const focusable = panelRef.current?.querySelector<HTMLElement>("[data-autofocus], button, [href], input, textarea");
      focusable?.focus();
    });
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
      previouslyFocused?.focus?.();
    };
  }, [open, onClose]);

  // Modals only open after user interaction, so `document` is always available here.
  if (!open || typeof document === "undefined") return null;

  const panelSize =
    size === "full"
      ? "h-full w-full max-w-7xl sm:max-h-full sm:rounded-2xl"
      : size === "lg"
        ? "w-full max-w-3xl max-h-[90vh] rounded-2xl"
        : "w-full max-w-md rounded-2xl";

  return createPortal(
    <div
      className={cn("fixed inset-0 z-[1000] flex justify-center", size === "full" ? "items-stretch sm:p-4 md:p-6" : "items-center p-4")}
      role="dialog"
      aria-modal="true"
      aria-labelledby={labelledBy}
    >
      <div className="animate-fade-in absolute inset-0 bg-slate-950/50 backdrop-blur-sm" onClick={onClose} aria-hidden="true" />
      <div
        ref={panelRef}
        className={cn("animate-scale-in relative z-10 flex flex-col overflow-hidden bg-white shadow-2xl ring-1 ring-slate-900/5", panelSize, className)}
      >
        {children}
      </div>
    </div>,
    document.body
  );
}

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  description?: React.ReactNode;
  confirmLabel?: string;
  cancelLabel?: string;
  tone?: "danger" | "primary";
  icon?: IconName;
  onConfirm: () => void;
  onCancel: () => void;
}

/** Confirmation dialog for important / destructive actions. */
export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  tone = "primary",
  icon = "warning",
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  return (
    <Modal open={open} onClose={onCancel} labelledBy="confirm-dialog-title">
      <div className="p-6">
        <div className="flex items-start gap-4">
          <div
            className={cn(
              "flex h-11 w-11 shrink-0 items-center justify-center rounded-full",
              tone === "danger" ? "bg-rose-50 text-rose-600" : "bg-indigo-50 text-indigo-600"
            )}
          >
            <Icon name={icon} className="h-5 w-5" strokeWidth={2} />
          </div>
          <div className="min-w-0">
            <h3 id="confirm-dialog-title" className="text-base font-semibold text-slate-900">
              {title}
            </h3>
            {description && <div className="mt-1.5 text-sm leading-relaxed text-slate-500">{description}</div>}
          </div>
        </div>
      </div>
      <div className="flex flex-col-reverse gap-2 border-t border-slate-100 bg-slate-50/60 px-6 py-4 sm:flex-row sm:justify-end">
        <Button variant="secondary" onClick={onCancel} data-autofocus>
          {cancelLabel}
        </Button>
        <Button variant={tone === "danger" ? "danger" : "primary"} onClick={onConfirm}>
          {confirmLabel}
        </Button>
      </div>
    </Modal>
  );
}
