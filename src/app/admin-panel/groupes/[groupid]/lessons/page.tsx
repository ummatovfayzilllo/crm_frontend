"use client"

import React, { useEffect, useState, useMemo } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import {
  ArrowLeft,
  BookOpen,
  Calendar,
  CheckCircle2,
  ChevronRight,
  Clock,
  DoorOpen,
  Eye,
  GraduationCap,
  Home,
  Layers,
  Plus,
  Search,
  Sparkles,
  TrendingUp,
  UserCheck,
  Users,
  X,
  AlertCircle,
} from "lucide-react"
import { Group, Lesson } from "@/types"
import { Groupes, Lessons } from "@/features"
import { useAllFetchedData, useSelectedStore } from "@/lib/ui.state"
import CreateLesson from "@/components/modal/CreateLesson"

export default function LessonsRender({ params }: { params: Promise<{ groupid: string }> }) {
  const router = useRouter()
  const { groupid } = React.use(params)

  // === States ===
  const [group, setGroup] = useState<Group | null>(null)
  const [lessons, setLessons] = useState<Lesson[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [isOpenModal, setIsOpenModal] = useState(false)
  const [searchQuery, setSearchQuery] = useState("")
  const [filterType, setFilterType] = useState<"all" | "completed" | "upcoming">("all")

  const { setGroupId } = useSelectedStore()
  const { groupes } = useAllFetchedData()

  useEffect(() => {
    if (groupid) {
      setGroupId(groupid)
    }
  }, [groupid, setGroupId])

  // === Fetch group and lessons ===
  useEffect(() => {
    if (!groupid) return

    const fetchData = async () => {
      try {
        setLoading(true)
        setError(null)

        // Find group
        let target = groupes.find((g) => g.id === groupid)
        if (!target) {
          target = await Groupes.getOneGroupe(groupid)
        }
        setGroup(target || null)

        // Fetch lessons
        const lessonsData = await Lessons.getLessonsByGroupId(groupid)
        setLessons(lessonsData || [])
      } catch (err) {
        console.error("❌ Darslarni olishda xatolik:", err)
        setError("Darslarni yuklashda xatolik yuz berdi.")
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [groupid, groupes])

  // Stats calculation
  const stats = useMemo(() => {
    const total = lessons.length
    const completed = lessons.filter((l) => l.attendCount > 0 || l.endDate).length
    const upcoming = total - completed
    const totalStudentsInLessons = lessons.reduce((sum, l) => sum + (l.studentsCount || 0), 0)
    const avgStudents = total > 0 ? Math.round(totalStudentsInLessons / total) : 0

    return { total, completed, upcoming, avgStudents }
  }, [lessons])

  // Filtered lessons
  const filteredLessons = useMemo(() => {
    return lessons.filter((lesson) => {
      const q = searchQuery.toLowerCase()
      const matchesSearch =
        lesson.lessonNumber?.toString().includes(q) ||
        (lesson.teacherName || "").toLowerCase().includes(q) ||
        (lesson.roomName || "").toLowerCase().includes(q)

      const isCompleted = lesson.attendCount > 0 || !!lesson.endDate
      let matchesFilter = true
      if (filterType === "completed") matchesFilter = isCompleted
      if (filterType === "upcoming") matchesFilter = !isCompleted

      return matchesSearch && matchesFilter
    })
  }, [lessons, searchQuery, filterType])

  // Loading skeleton screen
  if (loading && !group) {
    return (
      <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-6 animate-pulse">
        <div className="h-5 w-64 bg-gray-200 dark:bg-slate-800 rounded-md" />
        <div className="h-48 bg-gray-200 dark:bg-slate-800 rounded-3xl" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-28 bg-gray-200 dark:bg-slate-800 rounded-2xl" />
          ))}
        </div>
        <div className="h-14 bg-gray-200 dark:bg-slate-800 rounded-2xl" />
        <div className="h-80 bg-gray-200 dark:bg-slate-800 rounded-3xl" />
      </div>
    )
  }

  // Error screen
  if (error || !group) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center p-6 text-center">
        <div className="w-16 h-16 bg-rose-50 dark:bg-rose-950/40 text-rose-500 rounded-full flex items-center justify-center mb-4">
          <AlertCircle className="w-8 h-8" />
        </div>
        <h3 className="text-xl font-bold text-gray-900 dark:text-gray-100 mb-2">Darslarni yuklashda xatolik</h3>
        <p className="text-gray-500 dark:text-gray-400 max-w-md mb-6 text-sm">{error || "Guruh topilmadi"}</p>
        <button
          onClick={() => router.push(`/admin-panel/groupes/${groupid}`)}
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold rounded-xl transition"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Guruh sahifasiga qaytish</span>
        </button>
      </div>
    )
  }

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-6 sm:space-y-8 min-h-screen bg-transparent">
      {/* 1. BREADCRUMBS & TOP NAVIGATION */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
          <button
            onClick={() => router.push(`/admin-panel/groupes/${groupid}`)}
            className="p-2 hover:bg-gray-100 dark:hover:bg-slate-800 rounded-xl transition text-gray-700 dark:text-gray-200 border border-gray-200 dark:border-slate-700/60 shadow-xs"
            title="Ortga qaytish"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div className="flex items-center gap-1.5 ml-1 font-medium flex-wrap">
            <Link
              href="/admin-panel"
              className="hover:text-indigo-600 dark:hover:text-indigo-400 transition flex items-center gap-1"
            >
              <Home className="w-3.5 h-3.5" />
              <span>Bosh sahifa</span>
            </Link>
            <ChevronRight className="w-3.5 h-3.5 text-gray-400" />
            <Link href="/admin-panel/groupes" className="hover:text-indigo-600 dark:hover:text-indigo-400 transition">
              Guruhlar
            </Link>
            <ChevronRight className="w-3.5 h-3.5 text-gray-400" />
            <Link
              href={`/admin-panel/groupes/${groupid}`}
              className="hover:text-indigo-600 dark:hover:text-indigo-400 transition truncate max-w-[150px]"
            >
              {group.name}
            </Link>
            <ChevronRight className="w-3.5 h-3.5 text-gray-400" />
            <span className="text-gray-900 dark:text-gray-100 font-semibold">Darslar jadvali</span>
          </div>
        </div>

        <button
          onClick={() => setIsOpenModal(true)}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-xl text-xs sm:text-sm shadow-md transition active:scale-98 self-end sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Yangi dars qo‘shish</span>
        </button>
      </div>

      {/* 2. HERO BANNER */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 border border-indigo-500/20 dark:border-slate-800 shadow-2xl p-6 sm:p-8 backdrop-blur-xl text-white">
        <div className="absolute top-0 right-0 -mr-20 -mt-20 w-80 h-80 rounded-full bg-indigo-500/20 blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-1/4 -mb-20 w-80 h-80 rounded-full bg-violet-500/20 blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/20 border border-indigo-400/30 text-indigo-300 text-xs font-semibold">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Guruh darslari va davomat nazorati</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
              {group.name} — Darslar Jadvali
            </h1>
            <p className="text-gray-300 text-xs sm:text-sm leading-relaxed">
              Kurs: <strong className="text-white">{group.courseName}</strong> • Xona:{" "}
              <strong className="text-white">
                {group.romName} (#{group.romNumber})
              </strong>{" "}
              • O'qituvchi:{" "}
              <strong className="text-white">
                {group.teacherFirstName} {group.teacherLastName}
              </strong>
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => router.push(`/admin-panel/groupes/${groupid}`)}
              className="px-4 py-2.5 bg-slate-800/80 hover:bg-slate-800 text-gray-200 rounded-xl text-xs font-semibold border border-slate-700 transition"
            >
              Guruh Boshqaruvi
            </button>
          </div>
        </div>
      </div>

      {/* 3. 4 KPI CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        <div className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl p-5 sm:p-6 rounded-3xl shadow-sm border border-gray-100 dark:border-slate-800">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
              Jami Darslar
            </span>
            <div className="p-3 bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400 rounded-2xl">
              <BookOpen className="w-5 h-5" />
            </div>
          </div>
          <h3 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-gray-100">{stats.total}</h3>
          <p className="mt-2 text-xs text-indigo-600 dark:text-indigo-400 font-medium">Rejadagi umumiy darslar</p>
        </div>

        <div className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl p-5 sm:p-6 rounded-3xl shadow-sm border border-gray-100 dark:border-slate-800">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
              O'tilgan Darslar
            </span>
            <div className="p-3 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 rounded-2xl">
              <CheckCircle2 className="w-5 h-5" />
            </div>
          </div>
          <h3 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-gray-100">{stats.completed}</h3>
          <p className="mt-2 text-xs text-emerald-600 dark:text-emerald-400 font-medium">Davomat qilingan</p>
        </div>

        <div className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl p-5 sm:p-6 rounded-3xl shadow-sm border border-gray-100 dark:border-slate-800">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
              Kutilayotgan Darslar
            </span>
            <div className="p-3 bg-amber-50 dark:bg-amber-950/50 text-amber-600 dark:text-amber-400 rounded-2xl">
              <Clock className="w-5 h-5" />
            </div>
          </div>
          <h3 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-gray-100">{stats.upcoming}</h3>
          <p className="mt-2 text-xs text-amber-600 dark:text-amber-400 font-medium">Navbatdagi darslar</p>
        </div>

        <div className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl p-5 sm:p-6 rounded-3xl shadow-sm border border-gray-100 dark:border-slate-800">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
              O'rtacha Talaba
            </span>
            <div className="p-3 bg-violet-50 dark:bg-violet-950/50 text-violet-600 dark:text-violet-400 rounded-2xl">
              <Users className="w-5 h-5" />
            </div>
          </div>
          <h3 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-gray-100">{stats.avgStudents}</h3>
          <p className="mt-2 text-xs text-violet-600 dark:text-violet-400 font-medium">Har darsga to'g'ri keladi</p>
        </div>
      </div>

      {/* 4. SEARCH & FILTER BAR */}
      <div className="p-3 sm:p-4 rounded-3xl bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl border border-gray-100 dark:border-slate-800 shadow-sm flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-gray-400 absolute left-4 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Dars raqami, o'qituvchi yoki xonani izlash..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-11 pr-10 py-2.5 bg-gray-50/80 dark:bg-slate-800/80 border border-gray-200 dark:border-slate-700/60 rounded-2xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery("")}
              className="p-1 rounded-full hover:bg-gray-200 dark:hover:bg-slate-700 text-gray-400 absolute right-3 top-1/2 -translate-y-1/2"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto p-1 bg-gray-100/80 dark:bg-slate-800/80 rounded-2xl shrink-0">
          <button
            onClick={() => setFilterType("all")}
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition ${
              filterType === "all"
                ? "bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-xs"
                : "text-gray-600 dark:text-gray-400"
            }`}
          >
            Barchasi ({stats.total})
          </button>
          <button
            onClick={() => setFilterType("completed")}
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition ${
              filterType === "completed"
                ? "bg-white dark:bg-slate-900 text-emerald-600 dark:text-emerald-400 shadow-xs"
                : "text-gray-600 dark:text-gray-400"
            }`}
          >
            O'tilgan ({stats.completed})
          </button>
          <button
            onClick={() => setFilterType("upcoming")}
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition ${
              filterType === "upcoming"
                ? "bg-white dark:bg-slate-900 text-amber-600 dark:text-amber-400 shadow-xs"
                : "text-gray-600 dark:text-gray-400"
            }`}
          >
            Kutilayotgan ({stats.upcoming})
          </button>
        </div>
      </div>

      {/* 5. GLASSMORPHIC LESSONS TABLE & MOBILE CARDS */}
      <div className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl rounded-3xl border border-gray-100 dark:border-slate-800 shadow-sm overflow-hidden">
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left text-sm whitespace-nowrap">
            <thead className="bg-gray-50/80 dark:bg-slate-800/80 text-gray-500 dark:text-gray-400 font-semibold text-xs uppercase tracking-wider border-b border-gray-100 dark:border-slate-800">
              <tr>
                <th className="px-6 py-4"># Dars</th>
                <th className="px-6 py-4">Boshlanish vaqti</th>
                <th className="px-6 py-4">Tugash vaqti</th>
                <th className="px-6 py-4">O‘qituvchi</th>
                <th className="px-6 py-4">Xona</th>
                <th className="px-6 py-4 text-center">Talabalar</th>
                <th className="px-6 py-4 text-center">Davomat</th>
                <th className="px-6 py-4 text-center">Amal</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-slate-800/60">
              {filteredLessons.length > 0 ? (
                filteredLessons.map((lesson) => {
                  const isCompleted = lesson.attendCount > 0 || !!lesson.endDate

                  return (
                    <tr
                      key={lesson.id}
                      onClick={() => router.push(`/admin-panel/groupes/${groupid}/lessons/${lesson.id}`)}
                      className={`hover:bg-indigo-50/30 dark:hover:bg-slate-800/40 transition-colors cursor-pointer group ${
                        lesson.isDeleted ? "opacity-60" : ""
                      }`}
                    >
                      <td className="px-6 py-4">
                        <div className="w-9 h-9 rounded-2xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center font-bold text-xs shadow-inner group-hover:scale-105 transition-transform">
                          #{lesson.lessonNumber}
                        </div>
                      </td>

                      <td className="px-6 py-4">
                        <div className="text-gray-900 dark:text-gray-100 font-medium text-xs">
                          {new Date(lesson.startDate).toLocaleDateString("uz-UZ", {
                            weekday: "short",
                            year: "numeric",
                            month: "short",
                            day: "numeric",
                          })}
                        </div>
                        <div className="text-gray-400 text-xs mt-0.5">
                          {new Date(lesson.startDate).toLocaleTimeString("uz-UZ", {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </div>
                      </td>

                      <td className="px-6 py-4 text-xs text-gray-500 dark:text-gray-400">
                        {lesson.endDate
                          ? new Date(lesson.endDate).toLocaleTimeString("uz-UZ", {
                              hour: "2-digit",
                              minute: "2-digit",
                            })
                          : "—"}
                      </td>

                      <td className="px-6 py-4">
                        <div className="text-gray-900 dark:text-gray-100 font-medium text-xs">
                          {lesson.teacherName || `${group.teacherFirstName} ${group.teacherLastName}`}
                        </div>
                      </td>

                      <td className="px-6 py-4">
                        <div className="text-xs text-gray-700 dark:text-gray-300 font-medium">
                          {lesson.roomName ? `${lesson.roomName} #${lesson.roomNumber}` : `${group.romName} #${group.romNumber}`}
                        </div>
                      </td>

                      <td className="px-6 py-4 text-center">
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 text-xs font-semibold">
                          <Users className="w-3 h-3" />
                          <span>{lesson.studentsCount || 0}</span>
                        </span>
                      </td>

                      <td className="px-6 py-4 text-center">
                        {isCompleted ? (
                          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-900/50">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            Davomat qilingan
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 border border-amber-200 dark:border-amber-900/50">
                            <Clock className="w-3.5 h-3.5" />
                            Kutilmoqda
                          </span>
                        )}
                      </td>

                      <td className="px-6 py-4 text-center">
                        <button
                          onClick={(e) => {
                            e.stopPropagation()
                            router.push(`/admin-panel/groupes/${groupid}/lessons/${lesson.id}`)
                          }}
                          className="p-2 rounded-xl text-gray-400 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-slate-800 transition"
                          title="Davomatni ko'rish"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  )
                })
              ) : (
                <tr>
                  <td colSpan={8} className="px-6 py-16 text-center text-gray-400">
                    <BookOpen className="w-10 h-10 mx-auto mb-2 opacity-50" />
                    <p className="text-sm font-semibold">Darslar topilmadi</p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Mobile View */}
        <div className="md:hidden divide-y divide-gray-100 dark:divide-slate-800 p-4 space-y-4">
          {filteredLessons.length > 0 ? (
            filteredLessons.map((lesson) => (
              <div
                key={lesson.id}
                onClick={() => router.push(`/admin-panel/groupes/${groupid}/lessons/${lesson.id}`)}
                className="bg-gray-50/50 dark:bg-slate-800/40 p-4 rounded-2xl border border-gray-100 dark:border-slate-800 space-y-3 cursor-pointer hover:border-indigo-500/40 transition"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-2xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center font-bold text-xs">
                      #{lesson.lessonNumber}
                    </div>
                    <span className="font-bold text-sm text-gray-900 dark:text-gray-100">
                      Dars #{lesson.lessonNumber}
                    </span>
                  </div>
                  {lesson.attendCount > 0 ? (
                    <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400">
                      Davomat qilingan
                    </span>
                  ) : (
                    <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400">
                      Kutilmoqda
                    </span>
                  )}
                </div>

                <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400 pt-2 border-t border-gray-100 dark:border-slate-800">
                  <div className="flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5" />
                    <span>{new Date(lesson.startDate).toLocaleString("uz-UZ")}</span>
                  </div>
                  <span>{lesson.roomName || group.romName}</span>
                </div>
              </div>
            ))
          ) : (
            <div className="py-8 text-center text-gray-400 text-xs">Darslar mavjud emas</div>
          )}
        </div>
      </div>

      {/* 6. CREATE LESSON MODAL */}
      {isOpenModal && group && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-md p-4 overflow-y-auto">
          <div className="w-full max-w-lg relative my-8">
            <CreateLesson props={{ group, setLessons, setModal: setIsOpenModal }} />
          </div>
        </div>
      )}
    </div>
  )
}
