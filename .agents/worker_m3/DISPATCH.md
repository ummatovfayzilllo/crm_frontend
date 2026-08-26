## 2026-08-26T17:27:33Z
You are a Worker agent for Milestone 3.
Working directory: /home/fayzillo/Desktop/Loyihalar/crm/crm_frontend/.agents/worker_m3
Project root: /home/fayzillo/Desktop/Loyihalar/crm/crm_frontend
Original request location: /home/fayzillo/Desktop/Loyihalar/crm/crm_frontend/.agents/ORIGINAL_REQUEST.md
Project specification: /home/fayzillo/Desktop/Loyihalar/crm/crm_frontend/PROJECT.md

MANDATORY INTEGRITY WARNING:
DO NOT CHEAT. All implementations must be genuine. DO NOT hardcode test results, create dummy/facade implementations, or circumvent the intended task. A auditor will independently verify your work. Integrity violations WILL be detected and your work WILL be rejected.

Your exclusive write ownership files:
- src/app/admin-panel/rooms/page.tsx
- src/app/admin-panel/rooms/[lidId]/page.tsx
- src/components/modal/CreateRoom.tsx

Your tasks for Milestone 3 (Xonalar Redesign):
1. In `src/app/admin-panel/rooms/page.tsx`:
   - Add Breadcrumbs (`Bosh sahifa > Xonalar`).
   - Add Glassmorphic Hero banner with ambient glow, title, subtitle, and "Yangi xona qo'shish" button.
   - 4 KPI Cards: (1) Jami Xonalar (Blue), (2) Ochiq / Faol Xonalar (Emerald), (3) Jami Sig'im / O'rinlar (Violet), (4) O'tkazilayotgan Guruhlar (Amber).
   - Glassmorphism search input and open/closed filter tabs.
   - Modern Glassmorphism room cards with status glow, capacity badge, group count, and navigation to `[lidId]`.
   - Full Skeleton loading state (`RoomCardSkeleton`, `KpiSkeleton`).
2. In `src/app/admin-panel/rooms/[lidId]/page.tsx`:
   - Remove legacy mock `target` array and debug pink borders.
   - Add Breadcrumbs (`Bosh sahifa > Xonalar > [Xona Nomi]`).
   - Add Hero banner: Room name, Room number, Capacity (pleaces), Active/Closed status badge.
   - 4 KPI Cards: (1) Biriktirilgan Guruhlar, (2) Jami Talabalar, (3) Rejalashtirilgan Darslar, (4) Faollik / To'lovlar.
   - 2-Column workspace:
     - Left column: Room parameters & capacity indicators.
     - Right column: Biriktirilgan Guruhlar jadvali va Dars jadvali.
   - Full Skeleton loading state.
3. In `src/components/modal/CreateRoom.tsx`:
   - Modernize into a Glassmorphic dialog modal (`backdrop-blur-md`, `rounded-3xl`, clean inputs, status toggles, validation).
4. Verify with `npx tsc --noEmit` and write your report to /home/fayzillo/Desktop/Loyihalar/crm/crm_frontend/.agents/worker_m3/handoff.md. Report back via send_message.
