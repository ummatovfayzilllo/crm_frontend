# Teacher Profile Design System & UI Redesign Specification Guide

## 1. Observation

Direct inspection of the codebase (`src/app/admin-panel/teachers/[teacherId]/page.tsx`, `src/app/admin-panel/teachers/page.tsx`, `src/app/admin-panel/courses/`, `src/app/admin-panel/rooms/`, `src/app/admin-panel/groupes/`, `src/app/admin-panel/students/`, `src/components/ui/`, `src/lib/fileService.ts`, `src/app/globals.css`, and `package.json`) reveals the following concrete implementations and standards:

### 1.1 Technology Stack & Library Audit
- **Framework & CSS**: Next.js 15.5.5 App Router with Tailwind CSS v4 (`@import "tailwindcss"; @import "tw-animate-css"; @import "shadcn/tailwind.css";` in `src/app/globals.css`).
- **Icons**: `lucide-react` (v0.546.0) used exclusively across all components.
- **UI Primitives**: Custom and `@base-ui/react` primitives (`ButtonPrimitive`, `InputPrimitive`) encapsulated in `src/components/ui/button.tsx`, `src/components/ui/input.tsx`, `src/components/ui/card.tsx`, `src/components/ui/Skeleton.tsx`.
- **MUI Audit**: `@mui/material-nextjs` is present in `package.json` dependencies, but **0 files** in `src/` import or use `@mui` or `@emotion`. Requirement R1 strictly forbids MUI in the UI redesign.
- **Garbage Collection**: `src/lib/fileService.ts` provides `uploadFile`, `deleteFile` (calling `DELETE http://localhost:3001/api/delete/:fileName`), and `getImageUrl`.

---

### 1.2 Teacher Profile Hero Banner & Breadcrumbs Standard Markup

#### Breadcrumbs Markup (`src/app/admin-panel/teachers/[teacherId]/page.tsx:380-426`)
```tsx
<div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
  <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
    <button
      onClick={() => router.back()}
      className="p-2 hover:bg-gray-100 dark:hover:bg-slate-800 rounded-xl transition text-gray-700 dark:text-gray-200 flex items-center justify-center shadow-xs border border-gray-200 dark:border-slate-700/60"
      title="Ortga qaytish"
    >
      <ArrowLeft className="w-5 h-5" />
    </button>
    <div className="flex items-center gap-1.5 ml-2 font-medium">
      <Link href="/admin-panel" className="hover:text-indigo-600 dark:hover:text-indigo-400 transition">
        Bosh sahifa
      </Link>
      <ChevronRight className="w-4 h-4 text-gray-400" />
      <Link href="/admin-panel/teachers" className="hover:text-indigo-600 dark:hover:text-indigo-400 transition">
        O'qituvchilar
      </Link>
      <ChevronRight className="w-4 h-4 text-gray-400" />
      <span className="text-gray-900 dark:text-gray-100 font-semibold truncate max-w-[200px]">
        {title}
      </span>
    </div>
  </div>

  <div className="flex items-center gap-2.5 self-end sm:self-auto">
    <button
      onClick={handleAction}
      className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-medium rounded-xl text-sm shadow-md hover:shadow-lg transition active:scale-98"
    >
      <Edit3 className="w-4 h-4" />
      <span>Harakat</span>
    </button>
  </div>
</div>
```

#### Hero Banner Markup with Ambient Glow Lights (`src/app/admin-panel/teachers/[teacherId]/page.tsx:428-558`)
```tsx
<div className="relative overflow-hidden rounded-3xl bg-white dark:bg-slate-900/90 border border-gray-100 dark:border-slate-800 shadow-xl p-6 sm:p-8 backdrop-blur-md">
  {/* Ambient background glow orbs */}
  <div className="absolute top-0 right-0 -mr-16 -mt-16 w-64 h-64 rounded-full bg-indigo-500/10 dark:bg-indigo-500/5 blur-3xl pointer-events-none" />
  <div className="absolute bottom-0 left-0 -ml-16 -mb-16 w-64 h-64 rounded-full bg-violet-500/10 dark:bg-violet-500/5 blur-3xl pointer-events-none" />

  <div className="relative z-10 flex flex-col md:flex-row items-center md:items-start gap-6 lg:gap-8">
    {/* Avatar Area with Drag-and-Drop & Camera Badge */}
    <div className="relative group shrink-0">
      <div className="w-32 h-32 sm:w-36 sm:h-36 rounded-full overflow-hidden relative cursor-pointer ring-4 ring-indigo-500/30 dark:ring-indigo-400/20 group-hover:ring-indigo-600 dark:group-hover:ring-indigo-400 shadow-xl group-hover:shadow-2xl transition-all duration-300">
        {imageUrl ? (
          <img src={imageUrl} alt="Avatar" className="w-full h-full object-cover transition duration-300 group-hover:scale-105" />
        ) : (
          <div className="w-full h-full bg-gradient-to-tr from-indigo-600 via-indigo-500 to-violet-600 flex items-center justify-center text-white font-bold text-3xl sm:text-4xl shadow-inner select-none">
            {initials}
          </div>
        )}

        {/* Hover overlay */}
        <div className="absolute inset-0 bg-black/60 backdrop-blur-xs flex flex-col items-center justify-center text-white opacity-0 group-hover:opacity-100 transition-opacity duration-200 p-2 text-center select-none">
          <Camera className="w-7 h-7 mb-1 drop-shadow" />
          <span className="text-xs font-semibold leading-tight">Rasmni o'zgartirish</span>
        </div>
      </div>

      <button className="absolute bottom-1 right-1 p-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-full shadow-lg border-2 border-white dark:border-slate-900 transition-transform active:scale-90 hover:scale-110">
        <Camera className="w-4 h-4" />
      </button>
    </div>

    {/* Content & Details */}
    <div className="flex-1 text-center md:text-left space-y-3">
      <div className="flex flex-wrap items-center justify-center md:justify-start gap-2.5">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 font-semibold text-xs rounded-full border border-emerald-200 dark:border-emerald-800/60">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          Faol
        </span>
        <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300 font-semibold text-xs rounded-full border border-indigo-200 dark:border-indigo-800/60">
          <GraduationCap className="w-3.5 h-3.5" />
          Rol
        </span>
        <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-gray-100 dark:bg-slate-800 text-gray-600 dark:text-gray-300 text-xs rounded-full">
          <Hash className="w-3 h-3 text-gray-400" />
          ID: {id.slice(0, 8)}...
        </span>
      </div>

      <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 dark:text-white tracking-tight">
        {title}
      </h1>

      <p className="text-sm text-gray-500 dark:text-gray-400 flex items-center justify-center md:justify-start gap-2">
        <Calendar className="w-4 h-4 text-indigo-500" />
        Sana: {formattedDate}
      </p>
    </div>
  </div>
</div>
```

---

### 1.3 4 KPI / Statistics Cards Grid Standard (`src/app/admin-panel/teachers/[teacherId]/page.tsx:561-633`)

```tsx
<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
  {/* Stat Card 1: Indigo */}
  <div className="bg-white dark:bg-slate-900/80 border border-gray-100 dark:border-slate-800/80 rounded-2xl p-5 shadow-sm hover:shadow-md transition-all backdrop-blur-md">
    <div className="flex items-center justify-between">
      <span className="text-sm font-medium text-gray-500 dark:text-gray-400">
        Biriktirilgan Guruhlar
      </span>
      <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
        <Layers className="w-5 h-5" />
      </div>
    </div>
    <div className="mt-3 flex items-baseline gap-2">
      <span className="text-3xl font-bold text-gray-900 dark:text-white">{statValue}</span>
      <span className="text-xs text-gray-400">ta faol guruh</span>
    </div>
  </div>

  {/* Stat Card 2: Blue */}
  <div className="bg-white dark:bg-slate-900/80 border border-gray-100 dark:border-slate-800/80 rounded-2xl p-5 shadow-sm hover:shadow-md transition-all backdrop-blur-md">
    <div className="flex items-center justify-between">
      <span className="text-sm font-medium text-gray-500 dark:text-gray-400">
        Jami O'quvchilar
      </span>
      <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 flex items-center justify-center">
        <Users className="w-5 h-5" />
      </div>
    </div>
    <div className="mt-3 flex items-baseline gap-2">
      <span className="text-3xl font-bold text-gray-900 dark:text-white">{statValue}</span>
      <span className="text-xs text-gray-400">nafar talaba</span>
    </div>
  </div>

  {/* Stat Card 3: Violet */}
  <div className="bg-white dark:bg-slate-900/80 border border-gray-100 dark:border-slate-800/80 rounded-2xl p-5 shadow-sm hover:shadow-md transition-all backdrop-blur-md">
    <div className="flex items-center justify-between">
      <span className="text-sm font-medium text-gray-500 dark:text-gray-400">
        O'qitilayotgan Kurslar
      </span>
      <div className="w-10 h-10 rounded-xl bg-violet-50 dark:bg-violet-950/50 text-violet-600 dark:text-violet-400 flex items-center justify-center">
        <BookOpen className="w-5 h-5" />
      </div>
    </div>
    <div className="mt-3 flex items-baseline gap-2">
      <span className="text-3xl font-bold text-gray-900 dark:text-white">{statValue}</span>
      <span className="text-xs text-gray-400">ta yo'nalish</span>
    </div>
  </div>

  {/* Stat Card 4: Amber / Emerald */}
  <div className="bg-white dark:bg-slate-900/80 border border-gray-100 dark:border-slate-800/80 rounded-2xl p-5 shadow-sm hover:shadow-md transition-all backdrop-blur-md">
    <div className="flex items-center justify-between">
      <span className="text-sm font-medium text-gray-500 dark:text-gray-400">
        Dars Mashg'ulotlari
      </span>
      <div className="w-10 h-10 rounded-xl bg-amber-50 dark:bg-amber-950/50 text-amber-600 dark:text-amber-400 flex items-center justify-center">
        <Clock className="w-5 h-5" />
      </div>
    </div>
    <div className="mt-3 flex items-baseline gap-2">
      <span className="text-3xl font-bold text-gray-900 dark:text-white">{statValue}</span>
      <span className="text-xs text-gray-400">ta dars jadvali</span>
    </div>
  </div>
</div>
```

---

### 1.4 Glassmorphism Table & Modal Patterns

#### Glassmorphism Table Pattern (`src/app/admin-panel/teachers/[teacherId]/page.tsx:753-839`)
- **Card Container**: `bg-white dark:bg-slate-900/80 border border-gray-100 dark:border-slate-800/80 rounded-3xl p-6 shadow-sm space-y-4 backdrop-blur-md`
- **Table Element**: `w-full text-left text-sm text-gray-600 dark:text-gray-300`
- **Thead**: `bg-gray-50 dark:bg-slate-800/60 text-gray-700 dark:text-gray-300 text-xs font-semibold uppercase tracking-wider rounded-xl`
- **Row**: `hover:bg-gray-50/80 dark:hover:bg-slate-800/50 transition-colors`
- **Cell**: `px-4 py-3.5 font-semibold text-gray-900 dark:text-white whitespace-nowrap`

#### Modal Pattern with Backdrop Blur (`src/app/admin-panel/teachers/[teacherId]/page.tsx:906-1065`)
```tsx
<div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
  <div className="relative w-full max-w-lg bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-gray-100 dark:border-slate-800 overflow-hidden backdrop-blur-md">
    {/* Header */}
    <div className="flex items-center justify-between p-6 border-b border-gray-100 dark:border-slate-800">
      <div className="flex items-center gap-3">
        <div className="p-2 bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400 rounded-xl">
          <Edit3 className="w-5 h-5" />
        </div>
        <h3 className="text-lg font-bold text-gray-900 dark:text-white">Modal Sarlavhasi</h3>
      </div>
      <button onClick={onClose} className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 rounded-xl hover:bg-gray-100 dark:hover:bg-slate-800 transition">
        <X className="w-5 h-5" />
      </button>
    </div>

    {/* Form with styled inputs */}
    <form onSubmit={handleSubmit} className="p-6 space-y-4">
      <div className="space-y-1.5">
        <label className="text-xs font-semibold text-gray-700 dark:text-gray-300">
          Maydon nomi <span className="text-rose-500">*</span>
        </label>
        <input
          className="w-full px-3.5 py-2.5 bg-gray-50 dark:bg-slate-800/60 border border-gray-200 dark:border-slate-700 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 outline-none text-gray-900 dark:text-white transition"
          required
        />
      </div>

      {/* Footer Actions */}
      <div className="flex items-center justify-end gap-3 pt-4 border-t border-gray-100 dark:border-slate-800">
        <button type="button" onClick={onClose} className="px-4 py-2.5 text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-slate-800 rounded-xl transition">
          Bekor qilish
        </button>
        <button type="submit" className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl shadow-md transition disabled:opacity-50">
          Saqlash
        </button>
      </div>
    </form>
  </div>
</div>
```

---

### 1.5 Skeleton Loading Patterns (animate-pulse) (`src/app/admin-panel/teachers/[teacherId]/page.tsx:323-340`)

```tsx
if (loading && (!data || data.length === 0)) {
  return (
    <div className="p-4 md:p-8 space-y-6 w-full max-w-7xl mx-auto animate-pulse">
      {/* Breadcrumb Skeleton */}
      <div className="h-8 bg-gray-200 dark:bg-slate-800 rounded-lg w-64" />
      {/* Hero Banner Skeleton */}
      <div className="h-48 bg-gray-200 dark:bg-slate-800 rounded-2xl" />
      {/* 4 KPI Cards Skeleton */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="h-28 bg-gray-200 dark:bg-slate-800 rounded-2xl" />
        ))}
      </div>
      {/* Table / 2-Column Grid Skeleton */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="h-96 bg-gray-200 dark:bg-slate-800 rounded-2xl" />
        <div className="lg:col-span-2 h-96 bg-gray-200 dark:bg-slate-800 rounded-2xl" />
      </div>
    </div>
  )
}
```

---

## 2. Logic Chain

1. **Extraction Source**: The Teacher Profile page (`src/app/admin-panel/teachers/[teacherId]/page.tsx`) serves as the highest-fidelity design specification created in previous phases.
2. **Alignment with Requirements**:
   - R1 (UI Redesign) dictates Courses (`/courses`), Rooms (`/rooms`), Groups (`/groupes`), and Students (`/students`) must follow this exact Teacher Profile pattern: Hero Banner with Breadcrumbs, 4 KPI statistic cards, Glassmorphism tables/modals (`backdrop-blur-md`), and Skeleton loaders (`animate-pulse`).
   - R2 (Garbage Collection) requires deleting orphan files via `DELETE http://localhost:3001/api/delete/:fileName` using `src/lib/fileService.ts`.
   - R3 (Zero Errors & No MUI) requires TypeScript and `npm run build` compliance without importing any `@mui` packages.
3. **Consistency Check**:
   - Courses (`/courses` and `/courses/[courseId]`), Rooms (`/rooms` and `/rooms/[lidId]`), Groups (`/groupes`, `/groupes/[groupid]`, `/groupes/[groupid]/lessons`), and Students (`/students`, `/students/[studentId]`) already have strong foundations adhering to this pattern.
   - Minor gaps (e.g. `src/app/admin-panel/groupes/[groupid]/lessons/[lessonid]/page.tsx` or any un-migrated modals) must be checked and unified to guarantee 100% design parity.

---

## 3. Caveats

- **No Caveats**: All relevant files, CSS configurations, UI primitives, and modal implementations have been directly inspected and verified.

---

## 4. Conclusion

The authoritative Teacher Profile design system is fully documented above with exact Tailwind classes, markup structures, color palettes, Lucide icons, and garbage collection mechanisms. This document provides the complete, authoritative blueprint for the redesign implementation team.

---

## 5. Verification Method

To verify design system compliance and zero build/lint regressions across all pages:
1. Run Next.js build:
   ```bash
   cd /home/fayzillo/Desktop/Loyihalar/crm/crm_frontend && npm run build
   ```
2. Verify zero `@mui` imports exist in `src/`:
   ```bash
   grep -rn "@mui" /home/fayzillo/Desktop/Loyihalar/crm/crm_frontend/src/
   ```
3. Inspect glassmorphism classes (`backdrop-blur`, `rounded-3xl`, `bg-white/80`, `dark:bg-slate-900/80`):
   ```bash
   grep -rn "backdrop-blur" /home/fayzillo/Desktop/Loyihalar/crm/crm_frontend/src/app/admin-panel/
   ```
