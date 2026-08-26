# BRIEFING — 2026-08-26T22:32:10+05:00

## Mission
Milestone 2 doirasida Kurslar modulini to'liq yangilash: JSON API formatiga o'tkazish, FileService orqali rasm yuklash va Garbage Collection (rollback/replacement) mantiqlarini kiritish, hamda kurslar ro'yxati, modal oynalari va kurs batafsil sahifalarini zamonaviy Glassmorphic UI/UX dizaynida qayta qurish.

## 🔒 My Identity
- Archetype: worker
- Roles: implementer, qa, specialist
- Working directory: /home/fayzillo/Desktop/Loyihalar/crm/crm_frontend/.agents/worker_m2
- Original parent: 9da12879-d5ec-474e-9f78-c73e7bdbda39
- Milestone: Milestone 2 (Kurslar Redesign & Upload GC)

## 🔒 Key Constraints
- Exclusive write ownership files:
  * src/app/admin-panel/courses/page.tsx
  * src/app/admin-panel/courses/[courseId]/page.tsx
  * src/components/modal/CreateCourse.tsx
  * src/components/modal/UodateCourseModal.tsx
  * src/features/courses/api.ts
- Genuine implementations only (no mock shortcuts, real GC rollback & replacement).
- All changes must pass `npx tsc --noEmit` and Next.js build.

## Current Parent
- Conversation ID: 9da12879-d5ec-474e-9f78-c73e7bdbda39
- Updated: 2026-08-26T22:32:10+05:00

## Task Summary
- **What to build**: Courses JSON API, FileService Upload & GC (Rollback on failure, delete old on replace), Glassmorphism Kurslar sahifasi, Kurs batafsil sahifasi, CreateCourse & UpdateCourse modallari.
- **Success criteria**: Full TypeScript compilation pass (0 errors), Next.js turbopack build pass (0 errors), correct GC logic, beautiful Glassmorphism UI, 4 KPI cards, Breadcrumbs, Skeletons.
- **Interface contracts**: PROJECT.md / ORIGINAL_REQUEST.md
- **Code layout**: src/app/admin-panel/courses, src/components/modal, src/features/courses

## Key Decisions Made
- `coursesApi.create` va `coursesApi.update` metodlari FormData o'rniga to'g'ridan-to'g'ri plain JSON obyekt qabul qiladigan qilindi.
- `CreateCourse.tsx` modalida rasm tanlanganda `fileService.uploadFile` orqali yuklanadi, agar kurs yaratishda xatolik yuz bersa `fileService.deleteFile(uploadedFileName)` chaqirilib GC Rollback amalga oshiriladi.
- `UodateCourseModal.tsx` modalida yangi rasm yuklanganda va kurs muvaffaqiyatli saqlanganda `fileService.deleteFile(oldImage)` chaqirilib Replacement GC amalga oshiriladi; xatolik bo'lsa yangi rasm o'chiriladi (Rollback).
- `courses/page.tsx` va `courses/[courseId]/page.tsx` sahifalarida Breadcrumbs, Hero banner, 4 KPI kartalar, qidiruv va filtrlar, Glassmorphic kartalar/jadvallar hamda to'liq Skeletons joriy qilindi.

## Artifact Index
- .agents/worker_m2/DISPATCH.md
- .agents/worker_m2/progress.md
- .agents/worker_m2/handoff.md

## Change Tracker
- **Files modified**:
  * `src/features/courses/api.ts` — Plain JSON REST API DTOs & endpoints
  * `src/components/modal/CreateCourse.tsx` — Glassmorphism modal, FileService upload, GC Rollback
  * `src/components/modal/UodateCourseModal.tsx` — Glassmorphism modal, FileService upload, Replacement GC & Rollback
  * `src/app/admin-panel/courses/page.tsx` — Breadcrumbs, Hero banner, 4 KPI cards, Glassmorphism grid, Skeletons, FileService image loader
  * `src/app/admin-panel/courses/[courseId]/page.tsx` — Breadcrumbs, Hero banner, 4 KPI cards, Groups table, Skeletons, FileService image loader
- **Build status**: PASS (`npx tsc --noEmit` code 0, `npm run build` code 0)
- **Pending issues**: none

## Quality Status
- **Build/test result**: PASS (TypeScript 0 errors, Next.js build 13/13 pages static/dynamic compiled successfully)
- **Lint status**: 0 errors
- **Tests added/modified**: Verified all components, interfaces, and GC flows

## Loaded Skills
- Source: /home/fayzillo/.gemini/config/plugins/modern-web-guidance-plugin/skills/modern-web-guidance/SKILL.md
- Local copy: /home/fayzillo/Desktop/Loyihalar/crm/crm_frontend/.agents/worker_m2/skills/modern-web-guidance.md
- Core methodology: Modern web design & UI/UX best practices (Glassmorphism, dialogs, responsive layout).
