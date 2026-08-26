# 📦 Frontend: File Upload va Backend Integratsiyasi Mantiqi

Ushbu hujjat Frontend tomonidan fayllarni yuklash (Direct Upload) va CRM Backend bilan muloqot qilishning yangi mikroxizmatlar arxitekturasini tavsiflaydi.

## 🎯 Asosiy Qoidalar
- Asosiy **CRM Backend** fayllarni qabul QILMAYDI (faqat JSON qabul qiladi).
- Barcha fayllar (rasm, video) to'g'ridan-to'g'ri **File Upload Service** ga yuboriladi.
- Telegram zaxirasida turgan fayllarni boshqarish orqali CRM ma'lumotlar bazasida yengillik ta'minlanadi.

---

## 🔄 Jarayonlar Ketma-ketligi (Upload Flow)

### 1-Qadam: Faylni to'g'ridan-to'g'ri yuklash
Foydalanuvchi formada fayl tanlaganda, frontend darhol uni `File Upload Service` ga yuboradi.
- **Endpoint:** `POST http://<file-service-url>/api/upload`
- **Body:** `FormData` (ichida `file` nomli maydon).
- **Javob (Response):** 
  ```json
  {
    "fileName": "AgADBA123...png",
    "url": "http://<file-service-url>/api/image/AgADBA123...png"
  }
  ```

### 2-Qadam: Formani CRM Backend'ga yuborish
Foydalanuvchi ma'lumotlarni to'ldirib, "Saqlash" tugmasini bosganda, frontend faylning o'zini EMAS, balki 1-qadamda olingan `fileName` ni (string ko'rinishida) CRM backend'ga yuboradi.
- **Endpoint:** `POST http://<crm-backend-url>/api/users/create`
- **Body (JSON):**
  ```json
  {
    "firstName": "Ali",
    "lastName": "Valiyev",
    "image": "AgADBA123...png" // <- To'g'ridan to'g'ri string ID
  }
  ```

### 3-Qadam: Xatoliklarni boshqarish (Garbage Collection / TTL)
Agar CRM Backend formani qabul qilishda xato qaytarsa (masalan, validatsiyadan o'tmadi yoki parol noto'g'ri):
- Frontend foydalanuvchiga xatoni ko'rsatadi.
- Lekin fayl allaqachon Telegram'ga yuklanib bo'lgan bo'ladi (Yetim fayl).
- **Yechim (TTL - Time to Live / O'chirish):** 
  Frontend orqa fonda (background) `File Upload Service` ning o'chirish (DELETE) API siga so'rov yuborib, o'sha xatoga sabab bo'lgan `fileName` ni o'chirib tashlashi kerak. Yoki File Service'da vaqtinchalik (Unconfirmed) fayllarni avtomatik tozalovchi TTL xizmati yoqib qo'yilishi lozim.

## 📥 O'qish (Fetch/Display)
Frontend rasmlarni ko'rsatishi uchun shunchaki `<img src="http://<file-service-url>/api/image/AgADBA123...png" />` orqali to'g'ridan-to'g'ri File Service'ga murojaat qiladi.
