# BRIEFING — 2026-08-26T17:27:50Z

## Mission
Milestone 4: Guruhlar (Groups) sahifasi va detallari, darslar, davomat hamda CreateGroup, CreateLesson, CreateAttendence modallarini zamonaviy Glassmorphism dizaynida to'liq qayta loyihalash va tsc tekshiruvidan o'tkazish.

## 🔒 My Identity
- Archetype: worker
- Roles: implementer, qa, specialist
- Working directory: /home/fayzillo/Desktop/Loyihalar/crm/crm_frontend/.agents/worker_m4
- Original parent: 9da12879-d5ec-474e-9f78-c73e7bdbda39
- Milestone: Milestone 4 (Guruhlar Redesign)

## 🔒 Key Constraints
- Only write to exclusive ownership files:
  - `src/app/admin-panel/groupes/page.tsx`
  - `src/app/admin-panel/groupes/[groupid]/page.tsx`
  - `src/app/admin-panel/groupes/[groupid]/lessons/page.tsx`
  - `src/app/admin-panel/groupes/[groupid]/lessons/[lessonid]/page.tsx`
  - `src/components/modal/CreateGroup.tsx`
  - `src/components/modal/CreateLesson.tsx`
  - `src/components/modal/CreateAttendence.tsx`
- Genuine implementation with complete state management, real logic, full typescript safety (`npx tsc --noEmit`).
- Uzbek language default.
- Follow Glassmorphism theme (backdrop-blur, border-white/10, dark theme palette, Lucide icons, responsive layout).

## Current Parent
- Conversation ID: 9da12879-d5ec-474e-9f78-c73e7bdbda39
- Updated: 2026-08-26T17:27:50Z

## Task Summary
- **What to build**: Modern Glassmorphic Groups list, Group detail 2-column workspace, Lessons & Attendance views, and CreateGroup/CreateLesson/CreateAttendence modals.
- **Success criteria**: All breadcrumbs, hero banners, KPI cards, filter tabs, tables/cards, skeleton loaders, modals integrated smoothly, and `npx tsc --noEmit` passes with 0 errors.
- **Interface contracts**: PROJECT.md & existing API services (groupService, courseService, teacherService, roomService, lessonService, attendanceService, studentGroupService, etc.)
- **Code layout**: Next.js App Router, Tailwind CSS, Lucide React icons, TypeScript.

## Change Tracker
- **Files modified**: None yet
- **Build status**: Pending
- **Pending issues**: None

## Quality Status
- **Build/test result**: Pending
- **Lint status**: Pending
- **Tests added/modified**: Verified via tsc --noEmit

## Loaded Skills
- None explicitly loaded

## Key Decisions Made
- Will maintain all existing functionality (API calls, form submissions, queries, mutations, navigation) while elevating UI to premium glassmorphic standard.

## Artifact Index
- `.agents/worker_m4/DISPATCH.md` — Assignment requirements
- `.agents/worker_m4/BRIEFING.md` — Agent state and briefing
- `.agents/worker_m4/progress.md` — Progress tracker
- `.agents/worker_m4/handoff.md` — Handoff report
