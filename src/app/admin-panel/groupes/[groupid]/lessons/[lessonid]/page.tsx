"use client"

import React, { useEffect, useMemo, useState } from "react"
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
  GraduationCap,
  Home,
  Hash,
  Loader2,
  Mail,
  Phone,
  RotateCcw,
  Save,
  Search,
  Sparkles,
  TrendingUp,
  UserCheck,
  UserX,
  Users,
  X,
  XCircle,
  AlertCircle,
  Percent,
  Award,
  MessageSquare,
  Check,
  CheckCheck,
} from "lucide-react"
import { Group, Lesson, Staff } from "@/types"
import { Attendentionals, Groupes, Lessons, Staffs } from "@/features"
import { useAllFetchedData, useSelectedStore } from "@/lib/ui.state"
import { fileService } from "@/lib/fileService"

interface LessonDetailPageProps {
  params: Promise<{ groupid: string; lessonid: string }>
}

interface StudentAttendanceState {
  id: string
  lessonId: string
  studentId: string
  studentName: string
  studentPhone: string
  studentEmail: string
  studentImage?: string | null
  status: "present" | "excused" | "absent"
  kelgan: boolean
  kelganVaqti: string | null
  score: string
  note: string
  isDeleted: boolean
}

export default function LessonDetailPage({ params }: LessonDetailPageProps) {
  const { groupid, lessonid } = React.use(params)
  const router = useRouter()

  const { lessons, groupes } = useAllFetchedData()
  const { setGroupId, setLessonId } = useSelectedStore()

  // Main entity states
  const [lesson, setLesson] = useState<Lesson | null>(null)
  const [group, setGroup] = useState<Group | null>(null)
  const [students, setStudents] = useState<Staff[]>([])
  const [attendances, setAttendances] = useState<StudentAttendanceState[]>([])

  // Loading & status states
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [saveSuccess, setSaveSuccess] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [isRecalculating, setIsRecalculating] = useState(false)

  // Filters & Search
  const [searchQuery, setSearchQuery] = useState("")
  const [statusFilter, setStatusFilter] = useState<"all" | "present" | "excused" | "absent">("all")

  // Sync selected group and lesson IDs in global store
  useEffect(() => {
    if (groupid) setGroupId(groupid)
    if (lessonid) setLessonId(lessonid)
  }, [groupid, lessonid, setGroupId, setLessonId])

  // Helper for student initials
  const getInitials = (name?: string) => {
    if (!name) return "ST"
    const parts = name.trim().split(/\s+/)
    if (parts.length >= 2) {
      return (parts[0][0] + parts[1][0]).toUpperCase()
    }
    return name.slice(0, 2).toUpperCase()
  }

  // 1️⃣ Load Lesson, Group, Students, and Attendance data
  const loadAllData = async (isManualRefresh = false) => {
    try {
      if (isManualRefresh) {
        setIsRecalculating(true)
      } else {
        setLoading(true)
      }
      setErrorMessage(null)

      // A. Fetch Lesson
      let targetLesson = lessons.find((l) => l.id === lessonid)
      if (!targetLesson) {
        targetLesson = await Lessons.getLessonById(lessonid)
      }
      setLesson(targetLesson || null)

      // B. Fetch Group
      let targetGroup = groupes.find((g) => g.id === groupid)
      if (!targetGroup) {
        targetGroup = await Groupes.getOneGroupe(groupid)
      }
      setGroup(targetGroup || null)

      // C. Fetch Students
      const fetchedStudents = await Staffs.getStudentsByGroupId(groupid)
      setStudents(fetchedStudents || [])

      // D. Try creating attendance records if not already initialized
      if (fetchedStudents && fetchedStudents.length > 0) {
        try {
          await Attendentionals.createAttendentional({
            attendances: fetchedStudents.map((staff) => ({
              studentId: staff.id,
              kelgan: false,
            })),
            lessonId: lessonid,
          })
        } catch {
          // If already exists in database, ignore
        }
      }

      // E. Fetch Attendance Records from API
      const records = await Attendentionals.getAttendentionalsByLessonId(lessonid)
      const existing = (records || []).map((a: any) => ({
        id: a.id,
        lessonId: a.lessonId,
        studentId: a.studentId,
        studentName: a.student?.user?.fullName ?? a.studentName ?? "Noma'lum",
        studentPhone: a.student?.user?.phone ?? a.studentPhone ?? "-",
        studentEmail: a.student?.user?.email ?? a.studentEmail ?? "-",
        studentImage: a.student?.user?.image ?? null,
        kelgan: a.kelgan ?? false,
        kelganVaqti: a.kelganVaqti ?? null,
        isDeleted: a.isDeleted ?? false,
      }))

      // Merge students with attendance records
      const merged: StudentAttendanceState[] = (fetchedStudents || []).map((s) => {
        const found = existing.find((a) => a.studentId === s.id)
        if (found) {
          return {
            id: found.id,
            lessonId: lessonid,
            studentId: s.id,
            studentName: s.user?.fullName || found.studentName,
            studentPhone: s.user?.phone || found.studentPhone,
            studentEmail: s.user?.email || found.studentEmail,
            studentImage: s.user?.image || found.studentImage,
            status: found.kelgan ? "present" : "absent",
            kelgan: found.kelgan,
            kelganVaqti: found.kelganVaqti,
            score: "",
            note: "",
            isDeleted: found.isDeleted,
          }
        }

        return {
          id: crypto.randomUUID(),
          lessonId: lessonid,
          studentId: s.id,
          studentName: s.user?.fullName || "Nomsiz talaba",
          studentPhone: s.user?.phone || "-",
          studentEmail: s.user?.email || "-",
          studentImage: s.user?.image || null,
          status: "absent",
          kelgan: false,
          kelganVaqti: null,
          score: "",
          note: "",
          isDeleted: false,
        }
      })

      setAttendances(merged)
    } catch (err: any) {
      console.error("❌ Dars ma'lumotlarini yuklashda xatolik:", err)
      setErrorMessage("Dars va davomat ma'lumotlarini yuklashda xatolik yuz berdi.")
    } finally {
      setLoading(false)
      setIsRecalculating(false)
    }
  }

  useEffect(() => {
    if (groupid && lessonid) {
      loadAllData()
    }
  }, [groupid, lessonid])

  // 2️⃣ Attendance Actions
  const handleStatusChange = (studentId: string, newStatus: "present" | "excused" | "absent") => {
    const nowIso = new Date().toISOString()
    setAttendances((prev) =>
      prev.map((item) => {
        if (item.studentId === studentId) {
          const isPresent = newStatus === "present"
          return {
            ...item,
            status: newStatus,
            kelgan: isPresent,
            kelganVaqti: isPresent ? item.kelganVaqti || nowIso : null,
          }
        }
        return item
      })
    )
    setSaveSuccess(false)
  }

  const handleScoreChange = (studentId: string, score: string) => {
    setAttendances((prev) =>
      prev.map((item) => (item.studentId === studentId ? { ...item, score } : item))
    )
    setSaveSuccess(false)
  }

  const handleNoteChange = (studentId: string, note: string) => {
    setAttendances((prev) =>
      prev.map((item) => (item.studentId === studentId ? { ...item, note } : item))
    )
    setSaveSuccess(false)
  }

  // 3️⃣ Bulk Actions
  const markAllPresent = () => {
    const nowIso = new Date().toISOString()
    setAttendances((prev) =>
      prev.map((item) => ({
        ...item,
        status: "present",
        kelgan: true,
        kelganVaqti: item.kelganVaqti || nowIso,
      }))
    )
    setSaveSuccess(false)
  }

  const markAllAbsent = () => {
    setAttendances((prev) =>
      prev.map((item) => ({
        ...item,
        status: "absent",
        kelgan: false,
        kelganVaqti: null,
      }))
    )
    setSaveSuccess(false)
  }

  const markAllExcused = () => {
    setAttendances((prev) =>
      prev.map((item) => ({
        ...item,
        status: "excused",
        kelgan: false,
        kelganVaqti: null,
      }))
    )
    setSaveSuccess(false)
  }

  // 4️⃣ KPI & Statistics calculation
  const stats = useMemo(() => {
    const total = attendances.length
    const present = attendances.filter((a) => a.status === "present").length
    const excused = attendances.filter((a) => a.status === "excused").length
    const absent = attendances.filter((a) => a.status === "absent").length
    const rate = total > 0 ? Math.round((present / total) * 100) : 0

    return { total, present, excused, absent, rate }
  }, [attendances])

  // 5️⃣ Filtered Students List
  const filteredAttendances = useMemo(() => {
    return attendances.filter((item) => {
      const q = searchQuery.toLowerCase()
      const matchesSearch =
        item.studentName.toLowerCase().includes(q) ||
        item.studentPhone.toLowerCase().includes(q) ||
        item.studentEmail.toLowerCase().includes(q)

      let matchesStatus = true
      if (statusFilter !== "all") {
        matchesStatus = item.status === statusFilter
      }

      return matchesSearch && matchesStatus
    })
  }, [attendances, searchQuery, statusFilter])

  // 6️⃣ Save attendance to API
  const handleSaveAttendance = async () => {
    if (attendances.length === 0) return

    try {
      setSaving(true)
      setSaveSuccess(false)
      setErrorMessage(null)

      // Save each attendance item
      await Promise.all(
        attendances.map(async (p) => {
          const payload = {
            lessonId: lessonid,
            studentId: p.studentId,
            kelganVaqti: p.kelgan ? p.kelganVaqti : undefined,
            kelgan: p.kelgan,
            isDeleted: p.isDeleted,
          }
          return Attendentionals.updateAttendentional(p.id, payload)
        })
      )

      // Update lesson attendCount and completion time if needed
      try {
        await Lessons.updateLesson(lessonid, {
          attendCount: stats.present,
          endDate: lesson?.endDate || new Date().toISOString(),
        })
        if (lesson) {
          setLesson({
            ...lesson,
            attendCount: stats.present,
            endDate: lesson.endDate || new Date().toISOString(),
          })
        }
      } catch (e) {
        console.warn("Dars ma'lumotlarini yangilashda ogohlantirish:", e)
      }

      setSaveSuccess(true)
      setTimeout(() => setSaveSuccess(false), 4000)
    } catch (err: any) {
      console.error("Davomatni saqlash xatosi:", err)
      setErrorMessage("Davomatni saqlashda xatolik yuz berdi. Qayta urinib ko'ring.")
    } finally {
      setSaving(false)
    }
  }

  // 7️⃣ Skeleton Loading screen
  if (loading && !lesson) {
    return (
      <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-6 sm:space-y-8 animate-pulse">
        {/* Breadcrumb Skeleton */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gray-200 dark:bg-slate-800 rounded-xl" />
          <div className="h-6 w-80 bg-gray-200 dark:bg-slate-800 rounded-lg" />
        </div>

        {/* Hero Banner Skeleton */}
        <div className="h-56 bg-gray-200 dark:bg-slate-800 rounded-3xl" />

        {/* 4 KPI Cards Skeleton */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-32 bg-gray-200 dark:bg-slate-800 rounded-3xl" />
          ))}
        </div>

        {/* Table Filter Skeleton */}
        <div className="h-16 bg-gray-200 dark:bg-slate-800 rounded-3xl" />

        {/* Table Matrix Skeleton */}
        <div className="h-96 bg-gray-200 dark:bg-slate-800 rounded-3xl" />
      </div>
    )
  }

  // 8️⃣ Error / Not found screen
  if (errorMessage && !lesson) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center p-6 text-center">
        <div className="w-16 h-16 bg-rose-50 dark:bg-rose-950/40 text-rose-500 rounded-full flex items-center justify-center mb-4 shadow-sm">
          <AlertCircle className="w-8 h-8" />
        </div>
        <h3 className="text-xl font-bold text-gray-900 dark:text-gray-100 mb-2">
          Dars tafsilotlarini yuklashda xatolik
        </h3>
        <p className="text-gray-500 dark:text-gray-400 max-w-md mb-6 text-sm">
          {errorMessage || "Dars ma'lumotlari topilmadi yoki o'chirilgan bo'lishi mumkin."}
        </p>
        <button
          onClick={() => router.push(`/admin-panel/groupes/${groupid}/lessons`)}
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold rounded-xl transition cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Darslar ro'yxatiga qaytish</span>
        </button>
      </div>
    )
  }

  const isLessonCompleted = lesson ? lesson.attendCount > 0 || !!lesson.endDate : false

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-6 sm:space-y-8 min-h-screen bg-transparent">
      {/* 1. BREADCRUMBS & TOP NAVIGATION */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
          <button
            onClick={() => router.push(`/admin-panel/groupes/${groupid}/lessons`)}
            className="p-2 hover:bg-gray-100 dark:hover:bg-slate-800 rounded-xl transition text-gray-700 dark:text-gray-200 border border-gray-200 dark:border-slate-700/60 shadow-xs cursor-pointer"
            title="Ortga qaytish"
          >
            <ArrowLeft className="w-5 h-5" />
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
            <Link
              href="/admin-panel/groupes"
              className="hover:text-indigo-600 dark:hover:text-indigo-400 transition"
            >
              Guruhlar
            </Link>
            <ChevronRight className="w-3.5 h-3.5 text-gray-400" />
            <Link
              href={`/admin-panel/groupes/${groupid}`}
              className="hover:text-indigo-600 dark:hover:text-indigo-400 transition truncate max-w-[150px]"
            >
              {group?.name || lesson?.groupName || "Guruh"}
            </Link>
            <ChevronRight className="w-3.5 h-3.5 text-gray-400" />
            <Link
              href={`/admin-panel/groupes/${groupid}/lessons`}
              className="hover:text-indigo-600 dark:hover:text-indigo-400 transition"
            >
              Darslar
            </Link>
            <ChevronRight className="w-3.5 h-3.5 text-gray-400" />
            <span className="text-gray-900 dark:text-gray-100 font-semibold truncate max-w-[180px]">
              Dars #{lesson?.lessonNumber ?? ""}
            </span>
          </div>
        </div>

        {/* Top Right Actions */}
        <div className="flex items-center gap-2.5 self-end sm:self-auto">
          <button
            onClick={() => loadAllData(true)}
            disabled={isRecalculating}
            className="inline-flex items-center gap-2 px-3.5 py-2 bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 hover:bg-gray-50 dark:hover:bg-slate-800 text-gray-700 dark:text-gray-200 font-medium rounded-xl text-xs sm:text-sm shadow-xs transition active:scale-98 cursor-pointer disabled:opacity-50"
            title="Ma'lumotlarni qayta yangilash"
          >
            <RotateCcw className={`w-4 h-4 text-indigo-500 ${isRecalculating ? "animate-spin" : ""}`} />
            <span>{isRecalculating ? "Yangilanmoqda..." : "Yangilash"}</span>
          </button>

          <button
            onClick={handleSaveAttendance}
            disabled={saving || attendances.length === 0}
            className="inline-flex items-center gap-2 px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-xl text-xs sm:text-sm shadow-md hover:shadow-lg shadow-indigo-600/20 transition active:scale-98 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
          >
            {saving ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Saqlanmoqda...</span>
              </>
            ) : (
              <>
                <Save className="w-4 h-4" />
                <span>Davomatni saqlash</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* 2. GLASSMORPHIC HERO BANNER */}
      {lesson && (
        <div className="relative overflow-hidden rounded-3xl bg-white dark:bg-slate-900/90 border border-gray-100 dark:border-slate-800 shadow-xl p-6 sm:p-8 backdrop-blur-md">
          {/* Ambient background glow orbs */}
          <div className="absolute top-0 right-0 -mr-16 -mt-16 w-72 h-72 rounded-full bg-indigo-500/10 dark:bg-indigo-500/5 blur-3xl pointer-events-none" />
          <div className="absolute bottom-0 left-0 -ml-16 -mb-16 w-72 h-72 rounded-full bg-violet-500/10 dark:bg-violet-500/5 blur-3xl pointer-events-none" />

          <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-3">
              {/* Badges row */}
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300 font-semibold text-xs rounded-full border border-indigo-200 dark:border-indigo-800/60">
                  <BookOpen className="w-3.5 h-3.5" />
                  Dars #{lesson.lessonNumber}
                </span>

                {lesson.isDeleted ? (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 font-semibold text-xs rounded-full border border-rose-200 dark:border-rose-800/60">
                    <span className="w-2 h-2 rounded-full bg-rose-500" />
                    Bekor qilingan
                  </span>
                ) : isLessonCompleted ? (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 font-semibold text-xs rounded-full border border-emerald-200 dark:border-emerald-800/60">
                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                    O'tildi (Davomat qilingan)
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 font-semibold text-xs rounded-full border border-amber-200 dark:border-amber-800/60">
                    <span className="w-2 h-2 rounded-full bg-amber-500" />
                    Rejalashtirilgan
                  </span>
                )}

                <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-gray-100 dark:bg-slate-800 text-gray-600 dark:text-gray-300 text-xs rounded-full">
                  <Hash className="w-3 h-3 text-gray-400" />
                  Guruh: {group?.name || lesson.groupName}
                </span>
              </div>

              {/* Title */}
              <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 dark:text-white tracking-tight">
                {lesson.lessonNumber ? `${lesson.lessonNumber}-Dars Mashg'uloti` : "Dars Mashg'uloti"}
              </h1>

              {/* Metadata Details */}
              <div className="flex flex-wrap items-center gap-y-2 gap-x-5 text-xs sm:text-sm text-gray-600 dark:text-gray-300">
                <span className="flex items-center gap-1.5">
                  <Calendar className="w-4 h-4 text-indigo-500" />
                  {new Date(lesson.startDate).toLocaleDateString("uz-UZ", {
                    weekday: "long",
                    year: "numeric",
                    month: "long",
                    day: "numeric",
                  })}
                </span>
                <span className="flex items-center gap-1.5">
                  <Clock className="w-4 h-4 text-indigo-500" />
                  {new Date(lesson.startDate).toLocaleTimeString("uz-UZ", {
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                  {lesson.endDate
                    ? ` — ${new Date(lesson.endDate).toLocaleTimeString("uz-UZ", {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}`
                    : ""}
                </span>
                <span className="flex items-center gap-1.5">
                  <DoorOpen className="w-4 h-4 text-violet-500" />
                  Xona:{" "}
                  {lesson.roomName
                    ? `${lesson.roomName} #${lesson.roomNumber}`
                    : group?.romName
                    ? `${group.romName} #${group.romNumber}`
                    : "—"}
                </span>
                <span className="flex items-center gap-1.5">
                  <GraduationCap className="w-4 h-4 text-emerald-500" />
                  O'qituvchi:{" "}
                  {lesson.teacherName ||
                    (group ? `${group.teacherFirstName} ${group.teacherLastName}` : "—")}
                </span>
              </div>
            </div>

            {/* Action Buttons in Hero Banner */}
            <div className="flex flex-wrap items-center gap-2.5 shrink-0 pt-2 lg:pt-0">
              <button
                type="button"
                onClick={markAllPresent}
                className="inline-flex items-center gap-2 px-4 py-2.5 bg-emerald-50 dark:bg-emerald-950/40 hover:bg-emerald-100 dark:hover:bg-emerald-900/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/60 font-semibold rounded-2xl text-xs sm:text-sm transition cursor-pointer shadow-xs"
                title="Barcha talabalarni kelgan deb belgilash"
              >
                <Sparkles className="w-4 h-4 text-emerald-500" />
                <span>Tezkor to'ldirish</span>
              </button>

              <button
                type="button"
                onClick={() => loadAllData(true)}
                disabled={isRecalculating}
                className="inline-flex items-center gap-2 px-4 py-2.5 bg-gray-100 hover:bg-gray-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-gray-700 dark:text-gray-200 font-semibold rounded-2xl text-xs sm:text-sm transition cursor-pointer disabled:opacity-50"
                title="Davomat va statistikani qayta hisoblash"
              >
                <RotateCcw className={`w-4 h-4 text-indigo-500 ${isRecalculating ? "animate-spin" : ""}`} />
                <span>Qayta hisoblash</span>
              </button>

              <button
                type="button"
                onClick={handleSaveAttendance}
                disabled={saving || attendances.length === 0}
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-2xl text-xs sm:text-sm shadow-md hover:shadow-lg shadow-indigo-600/25 transition active:scale-98 disabled:opacity-50 cursor-pointer"
              >
                {saving ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Saqlanmoqda...</span>
                  </>
                ) : (
                  <>
                    <Save className="w-4 h-4" />
                    <span>Saqlash</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 3. 4 KPI / STATISTICS CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        {/* Card 1: Indigo - Jami Talabalar */}
        <div className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl p-5 sm:p-6 rounded-3xl shadow-sm border border-gray-100 dark:border-slate-800 hover:shadow-md transition-all">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
              Jami Talabalar
            </span>
            <div className="p-3 bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400 rounded-2xl">
              <Users className="w-5 h-5" />
            </div>
          </div>
          <h3 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-gray-100">
            {stats.total}
          </h3>
          <p className="mt-2 text-xs text-indigo-600 dark:text-indigo-400 font-medium">
            Guruhdagi umumiy ro'yxat
          </p>
        </div>

        {/* Card 2: Emerald - Qatnashganlar */}
        <div className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl p-5 sm:p-6 rounded-3xl shadow-sm border border-gray-100 dark:border-slate-800 hover:shadow-md transition-all">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
              Qatnashganlar
            </span>
            <div className="p-3 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 rounded-2xl">
              <CheckCircle2 className="w-5 h-5" />
            </div>
          </div>
          <h3 className="text-2xl sm:text-3xl font-bold text-emerald-600 dark:text-emerald-400">
            {stats.present}
          </h3>
          <p className="mt-2 text-xs text-emerald-600 dark:text-emerald-400 font-medium">
            Darsda hozir bo'lganlar
          </p>
        </div>

        {/* Card 3: Rose / Amber - Kelmaganlar & Sabablilar */}
        <div className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl p-5 sm:p-6 rounded-3xl shadow-sm border border-gray-100 dark:border-slate-800 hover:shadow-md transition-all">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
              Kelmaganlar / Sababli
            </span>
            <div className="p-3 bg-rose-50 dark:bg-rose-950/50 text-rose-600 dark:text-rose-400 rounded-2xl">
              <XCircle className="w-5 h-5" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <h3 className="text-2xl sm:text-3xl font-bold text-rose-600 dark:text-rose-400">
              {stats.absent}
            </h3>
            {stats.excused > 0 && (
              <span className="text-xs font-semibold text-amber-600 dark:text-amber-400">
                ({stats.excused} ta sababli)
              </span>
            )}
          </div>
          <p className="mt-2 text-xs text-rose-600 dark:text-rose-400 font-medium">
            Ishtirok etmagan talabalar
          </p>
        </div>

        {/* Card 4: Violet - Davomat ko'rsatkichi */}
        <div className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl p-5 sm:p-6 rounded-3xl shadow-sm border border-gray-100 dark:border-slate-800 hover:shadow-md transition-all">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
              Davomat Foizi
            </span>
            <div className="p-3 bg-violet-50 dark:bg-violet-950/50 text-violet-600 dark:text-violet-400 rounded-2xl">
              <Percent className="w-5 h-5" />
            </div>
          </div>
          <h3 className="text-2xl sm:text-3xl font-bold text-violet-600 dark:text-violet-400">
            {stats.rate}%
          </h3>
          <div className="mt-2 w-full bg-gray-100 dark:bg-slate-800 rounded-full h-1.5 overflow-hidden">
            <div
              className="bg-violet-600 dark:bg-violet-400 h-1.5 rounded-full transition-all duration-500"
              style={{ width: `${stats.rate}%` }}
            />
          </div>
        </div>
      </div>

      {/* Notifications & Feedback Alerts */}
      {errorMessage && (
        <div className="p-4 rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/50 text-rose-700 dark:text-rose-300 text-sm flex items-center gap-3 animate-in fade-in duration-200">
          <AlertCircle className="w-5 h-5 shrink-0 text-rose-500" />
          <p>{errorMessage}</p>
        </div>
      )}

      {saveSuccess && (
        <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900/50 text-emerald-700 dark:text-emerald-300 text-sm flex items-center justify-between gap-3 animate-in fade-in duration-200 shadow-sm">
          <div className="flex items-center gap-2.5">
            <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" />
            <p className="font-medium">Davomat muvaffaqiyatli saqlandi va dars hisoboti yangilandi!</p>
          </div>
          <span className="text-xs bg-emerald-100 dark:bg-emerald-900/60 px-2.5 py-1 rounded-full font-semibold">
            Saqlangan
          </span>
        </div>
      )}

      {/* 4. SEARCH & FILTER CONTROLS */}
      <div className="p-3 sm:p-4 rounded-3xl bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl border border-gray-100 dark:border-slate-800 shadow-sm flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
        {/* Search input */}
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-gray-400 absolute left-4 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Talaba ismi, telefon raqami yoki email..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-11 pr-10 py-2.5 bg-gray-50/80 dark:bg-slate-800/80 border border-gray-200 dark:border-slate-700/60 rounded-2xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/40 text-gray-900 dark:text-gray-100 placeholder-gray-400"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery("")}
              className="p-1 rounded-full hover:bg-gray-200 dark:hover:bg-slate-700 text-gray-400 absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Filter status buttons */}
        <div className="flex items-center gap-1.5 overflow-x-auto p-1 bg-gray-100/80 dark:bg-slate-800/80 rounded-2xl shrink-0">
          <button
            type="button"
            onClick={() => setStatusFilter("all")}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition cursor-pointer ${
              statusFilter === "all"
                ? "bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-xs"
                : "text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200"
            }`}
          >
            Barchasi ({stats.total})
          </button>
          <button
            type="button"
            onClick={() => setStatusFilter("present")}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition cursor-pointer ${
              statusFilter === "present"
                ? "bg-white dark:bg-slate-900 text-emerald-600 dark:text-emerald-400 shadow-xs"
                : "text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200"
            }`}
          >
            Kelganlar ({stats.present})
          </button>
          <button
            type="button"
            onClick={() => setStatusFilter("excused")}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition cursor-pointer ${
              statusFilter === "excused"
                ? "bg-white dark:bg-slate-900 text-amber-600 dark:text-amber-400 shadow-xs"
                : "text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200"
            }`}
          >
            Sabablilar ({stats.excused})
          </button>
          <button
            type="button"
            onClick={() => setStatusFilter("absent")}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition cursor-pointer ${
              statusFilter === "absent"
                ? "bg-white dark:bg-slate-900 text-rose-600 dark:text-rose-400 shadow-xs"
                : "text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200"
            }`}
          >
            Kelmaganlar ({stats.absent})
          </button>
        </div>
      </div>

      {/* 5. GLASSMORPHIC ATTENDANCE MANAGEMENT TABLE */}
      <div className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl rounded-3xl border border-gray-100 dark:border-slate-800 shadow-sm overflow-hidden">
        {/* Table Header Controls */}
        <div className="p-4 sm:p-6 border-b border-gray-100 dark:border-slate-800/80 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shadow-inner">
              <CheckCheck className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-bold text-gray-900 dark:text-gray-100">
                Talabalar Davomati va Baholash
              </h2>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                Har bir talabaning ishtirok holatini belgilang, ball va izohlarni kiriting
              </p>
            </div>
          </div>

          {/* Quick bulk action buttons */}
          <div className="flex items-center gap-2 self-end sm:self-auto flex-wrap">
            <button
              type="button"
              onClick={markAllPresent}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/60 text-emerald-700 dark:text-emerald-300 text-xs font-semibold rounded-xl hover:bg-emerald-100 dark:hover:bg-emerald-900/40 transition cursor-pointer"
            >
              <UserCheck className="w-3.5 h-3.5" />
              <span>Hammasi keldi</span>
            </button>
            <button
              type="button"
              onClick={markAllExcused}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/60 text-amber-700 dark:text-amber-300 text-xs font-semibold rounded-xl hover:bg-amber-100 dark:hover:bg-amber-900/40 transition cursor-pointer"
            >
              <Clock className="w-3.5 h-3.5" />
              <span>Hammasi sababli</span>
            </button>
            <button
              type="button"
              onClick={markAllAbsent}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800/60 text-rose-700 dark:text-rose-300 text-xs font-semibold rounded-xl hover:bg-rose-100 dark:hover:bg-rose-900/40 transition cursor-pointer"
            >
              <UserX className="w-3.5 h-3.5" />
              <span>Hammasi kelmadi</span>
            </button>
          </div>
        </div>

        {/* Desktop Table View */}
        <div className="hidden lg:block overflow-x-auto">
          <table className="w-full text-left text-sm whitespace-nowrap">
            <thead className="bg-gray-50/80 dark:bg-slate-800/80 text-gray-500 dark:text-gray-400 font-semibold text-xs uppercase tracking-wider border-b border-gray-100 dark:border-slate-800">
              <tr>
                <th className="px-6 py-4 w-12 text-center">#</th>
                <th className="px-6 py-4">Talaba</th>
                <th className="px-6 py-4">Aloqa</th>
                <th className="px-6 py-4 text-center">Davomat Holati</th>
                <th className="px-6 py-4 text-center">Ball / Baho</th>
                <th className="px-6 py-4">Izoh / Eslatma</th>
                <th className="px-6 py-4">Kelgan Vaqti</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-slate-800/60">
              {filteredAttendances.length > 0 ? (
                filteredAttendances.map((item, index) => {
                  const avatarUrl = item.studentImage
                    ? fileService.getImageUrl(item.studentImage)
                    : null

                  return (
                    <tr
                      key={item.id}
                      className={`hover:bg-indigo-50/20 dark:hover:bg-slate-800/40 transition-colors ${
                        item.status === "present"
                          ? "bg-emerald-50/15 dark:bg-emerald-950/10"
                          : item.status === "excused"
                          ? "bg-amber-50/15 dark:bg-amber-950/10"
                          : ""
                      }`}
                    >
                      {/* Index */}
                      <td className="px-6 py-4 text-center text-xs font-semibold text-gray-400">
                        {(index + 1).toString().padStart(2, "0")}
                      </td>

                      {/* Student Info */}
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          {avatarUrl ? (
                            <img
                              src={avatarUrl}
                              alt={item.studentName}
                              className="w-10 h-10 rounded-full object-cover border border-gray-200 dark:border-slate-700 shadow-xs"
                              onError={(e) => {
                                ;(e.target as HTMLElement).style.display = "none"
                              }}
                            />
                          ) : (
                            <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-indigo-500 via-indigo-600 to-violet-600 text-white flex items-center justify-center text-xs font-bold shadow-xs select-none">
                              {getInitials(item.studentName)}
                            </div>
                          )}
                          <div>
                            <p className="font-semibold text-gray-900 dark:text-gray-100 text-sm">
                              {item.studentName}
                            </p>
                            <span className="text-xs text-gray-400">
                              ID: {item.studentId.slice(0, 8)}...
                            </span>
                          </div>
                        </div>
                      </td>

                      {/* Contact Info */}
                      <td className="px-6 py-4">
                        <div className="space-y-1 text-xs">
                          <div className="flex items-center gap-1.5 text-gray-700 dark:text-gray-300">
                            <Phone className="w-3.5 h-3.5 text-gray-400" />
                            <span>{item.studentPhone}</span>
                          </div>
                          {item.studentEmail && item.studentEmail !== "-" && (
                            <div className="flex items-center gap-1.5 text-gray-400">
                              <Mail className="w-3.5 h-3.5 text-gray-400" />
                              <span>{item.studentEmail}</span>
                            </div>
                          )}
                        </div>
                      </td>

                      {/* 3-Way Status Switcher */}
                      <td className="px-6 py-4 text-center">
                        <div className="inline-flex items-center p-1 bg-gray-100/90 dark:bg-slate-800/90 rounded-2xl border border-gray-200/60 dark:border-slate-700/60 gap-1">
                          {/* Keldi */}
                          <button
                            type="button"
                            onClick={() => handleStatusChange(item.studentId, "present")}
                            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition cursor-pointer ${
                              item.status === "present"
                                ? "bg-emerald-500 text-white shadow-md shadow-emerald-500/30 scale-102"
                                : "text-gray-600 dark:text-gray-400 hover:text-emerald-600 dark:hover:text-emerald-400"
                            }`}
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>Keldi</span>
                          </button>

                          {/* Sababli */}
                          <button
                            type="button"
                            onClick={() => handleStatusChange(item.studentId, "excused")}
                            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition cursor-pointer ${
                              item.status === "excused"
                                ? "bg-amber-500 text-white shadow-md shadow-amber-500/30 scale-102"
                                : "text-gray-600 dark:text-gray-400 hover:text-amber-600 dark:hover:text-amber-400"
                            }`}
                          >
                            <Clock className="w-3.5 h-3.5" />
                            <span>Sababli</span>
                          </button>

                          {/* Kelmadi */}
                          <button
                            type="button"
                            onClick={() => handleStatusChange(item.studentId, "absent")}
                            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition cursor-pointer ${
                              item.status === "absent"
                                ? "bg-rose-500 text-white shadow-md shadow-rose-500/30 scale-102"
                                : "text-gray-600 dark:text-gray-400 hover:text-rose-600 dark:hover:text-rose-400"
                            }`}
                          >
                            <XCircle className="w-3.5 h-3.5" />
                            <span>Kelmadi</span>
                          </button>
                        </div>
                      </td>

                      {/* Score / Ball input */}
                      <td className="px-6 py-4 text-center">
                        <div className="inline-flex items-center gap-1.5">
                          <input
                            type="number"
                            min="0"
                            max="100"
                            placeholder="Ball"
                            value={item.score}
                            onChange={(e) => handleScoreChange(item.studentId, e.target.value)}
                            className="w-18 px-2.5 py-1.5 text-center text-xs font-bold rounded-xl border border-gray-200 dark:border-slate-700 bg-gray-50/80 dark:bg-slate-800/80 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
                          />
                        </div>
                      </td>

                      {/* Note / Izoh input */}
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2 max-w-xs">
                          <input
                            type="text"
                            placeholder="Izoh yozing..."
                            value={item.note}
                            onChange={(e) => handleNoteChange(item.studentId, e.target.value)}
                            className="w-full px-3 py-1.5 text-xs rounded-xl border border-gray-200 dark:border-slate-700 bg-gray-50/80 dark:bg-slate-800/80 text-gray-900 dark:text-gray-100 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
                          />
                        </div>
                      </td>

                      {/* Time info */}
                      <td className="px-6 py-4 text-xs text-gray-600 dark:text-gray-300">
                        {item.kelganVaqti ? (
                          <div className="flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400 font-medium">
                            <Clock className="w-3.5 h-3.5" />
                            <span>
                              {new Date(item.kelganVaqti).toLocaleTimeString("uz-UZ", {
                                hour: "2-digit",
                                minute: "2-digit",
                              })}
                            </span>
                          </div>
                        ) : (
                          <span className="text-gray-400">—</span>
                        )}
                      </td>
                    </tr>
                  )
                })
              ) : (
                <tr>
                  <td colSpan={7} className="px-6 py-16 text-center text-gray-400">
                    <Users className="w-10 h-10 mx-auto mb-2 opacity-40" />
                    <p className="text-sm font-semibold text-gray-600 dark:text-gray-300">
                      Talabalar topilmadi
                    </p>
                    <p className="text-xs text-gray-400 mt-1">
                      Qidiruv mezonlarini o'zgartiring yoki guruhga yangi talaba biriktiring.
                    </p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Mobile View - Cards List */}
        <div className="lg:hidden divide-y divide-gray-100 dark:divide-slate-800 p-4 space-y-4">
          {filteredAttendances.length > 0 ? (
            filteredAttendances.map((item, index) => {
              const avatarUrl = item.studentImage ? fileService.getImageUrl(item.studentImage) : null

              return (
                <div
                  key={item.id}
                  className={`p-4 rounded-2xl border space-y-4 transition ${
                    item.status === "present"
                      ? "bg-emerald-50/30 dark:bg-emerald-950/20 border-emerald-200 dark:border-emerald-900/40"
                      : item.status === "excused"
                      ? "bg-amber-50/30 dark:bg-amber-950/20 border-amber-200 dark:border-amber-900/40"
                      : "bg-gray-50/50 dark:bg-slate-800/40 border-gray-100 dark:border-slate-800"
                  }`}
                >
                  {/* Top: Avatar & Name */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      {avatarUrl ? (
                        <img
                          src={avatarUrl}
                          alt={item.studentName}
                          className="w-10 h-10 rounded-full object-cover border border-gray-200 dark:border-slate-700"
                        />
                      ) : (
                        <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-indigo-500 via-indigo-600 to-violet-600 text-white flex items-center justify-center text-xs font-bold">
                          {getInitials(item.studentName)}
                        </div>
                      )}
                      <div>
                        <h4 className="font-bold text-sm text-gray-900 dark:text-gray-100">
                          {item.studentName}
                        </h4>
                        <p className="text-xs text-gray-500 dark:text-gray-400">
                          {item.studentPhone}
                        </p>
                      </div>
                    </div>

                    <span className="text-xs font-bold text-gray-400">
                      #{(index + 1).toString().padStart(2, "0")}
                    </span>
                  </div>

                  {/* 3-Way Status Switcher (Mobile) */}
                  <div className="grid grid-cols-3 gap-1.5 p-1 bg-gray-100/90 dark:bg-slate-800/90 rounded-2xl border border-gray-200/60 dark:border-slate-700/60">
                    <button
                      type="button"
                      onClick={() => handleStatusChange(item.studentId, "present")}
                      className={`flex items-center justify-center gap-1 py-2 rounded-xl text-xs font-semibold transition cursor-pointer ${
                        item.status === "present"
                          ? "bg-emerald-500 text-white shadow-sm"
                          : "text-gray-600 dark:text-gray-400"
                      }`}
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Keldi</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleStatusChange(item.studentId, "excused")}
                      className={`flex items-center justify-center gap-1 py-2 rounded-xl text-xs font-semibold transition cursor-pointer ${
                        item.status === "excused"
                          ? "bg-amber-500 text-white shadow-sm"
                          : "text-gray-600 dark:text-gray-400"
                      }`}
                    >
                      <Clock className="w-3.5 h-3.5" />
                      <span>Sababli</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleStatusChange(item.studentId, "absent")}
                      className={`flex items-center justify-center gap-1 py-2 rounded-xl text-xs font-semibold transition cursor-pointer ${
                        item.status === "absent"
                          ? "bg-rose-500 text-white shadow-sm"
                          : "text-gray-600 dark:text-gray-400"
                      }`}
                    >
                      <XCircle className="w-3.5 h-3.5" />
                      <span>Kelmadi</span>
                    </button>
                  </div>

                  {/* Inputs: Score & Note (Mobile) */}
                  <div className="grid grid-cols-3 gap-2 pt-1">
                    <div className="col-span-1">
                      <label className="text-[10px] font-semibold text-gray-500 uppercase tracking-wider block mb-1">
                        Ball
                      </label>
                      <input
                        type="number"
                        min="0"
                        max="100"
                        placeholder="0-100"
                        value={item.score}
                        onChange={(e) => handleScoreChange(item.studentId, e.target.value)}
                        className="w-full px-2.5 py-1.5 text-xs text-center font-bold rounded-xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
                      />
                    </div>

                    <div className="col-span-2">
                      <label className="text-[10px] font-semibold text-gray-500 uppercase tracking-wider block mb-1">
                        Izoh
                      </label>
                      <input
                        type="text"
                        placeholder="Izoh yozing..."
                        value={item.note}
                        onChange={(e) => handleNoteChange(item.studentId, e.target.value)}
                        className="w-full px-3 py-1.5 text-xs rounded-xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-gray-900 dark:text-gray-100 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
                      />
                    </div>
                  </div>
                </div>
              )
            })
          ) : (
            <div className="py-12 text-center text-gray-400 text-xs">Talabalar topilmadi</div>
          )}
        </div>

        {/* Table Bottom Action Bar */}
        <div className="p-4 sm:p-6 border-t border-gray-100 dark:border-slate-800/80 bg-gray-50/50 dark:bg-slate-800/30 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="text-xs text-gray-500 dark:text-gray-400">
            Jami: <strong className="text-gray-800 dark:text-gray-200">{stats.total}</strong> nafar talaba •
            Ko'rsatilmoqda: <strong className="text-gray-800 dark:text-gray-200">{filteredAttendances.length}</strong> ta
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => router.push(`/admin-panel/groupes/${groupid}/lessons`)}
              className="px-4 py-2.5 text-xs font-semibold text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-slate-800 rounded-xl transition cursor-pointer"
            >
              Ortga qaytish
            </button>
            <button
              type="button"
              onClick={handleSaveAttendance}
              disabled={saving || attendances.length === 0}
              className="inline-flex items-center gap-2 px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs sm:text-sm rounded-xl shadow-lg shadow-indigo-600/20 hover:shadow-indigo-600/30 transition active:scale-98 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
            >
              {saving ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Saqlanmoqda...</span>
                </>
              ) : (
                <>
                  <Save className="w-4 h-4" />
                  <span>Davomatni saqlash</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
