# Handoff Report — Explorer Survey 1

## 1. Observation
- **Teacher Profile Page (`src/app/admin-panel/teachers/[teacherId]/page.tsx`)**:
  - *Lines 378–426*: Top navigation and Breadcrumbs pattern with `<button onClick={() => router.back()}>` and `<Link href="/admin-panel">Bosh sahifa</Link> / <Link href="/admin-panel/teachers">O'qituvchilar</Link> / <span className="font-semibold">{teacher.user?.fullName}</span>`, plus top-right action buttons.
  - *Lines 428–558*: Hero profile banner card with `rounded-3xl bg-white dark:bg-slate-900/90 border border-gray-100 dark:border-slate-800 shadow-xl p-6 sm:p-8 backdrop-blur-md`, subtle ambient gradient blurs (`bg-indigo-500/10 dark:bg-indigo-500/5 blur-3xl`), interactive avatar upload area (drag-and-drop, camera hover overlay, loading spinner, floating camera badge), status badge (`bg-emerald-50 text-emerald-700` with animated pulsing dot), role badge, ID badge, and contact pills with 1-click copy-to-clipboard.
  - *Lines 560–634*: 4 KPI metric cards in a 4-column responsive grid (`grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4`) with Indigo (`bg-indigo-50 text-indigo-600`), Blue (`bg-blue-50 text-blue-600`), Violet (`bg-violet-50 text-violet-600`), and Amber (`bg-amber-50 text-amber-600`) themes.
  - *Lines 635–903*: 2-column workspace layout (`grid-cols-1 lg:grid-cols-3 gap-6`):
    - Left column (1/3): Shaxsiy ma'lumotlar kartasi (`rounded-3xl bg-white dark:bg-slate-900/80 p-6`).
    - Right column (2/3): Biriktirilgan Guruhlar va Dars Mashg'ulotlari jadvallari.
  - *Lines 323–340*: Full skeleton loading layout with `animate-pulse` mirroring the breadcrumbs, hero banner, 4 KPI cards, and 2-column layout.
  - *Lines 154–241*: File upload handler directly posting to `http://localhost:3001/api/upload` and handling garbage collection / rollback via `DELETE http://localhost:3001/api/delete/${uploadedFileName}` upon CRM update failure.
- **Current Target Pages State**:
  - `src/app/admin-panel/courses/page.tsx` has 3 stat cards, no standard breadcrumbs, and `CreateCourse.tsx` is an off-canvas drawer.
  - `src/app/admin-panel/courses/[courseId]/page.tsx` has a basic blue header, raw table, no 4 KPI cards, no hero banner.
  - `src/app/admin-panel/rooms/page.tsx` and `[lidId]/page.tsx` lack top 4 KPI summary cards; the detail page uses hardcoded fallback data and pink test borders.
  - `src/app/admin-panel/groupes/page.tsx` and `[groupid]/page.tsx` detail page is a single `max-w-md` card without student/lesson tables.
  - `src/app/admin-panel/students/page.tsx` and `[studentId]/page.tsx` detail page is a basic centered box without interactive direct avatar upload or 4-KPI grid.

## 2. Logic Chain
1. *Observation 1 (Teacher Profile)* proves that the reference standard is completely established with 7 architectural pillars: Glassmorphism (`backdrop-blur-md`, `border-gray-100 dark:border-slate-800`), Breadcrumbs navigation, Hero Banner with interactive Avatar, 4-KPI Metric Grid, 2-Column workspace, zero-flicker Skeleton loading, and Direct File Upload + Rollback.
2. *Observation 2 (Target Pages)* proves that Kurslar, Xonalar, Guruhlar, and Talabalar pages deviate from this standard in various degrees (lacking breadcrumbs, missing 4th KPI card, lacking hero banners on detail pages, missing full skeleton UI, or missing direct file upload with garbage collection).
3. Therefore, by systematizing the exact JSX templates and Tailwind utility combinations into a structured design specification (`report.md`), the implementation agents can systematically refactor and upgrade all target pages to match the Teacher Profile standard identically.

## 3. Caveats
- Backend file service is located at `http://localhost:3001` and CRM API is at `http://localhost:15976/api`. When running in different environments, these URLs may depend on environment variables (`process.env.NEXT_PUBLIC_FILE_SERVICE_URL` / `NEXT_PUBLIC_API_URL`).
- No other caveats.

## 4. Conclusion
The comprehensive design survey, pattern extraction, and implementation specifications are fully completed and documented in `/home/fayzillo/Desktop/Loyihalar/crm/crm_frontend/.agents/explorer_survey_1/report.md`. The blueprint defines exact classes, layout proportions, interaction states, and data models ready for executor agents to implement across Kurslar, Xonalar, Guruhlar, and Talabalar pages.

## 5. Verification Method
- Review `/home/fayzillo/Desktop/Loyihalar/crm/crm_frontend/.agents/explorer_survey_1/report.md` for complete design specifications.
- Inspect `src/app/admin-panel/teachers/[teacherId]/page.tsx` to verify that all documented styles and code snippets match the codebase verbatim.
- Run `npm run build` from `/home/fayzillo/Desktop/Loyihalar/crm/crm_frontend` to verify TypeScript and lint compliance across the project.
