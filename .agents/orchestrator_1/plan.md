# Orchestration Plan: Admin Panel UI Redesign & Upload GC Integration

## Overview
Redesign main admin-panel pages (Kurslar, Xonalar, Guruhlar, Talabalar) based on Teacher Profile design language (Glassmorphism, Tailwind, KPI cards, Skeletons, Hero banner, Breadcrumbs), verify Telegram DB Sync file upload / GC rollback, and ensure zero build/lint/type errors.

## Phase 0: Survey & Investigation (Explorers)
- **Explorer 1**: Analyze Teacher Profile page (`/admin-panel/teachers/[teacherId]` and related components), extracting styling tokens, Glassmorphism classes, Hero banner, Breadcrumbs, KPI cards structure, and Skeleton loaders.
- **Explorer 2**: Inspect the target pages (`/admin-panel/courses`, `/admin-panel/rooms`, `/admin-panel/groups`, `/admin-panel/students` etc.), identify existing features, APIs, state management, components.
- **Explorer 3**: Audit file upload flows, checking endpoints (`http://localhost:3001/api/upload` and `DELETE /api/delete/:fileName`), error handling, and Telegram DB sync garbage collection logic.

## Phase 1: PROJECT.md Architecture & Milestones
- Synthesize findings into `PROJECT.md` with:
  - Feature Inventory
  - Component Architecture & Design System Tokens
  - Milestones Decomposition
  - Interface & Verification Contracts

## Phase 2: Execution (Worker -> Reviewers -> Challenger -> Auditor)
- Implement redesign across milestones.
- Ensure strict TypeScript typing, responsiveness, Skeleton loading, and error handling.
- Verify GC rollback on upload failure.

## Phase 3: Final Gate & Handoff
- Independent Reviewers approval.
- Challenger stress-test & build verification (`npm run build`).
- Forensic Auditor clean verification.
- Report completion to sentinel/parent.
