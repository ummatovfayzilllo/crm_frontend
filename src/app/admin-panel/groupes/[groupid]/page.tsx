"use client"

import React, { useEffect, useMemo, useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { useAllFetchedData, useSelectedStore } from "@/lib/ui.state"
import { Groupes, Lessons, Staffs, StudentGroupes } from "@/features"
import { Group, Lesson, Staff } from "@/types"
import { fileService } from "@/lib/fileService"
import CreateLesson from "@/components/modal/CreateLesson"
import {
  ArrowLeft,
  BookOpen,
  Calendar,
  CheckCircle2,
  ChevronRight,
  Clock,
  Copy,
  Check,
  CreditCard,
  DoorOpen,
  Edit3,
  ExternalLink,
  GraduationCap,
  Home,
  Layers,
  Loader2,
  Mail,
  Phone,
  Plus,
  Search,
  Sparkles,
  TrendingUp,
  UserCheck,
  UserPlus,
  Users,
  X,
  AlertCircle,
} from "lucide-react"

interface GroupDetailPageProps {
  params: Promise<{ groupid: string }>
}

export default function GroupDetailPage({ params }: GroupDetailPageProps) {
  const { groupid } = React.use(params)
  const router = useRouter()

  const { groupes, teachers, students: allGlobalStudents, fetchAll } = useAllFetchedData()
  const { selectedGroupId, setGroupId, setLessonId } = useSelectedStore()

  // Local state
  const [group, setGroup] = useState<Group | null>(null)
  const [groupLessons, setGroupLessons] = useState<Lesson[]>([])
  const [groupStudents, setGroupStudents] = useState<Staff[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Modals & Tabs
  const [activeTab, setActiveTab] = useState<"lessons" | "students" | "overview">("lessons")
  const [isCreateLessonOpen, setIsCreateLessonOpen] = useState(false)
  const [isAttachStudentOpen, setIsAttachStudentOpen] = useState(false)
  const [selectedStudentToAttach, setSelectedStudentToAttach] = useState<string>("")
  const [studentSearchTerm, setStudentSearchTerm] = useState("")
  const [attachingStudent, setAttachingStudent] = useState(false)
  const [statusUpdating, setStatusUpdating] = useState(false)
  const [copiedPhone, setCopiedPhone] = useState(false)
  const [lessonSearchQuery, setLessonSearchQuery] = useState("")
  const [studentListSearchQuery, setStudentListSearchQuery] = useState("")

  // Set selected group id in store
  useEffect(() => {
    if (groupid) {
      setGroupId(groupid)
    }
  }, [groupid, setGroupId])

  // Fetch group data, lessons, and students
  const loadGroupDetails = async () => {
    try {
      setLoading(true)
      setError(null)

      // 1. Group info
      let targetGroup = groupes?.find((g) => g.id === groupid)
      if (!targetGroup) {
        targetGroup = await Groupes.getOneGroupe(groupid)
      }
      setGroup(targetGroup || null)

      // 2. Group lessons
      const lessonsData = await Lessons.getLessonsByGroupId(groupid)
      setGroupLessons(lessonsData || [])

      // 3. Group students
      const studentsData = await Staffs.getStudentsByGroupId(groupid)
      setGroupStudents(studentsData || [])
    } catch (err: any) {
      console.error("Guruh tafsilotlarini yuklashda xatolik:", err)
      setError(err?.message || "Guruh ma'lumotlarini yuklab bo'lmadi")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadGroupDetails()
  }, [groupid])

  // Teacher details lookup
  const teacherObj = useMemo(() => {
    if (!group) return null
    return (
      teachers.find((t) => t.id === group.teacherId || t.user?.id === group.teacherId) || null
    )
  }, [group, teachers])

  const teacherAvatar = useMemo(() => {
    if (teacherObj?.user?.image) {
      return fileService.getImageUrl(teacherObj.user.image)
    }
    return null
  }, [teacherObj])

  // Copy phone helper
  const handleCopyPhone = (phone?: string) => {
    if (!phone) return
    navigator.clipboard.writeText(phone)
    setCopiedPhone(true)
    setTimeout(() => setCopiedPhone(false), 2000)
  }

  // Update Group Status (Start / End / Reactivate)
  const handleUpdateStatus = async (isStart: boolean, isEnd: boolean) => {
    if (!group) return
    try {
      setStatusUpdating(true)
      const updated = await Groupes.updateGroupe(group.id, {
        isStart,
        isEnd,
      })
      setGroup(updated)
    } catch (err: any) {
      console.error("Guruh holatini o'zgartirishda xatolik:", err)
      alert("Holatni yangilashda xatolik yuz berdi!")
    } finally {
      setStatusUpdating(false)
    }
  }

  // Attach student to group
  const handleAttachStudent = async () => {
    if (!selectedStudentToAttach || !group) return
    try {
      setAttachingStudent(true)
      await StudentGroupes.createStudentGroup({
        studentId: selectedStudentToAttach,
        groupId: group.id,
      })
      // Refresh students
      const updatedStudents = await Staffs.getStudentsByGroupId(group.id)
      setGroupStudents(updatedStudents || [])
      setGroup((prev) => (prev ? { ...prev, studentCount: (prev.studentCount || 0) + 1 } : prev))
      setIsAttachStudentOpen(false)
      setSelectedStudentToAttach("")
      alert("Talaba muvaffaqiyatli guruhga biriktirildi!")
    } catch (err: any) {
      console.error("Talaba biriktirishda xatolik:", err)
      alert(err?.response?.data?.message || err?.message || "Talabani biriktirishda xatolik yuz berdi")
    } finally {
      setAttachingStudent(false)
    }
  }

  // Available students not yet in this group
  const availableStudentsToAttach = useMemo(() => {
    const existingStudentIds = new Set(groupStudents.map((s) => s.id))
    return (allGlobalStudents || [])
      .filter((s) => !existingStudentIds.has(s.id))
      .filter((s) => {
        if (!studentSearchTerm) return true
        const term = studentSearchTerm.toLowerCase()
        const fullName = (s.user?.fullName || "").toLowerCase()
        const phone = (s.user?.phone || "").toLowerCase()
        return fullName.includes(term) || phone.includes(term)
      })
  }, [allGlobalStudents, groupStudents, studentSearchTerm])

  // Filtered lessons for tab
  const filteredLessons = useMemo(() => {
    return groupLessons.filter((l) => {
      if (!lessonSearchQuery) return true
      const q = lessonSearchQuery.toLowerCase()
      return (
        l.lessonNumber?.toString().includes(q) ||
        (l.teacherName || "").toLowerCase().includes(q) ||
        (l.roomName || "").toLowerCase().includes(q)
      )
    })
  }, [groupLessons, lessonSearchQuery])

  // Filtered students for tab
  const filteredStudents = useMemo(() => {
    return groupStudents.filter((s) => {
      if (!studentListSearchQuery) return true
      const q = studentListSearchQuery.toLowerCase()
      return (
        (s.user?.fullName || "").toLowerCase().includes(q) ||
        (s.user?.phone || "").toLowerCase().includes(q) ||
        (s.user?.email || "").toLowerCase().includes(q)
      )
    })
  }, [groupStudents, studentListSearchQuery])

  // Calculation for progress
  const progressStats = useMemo(() => {
    const total = groupLessons.length
    const completed = groupLessons.filter((l) => l.attendCount > 0 || l.endDate).length
    const percentage = total > 0 ? Math.round((completed / total) * 100) : 0
    return { total, completed, percentage }
  }, [groupLessons])

  // Loading skeleton state
  if (loading && !group) {
    return (
      <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-6 animate-pulse">
        {/* Breadcrumb Skeleton */}
        <div className="h-5 w-64 bg-gray-200 dark:bg-slate-800 rounded-md" />

        {/* Hero Banner Skeleton */}
        <div className="h-52 bg-gray-200 dark:bg-slate-800 rounded-3xl" />

        {/* 4 KPI Cards Skeleton */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-28 bg-gray-200 dark:bg-slate-800 rounded-2xl" />
          ))}
        </div>

        {/* 2-Column Workspace Skeleton */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="space-y-6">
            <div className="h-48 bg-gray-200 dark:bg-slate-800 rounded-3xl" />
            <div className="h-48 bg-gray-200 dark:bg-slate-800 rounded-3xl" />
          </div>
          <div className="lg:col-span-2 h-96 bg-gray-200 dark:bg-slate-800 rounded-3xl" />
        </div>
      </div>
    )
  }

  if (error || !group) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center p-6 text-center">
        <div className="w-16 h-16 bg-rose-50 dark:bg-rose-950/40 text-rose-500 rounded-full flex items-center justify-center mb-4">
          <AlertCircle className="w-8 h-8" />
        </div>
        <h3 className="text-xl font-bold text-gray-900 dark:text-gray-100 mb-2">Guruh topilmadi</h3>
        <p className="text-gray-500 dark:text-gray-400 max-w-md mb-6 text-sm">
          {error || "Qidirilayotgan guruh mavjud emas yoki o'chirilgan bo'lishi mumkin."}
        </p>
        <button
          onClick={() => router.push("/admin-panel/groupes")}
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold rounded-xl transition"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Guruhlar ro'yxatiga qaytish</span>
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
            onClick={() => router.push("/admin-panel/groupes")}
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
            <span className="text-gray-900 dark:text-gray-100 font-semibold truncate max-w-[200px]">
              {group.name}
            </span>
          </div>
        </div>

        {/* Quick Top Actions */}
        <div className="flex items-center gap-2.5 self-end sm:self-auto">
          <button
            onClick={() => setIsAttachStudentOpen(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-700/80 hover:border-indigo-500 text-gray-700 dark:text-gray-200 font-semibold rounded-xl text-xs sm:text-sm shadow-xs transition active:scale-98"
          >
            <UserPlus className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
            <span>Talaba biriktirish</span>
          </button>

          <button
            onClick={() => setIsCreateLessonOpen(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-xl text-xs sm:text-sm shadow-md transition active:scale-98"
          >
            <Plus className="w-4 h-4" />
            <span>Dars qo'shish</span>
          </button>
        </div>
      </div>

      {/* 2. HERO BANNER WITH AMBIENT LIGHT & STATUS CONTROLS */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 border border-indigo-500/20 dark:border-slate-800 shadow-2xl p-6 sm:p-8 backdrop-blur-xl text-white">
        {/* Ambient Light Orbs */}
        <div className="absolute top-0 right-0 -mr-20 -mt-20 w-80 h-80 rounded-full bg-indigo-500/20 blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-1/4 -mb-20 w-80 h-80 rounded-full bg-violet-500/20 blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-500/20 border border-indigo-400/30 text-indigo-300 text-xs font-semibold">
                <GraduationCap className="w-3.5 h-3.5" />
                {group.courseName || "Kurs biriktirilmagan"}
              </span>

              {group.isEnd ? (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-500/20 border border-rose-400/30 text-rose-300 text-xs font-semibold">
                  <span className="w-1.5 h-1.5 rounded-full bg-rose-400" />
                  Tugatilgan
                </span>
              ) : group.isStart ? (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/30 text-emerald-300 text-xs font-semibold">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  Faol (Boshlangan)
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/20 border border-amber-400/30 text-amber-300 text-xs font-semibold">
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                  Boshlanmagan
                </span>
              )}

              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-800/80 border border-slate-700 text-gray-300 text-xs">
                <DoorOpen className="w-3.5 h-3.5 text-indigo-400" />
                {group.romName} (#{group.romNumber})
              </span>
            </div>

            <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-white">{group.name}</h1>

            <div className="flex flex-wrap items-center gap-4 text-xs sm:text-sm text-gray-300">
              <div className="flex items-center gap-1.5">
                <UserCheck className="w-4 h-4 text-indigo-400" />
                <span>
                  O'qituvchi:{" "}
                  <strong className="text-white font-semibold">
                    {group.teacherFirstName} {group.teacherLastName}
                  </strong>
                </span>
              </div>

              <div className="flex items-center gap-1.5">
                <Calendar className="w-4 h-4 text-indigo-400" />
                <span>
                  Boshlangan:{" "}
                  <strong className="text-white font-semibold">
                    {group.startDate ? new Date(group.startDate).toLocaleDateString("uz-UZ") : "Belgilanmagan"}
                  </strong>
                </span>
              </div>
            </div>
          </div>

          {/* Status Switcher Quick Actions */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 bg-slate-900/60 p-2 rounded-2xl border border-slate-800 backdrop-blur-md shrink-0">
            {group.isEnd ? (
              <button
                onClick={() => handleUpdateStatus(true, false)}
                disabled={statusUpdating}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-semibold transition"
              >
                {statusUpdating ? "Yangilanmoqda..." : "Qayta faollashtirish"}
              </button>
            ) : group.isStart ? (
              <button
                onClick={() => handleUpdateStatus(true, true)}
                disabled={statusUpdating}
                className="px-4 py-2 bg-rose-600/80 hover:bg-rose-700 text-white rounded-xl text-xs font-semibold transition"
              >
                {statusUpdating ? "Yangilanmoqda..." : "Guruhni tugatish"}
              </button>
            ) : (
              <button
                onClick={() => handleUpdateStatus(true, false)}
                disabled={statusUpdating}
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-semibold transition"
              >
                {statusUpdating ? "Yangilanmoqda..." : "Guruhni boshlash"}
              </button>
            )}

            <button
              onClick={() => router.push(`/admin-panel/groupes/${groupid}/lessons`)}
              className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-xl text-xs font-semibold transition flex items-center justify-center gap-1.5"
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>Darslar moduli</span>
            </button>
          </div>
        </div>
      </div>

      {/* 3. 4 KPI STATS CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        {/* KPI 1: O'quvchilar soni */}
        <div className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl p-5 sm:p-6 rounded-3xl shadow-sm border border-gray-100 dark:border-slate-800">
          <div className="flex items-center justify-between mb-4">
            <span className="text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
              O'quvchilar Soni
            </span>
            <div className="p-3 bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400 rounded-2xl">
              <Users className="w-5 h-5" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <h3 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-gray-100">
              {groupStudents.length || group.studentCount || 0}
            </h3>
            <span className="text-xs text-gray-400 font-medium">ta talaba</span>
          </div>
          <p className="mt-2 text-xs text-indigo-600 dark:text-indigo-400 font-medium">Faol ro'yxatda</p>
        </div>

        {/* KPI 2: Darslar soni */}
        <div className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl p-5 sm:p-6 rounded-3xl shadow-sm border border-gray-100 dark:border-slate-800">
          <div className="flex items-center justify-between mb-4">
            <span className="text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
              Darslar Soni
            </span>
            <div className="p-3 bg-violet-50 dark:bg-violet-950/50 text-violet-600 dark:text-violet-400 rounded-2xl">
              <BookOpen className="w-5 h-5" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <h3 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-gray-100">
              {groupLessons.length || group.lessonCount || 0}
            </h3>
            <span className="text-xs text-gray-400 font-medium">ta dars</span>
          </div>
          <p className="mt-2 text-xs text-violet-600 dark:text-violet-400 font-medium">
            {progressStats.completed} ta dars o'tildi
          </p>
        </div>

        {/* KPI 3: To'lovlar soni */}
        <div className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl p-5 sm:p-6 rounded-3xl shadow-sm border border-gray-100 dark:border-slate-800">
          <div className="flex items-center justify-between mb-4">
            <span className="text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
              To'lovlar Soni
            </span>
            <div className="p-3 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 rounded-2xl">
              <CreditCard className="w-5 h-5" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <h3 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-gray-100">
              {group.paymentCount || 0}
            </h3>
            <span className="text-xs text-gray-400 font-medium">ta to'lov</span>
          </div>
          <p className="mt-2 text-xs text-emerald-600 dark:text-emerald-400 font-medium">Muvaffaqiyatli qabul qilingan</p>
        </div>

        {/* KPI 4: Kurs narxi */}
        <div className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl p-5 sm:p-6 rounded-3xl shadow-sm border border-gray-100 dark:border-slate-800">
          <div className="flex items-center justify-between mb-4">
            <span className="text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
              Kurs Narxi
            </span>
            <div className="p-3 bg-amber-50 dark:bg-amber-950/50 text-amber-600 dark:text-amber-400 rounded-2xl">
              <TrendingUp className="w-5 h-5" />
            </div>
          </div>
          <div className="flex items-baseline gap-1">
            <h3 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-gray-100">
              {(group.coursePrice || 0).toLocaleString()}
            </h3>
            <span className="text-xs text-gray-400 font-medium">so'm / oy</span>
          </div>
          <p className="mt-2 text-xs text-amber-600 dark:text-amber-400 font-medium">Standart oylik to'lov</p>
        </div>
      </div>

      {/* 4. 2-COLUMN WORKSPACE */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 sm:gap-8">
        {/* LEFT COLUMN: Guru ma'lumotlari, O'qituvchi bilan aloqa, Xona & Grafik */}
        <div className="space-y-6">
          {/* Card 1: Guruh Ma'lumotlari */}
          <div className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl p-6 rounded-3xl border border-gray-100 dark:border-slate-800 shadow-sm space-y-4">
            <h3 className="text-base font-bold text-gray-900 dark:text-gray-100 flex items-center gap-2">
              <Layers className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
              <span>Guruh Ma'lumotlari</span>
            </h3>

            <div className="space-y-3 text-xs divide-y divide-gray-100 dark:divide-slate-800/80">
              <div className="flex justify-between py-2">
                <span className="text-gray-500 dark:text-gray-400">Kurs nomi</span>
                <span className="font-semibold text-gray-900 dark:text-gray-100">{group.courseName || "—"}</span>
              </div>
              <div className="flex justify-between py-2">
                <span className="text-gray-500 dark:text-gray-400">Xona</span>
                <span className="font-semibold text-gray-900 dark:text-gray-100">
                  {group.romName} (#{group.romNumber})
                </span>
              </div>
              <div className="flex justify-between py-2">
                <span className="text-gray-500 dark:text-gray-400">Boshlanish sanasi</span>
                <span className="font-semibold text-gray-900 dark:text-gray-100">
                  {group.startDate ? new Date(group.startDate).toLocaleDateString("uz-UZ") : "—"}
                </span>
              </div>
              <div className="flex justify-between py-2">
                <span className="text-gray-500 dark:text-gray-400">Holati</span>
                <span className="font-semibold text-gray-900 dark:text-gray-100">
                  {group.isEnd ? "🔴 Tugagan" : group.isStart ? "🟢 Faol" : "🟠 Boshlanmagan"}
                </span>
              </div>
              <div className="flex justify-between py-2">
                <span className="text-gray-500 dark:text-gray-400">Guruh ID</span>
                <span className="font-mono text-[11px] text-gray-400">{group.id.slice(0, 13)}...</span>
              </div>
            </div>
          </div>

          {/* Card 2: O'qituvchi bilan Aloqa */}
          <div className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl p-6 rounded-3xl border border-gray-100 dark:border-slate-800 shadow-sm space-y-4">
            <h3 className="text-base font-bold text-gray-900 dark:text-gray-100 flex items-center gap-2">
              <UserCheck className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
              <span>O'qituvchi bilan Aloqa</span>
            </h3>

            <div className="flex items-center gap-3.5 p-3 rounded-2xl bg-gray-50/80 dark:bg-slate-800/60 border border-gray-100 dark:border-slate-800">
              {teacherAvatar ? (
                <img
                  src={teacherAvatar}
                  alt="Teacher"
                  className="w-12 h-12 rounded-2xl object-cover border border-gray-200 dark:border-slate-700 shadow-xs"
                />
              ) : (
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-indigo-600 to-violet-600 text-white flex items-center justify-center font-bold text-sm shadow-md">
                  {group.teacherFirstName?.charAt(0) || "T"}
                  {group.teacherLastName?.charAt(0) || "C"}
                </div>
              )}
              <div className="flex-1 min-w-0">
                <h4 className="font-bold text-sm text-gray-900 dark:text-gray-100 truncate">
                  {group.teacherFirstName} {group.teacherLastName}
                </h4>
                <p className="text-xs text-indigo-600 dark:text-indigo-400 font-medium">Asosiy Murabbiy</p>
              </div>
            </div>

            <div className="space-y-2 text-xs">
              <div className="flex items-center justify-between p-2.5 rounded-xl bg-gray-50 dark:bg-slate-800/40 border border-gray-100 dark:border-slate-800">
                <div className="flex items-center gap-2 text-gray-600 dark:text-gray-300">
                  <Phone className="w-4 h-4 text-indigo-500" />
                  <span>{group.teacherPhone || "Telefon yo'q"}</span>
                </div>
                {group.teacherPhone && (
                  <button
                    onClick={() => handleCopyPhone(group.teacherPhone)}
                    className="p-1 rounded-lg hover:bg-gray-200 dark:hover:bg-slate-700 text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 transition"
                    title="Raqamdan nusxa olish"
                  >
                    {copiedPhone ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                  </button>
                )}
              </div>

              {teacherObj && (
                <Link
                  href={`/admin-panel/teachers/${teacherObj.id}`}
                  className="flex items-center justify-center gap-1.5 w-full py-2 bg-indigo-50 dark:bg-indigo-950/40 hover:bg-indigo-100 dark:hover:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 rounded-xl text-xs font-semibold transition"
                >
                  <span>Profilni ko'rish</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </Link>
              )}
            </div>
          </div>

          {/* Card 3: Oylik grafik & O'zlashtirish Progress */}
          <div className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl p-6 rounded-3xl border border-gray-100 dark:border-slate-800 shadow-sm space-y-4">
            <h3 className="text-base font-bold text-gray-900 dark:text-gray-100 flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
              <span>Oylik Grafik & O'zlashtirish</span>
            </h3>

            <div className="space-y-3">
              <div className="flex justify-between items-center text-xs">
                <span className="text-gray-500 dark:text-gray-400">Darslar o'tish progressi:</span>
                <span className="font-bold text-indigo-600 dark:text-indigo-400">{progressStats.percentage}%</span>
              </div>
              <div className="w-full bg-gray-100 dark:bg-slate-800 h-2.5 rounded-full overflow-hidden">
                <div
                  className="bg-gradient-to-r from-indigo-500 to-violet-600 h-full rounded-full transition-all duration-500"
                  style={{ width: `${progressStats.percentage}%` }}
                />
              </div>
              <div className="flex justify-between text-[11px] text-gray-400">
                <span>{progressStats.completed} dars o'tildi</span>
                <span>Jami: {progressStats.total} dars</span>
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: Tabs for Darslar Jadvali & Talabalar Ro'yxati */}
        <div className="lg:col-span-2 space-y-6">
          {/* Tabs Navigation Header */}
          <div className="p-2 rounded-2xl bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl border border-gray-100 dark:border-slate-800 shadow-sm flex items-center gap-2">
            <button
              onClick={() => setActiveTab("lessons")}
              className={`flex-1 py-2.5 px-4 rounded-xl text-xs sm:text-sm font-semibold transition flex items-center justify-center gap-2 ${
                activeTab === "lessons"
                  ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/20"
                  : "text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-slate-800"
              }`}
            >
              <BookOpen className="w-4 h-4" />
              <span>Darslar Jadvali ({groupLessons.length})</span>
            </button>

            <button
              onClick={() => setActiveTab("students")}
              className={`flex-1 py-2.5 px-4 rounded-xl text-xs sm:text-sm font-semibold transition flex items-center justify-center gap-2 ${
                activeTab === "students"
                  ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/20"
                  : "text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-slate-800"
              }`}
            >
              <Users className="w-4 h-4" />
              <span>Talabalar Ro'yxati ({groupStudents.length})</span>
            </button>
          </div>

          {/* TAB 1: DARSLAR JADVALI */}
          {activeTab === "lessons" && (
            <div className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl rounded-3xl border border-gray-100 dark:border-slate-800 shadow-sm p-5 sm:p-6 space-y-4">
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pb-3 border-b border-gray-100 dark:border-slate-800">
                <div className="relative flex-1 max-w-sm">
                  <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    placeholder="Dars raqami yoki o'qituvchi..."
                    value={lessonSearchQuery}
                    onChange={(e) => setLessonSearchQuery(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 bg-gray-50 dark:bg-slate-800/80 border border-gray-200 dark:border-slate-700/60 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
                  />
                </div>

                <button
                  onClick={() => setIsCreateLessonOpen(true)}
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs sm:text-sm font-semibold rounded-xl transition shadow-xs"
                >
                  <Plus className="w-4 h-4" />
                  <span>Dars qo'shish</span>
                </button>
              </div>

              {/* Lessons List */}
              <div className="space-y-3">
                {filteredLessons.length > 0 ? (
                  filteredLessons.map((lesson) => (
                    <div
                      key={lesson.id}
                      onClick={() => router.push(`/admin-panel/groupes/${groupid}/lessons/${lesson.id}`)}
                      className="p-4 rounded-2xl bg-gray-50/60 dark:bg-slate-800/40 hover:bg-indigo-50/40 dark:hover:bg-slate-800/80 border border-gray-100 dark:border-slate-800 transition cursor-pointer flex flex-col sm:flex-row sm:items-center justify-between gap-4 group"
                    >
                      <div className="flex items-center gap-3.5">
                        <div className="w-10 h-10 rounded-2xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center font-bold text-sm shadow-inner group-hover:scale-105 transition-transform">
                          #{lesson.lessonNumber}
                        </div>
                        <div>
                          <div className="font-bold text-sm text-gray-900 dark:text-gray-100 flex items-center gap-2">
                            <span>Dars #{lesson.lessonNumber}</span>
                            <span className="text-xs text-gray-400 font-normal">
                              ({lesson.roomName ? `${lesson.roomName} #${lesson.roomNumber}` : "Xona yo'q"})
                            </span>
                          </div>
                          <div className="flex items-center gap-3 text-xs text-gray-500 dark:text-gray-400 mt-1">
                            <span className="flex items-center gap-1">
                              <Calendar className="w-3.5 h-3.5" />
                              {new Date(lesson.startDate).toLocaleDateString("uz-UZ")}
                            </span>
                            <span className="flex items-center gap-1">
                              <Clock className="w-3.5 h-3.5" />
                              {new Date(lesson.startDate).toLocaleTimeString("uz-UZ", {
                                hour: "2-digit",
                                minute: "2-digit",
                              })}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center justify-between sm:justify-end gap-3 self-stretch sm:self-auto pt-2 sm:pt-0 border-t sm:border-t-0 border-gray-100 dark:border-slate-800">
                        <div className="text-xs text-gray-600 dark:text-gray-300">
                          <span className="px-2.5 py-1 rounded-lg bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 font-semibold">
                            👥 {lesson.studentsCount || 0} talaba
                          </span>
                        </div>
                        <div className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 flex items-center gap-1">
                          <span>Davomat</span>
                          <ChevronRight className="w-4 h-4" />
                        </div>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="py-12 text-center text-gray-400">
                    <BookOpen className="w-8 h-8 mx-auto mb-2 opacity-50" />
                    <p className="text-sm">Ushbu guruhda hali darslar mavjud emas.</p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 2: TALABALAR RO'YXATI */}
          {activeTab === "students" && (
            <div className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl rounded-3xl border border-gray-100 dark:border-slate-800 shadow-sm p-5 sm:p-6 space-y-4">
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pb-3 border-b border-gray-100 dark:border-slate-800">
                <div className="relative flex-1 max-w-sm">
                  <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    placeholder="Ism, telefon yoki email..."
                    value={studentListSearchQuery}
                    onChange={(e) => setStudentListSearchQuery(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 bg-gray-50 dark:bg-slate-800/80 border border-gray-200 dark:border-slate-700/60 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
                  />
                </div>

                <button
                  onClick={() => setIsAttachStudentOpen(true)}
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs sm:text-sm font-semibold rounded-xl transition shadow-xs"
                >
                  <UserPlus className="w-4 h-4" />
                  <span>Talaba biriktirish</span>
                </button>
              </div>

              {/* Students List Table */}
              <div className="space-y-3">
                {filteredStudents.length > 0 ? (
                  filteredStudents.map((student, index) => {
                    const avatarUrl = student.user?.image ? fileService.getImageUrl(student.user.image) : null

                    return (
                      <div
                        key={student.id}
                        className="p-4 rounded-2xl bg-gray-50/60 dark:bg-slate-800/40 hover:bg-indigo-50/30 dark:hover:bg-slate-800/70 border border-gray-100 dark:border-slate-800 transition flex items-center justify-between gap-4"
                      >
                        <div className="flex items-center gap-3.5">
                          <span className="text-xs font-semibold text-gray-400 w-5">
                            {(index + 1).toString().padStart(2, "0")}
                          </span>
                          {avatarUrl ? (
                            <img
                              src={avatarUrl}
                              alt="Student"
                              className="w-10 h-10 rounded-full object-cover border border-gray-200 dark:border-slate-700"
                            />
                          ) : (
                            <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-indigo-500 to-violet-500 text-white flex items-center justify-center text-xs font-bold shadow-xs">
                              {student.user?.fullName?.charAt(0) || "S"}
                            </div>
                          )}
                          <div>
                            <h4 className="font-bold text-sm text-gray-900 dark:text-gray-100">
                              {student.user?.fullName || "Nomsiz talaba"}
                            </h4>
                            <div className="flex items-center gap-3 text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                              <span>{student.user?.phone || "Telefon yo'q"}</span>
                              {student.user?.email && <span>• {student.user.email}</span>}
                            </div>
                          </div>
                        </div>

                        <Link
                          href={`/admin-panel/students/${student.id}`}
                          className="px-3 py-1.5 text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-slate-800 rounded-xl transition flex items-center gap-1"
                        >
                          <span>Profil</span>
                          <ChevronRight className="w-3.5 h-3.5" />
                        </Link>
                      </div>
                    )
                  })
                ) : (
                  <div className="py-12 text-center text-gray-400">
                    <Users className="w-8 h-8 mx-auto mb-2 opacity-50" />
                    <p className="text-sm">Guruhda biriktirilgan talabalar topilmadi.</p>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* 5. CREATE LESSON MODAL */}
      {isCreateLessonOpen && group && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-md p-4 overflow-y-auto">
          <div className="w-full max-w-lg relative my-8">
            <CreateLesson
              props={{
                group,
                setLessons: setGroupLessons,
                setModal: setIsCreateLessonOpen,
              }}
            />
          </div>
        </div>
      )}

      {/* 6. ATTACH STUDENT MODAL */}
      {isAttachStudentOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-md p-4 overflow-y-auto">
          <div className="relative bg-white/95 dark:bg-slate-900/95 backdrop-blur-2xl rounded-3xl shadow-2xl border border-gray-100 dark:border-slate-800 p-6 sm:p-8 w-full max-w-md mx-auto transition-all animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between pb-4 border-b border-gray-100 dark:border-slate-800 mb-5">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-indigo-50 dark:bg-indigo-950/50 flex items-center justify-center text-indigo-600 dark:text-indigo-400">
                  <UserPlus className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-gray-900 dark:text-gray-100">Talaba biriktirish</h3>
                  <p className="text-xs text-gray-500 dark:text-gray-400">Guruhga yangi talaba qo'shish</p>
                </div>
              </div>
              <button
                onClick={() => setIsAttachStudentOpen(false)}
                className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 rounded-xl"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1.5 uppercase tracking-wider">
                  Talabani qidirish
                </label>
                <input
                  type="text"
                  placeholder="Ism yoki telefon orqali qidiring..."
                  value={studentSearchTerm}
                  onChange={(e) => setStudentSearchTerm(e.target.value)}
                  className="w-full px-4 py-2.5 bg-gray-50 dark:bg-slate-800/80 border border-gray-200 dark:border-slate-700/60 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1.5 uppercase tracking-wider">
                  Talabani tanlang ({availableStudentsToAttach.length} ta mavjud)
                </label>
                <select
                  value={selectedStudentToAttach}
                  onChange={(e) => setSelectedStudentToAttach(e.target.value)}
                  className="w-full px-4 py-2.5 bg-gray-50 dark:bg-slate-800/80 border border-gray-200 dark:border-slate-700/60 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/40 text-gray-900 dark:text-gray-100"
                >
                  <option value="">Talabani tanlang</option>
                  {availableStudentsToAttach.map((st) => (
                    <option key={st.id} value={st.id}>
                      {st.user?.fullName || "Nomsiz"} ({st.user?.phone || "Telefon yo'q"})
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-gray-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsAttachStudentOpen(false)}
                  className="px-4 py-2 text-xs font-semibold text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-slate-800 rounded-xl"
                >
                  Bekor qilish
                </button>
                <button
                  onClick={handleAttachStudent}
                  disabled={!selectedStudentToAttach || attachingStudent}
                  className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-xl shadow-md transition disabled:opacity-50"
                >
                  {attachingStudent ? "Biriktirilmoqda..." : "Guruhga qo'shish"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
