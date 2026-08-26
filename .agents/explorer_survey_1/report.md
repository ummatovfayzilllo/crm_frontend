# 🏛️ Teacher Profile Dizayn Tizimi va UI Spetsifikatsiyasi

> **Hujjat maqsadi:** Ushbu hisobot `/admin-panel/teachers/[teacherId]` sahifasida yaratilgan yuqori darajadagi dizayn tizimi (Glassmorphism, Hero banner, Breadcrumbs, 4-KPI kartalari, Skeleton animatsiyalari, Table/Grid qoliplari va File Service/Garbage Collection integratsiyasi)ni to'liq tahlil qilib, barcha qolgan asosiy sahifalar (**Kurslar**, **Xonalar**, **Guruhlar**, **Talabalar**) uchun qayta ishlatiluvchi universal arxitektura va dizayn shablonini taqdim etadi.

---

## 1. 📋 Ijroiya Xulosasi (Executive Summary)

CRM tizimida `/admin-panel/teachers/[teacherId]` sahifasi zamonaviy **SaaS Glassmorphism UI** standarti sifatida shakllantirildi. Ushbu standart quyidagi asosiy prinsiplarga tayanadi:

1. **Chuqur va Yengil Glassmorphism:** Yarim shaffof orqa fonlar (`bg-white/80 dark:bg-slate-900/80` yoki `90%`), nozik filtrlar (`backdrop-blur-md` / `backdrop-blur-xl`), yumaloqlangan burchaklar (`rounded-2xl` / `rounded-3xl`) va ingichka chegara chiziqlari (`border border-gray-100 dark:border-slate-800`).
2. **Yagona Navigatsiya (Breadcrumbs & Action Bar):** Orqaga qaytish tugmasi, ierarxik yo'l (Bosh sahifa > Bo'lim > Sahifa/Obyekt nomi) va o'ng tomonda asosiy harakat tugmalari (Action Buttons).
3. **Immersive Hero Banner:** Obyektning asosiy vizual ko'rinishi (avatar/rasm, yuklash funksiyasi, status indikatori, unvon/rol, tezkor kontaktlar va nusxa olish tugmalari).
4. **Standartlashtirilgan 4-KPI Metrika Tizimi:** 4 ta teng ustunli (`grid-cols-1 sm:grid-cols-2 lg:grid-cols-4`) statistik ko'rsatkichlar (Indigo, Blue, Violet, Amber ranglar palitrasida).
5. **2 Ustunli Ishchi Maydon (1/3 Shaxsiy/Asosiy ma'lumotlar + 2/3 Bog'langan Jadvallar/Amallar):** Ma'lumotlarni mantiqiy guruhlash.
6. **Zero-Flicker Skeleton Loading:** Sahifa yuklanishida tartibsiz aylanuvchi spinner o'rniga har bir blok (breadcrumbs, hero, 4 KPI, jadvallar) o'rnida animatsiyali placeholder (`animate-pulse`).
7. **Direct File Upload & Telegram DB Sync Garbage Collection:** 3001-portdagi File Upload Service bilan to'g'ridan-to'g'ri integratsiya va CRM xatoliklarida avtomatik o'chirish (`DELETE /api/delete/:fileName`).

---

## 2. 🎨 Asosiy Dizayn Elementlari va UI Standartlari

### 2.1 Glassmorphism va Ranglar Mosligi (Dark / Light Mode)

Dizayn tizimi Tailwind CSS v4 va `next-themes` bilan to'liq moslashgan:

| Element | Light Mode Klasslari | Dark Mode Klasslari | Xususiyati |
| :--- | :--- | :--- | :--- |
| **Sahifa foni** | `bg-transparent` / `bg-gray-50/50` | `dark:bg-slate-950/40` | Silliq rang o'tishi (`transition-colors duration-200`) |
| **Asosiy Karta (Card Container)** | `bg-white` yoki `bg-white/90` | `dark:bg-slate-900/90` | `backdrop-blur-md border border-gray-100 dark:border-slate-800 shadow-xl` |
| **Yordamchi/Ichki Bloklar** | `bg-gray-50` | `dark:bg-slate-800/60` | `border border-gray-100 dark:border-slate-700/50 rounded-xl` |
| **Ambient Gradient Yoritgichlar** | `bg-indigo-500/10` / `bg-violet-500/10` | `dark:bg-indigo-500/5` / `dark:bg-violet-500/5` | `blur-3xl rounded-full pointer-events-none` |
| **Matn Rangi (Primary)** | `text-gray-900` | `dark:text-white` / `dark:text-gray-100` | Yuqori kontrast |
| **Matn Rangi (Muted/Secondary)** | `text-gray-500` / `text-gray-600` | `dark:text-gray-400` / `dark:text-gray-300` | Yordamchi axborotlar |

---

### 2.2 Breadcrumbs va Top Navigation Patterni

Breadcrumbs foydalanuvchiga CRM ierarxiyasida qayerda turganini aniq ko'rsatadi va navigatsiyani qulaylashtiradi.

```tsx
{/* TOP NAVIGATION & BREADCRUMBS */}
<div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
  <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
    {/* Back button */}
    <button
      onClick={() => router.back()}
      className="p-2 hover:bg-gray-100 dark:hover:bg-slate-800 rounded-xl transition text-gray-700 dark:text-gray-200 flex items-center justify-center shadow-xs border border-gray-200 dark:border-slate-700/60"
      title="Ortga qaytish"
    >
      <ArrowLeft className="w-5 h-5" />
    </button>
    
    {/* Breadcrumbs Path */}
    <div className="flex items-center gap-1.5 ml-2 font-medium">
      <Link
        href="/admin-panel"
        className="hover:text-indigo-600 dark:hover:text-indigo-400 transition"
      >
        Bosh sahifa
      </Link>
      <ChevronRight className="w-4 h-4 text-gray-400" />
      <Link
        href="/admin-panel/teachers"
        className="hover:text-indigo-600 dark:hover:text-indigo-400 transition"
      >
        O'qituvchilar
      </Link>
      <ChevronRight className="w-4 h-4 text-gray-400" />
      <span className="text-gray-900 dark:text-gray-100 font-semibold truncate max-w-[200px]">
        {entityName || "Profil"}
      </span>
    </div>
  </div>

  {/* Header Actions */}
  <div className="flex items-center gap-2.5 self-end sm:self-auto">
    <button
      onClick={() => fileInputRef.current?.click()}
      className="inline-flex items-center gap-2 px-4 py-2 bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-700/80 hover:border-indigo-500 text-gray-700 dark:text-gray-200 font-medium rounded-xl text-sm shadow-xs hover:shadow-md transition active:scale-98"
    >
      <Upload className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
      <span>Rasm yuklash</span>
    </button>
    <button
      onClick={() => setIsEditModal(true)}
      className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-medium rounded-xl text-sm shadow-md hover:shadow-lg transition active:scale-98"
    >
      <Edit3 className="w-4 h-4" />
      <span>Tahrirlash</span>
    </button>
  </div>
</div>
```

---

### 2.3 Hero Banner Arxitekturasi va Interaktiv Avatar

Hero Banner obyektning asosiy vizual markazi hisoblanadi.

```tsx
{/* HERO PROFILE BANNER CARD */}
<div className="relative overflow-hidden rounded-3xl bg-white dark:bg-slate-900/90 border border-gray-100 dark:border-slate-800 shadow-xl p-6 sm:p-8 backdrop-blur-md">
  {/* Ambient glowing gradient spots */}
  <div className="absolute top-0 right-0 -mr-16 -mt-16 w-64 h-64 rounded-full bg-indigo-500/10 dark:bg-indigo-500/5 blur-3xl pointer-events-none" />
  <div className="absolute bottom-0 left-0 -ml-16 -mb-16 w-64 h-64 rounded-full bg-violet-500/10 dark:bg-violet-500/5 blur-3xl pointer-events-none" />

  <div className="relative z-10 flex flex-col md:flex-row items-center md:items-start gap-6 lg:gap-8">
    {/* Interactive Avatar Area */}
    <div className="relative group shrink-0">
      <input
        type="file"
        ref={fileInputRef}
        accept="image/png,image/jpeg,image/webp,image/jpg"
        onChange={handleFileInputChange}
        className="hidden"
      />
      <div
        onClick={() => fileInputRef.current?.click()}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={`w-32 h-32 sm:w-36 sm:h-36 rounded-full overflow-hidden relative cursor-pointer ring-4 shadow-xl transition-all duration-300 ${
          isDragging
            ? 'ring-indigo-500 scale-105 shadow-indigo-500/30'
            : 'ring-indigo-500/30 dark:ring-indigo-400/20 group-hover:ring-indigo-600 dark:group-hover:ring-indigo-400 group-hover:shadow-2xl'
        }`}
      >
        {currentImageSrc && !imageError ? (
          <img
            src={currentImageSrc}
            alt="Avatar"
            onError={() => setImageError(true)}
            className="w-full h-full object-cover transition duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-tr from-indigo-600 via-indigo-500 to-violet-600 flex items-center justify-center text-white font-bold text-3xl sm:text-4xl shadow-inner select-none">
            {initials}
          </div>
        )}

        {/* Hover Camera Overlay */}
        <div className="absolute inset-0 bg-black/60 backdrop-blur-xs flex flex-col items-center justify-center text-white opacity-0 group-hover:opacity-100 transition-opacity duration-200 p-2 text-center select-none">
          <Camera className="w-7 h-7 mb-1 drop-shadow" />
          <span className="text-xs font-semibold leading-tight">Rasmni o'zgartirish</span>
        </div>

        {/* Uploading Spinner Overlay */}
        {isUploading && (
          <div className="absolute inset-0 bg-indigo-950/80 backdrop-blur-xs flex flex-col items-center justify-center text-white z-20">
            <Loader2 className="w-8 h-8 animate-spin text-indigo-400 mb-1" />
            <span className="text-[11px] font-medium">Yuklanmoqda...</span>
          </div>
        )}
      </div>

      {/* Floating Action Button */}
      <button
        onClick={(e) => {
          e.stopPropagation()
          fileInputRef.current?.click()
        }}
        disabled={isUploading}
        className="absolute bottom-1 right-1 p-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-full shadow-lg border-2 border-white dark:border-slate-900 transition-transform active:scale-90 hover:scale-110"
      >
        <Camera className="w-4 h-4" />
      </button>
    </div>

    {/* Entity Basic Details & Badges */}
    <div className="flex-1 text-center md:text-left space-y-3">
      <div className="flex flex-wrap items-center justify-center md:justify-start gap-2.5">
        {/* Status Badge */}
        <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 font-semibold text-xs rounded-full border border-emerald-200 dark:border-emerald-800/60">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          Faol
        </span>
        {/* Role / Category Badge */}
        <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300 font-semibold text-xs rounded-full border border-indigo-200 dark:border-indigo-800/60">
          <GraduationCap className="w-3.5 h-3.5" />
          {roleOrCategory}
        </span>
        {/* Short ID Badge */}
        <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-gray-100 dark:bg-slate-800 text-gray-600 dark:text-gray-300 text-xs rounded-full">
          <Hash className="w-3 h-3 text-gray-400" />
          ID: {id.slice(0, 8)}...
        </span>
      </div>

      <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 dark:text-white tracking-tight">
        {fullNameOrTitle}
      </h1>

      <p className="text-sm text-gray-500 dark:text-gray-400 flex items-center justify-center md:justify-start gap-2">
        <Calendar className="w-4 h-4 text-indigo-500" />
        Yaratilgan / Kiritilgan: {formattedDate}
      </p>

      {/* Quick Attributes / One-Click Copy Pills */}
      <div className="flex flex-wrap items-center justify-center md:justify-start gap-3 pt-1">
        {email && (
          <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-gray-50 dark:bg-slate-800/70 border border-gray-200 dark:border-slate-700/60 rounded-xl text-xs text-gray-700 dark:text-gray-200">
            <Mail className="w-3.5 h-3.5 text-indigo-500" />
            <span>{email}</span>
            <button onClick={() => handleCopy(email, 'email')} title="Nusxa olish">
              {copiedField === 'email' ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
            </button>
          </div>
        )}
        {phone && (
          <a
            href={`tel:${phone}`}
            className="inline-flex items-center gap-2 px-3 py-1.5 bg-gray-50 dark:bg-slate-800/70 border border-gray-200 dark:border-slate-700/60 rounded-xl text-xs text-gray-700 dark:text-gray-200 hover:border-indigo-500 transition"
          >
            <Phone className="w-3.5 h-3.5 text-emerald-500" />
            <span>{phone}</span>
          </a>
        )}
      </div>
    </div>
  </div>
</div>
```

---

### 2.4 Standartlashtirilgan 4-KPI Metrika Tizimi

Barcha sahifalarda 4 ta KPI kartalari bir xil proporsiya va rang sxemasiga ega:

```tsx
<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
  {/* Card 1: Indigo */}
  <div className="bg-white dark:bg-slate-900/80 border border-gray-100 dark:border-slate-800/80 rounded-2xl p-5 shadow-sm hover:shadow-md transition-all">
    <div className="flex items-center justify-between">
      <span className="text-sm font-medium text-gray-500 dark:text-gray-400">
        Biriktirilgan Guruhlar
      </span>
      <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
        <Layers className="w-5 h-5" />
      </div>
    </div>
    <div className="mt-3 flex items-baseline gap-2">
      <span className="text-3xl font-bold text-gray-900 dark:text-white">{stat1Value}</span>
      <span className="text-xs text-gray-400">ta faol</span>
    </div>
  </div>

  {/* Card 2: Blue */}
  <div className="bg-white dark:bg-slate-900/80 border border-gray-100 dark:border-slate-800/80 rounded-2xl p-5 shadow-sm hover:shadow-md transition-all">
    <div className="flex items-center justify-between">
      <span className="text-sm font-medium text-gray-500 dark:text-gray-400">
        Jami O'quvchilar
      </span>
      <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 flex items-center justify-center">
        <Users className="w-5 h-5" />
      </div>
    </div>
    <div className="mt-3 flex items-baseline gap-2">
      <span className="text-3xl font-bold text-gray-900 dark:text-white">{stat2Value}</span>
      <span className="text-xs text-gray-400">nafar talaba</span>
    </div>
  </div>

  {/* Card 3: Violet */}
  <div className="bg-white dark:bg-slate-900/80 border border-gray-100 dark:border-slate-800/80 rounded-2xl p-5 shadow-sm hover:shadow-md transition-all">
    <div className="flex items-center justify-between">
      <span className="text-sm font-medium text-gray-500 dark:text-gray-400">
        O'qitilayotgan Kurslar
      </span>
      <div className="w-10 h-10 rounded-xl bg-violet-50 dark:bg-violet-950/50 text-violet-600 dark:text-violet-400 flex items-center justify-center">
        <BookOpen className="w-5 h-5" />
      </div>
    </div>
    <div className="mt-3 flex items-baseline gap-2">
      <span className="text-3xl font-bold text-gray-900 dark:text-white">{stat3Value}</span>
      <span className="text-xs text-gray-400">ta yo'nalish</span>
    </div>
  </div>

  {/* Card 4: Amber */}
  <div className="bg-white dark:bg-slate-900/80 border border-gray-100 dark:border-slate-800/80 rounded-2xl p-5 shadow-sm hover:shadow-md transition-all">
    <div className="flex items-center justify-between">
      <span className="text-sm font-medium text-gray-500 dark:text-gray-400">
        Dars Mashg'ulotlari
      </span>
      <div className="w-10 h-10 rounded-xl bg-amber-50 dark:bg-amber-950/50 text-amber-600 dark:text-amber-400 flex items-center justify-center">
        <Clock className="w-5 h-5" />
      </div>
    </div>
    <div className="mt-3 flex items-baseline gap-2">
      <span className="text-3xl font-bold text-gray-900 dark:text-white">{stat4Value}</span>
      <span className="text-xs text-gray-400">ta jadval</span>
    </div>
  </div>
</div>
```

---

### 2.5 Ikki Ustunli Ishchi Maydon (1/3 Tafsilotlar + 2/3 Jadvallar)

```tsx
<div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
  {/* LEFT COLUMN: Shaxsiy / Parametrlar Kartasi (1/3) */}
  <div className="bg-white dark:bg-slate-900/80 border border-gray-100 dark:border-slate-800/80 rounded-3xl p-6 shadow-sm space-y-6 h-fit">
    <div className="flex items-center justify-between border-b border-gray-100 dark:border-slate-800 pb-4">
      <div className="flex items-center gap-2.5">
        <div className="p-2 bg-indigo-50 dark:bg-indigo-950/50 rounded-xl text-indigo-600 dark:text-indigo-400">
          <User className="w-5 h-5" />
        </div>
        <h3 className="text-base font-bold text-gray-900 dark:text-white">
          Asosiy Ma'lumotlar
        </h3>
      </div>
      <button
        onClick={() => setIsEditModal(true)}
        className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
      >
        Tahrirlash
      </button>
    </div>

    {/* Parameter Rows */}
    <div className="space-y-4 text-sm">
      <div className="space-y-1">
        <span className="text-xs text-gray-400 uppercase tracking-wider font-semibold">
          Maydon nomi
        </span>
        <div className="flex items-center justify-between bg-gray-50 dark:bg-slate-800/50 p-2.5 rounded-xl border border-gray-100 dark:border-slate-700/50">
          <span className="text-gray-800 dark:text-gray-200 font-medium">Qiymat</span>
        </div>
      </div>
    </div>
  </div>

  {/* RIGHT COLUMN: Bog'langan Ma'lumotlar / Jadvallar (2/3) */}
  <div className="lg:col-span-2 space-y-6">
    <div className="bg-white dark:bg-slate-900/80 border border-gray-100 dark:border-slate-800/80 rounded-3xl p-6 shadow-sm space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-base font-bold text-gray-900 dark:text-white">
          Biriktirilgan Guruhlar / Elementlar
        </h3>
      </div>

      {/* Table Content or Empty State */}
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm text-gray-600 dark:text-gray-300">
          <thead className="bg-gray-50 dark:bg-slate-800/60 text-gray-700 dark:text-gray-300 text-xs font-semibold uppercase tracking-wider rounded-xl">
            <tr>
              <th className="px-4 py-3 rounded-l-xl">Nomi</th>
              <th className="px-4 py-3">Holat</th>
              <th className="px-4 py-3 text-right rounded-r-xl">Amal</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 dark:divide-slate-800">
            {/* Table rows */}
          </tbody>
        </table>
      </div>
    </div>
  </div>
</div>
```

---

### 2.6 To'liq Skeleton Loading Arxitekturasi

Sahifa yuklanayotgan paytda "loading text" yoki oddiy spinner o'rniga haqiqiy sahifaning o'lchamlarini aks ettiruvchi Skeleton qo'llaniladi:

```tsx
if (loading && (!data || data.length === 0)) {
  return (
    <div className="p-4 md:p-8 space-y-6 w-full max-w-7xl mx-auto animate-pulse">
      {/* 1. Breadcrumbs Skeleton */}
      <div className="h-8 bg-gray-200 dark:bg-slate-800 rounded-lg w-64" />
      {/* 2. Hero Banner Skeleton */}
      <div className="h-48 bg-gray-200 dark:bg-slate-800 rounded-2xl" />
      {/* 3. 4-KPI Grid Skeleton */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="h-28 bg-gray-200 dark:bg-slate-800 rounded-2xl" />
        ))}
      </div>
      {/* 4. Two-Column Grid Skeleton */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="h-96 bg-gray-200 dark:bg-slate-800 rounded-2xl" />
        <div className="lg:col-span-2 h-96 bg-gray-200 dark:bg-slate-800 rounded-2xl" />
      </div>
    </div>
  )
}
```

---

### 2.7 Direct File Upload va Telegram DB Sync Garbage Collection Standarti

Fayl yuklash arxitekturasi `file_upload_logic.md` va `TeacherPage` talablariga to'liq mos keladi:

```typescript
const handleAvatarFile = async (file: File) => {
  // 1. Validatsiya
  const allowedTypes = ['image/png', 'image/jpeg', 'image/jpg', 'image/webp']
  if (!allowedTypes.includes(file.type)) {
    alert("Faqat PNG, JPG, JPEG yoki WEBP formatidagi rasmlar qabul qilinadi!")
    return
  }

  const maxSize = 5 * 1024 * 1024 // 5MB
  if (file.size > maxSize) {
    alert("Fayl hajmi 5MB dan oshmasligi kerak!")
    return
  }

  // 2. Optimistic Preview
  const objectUrl = URL.createObjectURL(file)
  setPreviewImage(objectUrl)
  setIsUploading(true)

  let uploadedFileName: string | null = null

  try {
    // 1-Qadam: File Upload Service (3001) ga to'g'ridan-to'g'ri yuborish
    const fileFormData = new FormData()
    fileFormData.append('file', file, file.name)

    const uploadRes = await fetch('http://localhost:3001/api/upload', {
      method: 'POST',
      body: fileFormData,
    })

    if (!uploadRes.ok) {
      throw new Error("Fayl yuklash xizmatida xatolik yuz berdi!")
    }

    const uploadData = await uploadRes.json()
    uploadedFileName = uploadData.fileName // Masalan: AgADBA123...png

    // 2-Qadam: CRM Backend'ga String fileName'ni yuborish
    await api.patch(`/users/avatar/${userId}`, {
      image: uploadedFileName,
    })

    // 3-Qadam: Global State'ni sahifa qayta yuklanmasdan reaktiv yangilash
    // update state ...
    alert("Rasm muvaffaqiyatli yangilandi!")
  } catch (err: any) {
    console.error("Upload error:", err)
    setPreviewImage(null)

    // 3-Qadam (Garbage Collection): CRM xato bersa, Telegram DB Sync'dagi yetim faylni o'chirish
    if (uploadedFileName) {
      try {
        await fetch(`http://localhost:3001/api/delete/${uploadedFileName}`, {
          method: 'DELETE',
        })
      } catch (cleanupErr) {
        console.error("Cleanup error:", cleanupErr)
      }
    }

    alert(err?.message || "Yuklashda xatolik yuz berdi. Fayl qayta tozalandi.")
  } finally {
    setIsUploading(false)
  }
}
```

---

## 3. 🗺️ Qolgan Sahifalarni Yangilash Xaritasi (Target Pages Gap Analysis)

Quyida barcha qolgan sahifalarning joriy holati va yangilanishi lozim bo'lgan aniq o'zgarishlar keltirilgan:

### 3.1 📘 Kurslar Sahifalari (`/admin-panel/courses` va `/admin-panel/courses/[courseId]`)

| Sahifa | Joriy Holat (Current Gap) | Kiritiladigan O'zgarishlar (Teacher Profile Standarti) |
| :--- | :--- | :--- |
| **Ro'yxat sahifasi** (`/admin-panel/courses`) | 3 ta KPI kartasi, standart breadcrumbs yo'q, `CreateCourse` modali o'ng chekka drawer ko'rinishida. | 1. Breadcrumbs qo'shish.<br>2. 4 ta KPI kartasi: Jami Kurslar, Faol (Published), Kutilayotgan (Draft), O'rtacha Kurs Narxi.<br>3. `CreateCourse` modalini markaziy Glassmorphism oynaga o'tkazish.<br>4. File upload (Direct Upload 3001 + Garbage Collection) to'liq joriy qilish. |
| **Profil / Detal sahifasi** (`/admin-panel/courses/[courseId]`) | Juda sodda, ko'k rangli sarlavha, stat kartalari yo'q, xom jadval. | 1. Breadcrumbs: Bosh sahifa > Kurslar > [Kurs Nomi].<br>2. Hero Banner: Kurs rasmi, narxi, oylik/haftalik davomiyligi, Faol/Draft badjlari, rasm almashtirish tugmasi.<br>3. 4-KPI Grid: Biriktirilgan Guruhlar, Jami Talabalar, Biriktirilgan Ustozlar, Jami Dars Soatlari.<br>4. 2-Ustunli Ishchi Maydon: Chapda Kurs Sozlamalari, O'ngda Guruhlar va Darslar jadvallari.<br>5. To'liq Skeleton loading. |

---

### 3.2 🚪 Xonalar Sahifalari (`/admin-panel/rooms` va `/admin-panel/rooms/[lidId]`)

| Sahifa | Joriy Holat (Current Gap) | Kiritiladigan O'zgarishlar (Teacher Profile Standarti) |
| :--- | :--- | :--- |
| **Ro'yxat sahifasi** (`/admin-panel/rooms`) | Yuqorida umumiy KPI kartalari yo'q, kartochkalar oddiy Card ko'rinishida. | 1. Breadcrumbs qo'shish.<br>2. 4-KPI Grid: Jami Xonalar, Ochiq Xonalar, Yopiq Xonalar, Jami O'quvchi Sig'imi (Pleaces).<br>3. Xonalar gridini Glassmorphism hover-lift effektlari bilan boyitish.<br>4. Standart Skeleton holatini qo'shish. |
| **Profil / Detal sahifasi** (`/admin-panel/rooms/[lidId]`) | Test/Hardcoded ma'lumotlar bor, pushti rangli `ring-pink-700`, dizaynsiz bloklar. | 1. Breadcrumbs: Bosh sahifa > Xonalar > [Xona Nomi - #Raqami].<br>2. Hero Banner: Xona ikonkasi/rasmi, Ochiq/Yopiq status badji, sig'imi, xona raqami.<br>3. 4-KPI Grid: Biriktirilgan Guruhlar, Jami O'quvchilar, Dars Mashg'ulotlari, To'lovlar miqdori.<br>4. 2-Ustunli Ishchi Maydon: Chapda Xona texnik parametrlari, O'ngda Guruhlar va Dars jadvallari.<br>5. To'liq Skeleton loading. |

---

### 3.3 👥 Guruhlar Sahifalari (`/admin-panel/groupes` va `/admin-panel/groupes/[groupid]`)

| Sahifa | Joriy Holat (Current Gap) | Kiritiladigan O'zgarishlar (Teacher Profile Standarti) |
| :--- | :--- | :--- |
| **Ro'yxat sahifasi** (`/admin-panel/groupes`) | 4 ta stat mavjud, lekin Breadcrumbs yo'q, dizayn detallari eskirgan. | 1. Breadcrumbs qo'shish.<br>2. 4-KPI Grid ranglarini standartlashtirish (Indigo, Blue, Violet, Amber).<br>3. Glassmorphism qidiruv va filtr panelini yangilash.<br>4. Jadval satrlarida status va tezkor o'tish tugmalarini moslash. |
| **Profil / Detal sahifasi** (`/admin-panel/groupes/[groupid]`) | Juda kichik `max-w-md` bitta kartochka, darslar va talabalar ro'yxati chiqmaydi. | 1. Breadcrumbs: Bosh sahifa > Guruhlar > [Guruh Nomi].<br>2. Hero Banner: Guruh nomi, Kurs nomi, Ustoz ismi, Boshlanish sanasi, Faol/Tugagan/Kutilmoqda badjlari.<br>3. 4-KPI Grid: Guruhdagi Talabalar, O'tilgan Darslar, To'lov Qilganlar, Kurs Narxi.<br>4. 2-Ustunli Ishchi Maydon: Chapda Guruh tafsilotlari (Xona, Vaqt, Ustoz telefoni), O'ngda Talabalar ro'yxati va Darslar taqvimi.<br>5. To'liq Skeleton loading. |

---

### 3.4 🎓 Talabalar Sahifalari (`/admin-panel/students` va `/admin-panel/students/[studentId]`)

| Sahifa | Joriy Holat (Current Gap) | Kiritiladigan O'zgarishlar (Teacher Profile Standarti) |
| :--- | :--- | :--- |
| **Ro'yxat sahifasi** (`/admin-panel/students`) | Faqat 2 ta stat mavjud, Breadcrumbs yo'q, mobil ko'rinishi cheklangan. | 1. Breadcrumbs qo'shish.<br>2. 4-KPI Grid: Jami O'quvchilar, Faol O'quvchilar, Guruhlarga Biriktirilganlar, Yangi Qo'shilganlar.<br>3. Glassmorphism qidiruv va jadval strukturasini boyitish.<br>4. Standart Skeleton UI. |
| **Profil / Detal sahifasi** (`/admin-panel/students/[studentId]`) | Kichik `max-w-md` karta, avatar yuklash yo'q (oddiy placeholder), dizayn Teacher Profile dan ancha orqada. | 1. Breadcrumbs: Bosh sahifa > Talabalar > [Talaba To'liq Ismi].<br>2. Hero Banner: Interaktiv Avatar (Direct Upload 3001 + Garbage Collection), status badji, telefon/email nusxa olish pilli.<br>3. 4-KPI Grid: A'zo Guruhlar, O'qiyotgan Kurslar, Qatnashgan Darslar, To'lovlar.<br>4. 2-Ustunli Ishchi Maydon: Chapda Shaxsiy Ma'lumotlar va Guruhga biriktirish formasi, O'ngda Biriktirilgan Guruhlar jadvali va Davomat/To'lovlar jadvallari.<br>5. To'liq Skeleton loading. |

---

## 4. 🧩 Qayta Ishlatiluvchi Komponentlar va Kod Tavsiyalari

Ushbu arxitektura bo'yicha kelajakda dasturchi agentlar uchun tavsiya etiladigan yordamchi komponentlar:

1. **`src/components/ui/PageBreadcrumbs.tsx`**: Dinamik router orqali ierarxiya hosil qiluvchi va orqaga qaytish tugmasiga ega breadcrumbs.
2. **`src/components/ui/KpiCard.tsx` va `KpiGrid.tsx`**: 4 ta standart KPI kartochkasini bitta props massivi orqali render qiluvchi komponent.
3. **`src/components/ui/HeroBanner.tsx`**: Avatar yuklash (drag-drop, hover camera, loader) va badge guruhini o'z ichiga olgan universal banner.
4. **`src/components/ui/DetailSkeleton.tsx`**: Hero, 4-KPI va 2 ustunli jadval uchun universal yuklanish skeleti.
5. **`src/lib/fileUpload.ts`**: File Upload Service (3001) ga yuklash va xatolikda `DELETE /api/delete/:fileName` chaqirish bo'yicha yagona yordamchi funksiya.

---

## 5. 🛠️ Sifat va Texnik Nazorat (Quality & Verification Checklist)

- [x] **Dark / Light Mode:** Barcha matnlar, orqa fonlar va chegara ranglari `dark:` prefikslari bilan to'liq qamrab olingan (`globals.css` dagi oklch ranglar tizimiga mos).
- [x] **Responsive Layout:** Mobil qurilmalarda (`sm`, `md`) 1 ta ustun, planshetlarda 2 ta, katta ekranlarda (`lg`, `xl`) 3 va 4 ustunli to'liq moslashuvchanlik.
- [x] **Garbage Collection:** Har qanday rasm yuklashda CRM backend xatosi yuz bersa, File Service'dan orphan fayl o'chiriladi.
- [x] **Type Safety & Build:** TypeScript xatoliklarisiz toza interfeyslar (`interface`, `types/index.ts`).
