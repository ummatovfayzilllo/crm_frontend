# 📊 Frontend File Upload & Telegram DB Sync Garbage Collection Tahliliy Hisoboti

## 📌 Ijroiy Xulosa (Executive Summary)
Loyihadagi barcha fayl yuklash (Direct Upload) va o'chirish / tozalash (Garbage Collection / Telegram DB Sync) mexanizmlari to'liq tekshirib chiqildi. Tekshiruv natijasida frontendda mikroxizmatlar arxitekturasi (`file_upload_logic.md`) talablari qisman joriy etilgani, ammo tizimda jiddiy uzilishlar, yetim fayllar (orphaned files) paydo bo'lishiga olib keluvchi oqishlar (leaks) va xizmat manzillarining (URL / Port) noto'g'ri ko'rsatilganligi aniqlandi.

---

## 🔍 1. Fayl yuklash va saqlash nuqtalari auditi (Upload Endpoints Audit)

Loyihada 3 ta asosiy entitiy uchun fayl/rasm yuklash jarayoni mavjud:

| Entitiy / Modul | Fayl joylashuvi | Yuklash usuli (Current) | Standartga muvofiqligi |
|---|---|---|---|
| **O'qituvchi avatari (Profile Update)** | `src/app/admin-panel/teachers/[teacherId]/page.tsx` (180-241) | `POST http://localhost:3001/api/upload` -> `PATCH /users/avatar/:id` | ⚠️ Qisman (URL hardcoded, eski rasm o'chirilmaydi) |
| **Foydalanuvchi / O'qituvchi / O'quvchi yaratish** | `src/components/modal/CreateUser.tsx` (53-116) | `POST http://localhost:3001/api/upload` -> `POST /users/create` (JSON) | ⚠️ Qisman (URL hardcoded, xatolik alerti xato joylashgan) |
| **Foydalanuvchi tahrirlash** | `src/components/modal/UpdateUser.tsx` (54-118) | `POST http://localhost:3001/api/upload` -> `PATCH /users/update-one/:id` | ⚠️ Qisman (Eski rasm o'chirilmaydi) |
| **Kurs yaratish (Create Course)** | `src/components/modal/CreateCourse.tsx` (94) & `src/features/courses/api.ts` (11-36) | `FormData` orqali to'g'ridan-to'g'ri CRM Backend `POST /courses/create` ga yuboriladi | ❌ **Qoidaga zid!** File Service (3001) ishlatilmagan |
| **Kurs tahrirlash (Update Course)** | `src/components/modal/UodateCourseModal.tsx` (90) & `src/features/courses/api.ts` (52-75) | `FormData` orqali CRM Backend `PATCH /courses/update-one/:id` ga yuboriladi | ❌ **Qoidaga zid!** File Service (3001) ishlatilmagan |
| **O'quvchi profili (Student Profile)** | `src/app/admin-panel/students/[studentId]/page.tsx` | Yuklash funksiyasi umuman mavjud emas | ⚠️ Rasm yuklash/almashtirish funksiyasi yo'q |
| **Legacy User API** | `src/features/users/api.ts` (5-15) | `create` metodida eski `multipart/form-data` kodi qolgan | ❌ Arxitekturaga zid |

---

## 🚨 2. Garbage Collection (Yetim fayllarni tozalash) Audit va Aniqlangan Kamchiliklar

Telegram DB Sync tizimi to'g'ri ishlashi va xotirada yetim fayllar to'planib qolmasligi uchun `DELETE http://localhost:3001/api/delete/:fileName` API chaqirilishi kerak. Tahlil davomida 4 ta asosiy oqish vektori (Leak Vectors) aniqlandi:

### 🔴 Vektor 1: Yangi rasm yuklanganda eski rasmni tozalash (Missing Replacement GC)
- **Muammo**: Foydalanuvchi yoki o'qituvchi o'z avatarini yangilaganda yoki kurs rasmi almashtirilganda, yangi fayl muvaffaqiyatli yuklanadi, lekin **eski rasm** File Service (Telegram DB) dan o'chirilmaydi.
- **Uchrash joylari**:
  1. `src/app/admin-panel/teachers/[teacherId]/page.tsx`:
     ```typescript
     // Eski teacher.user.image mavjud bo'lsa ham, u File Service'dan o'chirilmaydi!
     await api.patch(`/users/avatar/${teacher.user.id}`, { image: uploadedFileName })
     ```
  2. `src/components/modal/UpdateUser.tsx`:
     ```typescript
     // defaultUser.image mavjud bo'lsa ham, o'chirish (DELETE) chaqirilmaydi
     const res = await Users.usersApi.update(defaultUser.id, dto);
     ```
  3. `src/components/modal/UodateCourseModal.tsx`:
     ```typescript
     // course.image o'chirilmaydi
     ```

### 🔴 Vektor 2: Entitiy o'chirilganda bog'liq fayllarni tozalash (Missing Entity Deletion GC)
- **Muammo**: Kurs yoki foydalanuvchi tizimdan o'chirilganda (`DELETE /courses/delete-one/:id`, `DELETE /users/delete-one/:id`), ularga tegishli bo'lgan rasm fayli File Servicedan o'chirilmaydi.
- **Uchrash joylari**:
  1. `src/features/courses/api.ts` -> `remove(id)`
  2. `src/features/users/api.ts` -> `remove(id)`

### 🔴 Vektor 3: Kurslar modulida to'liq GC mavjud emasligi
- **Muammo**: `CreateCourse.tsx` va `UodateCourseModal.tsx` File Service (3001) orqali yuklamayotgani sababli, xatolik yuz berganda rollback qilish mexanizmi umuman yo'q.

### 🟡 Vektor 4: Form Submit xatoligida tozalashdagi kamchiliklar
- **Holat**: `CreateUser.tsx`, `UpdateUser.tsx` va `teachers/[teacherId]/page.tsx` da CRM xato qaytarsa `DELETE /api/delete/:fileName` chaqiriladi.
- **Lekin**:
  - `CreateUser.tsx` (114-qator): `alert("Saqlashda xatolik yuz berdi, fayl qayta tozalandi!")` barcha xatoliklarda (hatto rasm yuklanmagan bo'lsa ham) chiqadi.
  - Xatolik yuz berganda fetch delete jarayoni mustaqil xatoliklarni ushlamaydi yoki foydalanuvchiga chalkash xabar beradi.

---

## 🌐 3. URL Konfiguratsiyasi va Rasm ko'rsatishdagi (Display) Mos kelmasliklar

### ⚠️ A. Hardcoded URL'lar
Barcha komponentlarda `http://localhost:3001/api/upload` va `http://localhost:3001/api/delete/...` to'g'ridan-to'g'ri string shaklida yozilgan.
Loyihada `NEXT_PUBLIC_FILE_SERVICE_URL` environment o'zgaruvchisi mavjud emas.

### ❌ B. Rasm ko'rsatishdagi (Image URL Resolution) Port chalkashligi
`file_upload_logic.md` talabi:
`<img src="http://<file-service-url>/api/image/<fileName>" />` (ya'ni File Service porti `3001` orqali).

Lekin frontend kodlarida:
1. `src/app/admin-panel/teachers/[teacherId]/page.tsx` (374-qator):
   ```typescript
   : `http://localhost:15976/${teacher.user.image}` // ❌ 15976 - CRM Backend porti, File Service emas!
   ```
2. `src/app/admin-panel/students/[studentId]/page.tsx` (107-qator):
   ```typescript
   ? `http://localhost:15976/${student.user.image}` // ❌ Noto'g'ri port
   ```
3. `src/app/admin-panel/courses/page.tsx` (230-qator):
   ```typescript
   src={course.image.startsWith("http") ? course.image : `http://localhost:15976/${course.image}`} // ❌ Noto'g'ri port
   ```
4. `src/app/admin-panel/teachers/page.tsx` (98, 152-qatorlar) va `courses/[courseId]/page.tsx` (74-qator):
   ```typescript
   src={t.user.image} // ❌ Agar image faqat fileName (masalan '1760955145348.png') bo'lsa, rasm ochilmaydi!
   ```

---

## 🛠️ 4. Tavsiya etilgan tuzatishlar va arxitektura rejasi (Remediation Plan)

### 1-Qadam: Markazlashtirilgan File Service Helper (`src/lib/fileService.ts`) yaratish
Barcha komponentlar uchun yagona xizmat yaratish lozim:
```typescript
// src/lib/fileService.ts
const FILE_SERVICE_URL = process.env.NEXT_PUBLIC_FILE_SERVICE_URL || 'http://localhost:3001';

export const fileService = {
  // 1. Faylni File Service ga yuklash
  upload: async (file: File): Promise<{ fileName: string; url: string }> => {
    const formData = new FormData();
    formData.append('file', file, file.name);

    const res = await fetch(`${FILE_SERVICE_URL}/api/upload`, {
      method: 'POST',
      body: formData,
    });

    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.message || "Fayl serveriga yuklashda xatolik yuz berdi");
    }

    return await res.json();
  },

  // 2. Faylni Telegram DB Sync / File Service dan o'chirish (Garbage Collection)
  delete: async (fileName: string): Promise<boolean> => {
    if (!fileName) return true;
    // Agar fileName to'liq URL bo'lsa, faqat nomini ajratib olamiz
    const cleanFileName = fileName.includes('/') ? fileName.split('/').pop()! : fileName;
    try {
      const res = await fetch(`${FILE_SERVICE_URL}/api/delete/${cleanFileName}`, {
        method: 'DELETE',
      });
      return res.ok;
    } catch (e) {
      console.error(`Faylni o'chirishda xatolik (${cleanFileName}):`, e);
      return false;
    }
  },

  // 3. Rasm URL manzilini to'g'ri formatlash
  getImageUrl: (imagePath: string | null | undefined): string | null => {
    if (!imagePath) return null;
    if (imagePath.startsWith('http://') || imagePath.startsWith('https://') || imagePath.startsWith('blob:')) {
      return imagePath;
    }
    const cleanPath = imagePath.startsWith('/') ? imagePath.slice(1) : imagePath;
    if (cleanPath.startsWith('api/image/')) {
      return `${FILE_SERVICE_URL}/${cleanPath}`;
    }
    return `${FILE_SERVICE_URL}/api/image/${cleanPath}`;
  }
};
```

### 2-Qadam: Environment Fayli (`.env.local` / `.env`)
```env
NEXT_PUBLIC_API_URL=http://localhost:15976/api
NEXT_PUBLIC_FILE_SERVICE_URL=http://localhost:3001
```

### 3-Qadam: Kurslar modulini to'liq Direct Upload ga o'tkazish
1. `src/features/courses/api.ts` dan `multipart/form-data` olib tashlanadi va faqat JSON DTO qabul qiladi.
2. `CreateCourse.tsx` va `UodateCourseModal.tsx` da:
   - Rasm tanlansa -> `fileService.upload(image)` orqali `fileName` olinadi.
   - DTO ga `image: uploadedFileName` qo'yiladi va `Courses.coursesApi.create(dto)` chaqiriladi.
   - Agar CRM da xato bo'lsa -> `await fileService.delete(uploadedFileName)` chaqiriladi.
   - Agar tahrirlash muvaffaqiyatli bo'lsa va yangi rasm yuklangan bo'lsa -> `if (course.image) await fileService.delete(course.image)` chaqiriladi.

### 4-Qadam: O'qituvchi va Foydalanuvchi modallaridagi GC ni to'ldirish
1. `src/app/admin-panel/teachers/[teacherId]/page.tsx`:
   - Avatar muvaffaqiyatli yangilanganda:
     ```typescript
     const oldAvatar = teacher.user.image;
     // PATCH muvaffaqiyatli tugagach:
     if (oldAvatar && oldAvatar !== uploadedFileName) {
       await fileService.delete(oldAvatar);
     }
     ```
2. `src/components/modal/UpdateUser.tsx`:
   - Foydalanuvchi yangilanganda eski `defaultUser.image` ni o'chirish:
     ```typescript
     if (defaultUser.image && uploadedFileName && defaultUser.image !== uploadedFileName) {
       await fileService.delete(defaultUser.image);
     }
     ```

### 5-Qadam: Rasm render qilish joylarini `fileService.getImageUrl()` ga o'tkazish
Barcha `<img src={...} />` komponentlarida `fileService.getImageUrl(image)` funksiyasini ishlatish orqali port 15976 va to'liq bo'lmagan URL muammolarini 100% bartaraf etish.

---

## 📋 Xulosa
Frontend qismida Direct Upload tizimining poydevori mavjud, ammo to'liq xavfsiz va xotira sizib chiqmaydigan (leak-free) Telegram DB Sync ishlashi uchun yuqoridagi 5 bosqichli tuzatish rejasini amalga oshirish zarur.
