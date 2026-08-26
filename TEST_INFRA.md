# E2E Test Infra: Admin Panel UI Redesign

## Test Philosophy
- Requirement-driven verification covering R1 (UI Redesign), R2 (Garbage Collection), and R3 (Code Quality & Build).
- Opaque-box UI verification across all 4 admin sections (/courses, /rooms, /groupes, /students) and their detail pages.
- Zero tolerance for build errors (`npm run build` with 0 warnings/errors) and zero `@mui` dependencies in `src/`.

## Feature Inventory
| # | Feature | Source | Tier 1 (Unit/Smoke) | Tier 2 (Boundary) | Tier 3 (Integration) | Tier 4 (E2E Scenario) |
|---|---------|--------|:------------------:|:-----------------:|:--------------------:|:---------------------:|
| 1 | /courses UI Redesign | R1 | ✓ | ✓ | ✓ | ✓ |
| 2 | /rooms UI Redesign | R1 | ✓ | ✓ | ✓ | ✓ |
| 3 | /groupes UI Redesign | R1 | ✓ | ✓ | ✓ | ✓ |
| 4 | /students UI Redesign | R1 | ✓ | ✓ | ✓ | ✓ |
| 5 | Glassmorphism & Skeletons | R1 | ✓ | ✓ | ✓ | ✓ |
| 6 | Garbage Collection (fileService) | R2 | ✓ | ✓ | ✓ | ✓ |
| 7 | Zero Error Build & TypeScript | R3 | ✓ | ✓ | ✓ | ✓ |

## Test Verification Checklist
1. **Glassmorphism & Style Check**:
   - `backdrop-blur-md`, `bg-white dark:bg-slate-900/80`, `rounded-2xl` / `rounded-3xl`
   - Hero banner with glow light orbs and Breadcrumbs on all pages and subpages
   - 4 KPI cards with theme colors (Indigo, Blue, Violet, Amber/Emerald)
   - Skeletons with `animate-pulse` on initial load / loading state
2. **MUI Absence Check**:
   - Verify `grep -rn "@mui" src/` returns 0 results.
3. **Garbage Collection (GC) Check**:
   - `fileService.ts` contains `uploadFile`, `deleteFile`, and calls `DELETE http://localhost:3001/api/delete/:fileName`.
   - Modals and forms execute Rollback GC on submission failures and Replacement GC on image updates.
4. **TypeScript & Production Build**:
   - `npx tsc --noEmit` exits with 0 errors.
   - `npm run build` creates production output successfully with 0 errors.
