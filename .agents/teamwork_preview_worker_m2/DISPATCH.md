## 2026-08-26T18:05:51Z
Worker 2 for Milestone 2: Lesson Details & Attendance UI Redesign.
Target File: `src/app/admin-panel/groupes/[groupid]/lessons/[lessonid]/page.tsx`
Redesign this page completely to match Teacher Profile & Admin Panel design system:
1. Next.js 15 Async Params: `React.use(params)` for `{ groupid: string; lessonid: string }`.
2. Breadcrumbs: Back button (ArrowLeft) + Bosh sahifa > Guruhlar > Guruh nomi > Darslar > Dars nomi/raqami.
3. Glassmorphic Hero Banner: Ambient glow orbs, Title, Status badge, Date/Time (Calendar, Clock), Action buttons.
4. 4 KPI / Statistics Cards (Indigo, Emerald, Rose/Amber, Violet).
5. Glassmorphic Attendance Management Table: Student list, avatar/initials, status switcher (Keldi/Green, Sababli/Amber, Kelmadi/Red), Score/Ball input, Note/Izoh input, responsive mobile/desktop.
6. Skeleton Loading: animate-pulse full layout skeleton.
7. Quality & Build: Zero MUI, pure Tailwind CSS v4, Lucide React, TypeScript 0 errors.
