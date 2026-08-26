# DISPATCH — 2026-08-26T15:55:00Z

## Assignment
You are the Implementation Worker for the Teacher Profile page (/admin-panel/teachers/[teacherId]).
Workspace: /home/fayzillo/Desktop/Loyihalar/crm/crm_frontend

Implement all 3 requirements (R1, R2, R3) in `src/app/admin-panel/teachers/[teacherId]/page.tsx` (and any necessary subcomponents):

1. **R1: Dedicated Avatar Update Feature**:
   - Interactive Avatar container with hover overlay (`bg-black/50` + `Camera` icon + "Rasmni o'zgartirish" label), floating camera action badge, explicit "Update Avatar" / "Rasm yuklash" button.
   - Hidden `<input type="file" accept="image/png,image/jpeg,image/webp,image/jpg" />` triggered by avatar click, upload button, and drag-and-drop.
   - Client-side validation: PNG, JPG, JPEG, WEBP; max 5MB.
   - Optimistic preview: instant display via `URL.createObjectURL(file)`.
   - Loading state: spinner overlay over avatar, disabled interactions during upload.
   - Direct upload execution:
     1) `fetch("http://localhost:3001/api/upload", { method: "POST", body: formData })`
     2) Update CRM user via `Users.usersApi.update(teacher.user.id, { image: fileName })`
     3) Reactive state update in local teacher state & Zustand `useAllFetchedData` without page reload.
     4) On error: `DELETE http://localhost:3001/api/delete/${fileName}`, revert preview, user error message.
   - Fallback avatar: stylish gradient initials avatar ("FL", etc.) when image is missing or errors.

2. **R2: UI/UX Enrichment & Modern Layout**:
   - Navigation: Back button (`ArrowLeft` + `router.back()`) and Breadcrumbs.
   - Hero Profile Banner: 128x128 avatar, status badge, full name, role badge, quick contact, action buttons.
   - 4-card KPI Stat Cards: Groups count, Total students count, Courses count, Lessons count.
   - 2-Column Content Grid:
     - Left (1/3): Personal info card with copy email, tel link, birthday, father name, teacher ID, created date.
     - Right (2/3): Assigned groups list card & Lessons/schedule list card.
   - Modern styling: Tailwind CSS v4, dark/light theme, rounded-2xl cards, soft shadows.
   - Initial load handling: automatic `fetchAll()` trigger if store is empty on direct URL access + skeleton loader.

3. **R3: Build & Verification**:
   - Zero type/build errors (`npx tsc --noEmit` / `npm run build`).
   - Handoff report and send_message notification.
