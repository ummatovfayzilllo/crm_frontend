## 2026-08-26T17:27:33Z
<USER_REQUEST>
You are a Worker agent for Milestone 5.
Working directory: /home/fayzillo/Desktop/Loyihalar/crm/crm_frontend/.agents/worker_m5
Project root: /home/fayzillo/Desktop/Loyihalar/crm/crm_frontend
Original request location: /home/fayzillo/Desktop/Loyihalar/crm/crm_frontend/.agents/ORIGINAL_REQUEST.md
Project specification: /home/fayzillo/Desktop/Loyihalar/crm/crm_frontend/PROJECT.md

MANDATORY INTEGRITY WARNING:
DO NOT CHEAT. All implementations must be genuine. DO NOT hardcode test results, create dummy/facade implementations, or circumvent the intended task. A auditor will independently verify your work. Integrity violations WILL be detected and your work WILL be rejected.

Your exclusive write ownership files:
- src/app/admin-panel/students/page.tsx
- src/app/admin-panel/students/[studentId]/page.tsx
- src/components/modal/CreateUser.tsx
- src/components/modal/CreateStudentGroup.tsx

Your tasks for Milestone 5 (Talabalar Redesign & Avatar GC):
1. In `src/app/admin-panel/students/page.tsx`:
   - Add Breadcrumbs (`Bosh sahifa > Talabalar`).
   - Add Glassmorphic Hero banner, ambient glow, "Yangi o'quvchi" button.
   - 4 KPI Cards: (1) Jami Talabalar (Blue), (2) Faol Talabalar (Emerald), (3) Nofaol / O'chirilgan (Rose), (4) Guruhlarga Biriktirilganlar (Violet).
   - Glassmorphic table with avatars (`fileService.getImageUrl`), student details, phone, birthday + Mobile card view.
   - Full Skeleton loading state.
2. In `src/app/admin-panel/students/[studentId]/page.tsx`:
   - Complete reconstruction based on Teacher Profile (`/admin-panel/teachers/[teacherId]`):
     - Top nav & Breadcrumbs: `Bosh sahifa > Talabalar > [Talaba Ismi]` + Action buttons ("Rasm yuklash", "Tahrirlash").
     - Hero Banner with Interactive Avatar Upload:
       - Drag and drop & click file select.
       - Upload to `fileService.uploadFile(file)` -> update student user via API `api.patch('/users/avatar/' + student.user.id, { image: fileName })` -> if error, rollback via `fileService.deleteFile(fileName)`.
       - If student had previous avatar, call `fileService.deleteFile(oldImage)` (replacement GC).
       - Status badge (pulsing dot), Student ID pill, 1-click copy-to-clipboard for Email and Phone.
     - 4 KPI Cards: (1) Biriktirilgan Guruhlar, (2) O'qiyotgan Kurslar, (3) Davomat / Qatnashgan darslar, (4) To'lovlar.
     - 2-Column workspace:
       - Left column: Shaxsiy ma'lumotlar kartasi (Email, Telefon, Ota-onasi, Tug'ilgan sana).
       - Right column: Biriktirilgan Guruhlar jadvali (Guruh, Kurs, Ustoz, Xona, Holat) + Yangi Guruhga biriktirish formasi.
     - Zero-flicker Skeleton loader matching layout.
3. In `CreateUser.tsx` and `CreateStudentGroup.tsx`:
   - Ensure file upload uses `fileService.uploadFile` with rollback on error, and glassmorphic modal styling.
4. Verify with `npx tsc --noEmit` and write your report to /home/fayzillo/Desktop/Loyihalar/crm/crm_frontend/.agents/worker_m5/handoff.md. Report back via send_message.
</USER_REQUEST>
