"use client"

import React, { useEffect, useMemo } from "react"
import Link from "next/link"
import { useAllFetchedData } from "@/lib/ui.state"
import {
  GraduationCap,
  Users,
  BookOpen,
  School,
  Calendar,
  Clock,
  ArrowUpRight,
  Sparkles,
  TrendingUp,
  Activity,
  Layers,
  ChevronRight,
  PlusCircle,
  BarChart3,
  CheckCircle2,
} from "lucide-react"
import {
  BarChart,
  Bar,
  AreaChart,
  Area,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from "recharts"

export default function Home() {
  const { fetchAll, loading, error, ...allData } = useAllFetchedData()

  useEffect(() => {
    fetchAll()
  }, [fetchAll])

  const {
    courses = [],
    groupes = [],
    lessons = [],
    teachers = [],
    students = [],
    rooms = [],
  } = allData

  // 1️⃣ Har bir kursdagi guruhlar soni
  const courseStats = useMemo(() => {
    return courses.map((course: any) => ({
      name: course.name?.length > 14 ? `${course.name.slice(0, 14)}...` : course.name,
      fullName: course.name,
      value: groupes.filter((g: any) => g.courseId === course.id).length,
      price: course.price,
    }))
  }, [courses, groupes])

  // 2️⃣ Har bir guruhdagi darslar soni
  const groupStats = useMemo(() => {
    return groupes.slice(0, 8).map((g: any) => ({
      name: g.name?.length > 12 ? `${g.name.slice(0, 12)}...` : g.name,
      fullName: g.name,
      value: lessons.filter((l: any) => l.groupId === g.id).length,
      students: g.studentCount || 0,
    }))
  }, [groupes, lessons])

  // Bugungi sana
  const todayFormatted = useMemo(() => {
    return new Date().toLocaleDateString("uz-UZ", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    })
  }, [])

  // Skeleton Loading
  if (loading && courses.length === 0) {
    return (
      <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-6 sm:space-y-8 animate-pulse">
        {/* Banner Skeleton */}
        <div className="h-44 rounded-3xl bg-gray-200 dark:bg-slate-800" />

        {/* 6 KPI Cards Skeleton */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="h-28 rounded-2xl bg-gray-200 dark:bg-slate-800" />
          ))}
        </div>

        {/* Charts Skeleton */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="h-80 rounded-3xl bg-gray-200 dark:bg-slate-800" />
          <div className="h-80 rounded-3xl bg-gray-200 dark:bg-slate-800" />
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center p-6 text-center">
        <div className="w-16 h-16 rounded-full bg-rose-50 dark:bg-rose-950/40 text-rose-500 flex items-center justify-center mb-4">
          <Activity className="w-8 h-8" />
        </div>
        <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
          Ma'lumotlarni yuklashda xatolik
        </h3>
        <p className="text-gray-500 dark:text-gray-400 max-w-md mb-6 text-sm">
          Serverdan ma'lumot olishda uzilish yuz berdi. Qayta urinib ko'ring.
        </p>
        <button
          onClick={() => fetchAll()}
          className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-medium shadow-md transition active:scale-95"
        >
          Qayta yuklash
        </button>
      </div>
    )
  }

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-6 sm:space-y-8 bg-transparent transition-colors duration-200">
      {/* 1️⃣ HERO WELCOME BANNER (Glassmorphism) */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-indigo-600 via-indigo-700 to-violet-800 p-6 sm:p-8 text-white shadow-xl">
        <div className="absolute top-0 right-0 -mr-16 -mt-16 w-64 h-64 rounded-full bg-white/10 blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-1/3 -mb-16 w-64 h-64 rounded-full bg-violet-400/20 blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-white/15 backdrop-blur-md rounded-full text-xs font-semibold tracking-wide text-indigo-100 border border-white/20">
              <Sparkles className="w-3.5 h-3.5 text-amber-300 animate-pulse" />
              <span>O'quv Markazi Boshqaruv Paneli</span>
            </div>
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight">
              Assalomu alaykum! Xush kelibsiz 👋
            </h1>
            <p className="text-indigo-100 text-sm max-w-xl">
              Bugun {todayFormatted}. Tizimdagi barcha o'quv jarayonlari, guruhlar va davomat monitoringi faol holatda.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/admin-panel/statistika"
              className="inline-flex items-center gap-2 px-4 py-2.5 bg-white/15 hover:bg-white/25 backdrop-blur-md border border-white/20 rounded-xl text-sm font-semibold transition active:scale-95 shadow-sm"
            >
              <TrendingUp className="w-4 h-4 text-emerald-300" />
              <span>Batafsil Tahlil</span>
            </Link>
            <Link
              href="/admin-panel/courses"
              className="inline-flex items-center gap-2 px-4 py-2.5 bg-white text-indigo-700 hover:bg-indigo-50 rounded-xl text-sm font-bold shadow-lg transition active:scale-95"
            >
              <PlusCircle className="w-4 h-4 text-indigo-600" />
              <span>Kurslar</span>
            </Link>
          </div>
        </div>
      </div>

      {/* 2️⃣ 6x KPI STATISTIKA KARTOCHKALARI */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4">
        {/* Talabalar */}
        <Link
          href="/admin-panel/students"
          className="group p-4 rounded-2xl bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border border-gray-100 dark:border-slate-800/80 shadow-xs hover:shadow-md hover:border-blue-300 dark:hover:border-blue-700 transition duration-200"
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-gray-500 dark:text-gray-400">Talabalar</span>
            <div className="p-2 rounded-xl bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 group-hover:scale-110 transition">
              <GraduationCap className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-bold text-gray-900 dark:text-white">
            {students.length}
          </div>
          <span className="text-[11px] text-emerald-600 dark:text-emerald-400 font-medium flex items-center gap-1 mt-1">
            <CheckCircle2 className="w-3 h-3" /> Ro'yxatda
          </span>
        </Link>

        {/* O'qituvchilar */}
        <Link
          href="/admin-panel/teachers"
          className="group p-4 rounded-2xl bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border border-gray-100 dark:border-slate-800/80 shadow-xs hover:shadow-md hover:border-indigo-300 dark:hover:border-indigo-700 transition duration-200"
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-gray-500 dark:text-gray-400">Ustozlar</span>
            <div className="p-2 rounded-xl bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400 group-hover:scale-110 transition">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-bold text-gray-900 dark:text-white">
            {teachers.length}
          </div>
          <span className="text-[11px] text-indigo-600 dark:text-indigo-400 font-medium flex items-center gap-1 mt-1">
            Faol ustozlar
          </span>
        </Link>

        {/* Guruhlar */}
        <Link
          href="/admin-panel/groupes"
          className="group p-4 rounded-2xl bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border border-gray-100 dark:border-slate-800/80 shadow-xs hover:shadow-md hover:border-emerald-300 dark:hover:border-emerald-700 transition duration-200"
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-gray-500 dark:text-gray-400">Guruhlar</span>
            <div className="p-2 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 group-hover:scale-110 transition">
              <Layers className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-bold text-gray-900 dark:text-white">
            {groupes.length}
          </div>
          <span className="text-[11px] text-emerald-600 dark:text-emerald-400 font-medium flex items-center gap-1 mt-1">
            Ta'lim guruhlari
          </span>
        </Link>

        {/* Kurslar */}
        <Link
          href="/admin-panel/courses"
          className="group p-4 rounded-2xl bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border border-gray-100 dark:border-slate-800/80 shadow-xs hover:shadow-md hover:border-violet-300 dark:hover:border-violet-700 transition duration-200"
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-gray-500 dark:text-gray-400">Kurslar</span>
            <div className="p-2 rounded-xl bg-violet-50 dark:bg-violet-950/50 text-violet-600 dark:text-violet-400 group-hover:scale-110 transition">
              <BookOpen className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-bold text-gray-900 dark:text-white">
            {courses.length}
          </div>
          <span className="text-[11px] text-violet-600 dark:text-violet-400 font-medium flex items-center gap-1 mt-1">
            Yo'nalishlar
          </span>
        </Link>

        {/* Xonalar */}
        <Link
          href="/admin-panel/rooms"
          className="group p-4 rounded-2xl bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border border-gray-100 dark:border-slate-800/80 shadow-xs hover:shadow-md hover:border-amber-300 dark:hover:border-amber-700 transition duration-200"
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-gray-500 dark:text-gray-400">Xonalar</span>
            <div className="p-2 rounded-xl bg-amber-50 dark:bg-amber-950/50 text-amber-600 dark:text-amber-400 group-hover:scale-110 transition">
              <School className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-bold text-gray-900 dark:text-white">
            {rooms.length}
          </div>
          <span className="text-[11px] text-amber-600 dark:text-amber-400 font-medium flex items-center gap-1 mt-1">
            Auditoriyalar
          </span>
        </Link>

        {/* Darslar */}
        <Link
          href="/admin-panel/groupes"
          className="group p-4 rounded-2xl bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border border-gray-100 dark:border-slate-800/80 shadow-xs hover:shadow-md hover:border-rose-300 dark:hover:border-rose-700 transition duration-200"
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-gray-500 dark:text-gray-400">Darslar</span>
            <div className="p-2 rounded-xl bg-rose-50 dark:bg-rose-950/50 text-rose-600 dark:text-rose-400 group-hover:scale-110 transition">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-bold text-gray-900 dark:text-white">
            {lessons.length}
          </div>
          <span className="text-[11px] text-rose-600 dark:text-rose-400 font-medium flex items-center gap-1 mt-1">
            Rejalashtirilgan
          </span>
        </Link>
      </div>

      {/* 3️⃣ ASOSIY GRAFIKLAR BLOKI (2 Ustun) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Grafika 1: Kurslar bo'yicha guruhlar taqsimoti */}
        <div className="p-5 sm:p-6 rounded-3xl bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border border-gray-100 dark:border-slate-800/80 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="p-2 bg-indigo-50 dark:bg-indigo-950/50 rounded-xl text-indigo-600 dark:text-indigo-400">
                <BarChart3 className="w-4 h-4" />
              </div>
              <div>
                <h3 className="font-bold text-gray-900 dark:text-white text-base">
                  Kurslar Bo'yicha Guruhlar
                </h3>
                <p className="text-xs text-gray-400">Har bir yo'nalishdagi faol guruhlar taqsimoti</p>
              </div>
            </div>
            <Link
              href="/admin-panel/courses"
              className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1"
            >
              Barchasi <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="w-full h-[280px] min-w-0 min-h-[280px] pt-2">
            <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={0}>
              <BarChart data={courseStats}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.15} />
                <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "rgba(15, 23, 42, 0.9)",
                    borderRadius: "12px",
                    border: "none",
                    color: "#fff",
                    fontSize: "12px",
                  }}
                />
                <Bar dataKey="value" name="Guruhlar soni" radius={[8, 8, 0, 0]}>
                  {courseStats.map((_, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={index % 2 === 0 ? "#6366f1" : "#8b5cf6"}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Grafika 2: Guruhlar bo'yicha darslar faolligi */}
        <div className="p-5 sm:p-6 rounded-3xl bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border border-gray-100 dark:border-slate-800/80 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="p-2 bg-emerald-50 dark:bg-emerald-950/50 rounded-xl text-emerald-600 dark:text-emerald-400">
                <Activity className="w-4 h-4" />
              </div>
              <div>
                <h3 className="font-bold text-gray-900 dark:text-white text-base">
                  Guruhlar Dars Faolligi
                </h3>
                <p className="text-xs text-gray-400">Guruhlar bo'yicha o'tkazilgan darslar soni</p>
              </div>
            </div>
            <Link
              href="/admin-panel/groupes"
              className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 hover:underline flex items-center gap-1"
            >
              Barchasi <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="w-full h-[280px] min-w-0 min-h-[280px] pt-2">
            <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={0}>
              <AreaChart data={groupStats}>
                <defs>
                  <linearGradient id="colorGroup" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" opacity={0.15} />
                <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "rgba(15, 23, 42, 0.9)",
                    borderRadius: "12px",
                    border: "none",
                    color: "#fff",
                    fontSize: "12px",
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="value"
                  name="Darslar soni"
                  stroke="#10b981"
                  strokeWidth={2.5}
                  fillOpacity={1}
                  fill="url(#colorGroup)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* 4️⃣ QO'SHIMCHA BLOK: SO'NGGI GURUHLAR VA TEZKOR NAVIGATSIYA */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* So'nggi Guruhlar Ro'yxati (2 ustun) */}
        <div className="lg:col-span-2 p-5 sm:p-6 rounded-3xl bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border border-gray-100 dark:border-slate-800/80 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-gray-100 dark:border-slate-800 pb-3">
            <div className="flex items-center gap-2.5">
              <div className="p-2 bg-violet-50 dark:bg-violet-950/50 rounded-xl text-violet-600 dark:text-violet-400">
                <Layers className="w-4 h-4" />
              </div>
              <h3 className="font-bold text-gray-900 dark:text-white text-base">
                Eng Faol Guruhlar
              </h3>
            </div>
            <Link
              href="/admin-panel/groupes"
              className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
            >
              Guruhlar ro'yxati
            </Link>
          </div>

          {groupes.length > 0 ? (
            <div className="divide-y divide-gray-100 dark:divide-slate-800">
              {groupes.slice(0, 5).map((group: any) => (
                <div
                  key={group.id}
                  className="py-3 flex items-center justify-between hover:bg-gray-50/50 dark:hover:bg-slate-800/40 px-2 rounded-xl transition"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400 flex items-center justify-center font-bold text-xs">
                      {group.name?.slice(0, 2).toUpperCase()}
                    </div>
                    <div>
                      <h4 className="font-semibold text-sm text-gray-900 dark:text-white">
                        {group.name}
                      </h4>
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        {group.courseName || "Kurs"} • {group.romName ? `${group.romName} #${group.romNumber}` : "Xona belgilanmagan"}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="px-2.5 py-1 bg-gray-100 dark:bg-slate-800 text-gray-700 dark:text-gray-300 rounded-lg text-xs font-medium">
                      👥 {group.studentCount || 0} talaba
                    </span>
                    <Link
                      href={`/admin-panel/groupes/${group.id}`}
                      className="p-1.5 hover:bg-indigo-50 dark:hover:bg-indigo-950/40 text-gray-400 hover:text-indigo-600 rounded-lg transition"
                    >
                      <ArrowUpRight className="w-4 h-4" />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-gray-400 py-6 text-center">Hozircha guruhlar mavjud emas</p>
          )}
        </div>

        {/* Tezkor Havolalar & Tizim Holati (1 ustun) */}
        <div className="p-5 sm:p-6 rounded-3xl bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border border-gray-100 dark:border-slate-800/80 shadow-sm space-y-4">
          <div className="border-b border-gray-100 dark:border-slate-800 pb-3">
            <h3 className="font-bold text-gray-900 dark:text-white text-base">
              Tezkor Bo'limlar
            </h3>
            <p className="text-xs text-gray-400">Asosiy sahifalarga to'g'ridan-to'g'ri o'tish</p>
          </div>

          <div className="grid grid-cols-1 gap-2.5">
            <Link
              href="/admin-panel/courses"
              className="p-3 rounded-xl bg-gray-50 dark:bg-slate-800/50 hover:bg-indigo-50 dark:hover:bg-indigo-950/30 border border-gray-100 dark:border-slate-700/50 flex items-center justify-between transition group"
            >
              <div className="flex items-center gap-2.5 text-sm font-semibold text-gray-800 dark:text-gray-200 group-hover:text-indigo-600">
                <BookOpen className="w-4 h-4 text-violet-500" />
                <span>Barcha Kurslar</span>
              </div>
              <ChevronRight className="w-4 h-4 text-gray-400 group-hover:translate-x-1 transition" />
            </Link>

            <Link
              href="/admin-panel/students"
              className="p-3 rounded-xl bg-gray-50 dark:bg-slate-800/50 hover:bg-blue-50 dark:hover:bg-blue-950/30 border border-gray-100 dark:border-slate-700/50 flex items-center justify-between transition group"
            >
              <div className="flex items-center gap-2.5 text-sm font-semibold text-gray-800 dark:text-gray-200 group-hover:text-blue-600">
                <GraduationCap className="w-4 h-4 text-blue-500" />
                <span>O'quvchilar Boshqaruvi</span>
              </div>
              <ChevronRight className="w-4 h-4 text-gray-400 group-hover:translate-x-1 transition" />
            </Link>

            <Link
              href="/admin-panel/teachers"
              className="p-3 rounded-xl bg-gray-50 dark:bg-slate-800/50 hover:bg-indigo-50 dark:hover:bg-indigo-950/30 border border-gray-100 dark:border-slate-700/50 flex items-center justify-between transition group"
            >
              <div className="flex items-center gap-2.5 text-sm font-semibold text-gray-800 dark:text-gray-200 group-hover:text-indigo-600">
                <Users className="w-4 h-4 text-indigo-500" />
                <span>Ustozlar Ro'yxati</span>
              </div>
              <ChevronRight className="w-4 h-4 text-gray-400 group-hover:translate-x-1 transition" />
            </Link>

            <Link
              href="/admin-panel/rooms"
              className="p-3 rounded-xl bg-gray-50 dark:bg-slate-800/50 hover:bg-amber-50 dark:hover:bg-amber-950/30 border border-gray-100 dark:border-slate-700/50 flex items-center justify-between transition group"
            >
              <div className="flex items-center gap-2.5 text-sm font-semibold text-gray-800 dark:text-gray-200 group-hover:text-amber-600">
                <School className="w-4 h-4 text-amber-500" />
                <span>Xonalar va Auditoriyalar</span>
              </div>
              <ChevronRight className="w-4 h-4 text-gray-400 group-hover:translate-x-1 transition" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
