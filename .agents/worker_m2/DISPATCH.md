## 2026-08-26T17:27:33Z
You are a Worker agent for Milestone 2.
Working directory: /home/fayzillo/Desktop/Loyihalar/crm/crm_frontend/.agents/worker_m2
Project root: /home/fayzillo/Desktop/Loyihalar/crm/crm_frontend
Original request location: /home/fayzillo/Desktop/Loyihalar/crm/crm_frontend/.agents/ORIGINAL_REQUEST.md
Project specification: /home/fayzillo/Desktop/Loyihalar/crm/crm_frontend/PROJECT.md

MANDATORY INTEGRITY WARNING:
DO NOT CHEAT. All implementations must be genuine. DO NOT hardcode test results, create dummy/facade implementations, or circumvent the intended task. A auditor will independently verify your work. Integrity violations WILL be detected and your work WILL be rejected.

Your exclusive write ownership files:
- src/app/admin-panel/courses/page.tsx
- src/app/admin-panel/courses/[courseId]/page.tsx
- src/components/modal/CreateCourse.tsx
- src/components/modal/UodateCourseModal.tsx
- src/features/courses/api.ts

Your tasks for Milestone 2 (Kurslar Redesign & Upload GC):
1. In `src/features/courses/api.ts`:
   - Update `create` and `update` functions to accept `{ name: string; price: number; monthlyDuration: number; lessonDuration: number; lessonInWeek: number; published?: boolean; image?: string; }` as plain JSON objects.
   - Use `api.post("/courses/create", body)` and `api.patch("/courses/update-one/" + id, body)` without multipart/FormData.
2. In `src/components/modal/CreateCourse.tsx`:
   - Use `fileService.uploadFile(file)` from `@/lib/fileService` when an image is uploaded.
   - If `Courses.coursesApi.create()` fails in the catch block, immediately trigger `await fileService.deleteFile(uploadedFileName)` for Garbage Collection rollback.
   - Modernize the modal into a beautiful Glassmorphic dialog (`backdrop-blur-md`, `rounded-3xl`, clean inputs, image preview).
3. In `src/components/modal/UodateCourseModal.tsx`:
   - Upload new image via `fileService.uploadFile(file)`.
   - On successful update, if `oldImage` existed and differed, call `fileService.deleteFile(oldImage)` (replacement GC).
   - If update fails, call `fileService.deleteFile(newUploadedFileName)` for rollback.
   - Modernize modal with Glassmorphic styles.
4. In `src/app/admin-panel/courses/page.tsx`:
   - Add Breadcrumbs (`Bosh sahifa > Kurslar`).
   - Add Glassmorphic Hero banner with ambient light glow (`bg-indigo-500/10 blur-3xl`), title, subtitle, and "Yangi kurs qo'shish" button.
   - 4 KPI Cards: (1) Jami Kurslar (Indigo), (2) Faol Kurslar (Emerald), (3) Qoralama Kurslar (Amber), (4) O'rtacha Kurs Narxi (Violet).
   - Glassmorphic filter & search tabs (`all`, `published`, `draft`).
   - Course cards grid with glassmorphism (`backdrop-blur-md bg-white/80 dark:bg-slate-900/80 border border-gray-100 dark:border-slate-800/80`), render image with `fileService.getImageUrl(course.image)`.
   - Full Skeleton loaders (`CourseCardSkeleton`, `KpiSkeleton`).
5. In `src/app/admin-panel/courses/[courseId]/page.tsx`:
   - Add Breadcrumbs (`Bosh sahifa > Kurslar > [Kurs Nomi]`).
   - Add Hero banner with course image (`fileService.getImageUrl(course.image)`), title, badges (price, duration, status), and "Kursni tahrirlash" action.
   - 4 KPI Cards: (1) Biriktirilgan Guruhlar, (2) Jami O'quvchilar, (3) Jalb qilingan Ustozlar, (4) Oylik Daromad Salohiyati.
   - Glassmorphic groups table.
   - Skeleton loading state.
6. Verify with `npx tsc --noEmit` and write your report to /home/fayzillo/Desktop/Loyihalar/crm/crm_frontend/.agents/worker_m2/handoff.md. Report back via send_message.
