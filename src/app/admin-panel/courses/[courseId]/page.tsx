"use client"

import React, { useEffect, useState, useMemo } from "react"
import { useParams, useRouter } from "next/navigation"
import Link from "next/link"
import { Courses } from "@/features"
import { useAllFetchedData } from "@/lib/ui.state"
import { Course, Group } from "@/types"
import { fileService } from "@/lib/fileService"
import CourseUpdateModal from "@/components/modal/UodateCourseModal"
import {
  Home,
  ChevronRight,
  ArrowLeft,
  BookOpen,
  Users,
  GraduationCap,
  TrendingUp,
  Clock,
  Calendar,
  DollarSign,
  Edit,
  DoorOpen,
  CheckCircle2,
  AlertCircle,
  ExternalLink,
  Layers,
  Sparkles,
  UserCheck,
} from "lucide-react"

const dayNamesMap: { [key: number]: string } = {
  1: "Dush",
  2: "Sesh",
  3: "Chor",
  4: "Pay",
  5: "Jum",
  6: "Shan",
  0: "Yak",
}

export default function CourseDetailPage() {
  const router = useRouter()
  const params = useParams()
  const courseId = (params?.courseId as string) || ""

  const [course, setCourse] = useState<Course | null>(null)
  const [courseLoading, setCourseLoading] = useState(true)
  const [courseError, setCourseError] = useState<string | null>(null)
  const [isOpenUpdateModal, setIsOpenUpdateModal] = useState<boolean>(false)

  const { groupes, loading: groupsLoading, fetchAll } = useAllFetchedData()

  // 1. Fetch Course Data
  const loadCourse = async () => {
    if (!courseId) return
    setCourseLoading(true)
    setCourseError(null)
    try {
      const data = await Courses.coursesApi.getOne(courseId)
      setCourse(data)
    } catch (err: any) {
      console.error("Kurs ma'lumotlarini yuklashda xatolik:", err)
      setCourseError("Kurs ma'lumotlarini yuklab bo'lmadi.")
    } finally {
      setCourseLoading(false)
    }
  }

  useEffect(() => {
    loadCourse()
  }, [courseId])

  // 2. Fetch global groups if not already loaded
  useEffect(() => {
    if (!groupes || groupes.length === 0) {
      fetchAll()
    }
  }, [groupes, fetchAll])

  // 3. Filter groups assigned to this course
  const groupesByCourseId = useMemo(() => {
    if (!groupes || !Array.isArray(groupes)) return []
    return groupes.filter((g) => g.courseId === courseId)
  }, [groupes, courseId])

  // 4. Calculate KPI metrics
  const totalGroups = groupesByCourseId.length
  const totalStudents = useMemo(() => {
    return groupesByCourseId.reduce((acc, g) => acc + (Number(g.studentCount) || 0), 0)
  }, [groupesByCourseId])

  const totalTeachers = useMemo(() => {
    const teacherIds = new Set(
      groupesByCourseId
        .map((g) => g.teacherId || `${g.teacherFirstName}_${g.teacherLastName}`)
        .filter(Boolean)
    )
    return teacherIds.size
  }, [groupesByCourseId])

  const potentialRevenue = useMemo(() => {
    if (!course?.price) return 0
    return Number(course.price) * (totalStudents || 0)
  }, [course?.price, totalStudents])

  const formatDays = (weekDays?: number[] | string[]) => {
    if (!weekDays || !Array.isArray(weekDays) || weekDays.length === 0) {
      return "Belgilanmagan"
    }
    return weekDays
      .map((d) => (typeof d === "number" && dayNamesMap[d] ? dayNamesMap[d] : d))
      .join(", ")
  }

  if (courseLoading) {
    return <CourseDetailsSkeleton />
  }

  if (courseError || !course) {
    return (
      <div className="p-6 max-w-7xl mx-auto flex flex-col items-center justify-center min-h-[400px]">
        <div className="bg-red-50 dark:bg-red-950/40 text-red-600 dark:text-red-400 p-6 rounded-3xl border border-red-200 dark:border-red-900/50 shadow-sm flex flex-col items-center gap-3 text-center max-w-md">
          <AlertCircle size={36} />
          <h3 className="font-bold text-lg">Kurs topilmadi</h3>
          <p className="text-sm">
            {courseError || "Ushbu identifikator bo'yicha kurs ma'lumotlari mavjud emas."}
          </p>
          <button
            onClick={() => router.push("/admin-panel/courses")}
            className="mt-2 inline-flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-xl text-sm font-semibold hover:bg-indigo-700 transition"
          >
            <ArrowLeft size={16} />
            <span>Kurslar ro'yxatiga qaytish</span>
          </button>
        </div>
      </div>
    )
  }

  const imageUrl = fileService.getImageUrl(course.image)

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-6 sm:space-y-8 animate-fade-in">
      {/* 1. Top Navigation & Breadcrumbs */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <nav className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
          <Link
            href="/admin-panel"
            className="flex items-center gap-1.5 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
          >
            <Home size={16} />
            <span>Bosh sahifa</span>
          </Link>
          <ChevronRight size={14} className="text-gray-400" />
          <Link
            href="/admin-panel/courses"
            className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
          >
            Kurslar
          </Link>
          <ChevronRight size={14} className="text-gray-400" />
          <span className="font-medium text-gray-900 dark:text-gray-100 truncate max-w-[200px] sm:max-w-xs">
            {course.name}
          </span>
        </nav>

        <button
          onClick={() => router.push("/admin-panel/courses")}
          className="inline-flex items-center gap-2 text-sm font-semibold text-gray-600 dark:text-gray-300 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors self-start sm:self-auto"
        >
          <ArrowLeft size={16} />
          <span>Kurslar ro'yxatiga qaytish</span>
        </button>
      </div>

      {/* 2. Glassmorphic Hero Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl border border-gray-100 dark:border-slate-800/80 shadow-xl p-6 sm:p-8">
        {/* Ambient Glow Lights */}
        <div className="absolute -top-20 -right-20 w-80 h-80 bg-indigo-500/15 dark:bg-indigo-500/25 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-20 -left-20 w-80 h-80 bg-violet-500/10 dark:bg-violet-500/20 rounded-full blur-3xl pointer-events-none" />

        <div className="relative flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5">
            {/* Course Image */}
            <div className="relative w-24 h-24 sm:w-28 sm:h-28 rounded-2xl overflow-hidden bg-gradient-to-br from-indigo-50 to-indigo-100 dark:from-slate-800 dark:to-slate-800/80 border border-gray-200 dark:border-slate-700 shadow-md shrink-0 flex items-center justify-center">
              {course.image && course.image.trim() !== "" ? (
                <img
                  src={imageUrl}
                  alt={course.name}
                  className="w-full h-full object-cover"
                />
              ) : (
                <BookOpen size={40} className="text-indigo-400" />
              )}
            </div>

            {/* Course Information & Badges */}
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold shadow-sm ${
                    course.published
                      ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border border-emerald-500/20"
                      : "bg-amber-500/15 text-amber-700 dark:text-amber-400 border border-amber-500/20"
                  }`}
                >
                  <span
                    className={`w-1.5 h-1.5 rounded-full ${
                      course.published ? "bg-emerald-500" : "bg-amber-500"
                    }`}
                  />
                  {course.published ? "Faol Kurs" : "Qoralama"}
                </span>

                <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-indigo-50 dark:bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 text-xs font-semibold border border-indigo-100 dark:border-indigo-500/20">
                  <Clock size={12} />
                  <span>{course.durationMont || 0} oy</span>
                </span>

                <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-gray-700 dark:text-gray-300 text-xs font-semibold">
                  <Calendar size={12} />
                  <span>{course.durationMinut || 90} daqiqa / dars</span>
                </span>
              </div>

              <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 dark:text-gray-100 tracking-tight">
                {course.name}
              </h1>

              <div className="flex flex-wrap items-center gap-4 text-xs sm:text-sm text-gray-600 dark:text-gray-300">
                <div>
                  <span className="text-gray-400">Oylik narx: </span>
                  <span className="font-extrabold text-indigo-600 dark:text-indigo-400 text-base">
                    {Number(course.price || 0).toLocaleString("uz-UZ")} UZS
                  </span>
                </div>
                <div>•</div>
                <div>
                  <span className="text-gray-400">Dars kunlari: </span>
                  <span className="font-medium text-gray-800 dark:text-gray-200">
                    {formatDays(course.weekDays)}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Edit Action Button */}
          <button
            onClick={() => setIsOpenUpdateModal(true)}
            className="inline-flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-3 rounded-2xl font-semibold transition-all shadow-lg shadow-indigo-500/25 hover:shadow-indigo-500/40 hover:scale-[1.02] active:scale-[0.98] shrink-0 w-full sm:w-auto"
          >
            <Edit size={18} />
            <span>Kursni tahrirlash</span>
          </button>
        </div>
      </div>

      {/* 3. 4 KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        {/* KPI 1: Biriktirilgan Guruhlar (Indigo) */}
        <div className="relative overflow-hidden bg-white/80 dark:bg-slate-900/80 backdrop-blur-md rounded-3xl p-6 border border-gray-100 dark:border-slate-800/80 shadow-sm hover:shadow-md transition-all group">
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 bg-indigo-50 dark:bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 rounded-2xl border border-indigo-100 dark:border-indigo-500/20 group-hover:scale-110 transition-transform">
              <Layers size={24} />
            </div>
            <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-indigo-50 dark:bg-indigo-500/10 text-indigo-600 dark:text-indigo-400">
              Guruhlar
            </span>
          </div>
          <h3 className="text-3xl font-black text-gray-900 dark:text-gray-100 tracking-tight">
            {totalGroups}
          </h3>
          <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 font-medium mt-1">
            Biriktirilgan Guruhlar
          </p>
        </div>

        {/* KPI 2: Jami O'quvchilar (Emerald) */}
        <div className="relative overflow-hidden bg-white/80 dark:bg-slate-900/80 backdrop-blur-md rounded-3xl p-6 border border-gray-100 dark:border-slate-800/80 shadow-sm hover:shadow-md transition-all group">
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 rounded-2xl border border-emerald-100 dark:border-emerald-500/20 group-hover:scale-110 transition-transform">
              <Users size={24} />
            </div>
            <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
              O'quvchilar
            </span>
          </div>
          <h3 className="text-3xl font-black text-gray-900 dark:text-gray-100 tracking-tight">
            {totalStudents}
          </h3>
          <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 font-medium mt-1">
            Jami O'quvchilar
          </p>
        </div>

        {/* KPI 3: Jalb qilingan Ustozlar (Violet) */}
        <div className="relative overflow-hidden bg-white/80 dark:bg-slate-900/80 backdrop-blur-md rounded-3xl p-6 border border-gray-100 dark:border-slate-800/80 shadow-sm hover:shadow-md transition-all group">
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 bg-violet-50 dark:bg-violet-500/10 text-violet-600 dark:text-violet-400 rounded-2xl border border-violet-100 dark:border-violet-500/20 group-hover:scale-110 transition-transform">
              <GraduationCap size={24} />
            </div>
            <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-violet-50 dark:bg-violet-500/10 text-violet-600 dark:text-violet-400">
              Ustozlar
            </span>
          </div>
          <h3 className="text-3xl font-black text-gray-900 dark:text-gray-100 tracking-tight">
            {totalTeachers}
          </h3>
          <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 font-medium mt-1">
            Jalb qilingan Ustozlar
          </p>
        </div>

        {/* KPI 4: Oylik Daromad Salohiyati (Amber) */}
        <div className="relative overflow-hidden bg-white/80 dark:bg-slate-900/80 backdrop-blur-md rounded-3xl p-6 border border-gray-100 dark:border-slate-800/80 shadow-sm hover:shadow-md transition-all group">
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 bg-amber-50 dark:bg-amber-500/10 text-amber-600 dark:text-amber-400 rounded-2xl border border-amber-100 dark:border-amber-500/20 group-hover:scale-110 transition-transform">
              <TrendingUp size={24} />
            </div>
            <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-amber-50 dark:bg-amber-500/10 text-amber-600 dark:text-amber-400">
              Salohiyat
            </span>
          </div>
          <h3 className="text-2xl font-black text-gray-900 dark:text-gray-100 tracking-tight truncate" title={`${potentialRevenue.toLocaleString("uz-UZ")} UZS`}>
            {potentialRevenue.toLocaleString("uz-UZ")} <span className="text-xs font-semibold text-gray-500">UZS</span>
          </h3>
          <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 font-medium mt-1">
            Oylik Daromad Salohiyati
          </p>
        </div>
      </div>

      {/* 4. Glassmorphic Groups Table */}
      <div className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-md rounded-3xl border border-gray-100 dark:border-slate-800/80 shadow-sm overflow-hidden">
        {/* Table Header */}
        <div className="p-6 border-b border-gray-100 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2.5">
              <h2 className="text-lg font-bold text-gray-900 dark:text-gray-100">
                Ushbu Kursdagi Guruhlar
              </h2>
              <span className="px-2.5 py-0.5 rounded-full bg-indigo-50 dark:bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 text-xs font-bold border border-indigo-100 dark:border-indigo-500/20">
                {groupesByCourseId.length} ta guruh
              </span>
            </div>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
              Mazkur kurs bo'yicha shakllantirilgan barcha o'quv guruhlari va ularning holati
            </p>
          </div>
        </div>

        {/* Table Content */}
        {groupsLoading ? (
          <div className="p-8 space-y-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="h-12 bg-gray-100 dark:bg-slate-800 rounded-xl animate-pulse" />
            ))}
          </div>
        ) : groupesByCourseId.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-gray-600 dark:text-gray-300">
              <thead className="bg-gray-50/60 dark:bg-slate-800/40 text-gray-700 dark:text-gray-200 font-semibold border-b border-gray-100 dark:border-slate-800 text-xs uppercase tracking-wider">
                <tr>
                  <th className="px-6 py-4">#</th>
                  <th className="px-6 py-4">Guruh Nomi</th>
                  <th className="px-6 py-4">O'qituvchi</th>
                  <th className="px-6 py-4">Xona</th>
                  <th className="px-6 py-4">Boshlanish Sanasi</th>
                  <th className="px-6 py-4">O'quvchilar</th>
                  <th className="px-6 py-4">Holati</th>
                  <th className="px-6 py-4 text-center">Amallar</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-slate-800/60">
                {groupesByCourseId.map((g, index) => {
                  const teacherName =
                    g.teacherFirstName || g.teacherLastName
                      ? `${g.teacherFirstName || ""} ${g.teacherLastName || ""}`.trim()
                      : "Tayinlanmagan"

                  const roomName = g.romName
                    ? `${g.romName}${g.romNumber ? ` #${g.romNumber}` : ""}`
                    : "Tayinlanmagan"

                  const startDateFormatted = g.startDate
                    ? new Date(g.startDate).toLocaleDateString("uz-UZ", {
                        year: "numeric",
                        month: "short",
                        day: "numeric",
                      })
                    : "Noma'lum"

                  return (
                    <tr
                      key={g.id}
                      className="hover:bg-gray-50/80 dark:hover:bg-slate-800/40 transition-colors"
                    >
                      <td className="px-6 py-4 text-gray-400 font-mono text-xs">
                        {(index + 1).toString().padStart(2, "0")}
                      </td>

                      {/* Guruh Nomi */}
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center gap-2.5">
                          <div className="w-8 h-8 rounded-xl bg-indigo-50 dark:bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0">
                            <BookOpen size={15} />
                          </div>
                          <div>
                            <span className="font-bold text-gray-900 dark:text-gray-100 block">
                              {g.name}
                            </span>
                            <span className="text-xs text-gray-400 font-mono">
                              ID: {g.id.slice(0, 8)}...
                            </span>
                          </div>
                        </div>
                      </td>

                      {/* O'qituvchi */}
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center gap-2">
                          <div className="w-7 h-7 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 flex items-center justify-center text-xs font-bold">
                            {teacherName.charAt(0)}
                          </div>
                          <span className="font-medium text-gray-800 dark:text-gray-200">
                            {teacherName}
                          </span>
                        </div>
                      </td>

                      {/* Xona */}
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center gap-1.5 text-gray-700 dark:text-gray-300">
                          <DoorOpen size={15} className="text-gray-400" />
                          <span>{roomName}</span>
                        </div>
                      </td>

                      {/* Boshlanish sanasi */}
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="text-gray-700 dark:text-gray-300 font-medium">
                          {startDateFormatted}
                        </span>
                      </td>

                      {/* O'quvchilar soni */}
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-indigo-50 dark:bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 text-xs font-semibold">
                          <Users size={13} />
                          {g.studentCount || 0} nafar
                        </span>
                      </td>

                      {/* Holati */}
                      <td className="px-6 py-4 whitespace-nowrap">
                        {g.isEnd ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-red-50 dark:bg-red-500/10 text-red-600 dark:text-red-400 text-xs font-semibold border border-red-200 dark:border-red-500/20">
                            Yakunlangan
                          </span>
                        ) : g.isStart ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-xs font-semibold border border-emerald-200 dark:border-emerald-500/20">
                            Faol
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-50 dark:bg-amber-500/10 text-amber-600 dark:text-amber-400 text-xs font-semibold border border-amber-200 dark:border-amber-500/20">
                            Kutilmoqda
                          </span>
                        )}
                      </td>

                      {/* Amallar */}
                      <td className="px-6 py-4 whitespace-nowrap text-center">
                        <button
                          onClick={() => router.push(`/admin-panel/groupes/${g.id}`)}
                          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-indigo-50 dark:bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-600 hover:text-white dark:hover:bg-indigo-600 dark:hover:text-white text-xs font-semibold transition-all shadow-sm"
                        >
                          <span>Ko'rish</span>
                          <ExternalLink size={12} />
                        </button>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        ) : (
          /* Empty Groups State */
          <div className="p-12 text-center flex flex-col items-center justify-center space-y-3">
            <div className="w-16 h-16 bg-indigo-50 dark:bg-indigo-500/10 text-indigo-500 rounded-2xl flex items-center justify-center border border-indigo-100 dark:border-indigo-500/20">
              <Layers size={28} />
            </div>
            <h4 className="font-bold text-gray-800 dark:text-gray-200">
              Ushbu kursda hali guruhlar yo'q
            </h4>
            <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 max-w-sm">
              Bu kurs uchun hali birorta o'quv guruhi ochilmagan. Yangi guruh ochish uchun Guruhlar bo'limiga o'ting.
            </p>
            <button
              onClick={() => router.push("/admin-panel/groupes")}
              className="mt-2 inline-flex items-center gap-1.5 px-4 py-2 bg-indigo-50 dark:bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 text-xs font-semibold rounded-xl hover:bg-indigo-100 transition"
            >
              <span>Guruhlar bo'limiga o'tish</span>
              <ChevronRight size={14} />
            </button>
          </div>
        )}
      </div>

      {/* Edit Modal */}
      {isOpenUpdateModal && course && (
        <CourseUpdateModal
          open={isOpenUpdateModal}
          setOpen={setIsOpenUpdateModal}
          course={course}
          onUpdated={(updatedCourse) => {
            setCourse(updatedCourse)
          }}
        />
      )}
    </div>
  )
}

// Zero-flicker Skeleton for Course Detail Page
function CourseDetailsSkeleton() {
  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-6 sm:space-y-8 animate-pulse">
      {/* Breadcrumb Skeleton */}
      <div className="h-5 w-64 bg-gray-200 dark:bg-slate-800 rounded-lg" />

      {/* Hero Banner Skeleton */}
      <div className="rounded-3xl bg-white/80 dark:bg-slate-900/80 p-8 border border-gray-100 dark:border-slate-800 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="flex items-center gap-5">
          <div className="w-24 h-24 rounded-2xl bg-gray-200 dark:bg-slate-800 shrink-0" />
          <div className="space-y-3">
            <div className="h-5 w-32 bg-gray-200 dark:bg-slate-800 rounded-full" />
            <div className="h-8 w-64 bg-gray-200 dark:bg-slate-800 rounded-xl" />
            <div className="h-4 w-48 bg-gray-200 dark:bg-slate-800 rounded-md" />
          </div>
        </div>
        <div className="w-36 h-12 bg-gray-200 dark:bg-slate-800 rounded-2xl" />
      </div>

      {/* 4 KPI Skeleton */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        {Array.from({ length: 4 }).map((_, i) => (
          <div
            key={i}
            className="rounded-3xl bg-white/80 dark:bg-slate-900/80 p-6 border border-gray-100 dark:border-slate-800 space-y-3"
          >
            <div className="w-10 h-10 bg-gray-200 dark:bg-slate-800 rounded-2xl" />
            <div className="w-20 h-7 bg-gray-200 dark:bg-slate-800 rounded-lg" />
            <div className="w-28 h-4 bg-gray-200 dark:bg-slate-800 rounded-md" />
          </div>
        ))}
      </div>

      {/* Groups Table Skeleton */}
      <div className="rounded-3xl bg-white/80 dark:bg-slate-900/80 p-6 border border-gray-100 dark:border-slate-800 space-y-4">
        <div className="h-6 w-48 bg-gray-200 dark:bg-slate-800 rounded-lg" />
        <div className="space-y-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-12 bg-gray-100 dark:bg-slate-800/60 rounded-xl" />
          ))}
        </div>
      </div>
    </div>
  )
}
