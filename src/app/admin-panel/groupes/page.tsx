"use client"

import React, { useEffect, useState, useMemo } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import {
  Eye,
  Search,
  Users,
  BookOpen,
  CreditCard,
  Plus,
  CheckCircle2,
  Clock,
  Layers,
  GraduationCap,
  DoorOpen,
  Calendar,
  ChevronRight,
  Home,
  Sparkles,
  AlertCircle,
  X,
  Phone,
} from "lucide-react"
import { useAllFetchedData, useSelectedStore } from "@/lib/ui.state"
import { Group } from "@/features/groupes"
import { Groupes } from "@/features"
import CreateGroup from "@/components/modal/CreateGroup"
import { fileService } from "@/lib/fileService"

function GroupesRender() {
  const [allGroups, setAllGroups] = useState<Group[]>([])
  const [loading, setLoading] = useState(true)
  const [fetchError, setFetchError] = useState(false)
  const [searchQuery, setSearchQuery] = useState("")
  const [filterStatus, setFilterStatus] = useState<"all" | "active" | "ended" | "pending">("all")
  const [isOpenModal, setIsOpenModal] = useState<boolean>(false)

  const router = useRouter()
  const { groupes, teachers, fetchAll } = useAllFetchedData()
  const { setGroupId, setLessonId } = useSelectedStore()

  useEffect(() => {
    if (groupes && groupes.length > 0) {
      setAllGroups(groupes)
      setLoading(false)
      return
    }

    Groupes.getAllGroupes()
      .then((res) => {
        setAllGroups(res || [])
        setLoading(false)
      })
      .catch(() => {
        setFetchError(true)
        setLoading(false)
      })
  }, [groupes])

  const viewGroup = (groupId: string) => {
    setGroupId(groupId)
    setLessonId(null)
    router.push(`/admin-panel/groupes/${groupId}`)
  }

  // Teacher avatar lookup map for performance
  const teacherMap = useMemo(() => {
    const map = new Map<string, any>()
    if (teachers && teachers.length > 0) {
      teachers.forEach((t) => {
        if (t.id) map.set(t.id, t)
        if (t.user?.id) map.set(t.user.id, t)
      })
    }
    return map
  }, [teachers])

  const filteredGroups = useMemo(() => {
    return allGroups.filter((group) => {
      const q = searchQuery.toLowerCase()
      const matchesSearch =
        (group.name || "").toLowerCase().includes(q) ||
        (group.courseName || "").toLowerCase().includes(q) ||
        (group.teacherFirstName || "").toLowerCase().includes(q) ||
        (group.teacherLastName || "").toLowerCase().includes(q) ||
        (group.romName || "").toLowerCase().includes(q)

      const isEnded = group.isEnd
      const isStarted = group.isStart && !group.isEnd
      const isPending = !group.isStart && !group.isEnd

      let matchesFilter = true
      if (filterStatus === "active") matchesFilter = isStarted
      if (filterStatus === "ended") matchesFilter = isEnded
      if (filterStatus === "pending") matchesFilter = isPending

      return matchesSearch && matchesFilter
    })
  }, [allGroups, searchQuery, filterStatus])

  // Stats calculation
  const stats = useMemo(() => {
    const totalGroups = allGroups.length
    const activeGroups = allGroups.filter((g) => g.isStart && !g.isEnd).length
    const pendingGroups = allGroups.filter((g) => !g.isStart && !g.isEnd).length
    const endedGroups = allGroups.filter((g) => g.isEnd).length
    const totalStudents = allGroups.reduce((acc, g) => acc + (g.studentCount || 0), 0)
    const totalLessons = allGroups.reduce((acc, g) => acc + (g.lessonCount || 0), 0)

    return {
      totalGroups,
      activeGroups,
      pendingGroups,
      endedGroups,
      totalStudents,
      totalLessons,
    }
  }, [allGroups])

  // Helper initials generator
  const getInitials = (firstName?: string, lastName?: string) => {
    const first = firstName ? firstName.charAt(0) : "T"
    const last = lastName ? lastName.charAt(0) : "C"
    return (first + last).toUpperCase()
  }

  // Loading skeleton screen
  if (loading) {
    return (
      <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-6 animate-pulse">
        {/* Breadcrumb Skeleton */}
        <div className="h-5 w-48 bg-gray-200 dark:bg-slate-800 rounded-md" />

        {/* Hero Banner Skeleton */}
        <div className="h-44 sm:h-52 bg-gray-200 dark:bg-slate-800 rounded-3xl" />

        {/* 4 KPI Cards Skeleton */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-28 bg-gray-200 dark:bg-slate-800 rounded-2xl" />
          ))}
        </div>

        {/* Search & Tabs Skeleton */}
        <div className="h-14 bg-gray-200 dark:bg-slate-800 rounded-2xl" />

        {/* Table Skeleton */}
        <div className="bg-white dark:bg-slate-900 rounded-3xl border border-gray-100 dark:border-slate-800 p-6 space-y-4">
          <div className="h-8 bg-gray-100 dark:bg-slate-800/60 rounded-xl" />
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="h-16 bg-gray-50 dark:bg-slate-800/40 rounded-xl" />
          ))}
        </div>
      </div>
    )
  }

  if (fetchError) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center p-6 text-center">
        <div className="w-16 h-16 bg-rose-50 dark:bg-rose-950/40 text-rose-500 rounded-full flex items-center justify-center mb-4">
          <AlertCircle className="w-8 h-8" />
        </div>
        <h3 className="text-xl font-bold text-gray-900 dark:text-gray-100 mb-2">Guruhlarni yuklashda xatolik</h3>
        <p className="text-gray-500 dark:text-gray-400 max-w-md mb-6 text-sm">
          Server bilan bog'lanishda muammo yuz berdi. Iltimos, sahifani qayta yuklang.
        </p>
        <button
          onClick={() => {
            setLoading(true)
            setFetchError(false)
            fetchAll()
          }}
          className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold rounded-xl transition"
        >
          Qayta urinib ko'rish
        </button>
      </div>
    )
  }

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-6 sm:space-y-8 min-h-screen bg-transparent">
      {/* 1. BREADCRUMBS */}
      <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
        <Link
          href="/admin-panel"
          className="hover:text-indigo-600 dark:hover:text-indigo-400 transition flex items-center gap-1.5"
        >
          <Home className="w-4 h-4" />
          <span>Bosh sahifa</span>
        </Link>
        <ChevronRight className="w-4 h-4 text-gray-400" />
        <span className="text-gray-900 dark:text-gray-100 font-semibold">Guruhlar</span>
      </div>

      {/* 2. GLASSMORPHIC HERO BANNER WITH AMBIENT LIGHT */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 border border-indigo-500/20 dark:border-slate-800 shadow-2xl p-6 sm:p-8 backdrop-blur-xl text-white">
        {/* Ambient Light Orbs */}
        <div className="absolute top-0 right-0 -mr-20 -mt-20 w-80 h-80 rounded-full bg-indigo-500/20 blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-1/4 -mb-20 w-80 h-80 rounded-full bg-violet-500/20 blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/20 border border-indigo-400/30 text-indigo-300 text-xs font-semibold">
              <Sparkles className="w-3.5 h-3.5" />
              <span>O'quv guruhlari boshqaruvi</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
              Guruhlar va Darslar Boshqaruvi
            </h1>
            <p className="text-gray-300 text-sm sm:text-base leading-relaxed">
              O'quv markazidagi barcha faol, kutilayotgan va tugatilgan guruhlarni kuzating, darslar jadvalini
              boshqaring va davomatni yuritib boring.
            </p>
          </div>

          <button
            onClick={() => setIsOpenModal(true)}
            className="inline-flex items-center justify-center gap-2.5 px-6 py-3.5 bg-gradient-to-r from-indigo-500 to-violet-600 hover:from-indigo-600 hover:to-violet-700 text-white font-semibold rounded-2xl shadow-xl shadow-indigo-600/30 hover:shadow-indigo-600/50 transition active:scale-98 shrink-0 text-sm"
          >
            <Plus className="w-5 h-5" />
            <span>Yangi guruh yaratish</span>
          </button>
        </div>
      </div>

      {/* 3. 4 KPI CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        {/* KPI 1: Jami Guruhlar (Indigo) */}
        <div className="relative overflow-hidden bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl p-5 sm:p-6 rounded-3xl shadow-sm hover:shadow-md border border-gray-100 dark:border-slate-800 transition-all group">
          <div className="flex items-center justify-between mb-4">
            <span className="text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
              Jami Guruhlar
            </span>
            <div className="p-3 bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400 rounded-2xl shadow-inner group-hover:scale-105 transition-transform">
              <Layers className="w-5 h-5" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <h3 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-gray-100">{stats.totalGroups}</h3>
            <span className="text-xs text-gray-400 font-medium">ta guruh</span>
          </div>
          <div className="mt-3 flex items-center gap-2 text-xs text-indigo-600 dark:text-indigo-400 font-medium">
            <span>Barcha kurslar bo'yicha</span>
          </div>
        </div>

        {/* KPI 2: Faol Guruhlar (Emerald) */}
        <div className="relative overflow-hidden bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl p-5 sm:p-6 rounded-3xl shadow-sm hover:shadow-md border border-gray-100 dark:border-slate-800 transition-all group">
          <div className="flex items-center justify-between mb-4">
            <span className="text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
              Faol Guruhlar
            </span>
            <div className="p-3 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 rounded-2xl shadow-inner group-hover:scale-105 transition-transform">
              <CheckCircle2 className="w-5 h-5" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <h3 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-gray-100">{stats.activeGroups}</h3>
            <span className="text-xs text-emerald-600 dark:text-emerald-400 font-medium">
              {stats.totalGroups > 0 ? Math.round((stats.activeGroups / stats.totalGroups) * 100) : 0}% ulush
            </span>
          </div>
          <div className="mt-3 flex items-center gap-2 text-xs text-gray-400">
            <span>{stats.pendingGroups} kutilmoqda • {stats.endedGroups} tugagan</span>
          </div>
        </div>

        {/* KPI 3: Jami O'quvchilar (Violet) */}
        <div className="relative overflow-hidden bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl p-5 sm:p-6 rounded-3xl shadow-sm hover:shadow-md border border-gray-100 dark:border-slate-800 transition-all group">
          <div className="flex items-center justify-between mb-4">
            <span className="text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
              Jami O'quvchilar
            </span>
            <div className="p-3 bg-violet-50 dark:bg-violet-950/50 text-violet-600 dark:text-violet-400 rounded-2xl shadow-inner group-hover:scale-105 transition-transform">
              <Users className="w-5 h-5" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <h3 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-gray-100">{stats.totalStudents}</h3>
            <span className="text-xs text-gray-400 font-medium">ta talaba</span>
          </div>
          <div className="mt-3 flex items-center gap-2 text-xs text-violet-600 dark:text-violet-400 font-medium">
            <span>Guruhlarga biriktirilgan</span>
          </div>
        </div>

        {/* KPI 4: Rejalashtirilgan Darslar (Amber) */}
        <div className="relative overflow-hidden bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl p-5 sm:p-6 rounded-3xl shadow-sm hover:shadow-md border border-gray-100 dark:border-slate-800 transition-all group">
          <div className="flex items-center justify-between mb-4">
            <span className="text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
              Rejalashtirilgan Darslar
            </span>
            <div className="p-3 bg-amber-50 dark:bg-amber-950/50 text-amber-600 dark:text-amber-400 rounded-2xl shadow-inner group-hover:scale-105 transition-transform">
              <Clock className="w-5 h-5" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <h3 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-gray-100">{stats.totalLessons}</h3>
            <span className="text-xs text-gray-400 font-medium">ta dars</span>
          </div>
          <div className="mt-3 flex items-center gap-2 text-xs text-amber-600 dark:text-amber-400 font-medium">
            <span>O'quv jadvali bo'yicha</span>
          </div>
        </div>
      </div>

      {/* 4. GLASSMORPHISM SEARCH & STATUS FILTER TABS */}
      <div className="p-3 sm:p-4 rounded-3xl bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl border border-gray-100 dark:border-slate-800 shadow-sm flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4">
        {/* Search Bar */}
        <div className="relative flex-1 max-w-lg">
          <Search className="w-4 h-4 text-gray-400 absolute left-4 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Guruh nomi, kurs, o'qituvchi yoki xonani izlash..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-11 pr-10 py-2.5 bg-gray-50/80 dark:bg-slate-800/80 border border-gray-200 dark:border-slate-700/60 rounded-2xl text-sm text-gray-900 dark:text-gray-100 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-500 transition"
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

        {/* Filter Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto p-1 bg-gray-100/80 dark:bg-slate-800/80 rounded-2xl shrink-0">
          <button
            onClick={() => setFilterStatus("all")}
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition whitespace-nowrap ${
              filterStatus === "all"
                ? "bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-xs"
                : "text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200"
            }`}
          >
            Barchasi ({stats.totalGroups})
          </button>
          <button
            onClick={() => setFilterStatus("active")}
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition whitespace-nowrap ${
              filterStatus === "active"
                ? "bg-white dark:bg-slate-900 text-emerald-600 dark:text-emerald-400 shadow-xs"
                : "text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200"
            }`}
          >
            Faol ({stats.activeGroups})
          </button>
          <button
            onClick={() => setFilterStatus("pending")}
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition whitespace-nowrap ${
              filterStatus === "pending"
                ? "bg-white dark:bg-slate-900 text-amber-600 dark:text-amber-400 shadow-xs"
                : "text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200"
            }`}
          >
            Kutilmoqda ({stats.pendingGroups})
          </button>
          <button
            onClick={() => setFilterStatus("ended")}
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition whitespace-nowrap ${
              filterStatus === "ended"
                ? "bg-white dark:bg-slate-900 text-rose-600 dark:text-rose-400 shadow-xs"
                : "text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200"
            }`}
          >
            Tugatilgan ({stats.endedGroups})
          </button>
        </div>
      </div>

      {/* 5. GLASSMORPHIC TABLE (DESKTOP) & MOBILE CARDS */}
      <div className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl rounded-3xl border border-gray-100 dark:border-slate-800 shadow-sm overflow-hidden">
        {/* Desktop Table View */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left text-sm whitespace-nowrap">
            <thead className="bg-gray-50/80 dark:bg-slate-800/80 text-gray-500 dark:text-gray-400 font-semibold text-xs uppercase tracking-wider border-b border-gray-100 dark:border-slate-800">
              <tr>
                <th className="px-6 py-4">Guruh & Kurs</th>
                <th className="px-6 py-4">O'qituvchi</th>
                <th className="px-6 py-4">Xona & Boshlanish</th>
                <th className="px-6 py-4 text-center">Statistika</th>
                <th className="px-6 py-4 text-center">Holat</th>
                <th className="px-6 py-4 text-center">Amallar</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-slate-800/60">
              {filteredGroups.length > 0 ? (
                filteredGroups.map((group) => {
                  const teacherObj = teacherMap.get(group.teacherId)
                  const teacherAvatar = teacherObj?.user?.image
                    ? fileService.getImageUrl(teacherObj.user.image)
                    : null

                  return (
                    <tr
                      key={group.id}
                      onClick={() => viewGroup(group.id)}
                      className="hover:bg-indigo-50/30 dark:hover:bg-slate-800/40 transition-colors cursor-pointer group"
                    >
                      {/* Guruh & Kurs */}
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-2xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center font-bold text-sm shadow-inner group-hover:scale-105 transition-transform">
                            {group.name?.charAt(0).toUpperCase() || "G"}
                          </div>
                          <div>
                            <div className="font-bold text-gray-900 dark:text-gray-100 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                              {group.name}
                            </div>
                            <div className="flex items-center gap-1.5 text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                              <GraduationCap className="w-3.5 h-3.5 text-indigo-500" />
                              <span>{group.courseName || "Kurs biriktirilmagan"}</span>
                            </div>
                          </div>
                        </div>
                      </td>

                      {/* O'qituvchi Avatar & Name */}
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          {teacherAvatar ? (
                            <img
                              src={teacherAvatar}
                              alt={group.teacherFirstName || "O'qituvchi"}
                              className="w-9 h-9 rounded-full object-cover border border-gray-200 dark:border-slate-700 shadow-xs"
                              onError={(e) => {
                                (e.target as HTMLElement).style.display = "none"
                              }}
                            />
                          ) : (
                            <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-indigo-500 to-violet-500 text-white flex items-center justify-center text-xs font-bold shadow-xs">
                              {getInitials(group.teacherFirstName, group.teacherLastName)}
                            </div>
                          )}
                          <div>
                            <div className="font-medium text-gray-900 dark:text-gray-100">
                              {group.teacherFirstName} {group.teacherLastName}
                            </div>
                            {group.teacherPhone && (
                              <div className="text-xs text-gray-400 flex items-center gap-1 mt-0.5">
                                <Phone className="w-3 h-3" />
                                <span>{group.teacherPhone}</span>
                              </div>
                            )}
                          </div>
                        </div>
                      </td>

                      {/* Xona & Boshlanish */}
                      <td className="px-6 py-4">
                        <div className="text-xs text-gray-700 dark:text-gray-300 font-medium flex items-center gap-1.5">
                          <DoorOpen className="w-3.5 h-3.5 text-gray-400" />
                          <span>{group.romName || "Xona yo'q"}</span>
                          {group.romNumber && (
                            <span className="text-gray-400 text-xs">(#{group.romNumber})</span>
                          )}
                        </div>
                        <div className="text-xs text-gray-400 mt-1 flex items-center gap-1.5">
                          <Calendar className="w-3.5 h-3.5 text-gray-400" />
                          <span>
                            {group.startDate
                              ? new Date(group.startDate).toLocaleDateString("uz-UZ", {
                                  year: "numeric",
                                  month: "short",
                                  day: "numeric",
                                })
                              : "Sana belgilanmagan"}
                          </span>
                        </div>
                      </td>

                      {/* Statistika Badges */}
                      <td className="px-6 py-4">
                        <div className="flex items-center justify-center gap-3">
                          <div
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 text-xs font-semibold"
                            title="O'quvchilar soni"
                          >
                            <Users className="w-3.5 h-3.5" />
                            <span>{group.studentCount || 0}</span>
                          </div>
                          <div
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-violet-50 dark:bg-violet-950/40 text-violet-700 dark:text-violet-300 text-xs font-semibold"
                            title="Darslar soni"
                          >
                            <BookOpen className="w-3.5 h-3.5" />
                            <span>{group.lessonCount || 0}</span>
                          </div>
                          <div
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 text-xs font-semibold"
                            title="To'lovlar soni"
                          >
                            <CreditCard className="w-3.5 h-3.5" />
                            <span>{group.paymentCount || 0}</span>
                          </div>
                        </div>
                      </td>

                      {/* Status */}
                      <td className="px-6 py-4 text-center">
                        {group.isEnd ? (
                          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 border border-rose-200 dark:border-rose-900/50">
                            <span className="w-1.5 h-1.5 rounded-full bg-rose-500" />
                            Tugagan
                          </span>
                        ) : group.isStart ? (
                          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-900/50">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                            Boshlangan
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 border border-amber-200 dark:border-amber-900/50">
                            <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                            Boshlanmagan
                          </span>
                        )}
                      </td>

                      {/* Action */}
                      <td className="px-6 py-4 text-center" onClick={(e) => e.stopPropagation()}>
                        <button
                          onClick={() => viewGroup(group.id)}
                          className="p-2 rounded-xl text-gray-400 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-slate-800 transition"
                          title="Guruhni ochish"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  )
                })
              ) : (
                <tr>
                  <td colSpan={6} className="px-6 py-16 text-center">
                    <div className="flex flex-col items-center justify-center max-w-sm mx-auto text-gray-400 space-y-3">
                      <div className="w-14 h-14 rounded-2xl bg-gray-50 dark:bg-slate-800/80 flex items-center justify-center text-gray-400">
                        <Search className="w-7 h-7" />
                      </div>
                      <p className="text-base font-semibold text-gray-700 dark:text-gray-300">
                        Guruhlar topilmadi
                      </p>
                      <p className="text-xs text-gray-400">
                        Qidiruv bo'yicha hech qanday guruh mos kelmadi yoki filtrni o'zgartirib ko'ring.
                      </p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Mobile Cards View */}
        <div className="md:hidden divide-y divide-gray-100 dark:divide-slate-800/80 p-4 space-y-4">
          {filteredGroups.length > 0 ? (
            filteredGroups.map((group) => {
              const teacherObj = teacherMap.get(group.teacherId)
              const teacherAvatar = teacherObj?.user?.image
                ? fileService.getImageUrl(teacherObj.user.image)
                : null

              return (
                <div
                  key={group.id}
                  onClick={() => viewGroup(group.id)}
                  className="bg-gray-50/50 dark:bg-slate-800/40 p-4 rounded-2xl border border-gray-100 dark:border-slate-800 space-y-3 cursor-pointer hover:border-indigo-500/40 transition"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-2xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center font-bold text-sm shadow-inner">
                        {group.name?.charAt(0).toUpperCase() || "G"}
                      </div>
                      <div>
                        <h4 className="font-bold text-gray-900 dark:text-gray-100">{group.name}</h4>
                        <p className="text-xs text-gray-500 dark:text-gray-400">{group.courseName}</p>
                      </div>
                    </div>
                    {group.isEnd ? (
                      <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400">
                        Tugagan
                      </span>
                    ) : group.isStart ? (
                      <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400">
                        Faol
                      </span>
                    ) : (
                      <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400">
                        Kutilmoqda
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-2 pt-2 border-t border-gray-100 dark:border-slate-800/60">
                    {teacherAvatar ? (
                      <img
                        src={teacherAvatar}
                        alt="Teacher"
                        className="w-7 h-7 rounded-full object-cover"
                      />
                    ) : (
                      <div className="w-7 h-7 rounded-full bg-gradient-to-tr from-indigo-500 to-violet-500 text-white flex items-center justify-center text-[10px] font-bold">
                        {getInitials(group.teacherFirstName, group.teacherLastName)}
                      </div>
                    )}
                    <span className="text-xs font-medium text-gray-700 dark:text-gray-300">
                      {group.teacherFirstName} {group.teacherLastName}
                    </span>
                    <span className="text-xs text-gray-400 ml-auto">
                      {group.romName} (#{group.romNumber})
                    </span>
                  </div>

                  <div className="flex items-center justify-between pt-1 text-xs">
                    <div className="flex items-center gap-3">
                      <span className="text-blue-600 dark:text-blue-400 font-semibold">
                        👥 {group.studentCount || 0} talaba
                      </span>
                      <span className="text-violet-600 dark:text-violet-400 font-semibold">
                        📚 {group.lessonCount || 0} dars
                      </span>
                    </div>
                    <span className="text-indigo-600 dark:text-indigo-400 font-semibold flex items-center gap-1">
                      Ko'rish <ChevronRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </div>
              )
            })
          ) : (
            <div className="py-10 text-center text-gray-400 text-sm">Guruhlar topilmadi</div>
          )}
        </div>
      </div>

      {/* 6. CREATE GROUP MODAL */}
      {isOpenModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-md p-4 overflow-y-auto">
          <div className="w-full max-w-xl relative my-8">
            <CreateGroup setModal={setIsOpenModal} setGroupes={setAllGroups} />
          </div>
        </div>
      )}
    </div>
  )
}

export default GroupesRender
