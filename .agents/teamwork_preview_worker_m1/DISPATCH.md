## 2026-08-26T18:00:33Z
Worker 1 for Milestone 1 (Core Types & GC Unification).
Working directory: /home/fayzillo/Desktop/Loyihalar/crm/crm_frontend/.agents/teamwork_preview_worker_m1
Project Root: /home/fayzillo/Desktop/Loyihalar/crm/crm_frontend
Original Request: /home/fayzillo/Desktop/Loyihalar/crm/crm_frontend/.agents/ORIGINAL_REQUEST.md
Scope Document: /home/fayzillo/Desktop/Loyihalar/crm/crm_frontend/PROJECT.md
Survey Reports:
- /home/fayzillo/Desktop/Loyihalar/crm/crm_frontend/.agents/teamwork_preview_explorer_survey_3/handoff.md
- /home/fayzillo/Desktop/Loyihalar/crm/crm_frontend/.agents/teamwork_preview_explorer_survey_1/handoff.md

YOUR ASSIGNED SCOPE & WRITE OWNERSHIP:
1. `src/features/groupes/types.ts`:
   Update `Group` type definition replacing literal values (e.g. `studentCount: 0`, `lessonCount: 1`, `paymentCount: 0`, etc.) with generic types (`number`, `string`, `boolean`).
2. `src/features/roms/types.ts`:
   Update `Room` type definition replacing literal values (e.g. `isOpen: true`, literal string IDs) with generic types (`string`, `number`, `boolean`).
3. `src/app/admin-panel/teachers/[teacherId]/page.tsx`:
   Replace direct `fetch` upload/delete calls in avatar update/delete handlers with `fileService.ts` (`uploadFile`, `deleteFile`). Add Replacement GC (delete old avatar when new avatar is successfully uploaded).
4. Run `npx tsc --noEmit` and verify TypeScript compiles without type errors.
