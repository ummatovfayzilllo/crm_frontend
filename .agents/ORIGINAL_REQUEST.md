# Original User Request

## 2026-08-26T22:54:13+05:00

# Teamwork Project — Admin Panel UI Redesign

Loyihadagi barcha qolgan asosiy sahifalarni (Kurslar, Xonalar, Guruhlar, Talabalar) O'qituvchi profili dizayni (Glassmorphism, Tailwind, KPI kartalar) asosida to'liq qayta ishlash.

Oldingi jamoa quyidagilarni qilib ulgurgan:
- `src/lib/fileService.ts` moduli yaratilgan
- Ba'zi sahifalar va modallar modernizatsiya boshlangan

Qolgan hamma ishni tugatib chiqing!

Working directory: /home/fayzillo/Desktop/Loyihalar/crm/crm_frontend
Integrity mode: demo

## Requirements

### R1. UI Redesign
Barcha asosiy admin-panel sahifalarini (Kurslar `/courses`, Xonalar `/rooms`, Guruhlar `/groupes`, Talabalar `/students`) to'liq aylanib chiqib, ularga zamonaviy ko'rinish bering:
- Hero banner va Breadcrumbs
- 4 ta KPI / Statistika kartochkalari
- Glassmorphism uslubidagi jadvallar va modallar (backdrop-blur)
- Skeleton yuklanish animatsiyalari (animate-pulse)
Faqat Tailwind CSS, Lucide React va Shadcn UI ishlating. MUI yo'q.

### R2. Garbage Collection
Fayl yuklash xato bersa `DELETE http://localhost:3001/api/delete/:fileName` chaqirilsin. `src/lib/fileService.ts` modulidan foydalaning.

### R3. Code Quality
`npm run build` 0 xato bilan o'tishi shart. TypeScript va lint xatolarga yo'l qo'ymang.

## Acceptance Criteria
- [ ] Barcha 4 sahifada Glassmorphism dizayni (backdrop-blur) mavjud
- [ ] Skeleton (animate-pulse) yuklanishda ishlaydi
- [ ] Xato bo'lsa DELETE /api/delete/:fileName chaqiriladi
- [ ] npm run build 0 xato bilan tugaydi
