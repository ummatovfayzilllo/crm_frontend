# BRIEFING — 2026-08-26T22:58:30+05:00

## Mission
Extract and document the authoritative Teacher Profile design system and patterns across the crm_frontend codebase to serve as the baseline specification for Courses, Rooms, Groups, and Students UI redesign.

## 🔒 My Identity
- Archetype: explorer
- Roles: codebase investigation, design system extraction, pattern synthesis
- Working directory: /home/fayzillo/Desktop/Loyihalar/crm/crm_frontend/.agents/teamwork_preview_explorer_survey_1
- Original parent: 76d57031-4677-4dd9-a861-f3cd075313e1
- Milestone: M1 — Exploration & Design System Survey

## 🔒 Key Constraints
- Read-only investigation — do NOT modify source code files
- Use files for reports/handoff, messages for coordination
- Handoff report in handoff.md following 5-component format
- Follow agy-align rules (Uzbek language, step narration, diagnostic before changes)

## Current Parent
- Conversation ID: 76d57031-4677-4dd9-a861-f3cd075313e1
- Updated: 2026-08-26T22:58:30+05:00

## Investigation State
- **Explored paths**:
  - `src/app/admin-panel/teachers/[teacherId]/page.tsx`
  - `src/app/admin-panel/teachers/page.tsx`
  - `src/app/admin-panel/courses/`
  - `src/app/admin-panel/rooms/`
  - `src/app/admin-panel/groupes/`
  - `src/app/admin-panel/students/`
  - `src/components/ui/`
  - `src/components/modal/`
  - `src/lib/fileService.ts`
  - `src/app/globals.css`
  - `package.json`
- **Key findings**:
  - Authoritative Teacher Profile design extracted into 5 foundational patterns: Breadcrumbs & Hero with ambient lights, 4 KPI cards grid with themed icon boxes, Glassmorphic tables & modals with `backdrop-blur-md`, Zero-flicker Skeleton screens with `animate-pulse`, and Garbage Collection using `fileService.deleteFile`.
  - Zero `@mui` or `@emotion` imports exist anywhere in `src/`.
  - Full design specification synthesized in `handoff.md`.
- **Unexplored areas**: None (M1 scope complete).

## Key Decisions Made
- Fully documented Teacher Profile design system and verified zero MUI in `src/`.
- Written comprehensive `handoff.md`.

## Artifact Index
- handoff.md — Authoritative Teacher Profile Design System & Redesign Pattern Guide
- progress.md — Real-time progress and liveness heartbeat
- BRIEFING.md — Persistent working memory
