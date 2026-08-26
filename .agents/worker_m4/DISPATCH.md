## 2026-08-26T17:27:33Z
You are a Worker agent for Milestone 4.
Working directory: /home/fayzillo/Desktop/Loyihalar/crm/crm_frontend/.agents/worker_m4
Project root: /home/fayzillo/Desktop/Loyihalar/crm/crm_frontend
Original request location: /home/fayzillo/Desktop/Loyihalar/crm/crm_frontend/.agents/ORIGINAL_REQUEST.md
Project specification: /home/fayzillo/Desktop/Loyihalar/crm/crm_frontend/PROJECT.md

MANDATORY INTEGRITY WARNING:
DO NOT CHEAT. All implementations must be genuine. DO NOT hardcode test results, create dummy/facade implementations, or circumvent the intended task. A auditor will independently verify your work. Integrity violations WILL be detected and your work WILL be rejected.

Your exclusive write ownership files:
- src/app/admin-panel/groupes/page.tsx
- src/app/admin-panel/groupes/[groupid]/page.tsx
- src/app/admin-panel/groupes/[groupid]/lessons/page.tsx
- src/app/admin-panel/groupes/[groupid]/lessons/[lessonid]/page.tsx
- src/components/modal/CreateGroup.tsx
- src/components/modal/CreateLesson.tsx
- src/components/modal/CreateAttendence.tsx

Your tasks for Milestone 4 (Guruhlar Redesign):
1. In `src/app/admin-panel/groupes/page.tsx`:
   - Add Breadcrumbs (`Bosh sahifa > Guruhlar`).
   - Add Glassmorphic Hero banner with ambient light and "Yangi guruh" button.
   - 4 KPI Cards: (1) Jami Guruhlar (Indigo), (2) Faol Guruhlar (Emerald), (3) Jami O'quvchilar (Violet), (4) Rejalashtirilgan Darslar (Amber).
   - Glassmorphism search & status filter tabs.
   - Glassmorphic table with teacher avatar (`fileService.getImageUrl`), room, schedule, students count, status badge, and mobile cards view.
   - Full Skeleton loading state.
2. In `src/app/admin-panel/groupes/[groupid]/page.tsx`:
   - Redesign from narrow box into a full 2-Column Glassmorphic Workspace:
     - Breadcrumbs (`Bosh sahifa > Guruhlar > [Guruh Nomi]`).
     - Hero banner: Group name, Course name, Teacher badge, Room badge, Start date, Status, Quick Actions.
     - 4 KPI Cards: (1) O'quvchilar soni, (2) Darslar soni, (3) To'lovlar soni, (4) Kurs narxi.
     - Left column: Guruh ma'lumotlari, O'qituvchi bilan aloqa, Xona raqami, Oylik grafik.
     - Right column: Darslar jadvali va Talabalar ro'yxati tablari, "Dars qo'shish" va "Talaba biriktirish" tugmalari.
     - Full Skeleton loading state.
3. In `lessons/page.tsx` & `[lessonid]/page.tsx`:
   - Add Breadcrumbs, Glassmorphic attendance matrix, attendance summary stats.
4. In `CreateGroup.tsx`, `CreateLesson.tsx`, `CreateAttendence.tsx`:
   - Modernize modals into Glassmorphic dialogs.
5. Verify with `npx tsc --noEmit` and write your report to /home/fayzillo/Desktop/Loyihalar/crm/crm_frontend/.agents/worker_m4/handoff.md. Report back via send_message.
