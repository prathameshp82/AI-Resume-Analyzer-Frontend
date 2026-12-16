/**
 * Shared domain types for data returned by the Django backend (via /api/backend/* proxy routes).
 * Keep these in one place so every component agrees on the API shape.
 */

/** Normalised ATS analysis result used by the UI. */
export interface AnalysisResult {
  score: number;
  missingSkills: string[];
  suggestions: string[];
}

/** Raw response of POST /api/analyze/. */
export interface AnalyzeResponse {
  score: number;
  missing_skills: string[];
  suggestions: string[];
}

/** Item of GET /api/history/ (uploaded + analysed resumes). */
export interface ResumeHistoryItem {
  id: number;
  score: number | null;
  created_at: string;
}

/** Response of POST /api/job-match/. */
export interface JobMatchData {
  match_score: number;
  missing_keywords: string[];
  recommendations: string[];
}

/** Item of GET /api/job-match/history/. */
export interface JobMatchHistoryItem {
  id: number;
  score: number | null;
  resume_id: number;
  created_at: string;
}

/** Response of GET /api/job-match/dashboard/. */
export interface JobMatchDashboardData {
  total_matches: number;
  average_score: number;
  best_score: number;
  trend: { created_at: string; match_score: number }[];
}

/** Item of GET /api/resume/optimized/history/. */
export interface OptimizedItem {
  id: number;
  job_description: string;
  optimized_text: string;
  created_at: string;
}

/** Response of POST /api/resume/optimize/. */
export interface OptimizeResult {
  original_resume: string;
  optimized_resume: string;
  optimized_id: number;
}
