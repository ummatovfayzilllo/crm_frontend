# Handoff Report: File Upload & Telegram DB Sync Garbage Collection Exploration

## 1. Observation
1. **File Upload Architecture Specification**:
   - Fayl: `file_upload_logic.md` (qatorlar 5–24, 38–46)
   - Talab: CRM Backend faqat JSON qabul qiladi; barcha fayllar `POST http://<file-service-url>/api/upload` ga yuboriladi; javobdagi `fileName` JSON DTO orqali CRM ga jo'natiladi; xato yuz berganda `DELETE http://<file-service-url>/api/delete/:fileName` chaqirilishi kerak; rasmlar `<img src="http://<file-service-url>/api/image/:fileName" />` orqali o'qiladi.

2. **Courses Modulidagi nomuvofiqlik**:
   - Fayl: `src/features/courses/api.ts` (qatorlar 14–29, 55–67)
   - Kod:
     ```typescript
     if (image) {
       const form = new FormData();
       ...
       form.append("image", image);
       const res = await api.post("/courses/create", form, {
         headers: { "Content-Type": "multipart/form-data" },
       });
     ```
   - Fayllar: `src/components/modal/CreateCourse.tsx` (94-qator), `src/components/modal/UodateCourseModal.tsx` (90-qator)
   - Natija: Kurs rasmi File Service (3001) orqali yuklanmayapti, balki CRM backendga to'g'ridan-to'g'ri multipart jo'natilmoqda va hech qanday DELETE rollback mavjud emas.

3. **Eski rasmlar tozalanishi (Replacement GC) yo'qligi**:
   - Fayl: `src/app/admin-panel/teachers/[teacherId]/page.tsx` (qatorlar 200–220)
     - Yangi avatar `uploadedFileName` yuklangach, avvalgi `teacher.user.image` File Service dan o'chirilmaydi.
   - Fayl: `src/components/modal/UpdateUser.tsx` (qatorlar 95–105)
     - `defaultUser.image` mavjud bo'lsa ham yangilanishdan keyin eski fayl o'chirilmaydi.

4. **Entitiy o'chirishda fayl tozalash yo'qligi (Deletion GC)**:
   - Fayl: `src/features/courses/api.ts` (78–81-qatorlar) va `src/features/users/api.ts` (32–35-qatorlar)
     - `remove()` metodlari faqat CRM backend API ni chaqiradi, rasm faylini `DELETE /api/delete/:fileName` orqali tozalash yo'q.

5. **Hardcoded URL va Rasm ko'rsatishdagi port nomuvofiqligi**:
   - `src/app/admin-panel/teachers/[teacherId]/page.tsx` (374-qator): `http://localhost:15976/${teacher.user.image}`
   - `src/app/admin-panel/students/[studentId]/page.tsx` (107-qator): `http://localhost:15976/${student.user.image}`
   - `src/app/admin-panel/courses/page.tsx` (230-qator): `http://localhost:15976/${course.image}`
   - `src/app/admin-panel/teachers/page.tsx` (98-qator): `src={t.user.image}` (port yoki prefiks yo'q)
   - `.env` yoki `.env.local` fayllarida `NEXT_PUBLIC_FILE_SERVICE_URL` mavjud emas.

---

## 2. Logic Chain
1. **O1** talabiga ko'ra, frontend CRM backendga fayl yubormasligi, faqat File Service (port 3001) ga yuklab, string `fileName` ni JSON da jo'natishi kerak.
2. **O2** ko'rsatadiki, Kurslar moduli bu qoidaga rioya qilmayapti — multipart formatda to'g'ridan-to'g'ri CRM ga yubormoqda. Natijada CRM backend faylni rad etishi yoki Telegram DB Sync mexanizmi ishlamay qolishi muqarrar.
3. **O3** va **O4** ko'rsatadiki, yangi rasm yuklanganda yoki entitiy o'chirilganda eski fayllar Telegram DB Sync da umrbod yetim (orphan) bo'lib qoladi.
4. **O5** ko'rsatadiki, rasmlarni ko'rsatishda `15976` (CRM backend) porti ishlatilgan yoki prefikssiz qoldirilgan. File Service fayllari `http://localhost:3001/api/image/:fileName` manzilida joylashgani sababli, rasmlar yuklanmasligi/buzilib ko'rinishi xavfi bor.
5. Shuningdek, `http://localhost:3001` manzili barcha joyda hardcode qilinganligi sababli domen/port o'zgarsa tizim ishlamay qoladi.

---

## 3. Caveats
- Backend File Service API (`/api/upload`, `/api/delete/:fileName`, `/api/image/:fileName`) serverining joriy kodi frontend repozitoriyasidan tashqarida bo'lgani sababli, uning ichki TTL (Time-To-Live) avto-tozalash konfiguratsiyasi to'g'ridan-to'g'ri tekshirilmadi.
- Tekshiruv read-only rejimida o'tkazildi, kod fayllariga tahrir kiritilmadi.

---

## 4. Conclusion
Frontendda File Upload va Garbage Collection quyidagi 5 band bo'yicha tuzatilishi shart:
1. `src/lib/fileService.ts` yordamchi moduli yaratilib, `upload`, `delete`, `getImageUrl` funksiyalari va `NEXT_PUBLIC_FILE_SERVICE_URL` ulanishi kerak.
2. `CreateCourse.tsx`, `UodateCourseModal.tsx` va `src/features/courses/api.ts` Direct Upload tizimiga o'tkazilib, JSON DTO va xatolikda `delete` chaqiruvi qo'shilishi kerak.
3. `teachers/[teacherId]/page.tsx`, `UpdateUser.tsx` va `UodateCourseModal.tsx` da rasm almashtirilganda eski rasmni `fileService.delete(oldImage)` qilish joriy etilishi lozim.
4. Foydalanuvchi va kurs o'chirilganda tegishli faylni o'chirish integratsiyasi kiritilishi kerak.
5. Barcha sahifalardagi `<img src={...} />` renderlari `fileService.getImageUrl()` orqali yagona standartga keltirilishi lozim.

---

## 5. Verification Method
Tuzatishlarni mustaqil tekshirish usullari:
1. **Fayllarni tekshirish**:
   - `grep -rn "http://localhost:3001" src/` — barcha to'g'ridan-to'g'ri hardcoded URL lar `fileService` bilan almashtirilganini tasdiqlash.
   - `grep -rn "multipart/form-data" src/` — `courses/api.ts` va `users/api.ts` dan keraksiz multipart kodlari tozalanganini ko'rish.
   - `grep -rn "15976" src/` — `img src` larda CRM backend porti emas, File Service URL ishlatilganini ko'rish.
2. **Build tekshiruvi**:
   - `npm run build` komandasini ishga tushirib, barcha sahifalar va komponentlar xatosiz kompilyatsiya bo'lishini tekshirish.
3. **Hisobot faylini ko'rish**:
   - `cat /home/fayzillo/Desktop/Loyihalar/crm/crm_frontend/.agents/explorer_survey_3/report.md`
