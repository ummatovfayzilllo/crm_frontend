"use client"

import React, { useEffect, useState, useMemo, useCallback } from "react"
import { useParams, useRouter } from "next/navigation"
import Link from "next/link"
import { Groupes, Rooms } from "@/features"
import {
  DoorOpen,
  Users,
  Layers,
  GraduationCap,
  Activity,
  Clock,
  ArrowLeft,
  ChevronRight,
  Sparkles,
  Hash,
  Copy,
  Check,
  CheckCircle2,
  XCircle,
  Calendar,
  Phone,
  BookOpen,
  AlertCircle,
  ExternalLink,
  CreditCard,
  Percent,
  RefreshCw,
} from "lucide-react"

export interface RoomLessonItem {
  id: string
  groupId: string
  teacherId?: string
  lessonNumber: number
  startDate: string
  endDate: string
  isDeleted?: boolean
}

export interface RoomGroupItem {
  id: string
  name: string
  startDate: string
  isStart?: boolean
  isEnd?: boolean
  inActive?: boolean
  teacherId?: string
  teacherFirstName?: string
  teacherLastName?: string
  teacherPhone?: string
  courseId?: string
  courseName?: string
  coursePrice?: number
  romId?: string
  romName?: string
  romNumber?: number
  lessons?: RoomLessonItem[]
  studentCount?: number
  lessonCount?: number
  paymentCount?: number
}

export interface RoomDetailType {
  id: string
  name: string
  romNumber?: number
  roomNumber?: number
  pleaces?: number
  isOpen?: boolean
}

// 1. Loading Skeleton Screen
function RoomDetailSkeleton() {
  return (
    <div className="p-4 md:p-6 lg:p-8 space-y-6 w-full max-w-7xl mx-auto animate-pulse">
      {/* Breadcrumbs skeleton */}
      <div className="flex items-center justify-between">
        <div className="h-6 bg-gray-200 dark:bg-slate-800 rounded-lg w-52" />
        <div className="h-9 bg-gray-200 dark:bg-slate-800 rounded-xl w-24" />
      </div>

      {/* Hero Banner skeleton */}
      <div className="h-48 bg-gray-200 dark:bg-slate-800 rounded-3xl" />

      {/* 4 KPI cards skeleton */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="h-28 bg-gray-200 dark:bg-slate-800 rounded-3xl" />
        ))}
      </div>

      {/* 2-Column workspace skeleton */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="space-y-4">
          <div className="h-64 bg-gray-200 dark:bg-slate-800 rounded-3xl" />
          <div className="h-44 bg-gray-200 dark:bg-slate-800 rounded-3xl" />
        </div>
        <div className="lg:col-span-2 h-[480px] bg-gray-200 dark:bg-slate-800 rounded-3xl" />
      </div>
    </div>
  )
}

export default function RoomDetailPage() {
  const params = useParams()
  const lidId = (params?.lidId as string) || ""
  const router = useRouter()

  // State
  const [room, setRoom] = useState<RoomDetailType | null>(null)
  const [groups, setGroups] = useState<RoomGroupItem[]>([])
  const [loading, setLoading] = useState<boolean>(true)
  const [error, setError] = useState<string | null>(null)
  const [activeTab, setActiveTab] = useState<"groups" | "lessons">("groups")
  const [copiedField, setCopiedField] = useState<string | null>(null)

  // Fetch room & groups data
  const fetchData = useCallback(async () => {
    if (!lidId) return

    setLoading(true)
    setError(null)

    try {
      // Parallel fetch: Room details & Room groups
      const [roomRes, groupsRes] = await Promise.allSettled([
        Rooms.getOneRoom(lidId),
        Groupes.getAllByRooId(lidId),
      ])

      let loadedRoom: RoomDetailType | null = null
      let loadedGroups: RoomGroupItem[] = []

      if (roomRes.status === "fulfilled" && roomRes.value) {
        loadedRoom = roomRes.value as RoomDetailType
      }

      if (groupsRes.status === "fulfilled" && groupsRes.value?.groupes) {
        loadedGroups = groupsRes.value.groupes
      }

      // If room was not found via getOneRoom, try to extract metadata from first group
      if (!loadedRoom && loadedGroups.length > 0) {
        const first = loadedGroups[0]
        loadedRoom = {
          id: lidId,
          name: first.romName || `Xona #${first.romNumber}`,
          romNumber: first.romNumber,
          roomNumber: first.romNumber,
          pleaces: 24,
          isOpen: true,
        }
      }

      setRoom(loadedRoom)
      setGroups(loadedGroups)
    } catch (err: any) {
      console.error("Xona ma'lumotlarini olishda xatolik:", err)
      setError("Xona ma'lumotlarini yuklashda xatolik yuz berdi.")
    } finally {
      setLoading(false)
    }
  }, [lidId])

  useEffect(() => {
    fetchData()
  }, [fetchData])

  // Copy to clipboard helper
  const handleCopy = (text: string, field: string) => {
    if (!text) return
    navigator.clipboard.writeText(text)
    setCopiedField(field)
    setTimeout(() => setCopiedField(null), 2000)
  }

  // Date/Time formatter
  const formatDateTime = (dateStr?: string | null): string => {
    if (!dateStr) return "Belgilanmagan"
    try {
      const d = new Date(dateStr)
      if (isNaN(d.getTime())) return dateStr
      return d.toLocaleString("uz-UZ", {
        year: "numeric",
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      })
    } catch {
      return dateStr
    }
  }

  const formatDateOnly = (dateStr?: string | null): string => {
    if (!dateStr) return "Belgilanmagan"
    try {
      const d = new Date(dateStr)
      if (isNaN(d.getTime())) return dateStr
      return d.toLocaleDateString("uz-UZ", {
        year: "numeric",
        month: "long",
        day: "numeric",
      })
    } catch {
      return dateStr
    }
  }

  // Derived KPI Metrics
  const totalStudents = useMemo(() => {
    return groups.reduce((sum, g) => sum + (Number(g.studentCount) || 0), 0)
  }, [groups])

  // Flatten all lessons across all groups in this room
  const allLessons = useMemo(() => {
    const list: Array<RoomLessonItem & { groupName: string; courseName: string; teacherName: string; teacherPhone?: string }> = []
    groups.forEach((g) => {
      if (g.lessons && Array.isArray(g.lessons)) {
        g.lessons.forEach((l) => {
          list.push({
            ...l,
            groupName: g.name,
            courseName: g.courseName || "Kurs",
            teacherName: `${g.teacherFirstName || ""} ${g.teacherLastName || ""}`.trim() || "O'qituvchi",
            teacherPhone: g.teacherPhone,
          })
        })
      }
    })
    // Sort lessons chronologically
    return list.sort((a, b) => new Date(a.startDate).getTime() - new Date(b.startDate).getTime())
  }, [groups])

  const totalLessons = allLessons.length

  const totalPayments = useMemo(() => {
    return groups.reduce((sum, g) => sum + (Number(g.paymentCount) || 0), 0)
  }, [groups])

  // Unique teachers in this room
  const uniqueTeachers = useMemo(() => {
    const map = new Map<string, { id: string; name: string; phone?: string; groupCount: number }>()
    groups.forEach((g) => {
      const teacherId = g.teacherId || `${g.teacherFirstName}_${g.teacherLastName}`
      const name = `${g.teacherFirstName || ""} ${g.teacherLastName || ""}`.trim() || "O'qituvchi"
      if (!map.has(teacherId)) {
        map.set(teacherId, {
          id: teacherId,
          name,
          phone: g.teacherPhone,
          groupCount: 1,
        })
      } else {
        const item = map.get(teacherId)!
        item.groupCount += 1
      }
    })
    return Array.from(map.values())
  }, [groups])

  // Capacity & Occupancy Analysis
  const capacityPlaces = room?.pleaces || 24
  const averageStudentsPerGroup =
    groups.length > 0 ? Math.round(totalStudents / groups.length) : 0
  const occupancyPercentage =
    capacityPlaces > 0
      ? Math.min(100, Math.round((averageStudentsPerGroup / capacityPlaces) * 100))
      : 0

  // 1. Loading State
  if (loading && !room) {
    return <RoomDetailSkeleton />
  }

  // 2. Error / Not Found State
  if (error || !room) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center p-6 text-center">
        <div className="w-20 h-20 bg-rose-50 dark:bg-rose-950/30 text-rose-500 rounded-3xl flex items-center justify-center mb-4 shadow-inner">
          <AlertCircle className="w-10 h-10" />
        </div>
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
          Xona topilmadi
        </h2>
        <p className="text-sm text-gray-500 dark:text-gray-400 max-w-md mb-6">
          Qidirilayotgan xona mavjud emas yoki tizimdan o'chirilgan bo'lishi mumkin.
        </p>
        <button
          onClick={() => router.push("/admin-panel/rooms")}
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-medium rounded-xl shadow-md transition"
        >
          <ArrowLeft className="w-4 h-4" />
          Xonalar ro'yxatiga qaytish
        </button>
      </div>
    )
  }

  const roomNumber = room.romNumber ?? room.roomNumber ?? 0
  const isOpen = room.isOpen !== false

  return (
    <div className="p-4 md:p-6 lg:p-8 space-y-6 w-full max-w-7xl mx-auto min-h-screen bg-transparent transition-colors duration-200">
      {/* 1. TOP BREADCRUMBS & NAVIGATION */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
          <button
            onClick={() => router.back()}
            className="p-2 hover:bg-gray-100 dark:hover:bg-slate-800 rounded-xl transition text-gray-700 dark:text-gray-200 flex items-center justify-center shadow-xs border border-gray-200 dark:border-slate-700/60"
            title="Ortga qaytish"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div className="flex items-center gap-1.5 ml-2 font-medium">
            <Link
              href="/admin-panel"
              className="hover:text-indigo-600 dark:hover:text-indigo-400 transition"
            >
              Bosh sahifa
            </Link>
            <ChevronRight className="w-4 h-4 text-gray-400" />
            <Link
              href="/admin-panel/rooms"
              className="hover:text-indigo-600 dark:hover:text-indigo-400 transition"
            >
              Xonalar
            </Link>
            <ChevronRight className="w-4 h-4 text-gray-400" />
            <span className="text-gray-900 dark:text-gray-100 font-semibold truncate max-w-[200px]">
              {room.name || `Xona #${roomNumber}`}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={() => fetchData()}
            disabled={loading}
            className="p-2.5 bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 hover:border-indigo-500 text-gray-600 dark:text-gray-300 rounded-xl shadow-xs hover:shadow-md transition active:scale-95 disabled:opacity-50"
            title="Yangilash"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
          </button>
          <Link
            href="/admin-panel/rooms"
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-700/80 hover:border-indigo-500 text-gray-700 dark:text-gray-200 font-medium rounded-xl text-sm shadow-xs hover:shadow-md transition"
          >
            <DoorOpen className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
            <span>Barcha xonalar</span>
          </Link>
        </div>
      </div>

      {/* 2. HERO ROOM BANNER CARD */}
      <div className="relative overflow-hidden rounded-3xl bg-white dark:bg-slate-900/90 border border-gray-100 dark:border-slate-800 shadow-xl p-6 sm:p-8 backdrop-blur-md">
        {/* Ambient glow decoration */}
        <div className="absolute top-0 right-0 -mr-16 -mt-16 w-64 h-64 rounded-full bg-indigo-500/10 dark:bg-indigo-500/5 blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 -ml-16 -mb-16 w-64 h-64 rounded-full bg-violet-500/10 dark:bg-violet-500/5 blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="flex items-start sm:items-center gap-5">
            <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-3xl bg-gradient-to-tr from-indigo-600 via-indigo-500 to-violet-600 flex items-center justify-center text-white font-bold text-3xl shadow-xl shadow-indigo-500/20 shrink-0">
              <DoorOpen className="w-10 h-10 sm:w-12 sm:h-12" />
            </div>

            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`inline-flex items-center gap-1.5 px-3 py-1 font-semibold text-xs rounded-full border ${
                    isOpen
                      ? "bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800/60"
                      : "bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 border-rose-200 dark:border-rose-800/60"
                  }`}
                >
                  <span
                    className={`w-2 h-2 rounded-full ${
                      isOpen ? "bg-emerald-500 animate-pulse" : "bg-rose-500"
                    }`}
                  />
                  {isOpen ? "Ochiq / Faol" : "Yopiq / Nofaol"}
                </span>

                <span className="inline-flex items-center gap-1 px-3 py-1 bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300 font-semibold text-xs rounded-full border border-indigo-200 dark:border-indigo-800/60">
                  <Hash className="w-3.5 h-3.5" />
                  {roomNumber}-xona auditoriyasi
                </span>

                <span className="inline-flex items-center gap-1 px-3 py-1 bg-violet-50 dark:bg-violet-950/40 text-violet-700 dark:text-violet-300 font-semibold text-xs rounded-full border border-violet-200 dark:border-violet-800/60">
                  <Users className="w-3.5 h-3.5" />
                  {capacityPlaces} ta o'rin
                </span>
              </div>

              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-gray-900 dark:text-white tracking-tight">
                {room.name || `Xona #${roomNumber}`}
              </h1>

              <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-indigo-500" />
                Auditoriya o'quv mashg'ulotlari va guruhlar uchun to'liq jihozlangan
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 self-end md:self-center">
            <Link
              href="/admin-panel/groupes"
              className="inline-flex items-center gap-2 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-medium rounded-xl text-xs sm:text-sm shadow-md hover:shadow-lg transition active:scale-98"
            >
              <Layers className="w-4 h-4" />
              <span>Guruhlarga biriktirish</span>
            </Link>
          </div>
        </div>
      </div>

      {/* 3. 4 KPI STAT CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* KPI 1: Biriktirilgan Guruhlar */}
        <div className="bg-white dark:bg-slate-900/80 border border-gray-100 dark:border-slate-800/80 rounded-3xl p-5 shadow-sm hover:shadow-md transition-all duration-200 backdrop-blur-md">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-gray-500 dark:text-gray-400">
              Biriktirilgan Guruhlar
            </span>
            <div className="w-10 h-10 rounded-2xl bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shadow-inner">
              <Layers className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-gray-900 dark:text-white">
              {groups.length}
            </span>
            <span className="text-xs text-gray-400 font-medium">ta faol guruh</span>
          </div>
        </div>

        {/* KPI 2: Jami Talabalar */}
        <div className="bg-white dark:bg-slate-900/80 border border-gray-100 dark:border-slate-800/80 rounded-3xl p-5 shadow-sm hover:shadow-md transition-all duration-200 backdrop-blur-md">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-gray-500 dark:text-gray-400">
              Jami Talabalar
            </span>
            <div className="w-10 h-10 rounded-2xl bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 flex items-center justify-center shadow-inner">
              <Users className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-gray-900 dark:text-white">
              {totalStudents}
            </span>
            <span className="text-xs text-gray-400 font-medium">nafar talaba</span>
          </div>
        </div>

        {/* KPI 3: Rejalashtirilgan Darslar */}
        <div className="bg-white dark:bg-slate-900/80 border border-gray-100 dark:border-slate-800/80 rounded-3xl p-5 shadow-sm hover:shadow-md transition-all duration-200 backdrop-blur-md">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-gray-500 dark:text-gray-400">
              Rejalashtirilgan Darslar
            </span>
            <div className="w-10 h-10 rounded-2xl bg-amber-50 dark:bg-amber-950/50 text-amber-600 dark:text-amber-400 flex items-center justify-center shadow-inner">
              <Clock className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-gray-900 dark:text-white">
              {totalLessons}
            </span>
            <span className="text-xs text-gray-400 font-medium">ta mashg'ulot</span>
          </div>
        </div>

        {/* KPI 4: Faollik / To'lovlar */}
        <div className="bg-white dark:bg-slate-900/80 border border-gray-100 dark:border-slate-800/80 rounded-3xl p-5 shadow-sm hover:shadow-md transition-all duration-200 backdrop-blur-md">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-gray-500 dark:text-gray-400">
              Faollik / To'lovlar
            </span>
            <div className="w-10 h-10 rounded-2xl bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shadow-inner">
              <CreditCard className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-gray-900 dark:text-white">
              {totalPayments}
            </span>
            <span className="text-xs text-gray-400 font-medium">ta to'lov</span>
          </div>
        </div>
      </div>

      {/* 4. MAIN CONTENT: 2-COLUMN WORKSPACE */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* LEFT COLUMN: Xona Parametrlari & Sig'im Holati (1/3) */}
        <div className="space-y-6">
          {/* Card 1: Xona Parametrlari */}
          <div className="bg-white dark:bg-slate-900/80 border border-gray-100 dark:border-slate-800/80 rounded-3xl p-6 shadow-sm space-y-5 backdrop-blur-md">
            <div className="flex items-center justify-between border-b border-gray-100 dark:border-slate-800 pb-4">
              <div className="flex items-center gap-2.5">
                <div className="p-2 bg-indigo-50 dark:bg-indigo-950/50 rounded-xl text-indigo-600 dark:text-indigo-400">
                  <DoorOpen className="w-5 h-5" />
                </div>
                <h3 className="text-base font-bold text-gray-900 dark:text-white">
                  Xona Parametrlari
                </h3>
              </div>
            </div>

            <div className="space-y-3.5 text-sm">
              {/* Xona Nomi */}
              <div className="space-y-1">
                <span className="text-xs text-gray-400 uppercase tracking-wider font-semibold">
                  Auditoriya nomi
                </span>
                <div className="p-2.5 rounded-xl bg-gray-50 dark:bg-slate-800/50 border border-gray-100 dark:border-slate-700/50 font-semibold text-gray-800 dark:text-gray-200">
                  {room.name || "Nomsiz"}
                </div>
              </div>

              {/* Xona Raqami */}
              <div className="space-y-1">
                <span className="text-xs text-gray-400 uppercase tracking-wider font-semibold">
                  Xona raqami
                </span>
                <div className="flex items-center gap-2 p-2.5 rounded-xl bg-gray-50 dark:bg-slate-800/50 border border-gray-100 dark:border-slate-700/50 font-medium text-gray-800 dark:text-gray-200">
                  <Hash className="w-4 h-4 text-indigo-500" />
                  <span>#{roomNumber}-xona</span>
                </div>
              </div>

              {/* Sig'im */}
              <div className="space-y-1">
                <span className="text-xs text-gray-400 uppercase tracking-wider font-semibold">
                  O'rindiqlar sig'imi
                </span>
                <div className="flex items-center gap-2 p-2.5 rounded-xl bg-gray-50 dark:bg-slate-800/50 border border-gray-100 dark:border-slate-700/50 font-medium text-gray-800 dark:text-gray-200">
                  <Users className="w-4 h-4 text-violet-500" />
                  <span>{capacityPlaces} ta o'quvchi o'rni</span>
                </div>
              </div>

              {/* ID Nusxa olish */}
              <div className="space-y-1">
                <span className="text-xs text-gray-400 uppercase tracking-wider font-semibold">
                  Xona ID identifikatori
                </span>
                <div className="flex items-center justify-between p-2.5 rounded-xl bg-gray-50 dark:bg-slate-800/50 border border-gray-100 dark:border-slate-700/50 font-mono text-xs text-gray-700 dark:text-gray-300">
                  <span className="truncate">{room.id}</span>
                  <button
                    onClick={() => handleCopy(room.id, "room-id")}
                    className="text-gray-400 hover:text-indigo-600 ml-2 shrink-0 transition"
                    title="Nusxa olish"
                  >
                    {copiedField === "room-id" ? (
                      <Check className="w-4 h-4 text-emerald-500" />
                    ) : (
                      <Copy className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Card 2: Sig'im va Bandlik Tahlili */}
          <div className="bg-white dark:bg-slate-900/80 border border-gray-100 dark:border-slate-800/80 rounded-3xl p-6 shadow-sm space-y-4 backdrop-blur-md">
            <div className="flex items-center justify-between border-b border-gray-100 dark:border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <Percent className="w-4 h-4 text-indigo-500" />
                <h4 className="text-sm font-bold text-gray-900 dark:text-white">
                  Sig'im va Bandlik Tahlili
                </h4>
              </div>
              <span className="text-xs font-bold text-indigo-600 dark:text-indigo-400">
                {occupancyPercentage}%
              </span>
            </div>

            {/* Progress Bar */}
            <div className="space-y-1.5">
              <div className="w-full h-2.5 bg-gray-100 dark:bg-slate-800 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-indigo-500 to-violet-500 rounded-full transition-all duration-500"
                  style={{ width: `${occupancyPercentage}%` }}
                />
              </div>
              <div className="flex items-center justify-between text-[11px] text-gray-400">
                <span>O'rtacha guruh sig'imi</span>
                <span>{averageStudentsPerGroup} / {capacityPlaces} o'rin</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-2">
              <div className="p-3 rounded-2xl bg-gray-50 dark:bg-slate-800/50 border border-gray-100 dark:border-slate-700/50 text-center">
                <p className="text-[11px] text-gray-400 font-medium uppercase">
                  O'rtacha guruh
                </p>
                <p className="text-base font-extrabold text-gray-900 dark:text-white mt-0.5">
                  {averageStudentsPerGroup} nafar
                </p>
              </div>
              <div className="p-3 rounded-2xl bg-gray-50 dark:bg-slate-800/50 border border-gray-100 dark:border-slate-700/50 text-center">
                <p className="text-[11px] text-gray-400 font-medium uppercase">
                  Bo'sh o'rinlar
                </p>
                <p className="text-base font-extrabold text-emerald-600 dark:text-emerald-400 mt-0.5">
                  {Math.max(0, capacityPlaces - averageStudentsPerGroup)} ta
                </p>
              </div>
            </div>
          </div>

          {/* Card 3: Biriktirilgan O'qituvchilar */}
          {uniqueTeachers.length > 0 && (
            <div className="bg-white dark:bg-slate-900/80 border border-gray-100 dark:border-slate-800/80 rounded-3xl p-6 shadow-sm space-y-4 backdrop-blur-md">
              <div className="flex items-center justify-between border-b border-gray-100 dark:border-slate-800 pb-3">
                <div className="flex items-center gap-2">
                  <GraduationCap className="w-4 h-4 text-indigo-500" />
                  <h4 className="text-sm font-bold text-gray-900 dark:text-white">
                    Biriktirilgan O'qituvchilar ({uniqueTeachers.length})
                  </h4>
                </div>
              </div>

              <div className="space-y-2.5">
                {uniqueTeachers.map((teacher, index) => (
                  <div
                    key={index}
                    className="flex items-center justify-between p-2.5 rounded-2xl bg-gray-50 dark:bg-slate-800/50 border border-gray-100 dark:border-slate-700/50"
                  >
                    <div>
                      <p className="text-xs font-bold text-gray-800 dark:text-gray-200">
                        {teacher.name}
                      </p>
                      {teacher.phone && (
                        <p className="text-[11px] text-gray-400 flex items-center gap-1 mt-0.5">
                          <Phone className="w-3 h-3 text-emerald-500" />
                          {teacher.phone}
                        </p>
                      )}
                    </div>
                    <span className="text-[11px] font-semibold px-2 py-0.5 bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400 rounded-lg">
                      {teacher.groupCount} ta guruh
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* RIGHT COLUMN: Guruhlar va Dars Jadvali (2/3) */}
        <div className="lg:col-span-2 space-y-6">
          {/* Main Card Container with Tabs */}
          <div className="bg-white dark:bg-slate-900/80 border border-gray-100 dark:border-slate-800/80 rounded-3xl p-6 shadow-sm space-y-5 backdrop-blur-md">
            {/* Header with Tab Navigation */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-gray-100 dark:border-slate-800 pb-4">
              <div className="flex items-center gap-2">
                <div className="p-2 bg-indigo-50 dark:bg-indigo-950/50 rounded-xl text-indigo-600 dark:text-indigo-400">
                  <Layers className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-gray-900 dark:text-white">
                    Auditoriya Mashg'ulotlari
                  </h3>
                  <p className="text-xs text-gray-400">
                    Biriktirilgan guruhlar va dars jadvali
                  </p>
                </div>
              </div>

              {/* Tab Switcher */}
              <div className="flex items-center gap-1 bg-gray-50 dark:bg-slate-800/60 p-1 rounded-2xl border border-gray-200 dark:border-slate-700/60">
                <button
                  onClick={() => setActiveTab("groups")}
                  className={`px-4 py-1.5 rounded-xl text-xs font-semibold transition ${
                    activeTab === "groups"
                      ? "bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-xs"
                      : "text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white"
                  }`}
                >
                  Guruhlar ({groups.length})
                </button>
                <button
                  onClick={() => setActiveTab("lessons")}
                  className={`px-4 py-1.5 rounded-xl text-xs font-semibold transition ${
                    activeTab === "lessons"
                      ? "bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-xs"
                      : "text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white"
                  }`}
                >
                  Dars Jadvali ({allLessons.length})
                </button>
              </div>
            </div>

            {/* TAB 1: Guruhlar Jadvali */}
            {activeTab === "groups" && (
              <div>
                {groups.length > 0 ? (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm text-gray-600 dark:text-gray-300">
                      <thead className="bg-gray-50 dark:bg-slate-800/60 text-gray-700 dark:text-gray-300 text-xs font-semibold uppercase tracking-wider rounded-2xl">
                        <tr>
                          <th className="px-4 py-3 rounded-l-2xl">Guruh</th>
                          <th className="px-4 py-3">Kurs</th>
                          <th className="px-4 py-3">O'qituvchi</th>
                          <th className="px-4 py-3 text-center">Talabalar</th>
                          <th className="px-4 py-3 text-center">Darslar</th>
                          <th className="px-4 py-3">Holat</th>
                          <th className="px-4 py-3 text-right rounded-r-2xl">Amal</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-100 dark:divide-slate-800">
                        {groups.map((g) => (
                          <tr
                            key={g.id}
                            className="hover:bg-gray-50/80 dark:hover:bg-slate-800/50 transition-colors"
                          >
                            <td className="px-4 py-3.5 font-bold text-gray-900 dark:text-white whitespace-nowrap">
                              {g.name}
                            </td>
                            <td className="px-4 py-3.5 text-gray-600 dark:text-gray-300 whitespace-nowrap">
                              <span className="inline-flex items-center gap-1 font-medium">
                                <BookOpen className="w-3.5 h-3.5 text-indigo-500" />
                                {g.courseName || "Kurs"}
                              </span>
                            </td>
                            <td className="px-4 py-3.5 text-gray-600 dark:text-gray-300 whitespace-nowrap">
                              <div>
                                <p className="font-medium text-gray-900 dark:text-white">
                                  {`${g.teacherFirstName || ""} ${g.teacherLastName || ""}`.trim() || "—"}
                                </p>
                                {g.teacherPhone && (
                                  <p className="text-xs text-gray-400">
                                    {g.teacherPhone}
                                  </p>
                                )}
                              </div>
                            </td>
                            <td className="px-4 py-3.5 text-center whitespace-nowrap">
                              <span className="inline-flex items-center gap-1 font-semibold text-gray-800 dark:text-gray-200 bg-gray-100 dark:bg-slate-800 px-2.5 py-1 rounded-lg">
                                <Users className="w-3.5 h-3.5 text-blue-500" />
                                {g.studentCount || 0}
                              </span>
                            </td>
                            <td className="px-4 py-3.5 text-center whitespace-nowrap">
                              <span className="inline-flex items-center gap-1 font-semibold text-gray-800 dark:text-gray-200 bg-gray-100 dark:bg-slate-800 px-2.5 py-1 rounded-lg">
                                <Clock className="w-3.5 h-3.5 text-amber-500" />
                                {g.lessons?.length || g.lessonCount || 0}
                              </span>
                            </td>
                            <td className="px-4 py-3.5 whitespace-nowrap">
                              <span
                                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold ${
                                  g.isEnd
                                    ? "bg-gray-100 dark:bg-slate-800 text-gray-600 dark:text-gray-400"
                                    : g.isStart
                                    ? "bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300"
                                    : "bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300"
                                }`}
                              >
                                {g.isEnd
                                  ? "Yakunlangan"
                                  : g.isStart
                                  ? "Faol darsda"
                                  : "Kutilmoqda"}
                              </span>
                            </td>
                            <td className="px-4 py-3.5 text-right whitespace-nowrap">
                              <Link
                                href={`/admin-panel/groupes/${g.id}`}
                                className="inline-flex items-center gap-1 px-3 py-1.5 bg-indigo-50 dark:bg-indigo-950/50 hover:bg-indigo-100 dark:hover:bg-indigo-900/60 text-indigo-600 dark:text-indigo-400 font-semibold text-xs rounded-xl transition"
                              >
                                <span>Ko'rish</span>
                                <ExternalLink className="w-3.5 h-3.5" />
                              </Link>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <div className="text-center py-12 px-4 bg-gray-50 dark:bg-slate-800/40 rounded-2xl border border-gray-100 dark:border-slate-800">
                    <Layers className="w-10 h-10 text-gray-400 mx-auto mb-2" />
                    <p className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                      Ushbu xonaga hali guruhlar biriktirilmagan
                    </p>
                    <p className="text-xs text-gray-400 mt-1">
                      Guruhlar bo'limi orqali yangi guruhlarni bu xonaga biriktirishingiz mumkin.
                    </p>
                  </div>
                )}
              </div>
            )}

            {/* TAB 2: Dars Jadvali */}
            {activeTab === "lessons" && (
              <div>
                {allLessons.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {allLessons.map((lesson, idx) => (
                      <div
                        key={lesson.id || idx}
                        className="p-4 rounded-2xl bg-gray-50 dark:bg-slate-800/50 border border-gray-100 dark:border-slate-700/60 space-y-3 hover:border-indigo-500/30 transition-all"
                      >
                        <div className="flex items-start justify-between">
                          <div className="flex items-center gap-2">
                            <span className="px-2.5 py-1 bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 rounded-xl text-xs font-bold">
                              Dars #{lesson.lessonNumber}
                            </span>
                            <span className="text-xs font-bold text-gray-900 dark:text-white">
                              {lesson.groupName} ({lesson.courseName})
                            </span>
                          </div>
                          <span className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 px-2 py-0.5 rounded-md">
                            Rejalashtirilgan
                          </span>
                        </div>

                        <div className="space-y-1.5 text-xs text-gray-600 dark:text-gray-300">
                          <div className="flex items-center gap-2">
                            <Clock className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                            <span>
                              <b>Boshlanishi:</b> {formatDateTime(lesson.startDate)}
                            </span>
                          </div>
                          <div className="flex items-center gap-2">
                            <Clock className="w-3.5 h-3.5 text-rose-500 shrink-0" />
                            <span>
                              <b>Tugashi:</b> {formatDateTime(lesson.endDate)}
                            </span>
                          </div>
                          <div className="flex items-center gap-2 pt-1 border-t border-gray-200 dark:border-slate-700/50 text-[11px] text-gray-500 dark:text-gray-400">
                            <GraduationCap className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
                            <span>{lesson.teacherName}</span>
                            {lesson.teacherPhone && (
                              <span className="text-gray-400">· {lesson.teacherPhone}</span>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-12 px-4 bg-gray-50 dark:bg-slate-800/40 rounded-2xl border border-gray-100 dark:border-slate-800">
                    <Clock className="w-10 h-10 text-gray-400 mx-auto mb-2" />
                    <p className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                      Ushbu xona uchun rejalashtirilgan darslar mavjud emas
                    </p>
                    <p className="text-xs text-gray-400 mt-1">
                      Guruh darslari kiritilgach, dars jadvali avtomatik shakllanadi.
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
