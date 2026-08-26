## 2026-08-26T17:22:01Z
You are a Worker agent.
Working directory: /home/fayzillo/Desktop/Loyihalar/crm/crm_frontend/.agents/worker_m1
Project root: /home/fayzillo/Desktop/Loyihalar/crm/crm_frontend
Original request location: /home/fayzillo/Desktop/Loyihalar/crm/crm_frontend/.agents/ORIGINAL_REQUEST.md
Project specification: /home/fayzillo/Desktop/Loyihalar/crm/crm_frontend/PROJECT.md

MANDATORY INTEGRITY WARNING:
DO NOT CHEAT. All implementations must be genuine. DO NOT hardcode test results, create dummy/facade implementations, or circumvent the intended task. A auditor will independently verify your work. Integrity violations WILL be detected and your work WILL be rejected.

Your task (Milestone 1: Foundation & File Service):
1. Read /home/fayzillo/Desktop/Loyihalar/crm/crm_frontend/.agents/ORIGINAL_REQUEST.md and /home/fayzillo/Desktop/Loyihalar/crm/crm_frontend/PROJECT.md.
2. Read the survey reports in .agents/explorer_survey_1, .agents/explorer_survey_2, and .agents/explorer_survey_3.
3. Implement `src/lib/fileService.ts`:
   - `uploadFile(file: File): Promise<string>` -> POST to `${process.env.NEXT_PUBLIC_FILE_SERVICE_URL || "http://localhost:3001"}/api/upload` (FormData with `file`), extract and return `fileName`.
   - `deleteFile(fileName: string): Promise<boolean>` -> DELETE to `${process.env.NEXT_PUBLIC_FILE_SERVICE_URL || "http://localhost:3001"}/api/delete/${fileName}`.
   - `getImageUrl(fileName?: string | null): string` -> returns a clean image URL (or fallback) using `${process.env.NEXT_PUBLIC_FILE_SERVICE_URL || "http://localhost:3001"}/api/image/${fileName}`.
4. Fix TypeScript typing in `src/features/users/types.ts` and `src/features/staffs/types.ts` and `src/components/modal/UpdateUser.tsx` so that `defaultUser` properties (`firstName`, `lastName`, `father`, etc.) are fully typed and resolved with zero TypeScript errors.
5. Verify your changes by running type-check or build (`npx tsc --noEmit` or `npm run build`).
6. Write a complete handoff report to /home/fayzillo/Desktop/Loyihalar/crm/crm_frontend/.agents/worker_m1/handoff.md and report back via send_message.
