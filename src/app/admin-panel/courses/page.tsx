"use client"

import React, { useEffect, useState, useMemo } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { Courses } from "@/features"
import { useAllFetchedData, useSelectedStore } from "@/lib/ui.state"
import CreateCourse from "@/components/modal/CreateCourse"
import CourseUpdateModal from "@/components/modal/UodateCourseModal"
import { Course } from "@/types"
import { fileService } from "@/lib/fileService"
import {
  Home,
  ChevronRight,
  Plus,
  Search,
  BookOpen,
  CheckCircle2,
  Clock,
  Calendar,
  DollarSign,
  Edit,
  Eye,
  TrendingUp,
  Layers,
  Sparkles,
  Filter,
  Check,
  AlertCircle,
  XCircle,
  BarChart3,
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

export default function CoursesPage() {
  const [courses, setCourses] = useState<Course[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const { setCourseId } = useSelectedStore()
  const { courses: globalCourses } = useAllFetchedData()

  const [isOpenCreateModal, setIsOpenCreateModal] = useState<boolean>(false)
  const [isOpenUpdateModal, setIsOpenUpdateModal] = useState<boolean>(false)
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null)

  // Filter & Search states
  const [searchQuery, setSearchQuery] = useState("")
  const [filterStatus, setFilterStatus] = useState<"all" | "published" | "draft">("all")

  const router = useRouter()

  const fetchData = async () => {
    setLoading(true)
    setError(null)
    try {
      if (globalCourses && globalCourses.length > 0) {
        setCourses(globalCourses)
      } else {
        const data = await Courses.coursesApi.getAll()
        setCourses(data || [])
      }
    } catch (err: any) {
      console.error("Kurslarni yuklashda xatolik:", err)
      setError("Kurslarni yuklashda xatolik yuz berdi. Iltimos sahifani yangilang.")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchData()
  }, [globalCourses])

  const handleUpdatedCourse = (updated: Course) => {
    setCourses((prev) => prev.map((c) => (c.id === updated.id ? updated : c)))
  }

  const updateCoursePublished = async (course: Course, e: React.MouseEvent) => {
    e.stopPropagation()
    const nextPublished = !course.published

    // Optimistic UI update
    setCourses((prev) =>
      prev.map((c) => (c.id === course.id ? { ...c, published: nextPublished } : c))
    )

    try {
      await Courses.coursesApi.update(course.id, { published: nextPublished })
    } catch (err) {
      console.error("Kurs holatini yangilashda xatolik:", err)
      // Revert optimistic state
      setCourses((prev) =>
        prev.map((c) => (c.id === course.id ? { ...c, published: !nextPublished } : c))
      )
    }
  }

  // Filtered courses
  const filteredCourses = useMemo(() => {
    return courses.filter((course) => {
      const matchesSearch = course.name
        ?.toLowerCase()
        .includes(searchQuery.toLowerCase().trim())
      const matchesFilter =
        filterStatus === "all" ||
        (filterStatus === "published" && course.published) ||
        (filterStatus === "draft" && !course.published)
      return matchesSearch && matchesFilter
    })
  }, [courses, searchQuery, filterStatus])

  // KPI Calculations
  const totalCourses = courses.length
  const publishedCourses = useMemo(() => courses.filter((c) => c.published).length, [courses])
  const draftCourses = useMemo(() => totalCourses - publishedCourses, [totalCourses, publishedCourses])
  const avgPrice = useMemo(() => {
    if (!courses.length) return 0
    const sum = courses.reduce((acc, c) => acc + (Number(c.price) || 0), 0)
    return Math.round(sum / courses.length)
  }, [courses])

  const formatDays = (weekDays?: number[] | string[]) => {
    if (!weekDays || !Array.isArray(weekDays) || weekDays.length === 0) {
      return "Belgilanmagan"
    }
    return weekDays
      .map((d) => (typeof d === "number" && dayNamesMap[d] ? dayNamesMap[d] : d))
      .join(", ")
  }

  if (error) {
    return (
      <div className="p-6 max-w-7xl mx-auto flex items-center justify-center min-h-[400px]">
        <div className="bg-red-50 dark:bg-red-950/40 text-red-600 dark:text-red-400 p-6 rounded-3xl border border-red-200 dark:border-red-900/50 shadow-sm flex flex-col items-center gap-3 text-center max-w-md">
          <XCircle size={36} />
          <h3 className="font-bold text-lg">Xatolik yuz berdi</h3>
          <p className="text-sm">{error}</p>
          <button
            onClick={fetchData}
            className="mt-2 px-4 py-2 bg-red-600 text-white rounded-xl text-sm font-semibold hover:bg-red-700 transition"
          >
            Qayta urinish
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-6 sm:space-y-8 animate-fade-in">
      {/* 1. Breadcrumbs */}
      <nav className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
        <Link
          href="/admin-panel"
          className="flex items-center gap-1.5 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
        >
          <Home size={16} />
          <span>Bosh sahifa</span>
        </Link>
        <ChevronRight size={14} className="text-gray-400" />
        <span className="font-medium text-gray-900 dark:text-gray-100">Kurslar</span>
      </nav>

      {/* 2. Glassmorphic Hero Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl border border-gray-100 dark:border-slate-800/80 shadow-xl p-6 sm:p-8">
        {/* Ambient Glow Lights */}
        <div className="absolute -top-16 -right-16 w-64 h-64 bg-indigo-500/15 dark:bg-indigo-500/25 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-16 -left-16 w-64 h-64 bg-violet-500/10 dark:bg-violet-500/20 rounded-full blur-3xl pointer-events-none" />

        <div className="relative flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-50 dark:bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 text-xs font-semibold border border-indigo-100 dark:border-indigo-500/20">
              <Sparkles size={13} />
              <span>O'quv Dasturlari & Kurslar</span>
            </div>
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-gray-900 dark:text-gray-100 tracking-tight">
              Kurslar Boshqaruvi
            </h1>
            <p className="text-sm sm:text-base text-gray-500 dark:text-gray-400 leading-relaxed">
              Markazdagi barcha ta'lim yo'nalishlari, dars jadvali, narxlar va o'quv dasturlarini boshqaring hamda tahlil qiling.
            </p>
          </div>

          <button
            onClick={() => setIsOpenCreateModal(true)}
            className="inline-flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-3.5 rounded-2xl font-semibold transition-all shadow-lg shadow-indigo-500/25 hover:shadow-indigo-500/40 hover:scale-[1.02] active:scale-[0.98] shrink-0"
          >
            <Plus size={20} className="stroke-[2.5]" />
            <span>Yangi kurs qo'shish</span>
          </button>
        </div>
      </div>

      {/* 3. 4 KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        {loading ? (
          Array.from({ length: 4 }).map((_, i) => <KpiSkeleton key={i} />)
        ) : (
          <>
            {/* KPI 1: Jami Kurslar (Indigo) */}
            <div className="relative overflow-hidden bg-white/80 dark:bg-slate-900/80 backdrop-blur-md rounded-3xl p-6 border border-gray-100 dark:border-slate-800/80 shadow-sm hover:shadow-md transition-all group">
              <div className="flex items-center justify-between mb-4">
                <div className="p-3 bg-indigo-50 dark:bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 rounded-2xl border border-indigo-100 dark:border-indigo-500/20 group-hover:scale-110 transition-transform">
                  <BookOpen size={24} />
                </div>
                <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-indigo-50 dark:bg-indigo-500/10 text-indigo-600 dark:text-indigo-400">
                  Barchasi
                </span>
              </div>
              <h3 className="text-3xl font-black text-gray-900 dark:text-gray-100 tracking-tight">
                {totalCourses}
              </h3>
              <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 font-medium mt-1">
                Jami Kurslar
              </p>
            </div>

            {/* KPI 2: Faol Kurslar (Emerald) */}
            <div className="relative overflow-hidden bg-white/80 dark:bg-slate-900/80 backdrop-blur-md rounded-3xl p-6 border border-gray-100 dark:border-slate-800/80 shadow-sm hover:shadow-md transition-all group">
              <div className="flex items-center justify-between mb-4">
                <div className="p-3 bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 rounded-2xl border border-emerald-100 dark:border-emerald-500/20 group-hover:scale-110 transition-transform">
                  <CheckCircle2 size={24} />
                </div>
                <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                  Faol
                </span>
              </div>
              <h3 className="text-3xl font-black text-gray-900 dark:text-gray-100 tracking-tight">
                {publishedCourses}
              </h3>
              <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 font-medium mt-1">
                Faol Kurslar (Published)
              </p>
            </div>

            {/* KPI 3: Qoralama Kurslar (Amber) */}
            <div className="relative overflow-hidden bg-white/80 dark:bg-slate-900/80 backdrop-blur-md rounded-3xl p-6 border border-gray-100 dark:border-slate-800/80 shadow-sm hover:shadow-md transition-all group">
              <div className="flex items-center justify-between mb-4">
                <div className="p-3 bg-amber-50 dark:bg-amber-500/10 text-amber-600 dark:text-amber-400 rounded-2xl border border-amber-100 dark:border-amber-500/20 group-hover:scale-110 transition-transform">
                  <Layers size={24} />
                </div>
                <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-amber-50 dark:bg-amber-500/10 text-amber-600 dark:text-amber-400">
                  Qoralama
                </span>
              </div>
              <h3 className="text-3xl font-black text-gray-900 dark:text-gray-100 tracking-tight">
                {draftCourses}
              </h3>
              <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 font-medium mt-1">
                Qoralama Kurslar (Draft)
              </p>
            </div>

            {/* KPI 4: O'rtacha Kurs Narxi (Violet) */}
            <div className="relative overflow-hidden bg-white/80 dark:bg-slate-900/80 backdrop-blur-md rounded-3xl p-6 border border-gray-100 dark:border-slate-800/80 shadow-sm hover:shadow-md transition-all group">
              <div className="flex items-center justify-between mb-4">
                <div className="p-3 bg-violet-50 dark:bg-violet-500/10 text-violet-600 dark:text-violet-400 rounded-2xl border border-violet-100 dark:border-violet-500/20 group-hover:scale-110 transition-transform">
                  <DollarSign size={24} />
                </div>
                <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-violet-50 dark:bg-violet-500/10 text-violet-600 dark:text-violet-400">
                  O'rtacha
                </span>
              </div>
              <h3 className="text-2xl font-black text-gray-900 dark:text-gray-100 tracking-tight truncate" title={`${avgPrice.toLocaleString("uz-UZ")} UZS`}>
                {avgPrice.toLocaleString("uz-UZ")} <span className="text-sm font-semibold text-gray-500">UZS</span>
              </h3>
              <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 font-medium mt-1">
                O'rtacha Kurs Narxi
              </p>
            </div>
          </>
        )}
      </div>

      {/* 4. Filter & Search Toolbar */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md p-3 sm:p-4 rounded-3xl border border-gray-100 dark:border-slate-800/80 shadow-sm">
        {/* Search Input */}
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
          <input
            type="text"
            placeholder="Kurs nomi bo'yicha qidiring..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-11 pr-4 py-2.5 bg-gray-50/80 dark:bg-slate-800/60 border border-gray-200 dark:border-slate-700/60 rounded-2xl text-sm text-gray-900 dark:text-gray-100 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
          />
        </div>

        {/* Filter Tabs */}
        <div className="flex items-center gap-1.5 p-1 bg-gray-50/80 dark:bg-slate-800/60 border border-gray-200 dark:border-slate-700/60 rounded-2xl shrink-0 self-start md:self-auto overflow-x-auto max-w-full">
          <button
            onClick={() => setFilterStatus("all")}
            className={`px-4 py-2 text-xs sm:text-sm font-semibold rounded-xl transition-all ${
              filterStatus === "all"
                ? "bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-sm"
                : "text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200"
            }`}
          >
            Barchasi ({totalCourses})
          </button>
          <button
            onClick={() => setFilterStatus("published")}
            className={`px-4 py-2 text-xs sm:text-sm font-semibold rounded-xl transition-all ${
              filterStatus === "published"
                ? "bg-white dark:bg-slate-900 text-emerald-600 dark:text-emerald-400 shadow-sm"
                : "text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200"
            }`}
          >
            Faol ({publishedCourses})
          </button>
          <button
            onClick={() => setFilterStatus("draft")}
            className={`px-4 py-2 text-xs sm:text-sm font-semibold rounded-xl transition-all ${
              filterStatus === "draft"
                ? "bg-white dark:bg-slate-900 text-amber-600 dark:text-amber-400 shadow-sm"
                : "text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200"
            }`}
          >
            Qoralama ({draftCourses})
          </button>
        </div>
      </div>

      {/* 5. Course Cards Grid */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {Array.from({ length: 8 }).map((_, i) => (
            <CourseCardSkeleton key={i} />
          ))}
        </div>
      ) : filteredCourses.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredCourses.map((course) => {
            const imageUrl = fileService.getImageUrl(course.image)

            return (
              <div
                key={course.id}
                className="group relative bg-white/80 dark:bg-slate-900/80 backdrop-blur-md rounded-3xl border border-gray-100 dark:border-slate-800/80 shadow-sm hover:shadow-xl hover:border-indigo-500/30 dark:hover:border-indigo-500/30 transition-all duration-300 overflow-hidden flex flex-col"
              >
                {/* Course Image & Badges */}
                <div className="relative h-48 w-full bg-gradient-to-br from-indigo-50 via-slate-100 to-indigo-100 dark:from-slate-800 dark:via-slate-850 dark:to-indigo-950/40 overflow-hidden">
                  {course.image && course.image.trim() !== "" ? (
                    <img
                      src={imageUrl}
                      alt={course.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      onError={(e) => {
                        // Fallback on load error
                        (e.target as HTMLElement).style.display = "none"
                      }}
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center text-indigo-400 dark:text-indigo-500/60 p-4">
                      <BookOpen size={44} className="group-hover:scale-110 transition-transform duration-300" />
                      <span className="text-xs font-semibold mt-2 text-indigo-500/80 dark:text-indigo-400/70">
                        {course.name}
                      </span>
                    </div>
                  )}

                  {/* Status Badge */}
                  <div className="absolute top-3 left-3">
                    <span
                      className={`inline-flex items-center gap-1.5 px-3 py-1 text-xs font-bold rounded-full shadow-md backdrop-blur-md ${
                        course.published
                          ? "bg-emerald-500/90 text-white"
                          : "bg-amber-500/90 text-white"
                      }`}
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
                      {course.published ? "Faol" : "Qoralama"}
                    </span>
                  </div>

                  {/* Edit Icon Overlay */}
                  <button
                    onClick={(e) => {
                      e.stopPropagation()
                      setSelectedCourse(course)
                      setIsOpenUpdateModal(true)
                    }}
                    className="absolute top-3 right-3 p-2 bg-white/90 dark:bg-slate-900/90 hover:bg-white dark:hover:bg-slate-800 text-gray-700 dark:text-gray-200 rounded-full shadow-md backdrop-blur-md opacity-0 group-hover:opacity-100 transition-all hover:scale-110"
                    title="Tahrirlash"
                  >
                    <Edit size={16} />
                  </button>
                </div>

                {/* Card Content */}
                <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                  <div>
                    <h3
                      className="text-lg font-bold text-gray-900 dark:text-gray-100 line-clamp-1 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors"
                      title={course.name}
                    >
                      {course.name}
                    </h3>

                    {/* Price */}
                    <div className="mt-2 flex items-baseline gap-1.5">
                      <span className="text-xl font-extrabold text-indigo-600 dark:text-indigo-400">
                        {Number(course.price || 0).toLocaleString("uz-UZ")}
                      </span>
                      <span className="text-xs font-semibold text-gray-500 dark:text-gray-400">
                        UZS / oy
                      </span>
                    </div>

                    {/* Details list */}
                    <div className="mt-3.5 space-y-2 text-xs text-gray-600 dark:text-gray-300">
                      <div className="flex items-center gap-2">
                        <Clock size={14} className="text-indigo-500 shrink-0" />
                        <span>
                          {course.durationMont || 0} oy • {course.durationMinut || 90} daqiqa / dars
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Calendar size={14} className="text-indigo-500 shrink-0" />
                        <span className="truncate" title={formatDays(course.weekDays)}>
                          {formatDays(course.weekDays)}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Actions footer */}
                  <div className="pt-3 border-t border-gray-100 dark:border-slate-800 flex items-center gap-2">
                    <button
                      onClick={(e) => updateCoursePublished(course, e)}
                      className={`flex-1 py-2 px-3 text-xs font-semibold rounded-xl transition-all ${
                        course.published
                          ? "bg-amber-50 dark:bg-amber-500/10 text-amber-600 dark:text-amber-400 hover:bg-amber-100 dark:hover:bg-amber-500/20 border border-amber-200 dark:border-amber-500/20"
                          : "bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-100 dark:hover:bg-emerald-500/20 border border-emerald-200 dark:border-emerald-500/20"
                      }`}
                    >
                      {course.published ? "Qoralama qilish" : "E'lon qilish"}
                    </button>

                    <button
                      onClick={() => {
                        setCourseId(course.id)
                        router.push(`/admin-panel/courses/${course.id}`)
                      }}
                      className="inline-flex items-center justify-center gap-1.5 py-2 px-3.5 text-xs font-semibold rounded-xl bg-indigo-50 dark:bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-600 hover:text-white dark:hover:bg-indigo-600 dark:hover:text-white border border-indigo-100 dark:border-indigo-500/20 transition-all shadow-sm"
                    >
                      <Eye size={14} />
                      <span>Ko'rish</span>
                    </button>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      ) : (
        /* Empty State */
        <div className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-md rounded-3xl p-12 text-center border border-gray-100 dark:border-slate-800/80 shadow-sm flex flex-col items-center justify-center space-y-4">
          <div className="w-20 h-20 bg-indigo-50 dark:bg-indigo-500/10 text-indigo-500 rounded-3xl flex items-center justify-center border border-indigo-100 dark:border-indigo-500/20">
            <Filter size={32} />
          </div>
          <div>
            <h3 className="text-lg font-bold text-gray-900 dark:text-gray-100">
              Kurslar topilmadi
            </h3>
            <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 max-w-sm mx-auto mt-1">
              Qidiruv so'rovingiz yoki tanlangan filtr bo'yicha hech qanday kurs mavjud emas.
            </p>
          </div>
          <button
            onClick={() => {
              setSearchQuery("")
              setFilterStatus("all")
            }}
            className="px-5 py-2 bg-indigo-50 dark:bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 text-xs font-semibold rounded-2xl hover:bg-indigo-100 transition"
          >
            Filtrlarni tozalash
          </button>
        </div>
      )}

      {/* Modals */}
      {isOpenCreateModal && (
        <CreateCourse setModal={setIsOpenCreateModal} setCourses={setCourses} />
      )}

      {isOpenUpdateModal && selectedCourse && (
        <CourseUpdateModal
          open={isOpenUpdateModal}
          setOpen={setIsOpenUpdateModal}
          course={selectedCourse}
          onUpdated={handleUpdatedCourse}
        />
      )}
    </div>
  )
}

// KPI Skeleton Loader
function KpiSkeleton() {
  return (
    <div className="bg-white/80 dark:bg-slate-900/80 rounded-3xl p-6 border border-gray-100 dark:border-slate-800/80 shadow-sm animate-pulse space-y-4">
      <div className="flex items-center justify-between">
        <div className="w-12 h-12 bg-gray-200 dark:bg-slate-800 rounded-2xl" />
        <div className="w-16 h-5 bg-gray-200 dark:bg-slate-800 rounded-full" />
      </div>
      <div className="w-24 h-8 bg-gray-200 dark:bg-slate-800 rounded-xl" />
      <div className="w-32 h-4 bg-gray-200 dark:bg-slate-800 rounded-lg" />
    </div>
  )
}

// Course Card Skeleton Loader
function CourseCardSkeleton() {
  return (
    <div className="bg-white/80 dark:bg-slate-900/80 rounded-3xl overflow-hidden border border-gray-100 dark:border-slate-800/80 shadow-sm animate-pulse flex flex-col">
      <div className="h-48 bg-gray-200 dark:bg-slate-800" />
      <div className="p-5 space-y-4 flex-1 flex flex-col justify-between">
        <div className="space-y-2.5">
          <div className="w-3/4 h-5 bg-gray-200 dark:bg-slate-800 rounded-lg" />
          <div className="w-1/2 h-6 bg-gray-200 dark:bg-slate-800 rounded-lg" />
          <div className="w-full h-4 bg-gray-200 dark:bg-slate-800 rounded-md mt-3" />
          <div className="w-2/3 h-4 bg-gray-200 dark:bg-slate-800 rounded-md" />
        </div>
        <div className="pt-4 border-t border-gray-100 dark:border-slate-800 flex gap-2">
          <div className="flex-1 h-9 bg-gray-200 dark:bg-slate-800 rounded-xl" />
          <div className="w-24 h-9 bg-gray-200 dark:bg-slate-800 rounded-xl" />
        </div>
      </div>
    </div>
  )
}
