import { jsPDF } from "jspdf";
import { getScoreLabel } from "@/lib/score";

function safeFileName(name: string) {
  return name.replace(/[^a-zA-Z0-9-_]/g, "_").replace(/_+/g, "_").slice(0, 80) || "report";
}

function triggerDownload(blob: Blob, fileName: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = fileName;
  a.rel = "noopener";
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

/**
 * Export rows as CSV (opens directly in Microsoft Excel / Google Sheets).
 * A UTF-8 BOM is added so Excel detects the encoding correctly.
 */
export function downloadCsv(fileName: string, headers: string[], rows: Array<Array<string | number | null>>) {
  const escape = (v: string | number | null) => {
    const s = v === null || v === undefined ? "" : String(v);
    // Neutralise spreadsheet formula injection and quote special characters.
    const guarded = /^[=+\-@]/.test(s) ? `'${s}` : s;
    return /[",\n\r]/.test(guarded) ? `"${guarded.replace(/"/g, '""')}"` : guarded;
  };
  const csv = [headers, ...rows].map((r) => r.map(escape).join(",")).join("\r\n");
  triggerDownload(new Blob(["﻿" + csv], { type: "text/csv;charset=utf-8" }), `${safeFileName(fileName)}.csv`);
}

interface ReportSection {
  title: string;
  items: string[];
  /** Render items as numbered list instead of bullets. */
  numbered?: boolean;
  emptyText?: string;
}

interface ReportOptions {
  title: string;
  subtitle?: string;
  scoreLabel: string;
  score: number;
  scoreKind: "ats" | "match";
  sections: ReportSection[];
  fileName: string;
  username?: string | null;
}

/** Generate a clean one-column PDF report of an analysis / job-match result. */
export function downloadReportPdf(opts: ReportOptions) {
  const doc = new jsPDF({ unit: "pt", format: "a4" });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 50;
  const width = pageWidth - margin * 2;
  let y = margin;

  const ensureSpace = (needed: number) => {
    if (y + needed > pageHeight - margin) {
      doc.addPage();
      y = margin;
    }
  };

  // Header band
  doc.setFillColor(79, 70, 229);
  doc.rect(0, 0, pageWidth, 6, "F");

  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);
  doc.setTextColor(79, 70, 229);
  doc.text("RESUMEAI", margin, y);
  y += 22;

  doc.setFontSize(20);
  doc.setTextColor(15, 23, 42);
  doc.text(opts.title, margin, y);
  y += 18;

  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.setTextColor(100, 116, 139);
  const meta = [
    opts.subtitle,
    opts.username ? `Prepared for ${opts.username}` : null,
    `Generated ${new Date().toLocaleString("en-US", { dateStyle: "medium", timeStyle: "short" })}`,
  ]
    .filter(Boolean)
    .join("  ·  ");
  doc.text(meta, margin, y);
  y += 26;

  // Score box
  doc.setDrawColor(226, 232, 240);
  doc.setFillColor(248, 250, 252);
  doc.roundedRect(margin, y, width, 70, 8, 8, "FD");
  doc.setFont("helvetica", "bold");
  doc.setFontSize(32);
  doc.setTextColor(15, 23, 42);
  doc.text(`${opts.score}`, margin + 20, y + 46);
  const scoreWidth = doc.getTextWidth(`${opts.score}`);
  doc.setFontSize(12);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(100, 116, 139);
  doc.text("/ 100", margin + 26 + scoreWidth, y + 46);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.setTextColor(51, 65, 85);
  doc.text(opts.scoreLabel.toUpperCase(), margin + 140, y + 30);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(12);
  doc.text(getScoreLabel(opts.score, opts.scoreKind), margin + 140, y + 48);
  y += 100;

  for (const section of opts.sections) {
    ensureSpace(40);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(12);
    doc.setTextColor(15, 23, 42);
    doc.text(section.title, margin, y);
    y += 6;
    doc.setDrawColor(203, 213, 225);
    doc.setLineWidth(0.5);
    doc.line(margin, y, pageWidth - margin, y);
    y += 16;

    doc.setFont("helvetica", "normal");
    doc.setFontSize(10.5);
    doc.setTextColor(51, 65, 85);

    if (section.items.length === 0) {
      doc.text(section.emptyText ?? "None", margin, y);
      y += 22;
      continue;
    }

    section.items.forEach((item, i) => {
      const prefix = section.numbered ? `${i + 1}.` : "•";
      const lines: string[] = doc.splitTextToSize(item, width - 18);
      ensureSpace(lines.length * 15 + 4);
      doc.text(prefix, margin, y);
      lines.forEach((line) => {
        doc.text(line, margin + 18, y);
        y += 15;
      });
      y += 4;
    });
    y += 12;
  }

  doc.save(`${safeFileName(opts.fileName)}.pdf`);
}
