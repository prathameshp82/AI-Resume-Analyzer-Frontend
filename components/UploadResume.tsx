"use client";

import { useState, useCallback, useRef } from "react";
import { apiFetch, errorMessage } from "@/lib/apiClient";
import type { AnalysisResult, AnalyzeResponse } from "@/lib/types";
import { cn } from "@/lib/cn";
import Icon from "@/components/ui/Icon";
import Spinner from "@/components/ui/Spinner";
import { Alert } from "@/components/ui/Feedback";

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5 MB

interface UploadResumeProps {
  onResult: (result: AnalysisResult, resumeId: number) => void;
}

type Stage = "idle" | "uploading" | "analyzing" | "done";

export default function UploadResume({ onResult }: UploadResumeProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [stage, setStage] = useState<Stage>("idle");
  const [error, setError] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const busy = stage === "uploading" || stage === "analyzing";

  const handleFile = useCallback(
    async (file: File) => {
      setError(null);

      const isPdf = file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf");
      if (!isPdf) {
        setError("Only PDF files are supported. Please export your resume as a PDF.");
        return;
      }
      if (file.size === 0) {
        setError("This file is empty. Please choose a different PDF.");
        return;
      }
      if (file.size > MAX_FILE_SIZE) {
        setError(`File is ${(file.size / 1024 / 1024).toFixed(1)} MB — the maximum size is 5 MB.`);
        return;
      }

      setFileName(file.name);
      setStage("uploading");

      try {
        const formData = new FormData();
        formData.append("file", file);
        const upload = await apiFetch<{ resume_id: number }>("/api/backend/upload", {
          body: formData,
          fallbackError: "Upload failed. Please try again.",
        });

        setStage("analyzing");
        const result = await apiFetch<AnalyzeResponse>("/api/backend/analyze", {
          body: { resume_id: upload.resume_id },
          fallbackError: "Analysis failed. Please try again.",
        });

        setStage("done");
        onResult(
          { score: result.score, missingSkills: result.missing_skills ?? [], suggestions: result.suggestions ?? [] },
          upload.resume_id
        );
      } catch (err) {
        setStage("idle");
        setError(errorMessage(err));
      }
    },
    [onResult]
  );

  const openPicker = () => {
    if (!busy) fileInputRef.current?.click();
  };

  return (
    <div className="w-full">
      <div
        role="button"
        tabIndex={busy ? -1 : 0}
        aria-disabled={busy}
        aria-label="Upload resume PDF. Drop a file here or press Enter to browse."
        onDrop={(e) => {
          e.preventDefault();
          setIsDragging(false);
          const file = e.dataTransfer.files[0];
          if (file && !busy) void handleFile(file);
        }}
        onDragOver={(e) => {
          e.preventDefault();
          if (!busy) setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onClick={openPicker}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            openPicker();
          }
        }}
        className={cn(
          "group relative overflow-hidden rounded-2xl border-2 border-dashed px-6 py-10 text-center transition-all duration-300 focus:outline-none focus-visible:ring-4 focus-visible:ring-indigo-500/20 sm:py-14",
          busy ? "cursor-progress border-indigo-200 bg-indigo-50/40" : "cursor-pointer",
          !busy && isDragging && "scale-[1.01] border-indigo-500 bg-indigo-50",
          !busy && !isDragging && stage === "done" && "border-emerald-300 bg-emerald-50/40 hover:border-emerald-400",
          !busy && !isDragging && stage !== "done" && "border-slate-300 bg-slate-50/50 hover:border-indigo-400 hover:bg-indigo-50/40"
        )}
      >
        {busy ? (
          <div className="flex flex-col items-center gap-5">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-indigo-600 shadow-sm ring-1 ring-indigo-100">
              <Spinner className="h-7 w-7" />
            </div>
            <div>
              <p className="text-sm font-semibold text-slate-900">
                {stage === "uploading" ? "Uploading your resume…" : "AI is analyzing your resume…"}
              </p>
              <p className="mx-auto mt-1 max-w-[260px] truncate text-xs text-slate-500">{fileName}</p>
            </div>
            {/* Step indicator */}
            <ol className="flex items-center gap-2 text-xs font-medium">
              <li className={cn("flex items-center gap-1.5", stage === "uploading" ? "text-indigo-700" : "text-emerald-600")}>
                {stage === "uploading" ? <Spinner className="h-3.5 w-3.5" /> : <Icon name="checkCircle" className="h-4 w-4" strokeWidth={2} />}
                Upload
              </li>
              <li className="h-px w-8 bg-slate-300" aria-hidden="true" />
              <li className={cn("flex items-center gap-1.5", stage === "analyzing" ? "text-indigo-700" : "text-slate-400")}>
                {stage === "analyzing" ? <Spinner className="h-3.5 w-3.5" /> : <span className="h-2 w-2 rounded-full bg-current" />}
                Analyze
              </li>
            </ol>
            <p className="text-xs text-slate-400">This usually takes 10–30 seconds.</p>
          </div>
        ) : (
          <div>
            <div
              className={cn(
                "mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl shadow-sm ring-1 transition-transform duration-300",
                stage === "done" ? "bg-white text-emerald-600 ring-emerald-100" : "bg-white text-indigo-600 ring-slate-200 group-hover:-translate-y-1"
              )}
            >
              <Icon name={stage === "done" ? "checkCircle" : "upload"} className="h-7 w-7" />
            </div>
            <p className="text-sm font-semibold text-slate-900 sm:text-base">
              {stage === "done" ? "Analysis complete — upload another resume" : "Drag & drop your resume here"}
            </p>
            <p className="mt-1 text-sm text-slate-500">
              or <span className="font-semibold text-indigo-600 underline-offset-2 group-hover:underline">browse files</span>
            </p>
            <p className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-xs font-medium text-slate-500 ring-1 ring-slate-200">
              <Icon name="document" className="h-3.5 w-3.5" />
              PDF only · up to 5 MB
            </p>
          </div>
        )}
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept="application/pdf,.pdf"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) void handleFile(file);
          e.target.value = ""; // allow selecting the same file again
        }}
      />

      {error && (
        <Alert tone="error" className="mt-4">
          {error}
        </Alert>
      )}
    </div>
  );
}
