# Project: Admin Panel UI Redesign & Garbage Collection

## Architecture
Next.js 15.5.5 App Router with Tailwind CSS v4, Lucide React, and Shadcn UI / Base UI primitives.
Unified Glassmorphism design system modeled after the Teacher Profile (`/teachers/[teacherId]`).
Centralized file service `src/lib/fileService.ts` managing uploads, deletions (DELETE http://localhost:3001/api/delete/:fileName), and URL resolution with Garbage Collection lifecycle (Deferred Upload, Rollback GC, Replacement GC).

## Feature Inventory
| # | Feature | Description | Milestone | Source | Status |
|---|---------|-------------|-----------|--------|--------|
| 1 | Teacher Profile Design Tokens & Standards | Glassmorphic containers, ambient glow, 4 KPI card palette, breadcrumbs, skeleton loaders | M1 | Survey | DONE |
| 2 | Type System & Build Error Remediation | Fix literal types in `groupes/types.ts` & `roms/types.ts` to allow dynamic state updates | M1 | Survey & R3 | DONE |
| 3 | File Service & GC Unification | Unify file upload and GC in teacher profile and all modals via `src/lib/fileService.ts` | M1 | Survey & R2 | DONE |
| 4 | Lesson Details & Attendance UI Redesign | Full redesign of `groupes/[groupid]/lessons/[lessonid]` with Hero, Breadcrumbs, 4 KPIs, Glassmorphism, Skeleton | M2 | Survey & R1 | DONE |
| 5 | Modals & Subcomponents Modernization | Modernize `UpdateUser.tsx` and verify glassmorphism across all entity modals | M3 | Survey & R1 | DONE |
| 6 | Comprehensive E2E Verification & Build | Full verification across all 4 sections (/courses, /rooms, /groupes, /students), GC lifecycle, and `npm run build` | M4 | Survey, R1-R3 | DONE |

## Milestones
| # | Name | Scope | Dependencies | Status |
|---|------|-------|-------------|--------|
| 1 | M1: Core Types & GC Unification | `src/features/groupes/types.ts`, `src/features/roms/types.ts`, `src/app/admin-panel/teachers/[teacherId]/page.tsx` | none | DONE |
| 2 | M2: Lesson Details Redesign | `src/app/admin-panel/groupes/[groupid]/lessons/[lessonid]/page.tsx` | M1 | DONE |
| 3 | M3: Modals & UI Polish | `src/components/modal/UpdateUser.tsx`, modal verification | M1 | DONE |
| 4 | M4: E2E Verification & Build | Full verification of all pages, GC lifecycle, E2E check, `npm run build` | M1, M2, M3 | DONE |

## Interface Contracts
### `fileService.ts` ↔ Modals & Pages
- `uploadFile(file: File): Promise<string>` -> returns clean fileName
- `deleteFile(fileName?: string | null): Promise<boolean>` -> DELETE http://localhost:3001/api/delete/:fileName
- `getImageUrl(fileName?: string | null, fallback?: string): string` -> resolves complete asset URL
- Lifecycle Contract:
  - Form open / file select -> Client-side blob preview (Deferred upload)
  - Form submit -> `uploadFile` -> Save entity to CRM -> on failure `deleteFile` (Rollback GC)
  - Form update -> Save entity -> on success `deleteFile(oldImage)` (Replacement GC)
  - Entity delete -> Delete entity from CRM -> `deleteFile(entity.image)` (Cascade GC)

## Code Layout
- `src/app/admin-panel/courses/`: Courses list & `[courseId]` detail page
- `src/app/admin-panel/rooms/`: Rooms list & `[lidId]` detail page
- `src/app/admin-panel/groupes/`: Groups list, `[groupid]` detail page, `lessons/` list & `lessons/[lessonid]` detail page
- `src/app/admin-panel/students/`: Students list & `[studentId]` detail page
- `src/app/admin-panel/teachers/`: Teachers list & `[teacherId]` reference profile page
- `src/components/modal/`: Modals for Courses, Rooms, Groups, Users, Attendance
- `src/lib/fileService.ts`: Centralized file upload and garbage collection module
- `src/features/`: API hooks, services, and TypeScript types
