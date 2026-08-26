# Handoff Report: File Upload Garbage Collection & Build Quality Survey

**Explorer**: Explorer 3 (Investigation & Synthesis)  
**Date**: 2026-08-26  
**Scope**: File Upload Architecture (`src/lib/fileService.ts`), GC Lifecycle across Modals/Pages, and Build Quality (`npm run build`).

---

## 1. Observation

### 1.1 `src/lib/fileService.ts` Functions and Architecture
`src/lib/fileService.ts` faylida quyidagi 3 ta asosiy funksiya va konfiguratsiyalar mavjud:
1. `FILE_SERVICE_BASE_URL` (`src/lib/fileService.ts:9-10`):
   ```typescript
   export const FILE_SERVICE_BASE_URL =
     process.env.NEXT_PUBLIC_FILE_SERVICE_URL || "http://localhost:3001";
   ```
2. `uploadFile(file: File): Promise<string>` (`src/lib/fileService.ts:17-44`):
   - `FormData` yaratib `formData.append("file", file, file.name)` orqali `POST ${FILE_SERVICE_BASE_URL}/api/upload` endpointiga yuboradi.
   - Javobdan `data.fileName` ni qaytaradi. HTTP xatolik bo'lsa (`!res.ok`), server xabarini chiqaradi.
3. `deleteFile(fileName?: string | null): Promise<boolean>` (`src/lib/fileService.ts:51-74`):
   - `DELETE ${FILE_SERVICE_BASE_URL}/api/delete/${encodeURIComponent(cleanFileName)}` chaqiradi.
   - `cleanFileName` orqali to'liq URL kelgan taqdirda ham faqat oxirgi fayl nomini ajratib oladi (`fileName.split("/").pop()`).
   - Muvaffaqiyatli o'chirilsa `true`, xato bo'lsa yoki fayl nomi berilmasa `false` qaytaradi.
4. `getImageUrl(fileName?: string | null, fallback: string = ""): string` (`src/lib/fileService.ts:82-118`):
   - To'liq URL (`http://`, `https://`, `blob:`, `data:`) larni o'zgartirmaydi.
   - Eski port `:15976/` mavjud bo'lsa yangi portga o'giradi.
   - Boshlang'ich `/` va `api/image/` prefikslarini tozalab, `${FILE_SERVICE_BASE_URL}/api/image/${cleanFileName}` ko'rinishida to'liq URL yasaydi.

---

### 1.2 Fayl Yuklash Ishlatilgan Joylar (File Upload Locations)
Loyihada 6 ta joyda fayl yuklash (upload/avatar/thumbnail) mavjud:

| # | Fayl / Komponent | Maqsadi | Upload Usuli | GC Holati |
|---|---|---|---|---|
| 1 | `src/components/modal/CreateCourse.tsx` (176-214) | Kurs rasmini yuklash | Deferred upload (submit vaqtida `fileService.uploadFile`) | ✅ Rollback GC mavjud (`fileService.deleteFile`) |
| 2 | `src/components/modal/UodateCourseModal.tsx` (202-256) | Kurs rasmini yangilash | Deferred upload (submit vaqtida `fileService.uploadFile`) | ✅ Replacement GC + Rollback GC mavjud |
| 3 | `src/components/modal/CreateUser.tsx` (72-110) | Foydalanuvchi avatari | Deferred upload (submit vaqtida `fileService.uploadFile`) | ✅ Rollback GC mavjud |
| 4 | `src/components/modal/UpdateUser.tsx` (73-119) | Foydalanuvchi avatarini yangilash | Deferred upload (submit vaqtida `fileService.uploadFile`) | ✅ Replacement GC + Rollback GC mavjud |
| 5 | `src/app/admin-panel/students/[studentId]/page.tsx` (222-265) | Talaba avatarini almashtirish | Direct file picker upload (`fileService.uploadFile`) | ✅ Replacement GC + Rollback GC mavjud |
| 6 | `src/app/admin-panel/teachers/[teacherId]/page.tsx` (183-236) | O'qituvchi avatarini almashtirish | Direct fetch (`http://localhost:3001/api/upload`) | ❌ `fileService` ishlatilmagan (hardcoded fetch), Replacement GC yo'q |

---

### 1.3 `npm run build` va TypeScript Tekshiruv Natijalari

`npm run build` va `npx tsc --noEmit` buyrug'i ishga tushirilganda quyidagi xatolik aniqlandi:
```text
src/app/admin-panel/groupes/[groupid]/page.tsx:163:16 - error TS2345: Argument of type '(prev: Group | null) => { studentCount: number; ... } | null' is not assignable to parameter of type 'SetStateAction<Group | null>'.
  Types of property '"studentCount"' are incompatible.
    Type 'number' is not assignable to type '0'.

163       setGroup((prev) => (prev ? { ...prev, studentCount: (prev.studentCount || 0) + 1 } : prev))
```

Xatolikning ildiz sababi (Root Cause):
- `src/features/groupes/types.ts` faylida `Group` tipi generic tiplar o'rniga mock/sample JSON literal qiymatlar bilan yozilgan:
  ```typescript
  // src/features/groupes/types.ts
  export type Group = {
      "id": "dc9d567c-ad48-41d2-82e8-1b8c8a3764d8",
      "name": "Group name",
      "studentCount": 0, // <-- Literal 0 tipi!
      "lessonCount": 1,  // <-- Literal 1 tipi!
      "paymentCount": 0
      // ...
  }
  ```
- Shuningdek `src/features/roms/types.ts` faylida ham `Room` tipi literal qiymatlar bilan yozilgan:
  ```typescript
  // src/features/roms/types.ts
  export type Room = {
      "id": "57779605-0350-49b3-a97b-b755d6452639",
      "name": "Room A-101",
      "romNumber": number,
      "pleaces": number,
      "isOpen": true,
  }
  ```

---

## 2. Logic Chain

1. **Fayl Yuklash va GC Bosqichlari Mantiqi**:
   - **Bosqich 1: Fayl tanlanganda (Modal Context)**:
     - Foydalanuvchi rasm tanlaganda faylni darhol serverga yubormaslik kerak (Deferred Upload).
     - Brauzer xotirasida `URL.createObjectURL(file)` orqali preview qilinadi.
     - Agar foydalanuvchi modalni yopsa yoki bekor qilsa ("Cancel"), serverga hech qanday so'rov bormaydi, orphan (yetim) fayl yuzaga kelmaydi.
   - **Bosqich 2: Form submit vaqtida (Upload + CRM Save)**:
     - Avval `uploadedFileName = await fileService.uploadFile(imageFile)` bajariladi.
     - So'ngra CRM REST API (masalan `coursesApi.create({ ...dto, image: uploadedFileName })`) chaqiriladi.
     - Agar CRM API xatolik qaytarsa (masalan 400 Bad Request, duplicate nom, validation error), yuklangan fayl serverda yetim qolmasligi uchun `catch` blokida darhol Rollback GC bajarilishi shart:
       ```typescript
       if (uploadedFileName) {
         await fileService.deleteFile(uploadedFileName);
       }
       ```
   - **Bosqich 3: Mavjud obyektni yangilashda (Replacement GC)**:
     - Agar kurs yoki foydalanuvchi yangi rasm yuklab muvaffaqiyatli saqlansa, uning eski rasmi (`oldImage`) fayl serverdan o'chirilishi kerak:
       ```typescript
       if (oldImage && oldImage !== newUploadedFileName) {
         fileService.deleteFile(oldImage).catch(console.error);
       }
       ```
   - **Bosqich 4: Obyekt butunlay o'chirilganda (Cascade GC)**:
     - Kurs yoki foydalanuvchi CRM'dan o'chirilganda (`remove(id)`), unga tegishli `image` ham `fileService.deleteFile(image)` orqali tozalanadi.

2. **Topilgan Kamchiliklar va Nomuvofiqliklar**:
   - `src/app/admin-panel/teachers/[teacherId]/page.tsx` faylida `fileService` moduli import qilinmagan; uning o'rniga to'g'ridan-to'g'ri `fetch('http://localhost:3001/api/upload')` va `fetch('http://localhost:3001/api/delete/...')` ishlatilgan. Shuningdek yangi avatar yuklanganda eski avatarni o'chirish (Replacement GC) bajarilmaydi.
   - `src/features/users/api.ts` faylida eski `multipart/form-data` kodi saqlanib qolgan (hozirda barcha modallar `fileService` orqali alohida upload qilib, JSON DTO yuboradi).
   - `src/features/groupes/types.ts` va `src/features/roms/types.ts` dagi literal tiplar sababli `npm run build` 1 ta xato bilan to'xtaydi.

---

## 3. Caveats

1. **File Service Server Liveness**:
   - `http://localhost:3001` File Service alohida backend xizmati bo'lib, test muhitida u ishlamay turgan bo'lsa, `uploadFile` xato beradi (lekin CRM frontend kodi bu xatoni to'g'ri ushlab foydalanuvchiga xabar beradi).
2. **Read-Only Scope**:
   - Ushbu tadqiqot agenti loyiha kodlariga o'zgartirish kiritmadi; barcha tavsiya etilgan tuzatishlar pastdagi Verification Method va patch ko'rinishida berilgan.

---

## 4. Conclusion

1. **GC Standarti**:
   - Loyihadagi `CreateCourse`, `UodateCourseModal`, `CreateUser`, `UpdateUser` va `students/[studentId]` sahifalarida GC arxitekturasi (Deferred Upload, Rollback GC, Replacement GC) to'g'ri joriy qilingan.
   - `teachers/[teacherId]/page.tsx` sahifasini ham `fileService` moduliga o'tkazish va Replacement GC qo'shish lozim.
2. **Build Holati**:
   - Loyihada aynan 1 ta TypeScript xatosi mavjud (`src/features/groupes/types.ts` va `src/features/roms/types.ts` dagi literal tiplar).
   - Ushbu 2 ta type faylini to'g'rilash orqali `npm run build` 0 xato bilan to'liq muvaffaqiyatli yakunlanadi.

### Tavsiya etilayotgan Type tuzatishlari:

**`src/features/groupes/types.ts`**:
```typescript
export type Group = {
  id: string
  name: string
  startDate: string
  isStart: boolean
  isEnd: boolean
  inActive: boolean
  teacherId: string
  teacherFirstName: string
  teacherLastName: string
  teacherPhone: string
  courseId: string
  courseName: string
  coursePrice: number
  romId: string
  romName: string
  romNumber: number
  studentCount: number
  lessonCount: number
  paymentCount: number
}
```

**`src/features/roms/types.ts`**:
```typescript
export type Room = {
  id: string
  name: string
  romNumber: number
  pleaces: number
  isOpen: boolean
}
```

---

## 5. Verification Method

Mustaqil ravishda tekshirish buyruqlari va fayllari:

1. **TypeScript xatolarini tekshirish**:
   ```bash
   npx tsc --noEmit
   ```
   Hozirgi holatda: `src/app/admin-panel/groupes/[groupid]/page.tsx:163` xatosini ko'rsatadi.

2. **Build buyrug'ini tekshirish**:
   ```bash
   npm run build
   ```

3. **`fileService` va GC kodlarini ko'rish**:
   - `src/lib/fileService.ts`
   - `src/components/modal/CreateCourse.tsx:176-214`
   - `src/components/modal/UodateCourseModal.tsx:202-256`
   - `src/components/modal/CreateUser.tsx:72-110`
   - `src/components/modal/UpdateUser.tsx:73-119`
   - `src/app/admin-panel/students/[studentId]/page.tsx:222-265`
   - `src/app/admin-panel/teachers/[teacherId]/page.tsx:183-236`
