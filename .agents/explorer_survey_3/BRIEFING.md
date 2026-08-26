# BRIEFING — 2026-08-26T22:21:20+05:00

## Mission
Investigate all file upload and deletion/garbage collection mechanisms across the frontend for Telegram DB Sync compatibility.

## 🔒 My Identity
- Archetype: explorer
- Roles: investigation, synthesis
- Working directory: /home/fayzillo/Desktop/Loyihalar/crm/crm_frontend/.agents/explorer_survey_3
- Original parent: 9da12879-d5ec-474e-9f78-c73e7bdbda39
- Milestone: survey_file_upload_garbage_collection

## 🔒 Key Constraints
- Read-only investigation — do NOT implement
- Default language: Uzbek
- Document exact file paths, code snippets, and remediation requirements
- Check `http://localhost:3001/api/upload` and `DELETE http://localhost:3001/api/delete/:fileName` handling

## Current Parent
- Conversation ID: 9da12879-d5ec-474e-9f78-c73e7bdbda39
- Updated: 2026-08-26T22:21:20+05:00

## Investigation State
- **Explored paths**: `src/` (all pages, components, modals, features, lib, config)
- **Key findings**:
  1. Teacher avatar & User modals upload to 3001 and have basic rollback, but fail to delete old images on replace and use hardcoded URLs.
  2. Courses module sends multipart/form-data directly to CRM backend, completely bypassing File Service 3001 and lacking any garbage collection.
  3. Image display URLs inconsistently point to CRM backend (port 15976) or lack URL prefixes.
  4. Entity deletion (`remove`) does not trigger image cleanup in File Service.
  5. Centralized `fileService.ts` helper and `NEXT_PUBLIC_FILE_SERVICE_URL` are missing.
- **Unexplored areas**: None — all frontend file upload / delete paths fully audited.

## Key Decisions Made
- Documented 4 distinct leak vectors in `report.md` and synthesized 5-step actionable remediation plan in `handoff.md`.

## Artifact Index
- /home/fayzillo/Desktop/Loyihalar/crm/crm_frontend/.agents/explorer_survey_3/report.md — Full analysis report
- /home/fayzillo/Desktop/Loyihalar/crm/crm_frontend/.agents/explorer_survey_3/handoff.md — 5-component handoff report
