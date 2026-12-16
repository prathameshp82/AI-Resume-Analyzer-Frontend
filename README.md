# ResumeAI — AI Resume Analyzer (Frontend)

ResumeAI analyses a resume the way an Applicant Tracking System (ATS) does, compares it with job descriptions, and uses AI to improve and tailor it. This repository is the **Next.js frontend**. It talks to a separate **Django REST backend** through server-side proxy routes.

## Features

| Module | What it does |
| --- | --- |
| **Authentication** | Sign up, sign in and sign out. JWT access and refresh tokens are stored in httpOnly cookies. An expired access token is refreshed automatically. Form validation and a password-strength meter are included. |
| **Overview dashboard** | KPI cards, an ATS score trend chart, the score distribution, a recent-activity timeline that merges all histories, and quick actions. |
| **Resume Analysis** | Upload a PDF (drag and drop, up to 5 MB) to get an ATS score, missing skills and suggestions. Also includes a history table with search, filter, sort and pagination, CSV export, and a PDF report. |
| **Job Match** | Shows a match score, missing keywords and recommendations for a job description. Includes an insights dashboard, a trend chart and a history table with CSV export. |
| **Improve Resume** | AI rewrites the summary and experience and adds relevant skills. Results can be viewed as key changes or as the full resume, and copied or downloaded as PDF or TXT. |
| **Optimize Resume** | Generates an ATS-friendly tailored resume and shows it side by side with the original. The result can be edited inline and downloaded as an ATS PDF or TXT. A searchable history includes a preview. |
| **Active resume** | Pick which uploaded resume the AI tools use. The choice is remembered across page reloads. |

## Tech stack

- **Next.js 16** (App Router, Turbopack), **React 19**, **TypeScript**
- **Tailwind CSS 4** for styling
- **Recharts** for charts, **jsPDF** for PDF export
- Backend: **Django REST Framework** with SimpleJWT (separate repository)

## Architecture

```
Browser ──► Next.js route handlers (/api/auth/*, /api/backend/*) ──► Django REST API
             │  • reads JWT from httpOnly cookies
             │  • adds Authorization: Bearer <token>
             │  • on 401: refreshes the token once via /api/token/refresh/ and retries
             │  • converts backend errors into user-friendly messages
```

Tokens never reach client-side JavaScript. `proxy.ts` (Next.js route protection) redirects signed-out users from `/dashboard` to `/login?next=…`.

## Folder structure

```
app/
  page.tsx                Landing page
  login/, signup/         Auth pages
  dashboard/page.tsx      Dashboard shell (sidebar, tabs synced to ?tab=)
  api/auth/*              Login / register / logout / session (cookie handling)
  api/backend/*           Authenticated proxy routes to the Django API
  error.tsx, not-found.tsx
components/
  ui/                     Reusable primitives: Button, Card, Field, Modal/ConfirmDialog,
                          Toast, DataTable, Score (ring/badge/bar), Feedback (Alert,
                          EmptyState, Skeleton), Icon, Spinner
  dashboard/              DashboardContext (shared data + active resume), Overview,
                          Analysis and Job Match sections, StatCard, ScoreTrendChart
  UploadResume, ResultCard, JobMatch*, ImproveResume, OptimizeResume, OptimizedHistory,
  ResumePreview, Navbar, AuthShell, HeroActions
lib/
  apiClient.ts            Browser fetch wrapper (errors, 401 → login redirect)
  backendProxy.ts         Server proxy with token refresh
  backendApi.ts           Backend URL + cookie options
  types.ts                Shared API types
  score.ts, format.ts     Score bands and date helpers
utils/
  auth.ts                 Client auth helpers
  reportExport.ts         CSV + PDF report generation
  resumeDownload.ts       ATS resume PDF/TXT download
  clipboard.ts
```

## Getting started

1. Install dependencies:

   ```bash
   npm install
   ```

2. Create `.env.local`:

   ```bash
   BACKEND_API_URL=http://127.0.0.1:8000   # Django backend (must be HTTPS in production)
   ```

3. Run:

   ```bash
   npm run dev      # http://localhost:3000
   npm run build    # production build
   npm run lint
   ```

## Backend endpoints used

`POST /api/token/`, `POST /api/token/refresh/`, `POST /api/users/register/`, `POST /api/upload/`, `POST /api/analyze/`, `GET /api/history/`, `POST /api/job-match/`, `GET /api/job-match/history/`, `GET /api/job-match/dashboard/`, `POST /api/resume/improve/`, `POST /api/resume/optimize/`, `GET /api/resume/optimized/history/`

## Legacy code

`lib/auth.ts` (NextAuth Google), `lib/ai.ts`, `lib/db.ts`, `models/Resume.ts`, `utils/parsePdf.ts`, `app/api/analyze` and `app/api/history` belong to an earlier MongoDB-based prototype. The current UI does not use them. They are kept for reference.
