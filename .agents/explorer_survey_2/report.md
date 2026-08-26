# Admin Panelini To'liq Qayta Loyihalash Bo'yicha Tahliliy Hisobot (Survey & Architecture Report)

Ushbu hisobot CRM frontend tizimining barcha asosiy ma'muriy (admin-panel) sahifalarini (Kurslar, Xonalar, Guruhlar, Talabalar, Statistika va umumiy UI komponentlar) o'rganish, O'qituvchi profili (`/admin-panel/teachers/[teacherId]`) dizayn standarti (Glassmorphism, Tailwind CSS, 4 ta KPI kartochkasi, Hero banner, Breadcrumbs, Skeleton yuklanish animatsiyasi, Telegram DB Sync GC integratsiyasi) asosida qayta ishlash rejasini o'z ichiga oladi.

---

## 1. Umumiy Tizim Arxitekturasi va Loyiha Holati

### 1.1 Global Holat Boshqaruvi (Zustand Store)
- **Fayl**: `src/lib/ui.state.ts`
- **Store-lar**:
  - `useAllFetchedData`: `rooms`, `courses`, `groupes`, `users`, `students`, `teachers`, `lessons`, `loading`, `error`, `fetchAll()` va individual setterlar (`setRooms`, `setCourses`, `setGroupes`, `setUsers`, `setStudents`, `setTeachers`, `setLessons`).
  - `useSelectedStore`: Tanlangan entity ID lari (`selectedTeacherId`, `selectedCourseId`, `selectedGroupId`, `selectedLessonId`, `selectedStudentId`, `selectedIds`).
  - `useModalStore`: Modal oynalar holati (`isOpen`, `target`, `openModal`, `closeModal`).
  - `TargetFolderStore`: Chap menyuning faol elementi (`currentFolder`, `setFolder`).

### 1.2 Telegram DB Sync va Fayl Yuklash / Garbage Collection (GC) Tizimi
- **Fayl Yuklash Serveri**: `http://localhost:3001/api/upload` (Multipart FormData: `file`)
- **Fayl O'chirish (GC) Serveri**: `DELETE http://localhost:3001/api/delete/:fileName`
- **Joriy Holat**:
  - `teachers/[teacherId]/page.tsx`: To'liq integratsiya qilingan (avval 3001 ga yuklanadi, `fileName` olinadi, CRM ga patch qilinadi; agar CRM xato bersa darhol `DELETE /api/delete/:fileName` chaqiriladi).
  - `components/modal/CreateUser.tsx` va `components/modal/UpdateUser.tsx`: To'liq integratsiya qilingan.
  - `students/[studentId]/page.tsx`: **Avatar yuklash va GC funksiyasi yo'q** (qo'shilishi shart).
  - `components/modal/CreateCourse.tsx` va `components/modal/UodateCourseModal.tsx`: Hozirda to'g'ridan-to'g'ri backend multipart yubormoqda, GC mexanizmi yo'q.

---

## 2. Sahifalar Bo'yicha Chuqur Tahlil va Qayta Loyihalash Takliflari

---

### 2.1 Kurslar (Courses)

#### A. Kurslar Ro'yxati Sahifasi
- **Fayl yo'li**: `src/app/admin-panel/courses/page.tsx`
- **Komponentlar iyerarxiyasi**:
  - `CoursesRender` (Asosiy sahifa)
    - Sahifa sarlavhasi va "Yangi kurs qo'shish" tugmasi
    - 3 ta statistika kartasi (Jami, Faol, Kutilayotgan)
    - Qidiruv va holat bo'yicha filter paneli (`all`, `published`, `draft`)
    - Kurslar kartalari paneli (`Course Card Grid`):
      - Rasm / `BookOpen` ikonka
      - Holat nishoni (`Faol` / `Nofaol`)
      - Tahrirlash overlay tugmasi (`CourseUpdateModal` ni ochadi)
      - Kurs ma'lumotlari: nomi, narxi, oylik/daqiqalik davomiyligi, hafta kunlari
      - Amallar: "E'lon qilish/Bekor qilish" va "Ko'rish" (`/admin-panel/courses/[courseId]`)
    - Modal oynalar: `CreateCourse` va `CourseUpdateModal`
- **Data Fetching Hooks / API**:
  - `useAllFetchedData()` (`GlobalCourses`), `useSelectedStore()` (`setCourseId`)
  - `Courses.coursesApi.getAll()` (`GET /courses/get-all`)
  - `Courses.coursesApi.update()` (`PATCH /courses/update-one/:id`)
- **Qayta loyihalash talablari (Layout, Hero, Breadcrumb, Glassmorphism)**:
  - **Hero Banner & Breadcrumbs**: Sahifa yuqorisiga `Bosh sahifa > Kurslar` yo'naltiruvchi Breadcrumb va zamonaviy gradientli Hero sarlavha paneli qo'shish.
  - **4 ta KPI Kartasi** (hozirgi 3 ta o'rniga 4 ta to'liq KPI):
    1. 📘 **Jami Kurslar**: `courses.length` (Markazdagi barcha ta'lim yo'nalishlari soni). Rang: Indigo.
    2. 🟢 **Faol Kurslar (Nashr etilgan)**: `courses.filter(c => c.published).length` (Talabalar qabul qilinayotgan kurslar). Rang: Emerald.
    3. 🟡 **Qoralama (Draft) Kurslar**: `courses.filter(c => !c.published).length` (Tayyorlanayotgan kurslar). Rang: Amber.
    4. 💳 **O'rtacha Kurs Narxi**: `Math.round(courses.reduce((acc, c) => acc + (c.price || 0), 0) / (courses.length || 1))` so'm. Rang: Violet.
  - **Filter & Search Paneli**: Glassmorphism uslubidagi `backdrop-blur-md bg-white/80 dark:bg-slate-900/80 border border-gray-100 dark:border-slate-800/80` ko'rinishiga keltirish.
  - **Modallar**: Hozirgi `w-[35%]` qattiq o'ng tomondan chiquvchi shakldan, markaziy / responsiv glassmorphic modallarga o'tkazish.
- **Yuklanish Holati & Skeleton**:
  - Hozirgi xom `animate-pulse` o'rniga zamonaviy `CourseCardSkeleton` (rasm, sarlavha, narx, hafta kunlari va amallar tugmalari uchun) hamda `KpiSkeleton` joriy etish.

#### B. Kurs Tafsilotlari Sahifasi
- **Fayl yo'li**: `src/app/admin-panel/courses/[courseId]/page.tsx`
- **Komponentlar iyerarxiyasi**:
  - `CoursePage`
    - Ortga qaytish tugmasi
    - Kurs qisqa kartasi (rasm, narx, davomiylik)
    - Guruhlar jadvali (`groupesByCourseId`)
- **Data Fetching Hooks / API**:
  - `Courses.coursesApi.getOne(courseId)` (`GET /courses/get-one/:id`)
  - `useAllFetchedData()` (`groupes`, `fetchAll`, `loading`, `error`)
- **Qayta loyihalash talablari**:
  - **Hero Banner**: Kurs rasmi (katta avatar/banner), kurs nomi, narxi, oylik davomiyligi, dars davomiyligi, nashr holati, "Kursni tahrirlash" tugmasi.
  - **Breadcrumbs**: `Bosh sahifa > Kurslar > [Kurs Nomi]`.
  - **4 ta KPI Kartasi**:
    1. 👥 **Biriktirilgan Guruhlar**: `groupesByCourseId.length`
    2. 🎓 **Jami O'quvchilar**: `groupesByCourseId.reduce((sum, g) => sum + (g.studentCount || 0), 0)`
    3. 🧑‍🏫 **Jalblangan Ustozlar**: Ushbu kurs guruhlarini o'tuvchi unikal o'qituvchilar soni.
    4. 💰 **Oylik Daromad Salohiyati**: `groupesByCourseId.reduce((sum, g) => sum + (g.studentCount || 0) * (course.price || 0), 0)` so'm.
  - **Guruhlar Jadvali**: Glassmorphic jadval (Guruh nomi, O'qituvchi, Xona, Boshlanish sanasi, Holat, Amallar).
  - **Skeleton**: Kurs profili va guruhlar jadvali uchun to'liq pulse skeleton.

---

### 2.2 Xonalar (Rooms)

#### A. Xonalar Ro'yxati Sahifasi
- **Fayl yo'li**: `src/app/admin-panel/rooms/page.tsx`
- **Komponentlar iyerarxiyasi**:
  - `RoomsPage`
    - Sarlavha va "Yangi xona qo'shish" tugmasi
    - Qidiruv va holat filtri (`all`, `open`, `closed`)
    - Xonalar grid kartalari (`Card`):
      - Holat chizig'i (`isOpen` ga qarab yashil/qizil)
      - Xona nomi, raqami, o'rinlar soni (`pleaces`)
      - Statistik ko'rsatkichlar: Guruhlar, Talabalar, Darslar soni
    - Modal: `CreateRoom` (`src/components/modal/CreateRoom.tsx`)
- **Data Fetching Hooks / API**:
  - `Rooms.getAllStatistika()` (`GET /rooms/get-all/statistika/romms`)
  - `Rooms.createRoom()` (`POST /rooms/create`)
- **Qayta loyihalash talablari**:
  - **Hero Banner & Breadcrumbs**: `Bosh sahifa > Xonalar` breadcrumb, zamonaviy gradientli Hero boshqaruv paneli.
  - **4 ta KPI Kartasi** (Hozir xonalar sahifasida yuqori KPI kartalari mavjud emas):
    1. 🚪 **Jami Xonalar**: `stats.length` (Markazdagi barcha mavjud xonalar). Rang: Blue.
    2. 🟢 **Faol (Ochiq) Xonalar**: `stats.filter(r => r.isOpen).length` (Dars o'tishga tayyor xonalar). Rang: Emerald.
    3. 🪑 **Jami O'quvchi O'rinlari (Sig'im)**: `stats.reduce((acc, r) => acc + (r.pleaces || 0), 0)` nafar. Rang: Violet.
    4. 📚 **O'tkazilayotgan Guruhlar / Darslar**: `stats.reduce((acc, r) => acc + (r.groupCount || 0), 0)` ta guruh. Rang: Amber.
  - **Xonalar Kartalari**: Glassmorphism backdrop-blur dizayni, hover effektlari, to'liq responsiv grid (1 / 2 / 3 / 4 ustun).
  - **CreateRoom Modali**: Hozirgi primitiv formani zamonaviy Glassmorphic dialog modaliga aylantirish.
- **Yuklanish Holati & Skeleton**:
  - Hozirgi `Card animate-pulse` ni standartlashtirish va Hero + 4 KPI skeletonlarini qo'shish.

#### B. Xona Tafsilotlari Sahifasi
- **Fayl yo'li**: `src/app/admin-panel/rooms/[lidId]/page.tsx`
- **Komponentlar iyerarxiyasi**:
  - `RoomPage`
    - Fayl tepasida qolib ketgan mock array (`target`)
    - Ortga qaytish tugmasi
    - Xom ko'rinishdagi `ring-pink-700` va tartibsiz divlar
- **Data Fetching Hooks / API**:
  - `Groupes.getAllByRooId(lidId)` (`GET /groupes/get-all/by-roomid/:id`)
- **Qayta loyihalash talablari**:
  - **Hero Banner**: Xona nomi, Xona raqami, Sig'imi (o'rinlar), Ochiq/Yopiq holat nishoni.
  - **Breadcrumbs**: `Bosh sahifa > Xonalar > [Xona Nomi]`.
  - **4 ta KPI Kartasi**:
    1. 👥 **Biriktirilgan Guruhlar**: `data.length`
    2. 🎓 **Jami Talabalar**: `data.reduce((sum, g) => sum + (g.studentCount || 0), 0)`
    3. 🕒 **Rejalashtirilgan Darslar**: `data.reduce((sum, g) => sum + (g.lessonCount || 0), 0)`
    4. 💳 **To'lovlar / Faollik ko'rsatkichi**: `data.reduce((sum, g) => sum + (g.paymentCount || 0), 0)`
  - **2-Ustunli Glassmorphism Tartibi**:
    - Chap ustun: Xona parametrlari va bandlik grafigi.
    - O'ng ustun: Guruhlar ro'yxati va Dars jadvali (Vaqtlar, ustozlar, talabalar soni).
  - **Skeleton**: Sahifaning to'liq yuklanish skeletoni.

---

### 2.3 Guruhlar (Groups)

#### A. Guruhlar Ro'yxati Sahifasi
- **Fayl yo'li**: `src/app/admin-panel/groupes/page.tsx`
- **Komponentlar iyerarxiyasi**:
  - `GroupesRender`
    - Sarlavha va "Yangi guruh" tugmasi
    - 4 ta Statistika kartasi (Jami, Faol, Talabalar, Darslar)
    - Qidiruv va filtr select (`all`, `active`, `pending`, `ended`)
    - Guruhlar jadvali (Guruh & Kurs, O'qituvchi, Xona / Sana, Statistika piktogrammalari, Holat nishoni, Ko'rish amali)
    - Modal: `CreateGroup` (`src/components/modal/CreateGroup.tsx`)
- **Data Fetching Hooks / API**:
  - `useAllFetchedData()` (`groupes`)
  - `Groupes.getAllGroupes()` (`GET /groupes/get-all`)
  - `useSelectedStore()` (`setGroupId`, `setLessonId`)
- **Qayta loyihalash talablari**:
  - **Hero Banner & Breadcrumbs**: `Bosh sahifa > Guruhlar` breadcrumbs va zamonaviy guruh boshqaruv banneri.
  - **4 ta KPI Kartasi** (Dizaynini Teacher profilidagi gradient kartalarga moslashtirish):
    1. 📚 **Jami Guruhlar**: `allGroups.length`. Icon: `Layers`, Rang: Indigo.
    2. 🟢 **Faol (Boshlangan) Guruhlar**: `allGroups.filter(g => g.isStart && !g.isEnd).length`. Icon: `CheckCircle2`, Rang: Emerald.
    3. 👥 **Jami O'quvchilar**: `allGroups.reduce((acc, g) => acc + (g.studentCount || 0), 0)`. Icon: `Users`, Rang: Violet.
    4. ⏰ **Rejalashtirilgan Darslar**: `allGroups.reduce((acc, g) => acc + (g.lessonCount || 0), 0)`. Icon: `Clock`, Rang: Amber.
  - **Jadval & Mobil Kartalar**: Jadvalni to'liq Glassmorphic uslubga keltirish va mobil qurilmalar uchun alohida card ko'rinishini ta'minlash.
  - **CreateGroup Modali**: O'ng tomondan chiquvchi tor formani zamonaviy markaziy dialog shakliga o'tkazish.

#### B. Guruh Tafsilotlari Sahifasi
- **Fayl yo'li**: `src/app/admin-panel/groupes/[groupid]/page.tsx`
- **Komponentlar iyerarxiyasi**:
  - `GroupeRender`
    - Ortga qaytish tugmasi
    - Kichik qattiq chegara (`border-blue-500 max-w-md`) quti ichida guruh xususiyatlari
    - Holat o'zgartirish tugmasi va "Lessons" tugmasi
- **Data Fetching Hooks / API**:
  - `useAllFetchedData()`, `useSelectedStore()`
  - `Groupes.getOneGroupe(groupid)` (`GET /groupes/:id`)
- **Qayta loyihalash talablari**:
  - **To'liq Sahifa Qayta Qurilishi** (Hozirgi kichik quti o'rniga to'liq kenglikdagi 2 ustunli tizim):
    - **Hero Banner**: Guruh nomi, Kurs nomi, Biriktirilgan Ustoz, Xona, Boshlanish sanasi, Holat nishoni, "Guruh holatini o'zgartirish" va "Dars jadvali" tezkor amallar tugmalari.
    - **Breadcrumbs**: `Bosh sahifa > Guruhlar > [Guruh Nomi]`.
    - **4 ta KPI Kartasi**:
      1. 👥 **O'quvchilar Soni**: `selectedGroup.studentCount` nafar.
      2. 📅 **Darslar Soni**: `selectedGroup.lessonCount` ta dars.
      3. 💳 **To'lovlar Soni**: `selectedGroup.paymentCount` ta to'lov.
      4. 💰 **Kurs Narxi**: `selectedGroup.coursePrice.toLocaleString()` so'm.
    - **2-Ustunli Tuzilma**:
      - *Chap Ustun*: Guruh ma'lumotlari (O'qituvchi bilan aloqa, Xona raqami, Boshlanish sanasi, Oylik grafik).
      - *O'ng Ustun*: Darslar jadvali (`Lessons`) va Talabalar ro'yxati (`Students`) tablari hamda "Yangi Dars Qo'shish" (`CreateLesson`) va "Talaba Biriktirish" (`CreateStudentGroup`) tezkor tugmalari.

#### C. Guruh Darslari va Davomat Sahifalari
- **Fayllar**:
  - `src/app/admin-panel/groupes/[groupid]/lessons/page.tsx`
  - `src/app/admin-panel/groupes/[groupid]/lessons/[lessonid]/page.tsx`
  - `src/components/modal/CreateAttendence.tsx`
  - `src/components/modal/CreateLesson.tsx`
- **Qayta loyihalash talablari**:
  - Breadcrumbs (`Bosh sahifa > Guruhlar > [Guruh] > Darslar > Dars #[Raqam]`).
  - Glassmorphic davomat jadvali (Keltirilgan/Keltirilmagan checkboxlar, kelgan vaqti formati, saqlash tugmasi, xulosaviy statistika: Kelganlar %, Kelmaganlar soni).

---

### 2.4 Talabalar (Students)

#### A. Talabalar Ro'yxati Sahifasi
- **Fayl yo'li**: `src/app/admin-panel/students/page.tsx`
- **Komponentlar iyerarxiyasi**:
  - `StudentsPage`
    - Sarlavha va "Yangi O'quvchi" tugmasi
    - 2 ta statistika kartasi (Jami o'quvchilar, Faol o'quvchilar)
    - Qidiruv inputi
    - Talabalar jadvali (#, Avatar/Ism, Telefon, Tug'ilgan sana)
    - Modal: `CreateUser` (`onSuccess` orqali `/admin/create-role` `role: "STUDENT"`)
- **Data Fetching Hooks / API**:
  - `useAllFetchedData()` (`students`, `setStudents`, `loading`)
  - `api.post("/admin/create-role", { userId, role: "STUDENT" })`
- **Qayta loyihalash talablari**:
  - **Hero Banner & Breadcrumbs**: `Bosh sahifa > Talabalar` yo'nalishli zamonaviy banner.
  - **4 ta KPI Kartasi** (Hozir 2 ta, 4 taga yetkaziladi):
    1. 🎓 **Jami Talabalar**: `students.length` (Tizimda ro'yxatdan o'tgan barcha talabalar). Rang: Blue.
    2. 🟢 **Faol Talabalar**: `students.filter(s => !s.isDeleted).length` (Faol maqomdagi talabalar). Rang: Emerald.
    3. 🔴 **O'chirilgan / Nofaol Talabalar**: `students.filter(s => s.isDeleted).length`. Rang: Rose.
    4. 📚 **Guruhlarga Biriktirilganlar**: `groupes.reduce((acc, g) => acc + (g.studentCount || 0), 0)` umumiy qamrov. Rang: Violet.
  - **Jadval & Mobil Kartalar**: `teachers/page.tsx` kabi Desktop Table + Mobile Cards dualligi, Glassmorphism backdrop-blur, klik qilinganda `/admin-panel/students/[studentId]` ga ravon o'tish.
  - **Modal**: `CreateUser` oynasini glassmorphic markaziy modal shakliga keltirish.

#### B. Talaba Profili Sahifasi
- **Fayl yo'li**: `src/app/admin-panel/students/[studentId]/page.tsx`
- **Komponentlar iyerarxiyasi**:
  - `StudentPage`
    - Ortga qaytish tugmasi
    - Kichik karta (avatar, ism, email, telefon, tug'ilgan sana)
    - Guruh tanlash va biriktirish shakli
- **Data Fetching Hooks / API**:
  - `useAllFetchedData()` (`students`, `groupes`, `loading`)
  - `api.get("student-groups/getids/studentid/:studentId")`
  - `StudentGroupes.createStudentGroup()` (`POST /student-groups/create`)
  - `Users.usersApi.update()` / `api.patch('/users/avatar/:id')`
- **Qayta loyihalash talablari (Teacher profili andozasi asosida to'liq rekonstruksiya)**:
  1. **Top Navigation & Breadcrumbs**:
     - Ortga tugmasi, `Bosh sahifa > Talabalar > [Talaba To'liq Ismi]`.
     - O'ng tomonda: "Rasm yuklash" va "Profilni tahrirlash" harakat tugmalari.
  2. **Hero Banner & Interaktiv Avatar (R1 / R2 Talablari)**:
     - Avatar rasmi ustiga hover qilinganda kamera ikonchasi, click orqali fayl tanlash yoki Drag-and-Drop.
     - **Telegram DB Sync & GC**: Faylni `http://localhost:3001/api/upload` ga yuklash -> `fileName` olish -> `api.patch('/users/avatar/' + student.user.id, { image: fileName })` -> Agar xato yuz bersa darhol `DELETE http://localhost:3001/api/delete/${fileName}` orqali xotirani tozalash.
     - Talaba holati (Faol / Nofaol), Talaba ID raqami, bir marta bosish bilan Email va Telefon nusxalash (Copy to clipboard).
  3. **4 ta KPI Kartasi**:
     - 📘 **Biriktirilgan Guruhlar**: `existsGroupes.length` ta guruh.
     - 🎓 **O'qiyotgan Kurslar**: Biriktirilgan guruhlar bo'yicha unikal kurslar soni.
     - 📅 **O'quv Faolligi / Davomat**: Qatnashgan darslar soni / foizi.
     - 💳 **To'lov Holati**: Guruhlardagi to'lovlar soni.
  4. **2-Ustunli Asosiy Qism**:
     - *Chap Ustun (1/3)*: Shaxsiy ma'lumotlar kartasi (Email nusxalash bilan, Telefon, Tug'ilgan sana, Ota-onasining ismi, Talaba ID).
     - *O'ng Ustun (2/3)*:
       - Biriktirilgan Guruhlar jadvali (Guruh nomi, Kurs, Ustoz, Xona, Holat, Guruhga o'tish tugmasi).
       - Yangi Guruhga Biriktirish bloki (Chiroyli select va biriktirish amali).
  5. **Profilni Tahrirlash Modali**:
     - Ism, Familiya, Email, Telefon, Tug'ilgan sana, Parol yangilash formasi.
  6. **To'liq Skeleton Yuklanish Ekrani**:
     - Sahifa ochilayotganda `animate-pulse`li Hero, 4 ta KPI va 2 ustunli skelet bloklari.

---

### 2.5 Statistika va Bosh Sahifa (Dashboard & Shared Pages)
- **Fayllar**:
  - `src/app/admin-panel/page.tsx` (Bosh sahifa grafiklari — Recharts)
  - `src/app/admin-panel/statistika/page.tsx` (Umumiy statistika kartalari)
  - `src/components/Header.tsx` (Qorong'u/Yorug' rejim, foydalanuvchi menyusi)
  - `src/components/Left.tsx` (Yon panel navigatsiyasi)
- **Qayta loyihalash talablari**:
  - Bosh sahifadagi Recharts grafiklarini Glassmorphism kartalar bilan o'rash, Tooltip va o'qlarni Dark Mode ga moslash.
  - Statistika sahifasiga 6 ta kartaning har biriga qisqa oylik o'sish tendensiyasi indikatorlari qo'shish.
  - `Left.tsx` yon menyusidagi tugmalarga nozik hover va faol holat animatsiyalarini qo'shish.

---

## 3. UI/UX Dizayn Standartlari (Design System Spec)

| Element | Qiymatlar / Klasslar |
|---|---|
| **Fon (Light)** | `bg-gray-50` |
| **Fon (Dark)** | `dark:bg-[#0b0f19] dark:bg-[url('/gemini-svg.svg')] dark:bg-cover dark:bg-fixed` |
| **Glass Karta (Light)** | `bg-white border border-gray-100 shadow-sm hover:shadow-md` |
| **Glass Karta (Dark)** | `dark:bg-slate-900/80 dark:backdrop-blur-md dark:border-slate-800/80 shadow-sm hover:shadow-md` |
| **Hero Banner** | `relative overflow-hidden rounded-3xl bg-white dark:bg-slate-900/90 border border-gray-100 dark:border-slate-800 shadow-xl p-6 sm:p-8 backdrop-blur-md` |
| **Dekorativ Nur** | `absolute top-0 right-0 -mr-16 -mt-16 w-64 h-64 rounded-full bg-indigo-500/10 dark:bg-indigo-500/5 blur-3xl pointer-events-none` |
| **KPI Kartochkasi** | `rounded-2xl p-5 border border-gray-100 dark:border-slate-800/80 bg-white dark:bg-slate-900/80 transition-all hover:-translate-y-0.5` |
| **Nishonlar (Badges)** | `px-2.5 py-1 rounded-full text-xs font-semibold` (Emerald / Amber / Red / Indigo) |
| **Skeleton Loader** | `animate-pulse rounded-2xl bg-gray-200 dark:bg-slate-800` |

---

## 4. Aniqlangan Kod Xatolari va E'tibor Qaratilishi Kerak Bo'lgan Nuqtalar (Code Quality / Build)

1. **TypeScript Xatosi (`src/components/modal/UpdateUser.tsx`)**:
   - `defaultUser.firstName`, `defaultUser.lastName`, `defaultUser.father` xususiyatlari `UserFlat` turida mavjud emasligi sababli 6 ta type error mavjud.
   - `UserFlat` tipida (`src/features/users/types.ts`) yoki `UserType` tipida (`src/features/staffs/types.ts`) ushbu maydonlar to'liq moslashtirilishi lozim.
2. **Mock Qoldiqlari (`src/app/admin-panel/rooms/[lidId]/page.tsx`)**:
   - Fayl boshida `const target = [...]` ko'rinishidagi sinov ma'lumotlari mavjud va sahifa uslubi to'liq buzilgan (`ring-pink-700`).
3. **Modallarda Xatolar Boshqaruvi va GC**:
   - Barcha modal oynalarda fayl yuklash jarayonida `try-catch` ichida `http://localhost:3001/api/delete/:fileName` chaqiruvi ta'minlanishi zarur.

---

## 5. Bosqichma-bosqich Amalga Oshirish Rejasi (Implementation Roadmap)

1. **1-Bosqich**: Type xatolarini to'g'rilash va umumiy `Skeleton` / `Breadcrumb` komponentlarini unifikatsiya qilish.
2. **2-Bosqich**: Kurslar sahifalarini (`/courses` va `/courses/[courseId]`) to'liq Hero, 4 ta KPI, Glassmorphism va Skeleton bilan yangilash.
3. **3-Bosqich**: Xonalar sahifalarini (`/rooms` va `/rooms/[lidId]`) to'liq Hero, 4 ta KPI, guruhlar jadvali va Skeleton bilan yangilash.
4. **4-Bosqich**: Guruhlar sahifalarini (`/groupes`, `[groupid]`, `lessons`, `[lessonid]`) to'liq yangilash.
5. **5-Bosqich**: Talabalar sahifalarini (`/students` va `[studentId]`) O'qituvchi profili andozasi asosida interaktiv avatar, Telegram DB Sync GC, Hero, 4 ta KPI va tahrirlash modallari bilan to'liq qayta ishlash.
6. **6-Bosqich**: `npm run build` va to'liq cross-device responsive tekshiruvini o'tkazish.
