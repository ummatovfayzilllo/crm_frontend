"use client"

import React, { useEffect, useState, useMemo, useCallback } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { Rooms } from "@/features"
import CreateRoom from "@/components/modal/CreateRoom"
import {
  DoorOpen,
  Users,
  Layers,
  GraduationCap,
  Activity,
  Plus,
  Search,
  CheckCircle2,
  XCircle,
  ChevronRight,
  Sparkles,
  ArrowRight,
  Filter,
  RefreshCw,
  Clock,
} from "lucide-react"

export interface RoomStat {
  id: string
  name: string
  roomNumber?: number
  romNumber?: number
  pleaces: number
  isOpen: boolean
  groupCount?: number
  studentCount?: number
  lessonCount?: number
  paymentCount?: number
}

// 1. KPI Loading Skeleton Component
function KpiSkeleton() {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {[1, 2, 3, 4].map((i) => (
        <div
          key={i}
          className="bg-white/80 dark:bg-slate-900/80 border border-gray-100 dark:border-slate-800/80 rounded-3xl p-5 shadow-xs animate-pulse backdrop-blur-md"
        >
          <div className="flex items-center justify-between">
            <div className="h-4 bg-gray-200 dark:bg-slate-800 rounded-lg w-28" />
            <div className="w-10 h-10 rounded-2xl bg-gray-200 dark:bg-slate-800" />
          </div>
          <div className="mt-4 space-y-2">
            <div className="h-8 bg-gray-200 dark:bg-slate-800 rounded-lg w-20" />
            <div className="h-3 bg-gray-100 dark:bg-slate-800/60 rounded-md w-32" />
          </div>
        </div>
      ))}
    </div>
  )
}

// 2. Room Card Loading Skeleton Component
function RoomCardSkeleton() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {[1, 2, 3, 4, 5, 6].map((i) => (
        <div
          key={i}
          className="bg-white/80 dark:bg-slate-900/80 border border-gray-100 dark:border-slate-800/80 rounded-3xl p-6 shadow-xs animate-pulse backdrop-blur-md space-y-5"
        >
          <div className="flex items-start justify-between">
            <div className="space-y-2">
              <div className="h-6 bg-gray-200 dark:bg-slate-800 rounded-lg w-36" />
              <div className="flex items-center gap-2">
                <div className="h-4 bg-gray-100 dark:bg-slate-800/60 rounded-md w-16" />
                <div className="h-4 bg-gray-100 dark:bg-slate-800/60 rounded-md w-20" />
              </div>
            </div>
            <div className="h-6 bg-gray-200 dark:bg-slate-800 rounded-full w-16" />
          </div>

          <div className="space-y-3 pt-2">
            <div className="h-10 bg-gray-100 dark:bg-slate-800/50 rounded-2xl" />
            <div className="h-10 bg-gray-100 dark:bg-slate-800/50 rounded-2xl" />
            <div className="h-10 bg-gray-100 dark:bg-slate-800/50 rounded-2xl" />
          </div>

          <div className="pt-2 border-t border-gray-100 dark:border-slate-800/80 flex items-center justify-between">
            <div className="h-4 bg-gray-100 dark:bg-slate-800/60 rounded w-24" />
            <div className="h-8 bg-gray-200 dark:bg-slate-800 rounded-xl w-24" />
          </div>
        </div>
      ))}
    </div>
  )
}

export default function RoomsPage() {
  const router = useRouter()

  const [stats, setStats] = useState<RoomStat[]>([])
  const [loading, setLoading] = useState<boolean>(true)
  const [error, setError] = useState<string | null>(null)
  const [searchQuery, setSearchQuery] = useState<string>("")
  const [filterStatus, setFilterStatus] = useState<"all" | "open" | "closed">("all")
  const [isOpenCreateModal, setIsOpenCreateModal] = useState<boolean>(false)

  // Fetch all room statistics
  const fetchStatistika = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await Rooms.getAllStatistika()
      if (res?.stats) {
        setStats(res.stats)
      } else if (Array.isArray(res)) {
        setStats(res)
      }
    } catch (err: any) {
      console.error("Xonalar statistikasini olishda xatolik:", err)
      setError(err?.message || "Xonalar ma'lumotlarini yuklashda xatolik yuz berdi.")
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchStatistika()
  }, [fetchStatistika])

  // Derived KPI Metrics
  const totalRooms = stats.length
  const openRooms = useMemo(() => stats.filter((r) => r.isOpen).length, [stats])
  const closedRooms = totalRooms - openRooms
  const totalPlaces = useMemo(
    () => stats.reduce((acc, r) => acc + (Number(r.pleaces) || 0), 0),
    [stats]
  )
  const totalGroups = useMemo(
    () => stats.reduce((acc, r) => acc + (Number(r.groupCount) || 0), 0),
    [stats]
  )
  const totalStudents = useMemo(
    () => stats.reduce((acc, r) => acc + (Number(r.studentCount) || 0), 0),
    [stats]
  )

  // Filtered rooms list
  const filteredStats = useMemo(() => {
    return stats.filter((room) => {
      const roomNum = String(room.roomNumber ?? room.romNumber ?? "")
      const roomName = (room.name || "").toLowerCase()
      const query = searchQuery.trim().toLowerCase()

      const matchesSearch =
        query === "" || roomName.includes(query) || roomNum.includes(query)

      const matchesFilter =
        filterStatus === "all"
          ? true
          : filterStatus === "open"
          ? room.isOpen
          : !room.isOpen

      return matchesSearch && matchesFilter
    })
  }, [stats, searchQuery, filterStatus])

  // Helper to handle creation success
  const handleRoomCreated = () => {
    fetchStatistika()
  }

  return (
    <div className="p-4 md:p-6 lg:p-8 space-y-6 w-full max-w-7xl mx-auto min-h-screen bg-transparent transition-colors duration-200">
      {/* 1. TOP BREADCRUMBS */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-1.5 text-sm text-gray-500 dark:text-gray-400 font-medium">
          <Link
            href="/admin-panel"
            className="hover:text-indigo-600 dark:hover:text-indigo-400 transition"
          >
            Bosh sahifa
          </Link>
          <ChevronRight className="w-4 h-4 text-gray-400" />
          <span className="text-gray-900 dark:text-gray-100 font-semibold">
            Xonalar
          </span>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={() => fetchStatistika()}
            disabled={loading}
            className="p-2.5 bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 hover:border-indigo-500 text-gray-600 dark:text-gray-300 rounded-xl shadow-xs hover:shadow-md transition active:scale-95 disabled:opacity-50"
            title="Yangilash"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
          </button>
          <button
            onClick={() => setIsOpenCreateModal(true)}
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-medium rounded-xl text-sm shadow-md hover:shadow-lg transition active:scale-98"
          >
            <Plus className="w-4 h-4" />
            <span>Yangi xona qo'shish</span>
          </button>
        </div>
      </div>

      {/* 2. GLASSMORPHIC HERO BANNER */}
      <div className="relative overflow-hidden rounded-3xl bg-white dark:bg-slate-900/90 border border-gray-100 dark:border-slate-800 shadow-xl p-6 sm:p-8 backdrop-blur-md">
        {/* Subtle decorative background glows */}
        <div className="absolute top-0 right-0 -mr-16 -mt-16 w-64 h-64 rounded-full bg-indigo-500/10 dark:bg-indigo-500/5 blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 -ml-16 -mb-16 w-64 h-64 rounded-full bg-violet-500/10 dark:bg-violet-500/5 blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300 font-semibold text-xs rounded-full border border-indigo-200 dark:border-indigo-800/60">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Auditoriyalar Boshqaruvi</span>
            </div>
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-gray-900 dark:text-white tracking-tight">
              Xonalar va Dars Auditoriyalari
            </h1>
            <p className="text-sm sm:text-base text-gray-500 dark:text-gray-400 leading-relaxed">
              O'quv markazidagi barcha xonalar sig'imi, bandlik darajasi va dars
              jadvallarini monitoring qiling hamda yangi xonalar biriktiring.
            </p>
          </div>

          <div className="flex flex-wrap sm:flex-nowrap items-center gap-3 w-full md:w-auto">
            <div className="p-4 rounded-2xl bg-gray-50 dark:bg-slate-800/60 border border-gray-200 dark:border-slate-700/60 flex items-center gap-4 w-full sm:w-auto">
              <div className="p-3 bg-indigo-500 text-white rounded-xl shadow-md">
                <DoorOpen className="w-6 h-6" />
              </div>
              <div>
                <p className="text-xs text-gray-400 font-medium uppercase">Bandlik</p>
                <p className="text-lg font-bold text-gray-900 dark:text-white">
                  {totalRooms > 0 ? `${openRooms}/${totalRooms}` : "0"} xona faol
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 3. 4 KPI STAT CARDS */}
      {loading ? (
        <KpiSkeleton />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Card 1: Jami Xonalar (Blue) */}
          <div className="bg-white dark:bg-slate-900/80 border border-gray-100 dark:border-slate-800/80 rounded-3xl p-5 shadow-sm hover:shadow-md transition-all duration-200 backdrop-blur-md">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-gray-500 dark:text-gray-400">
                Jami Xonalar
              </span>
              <div className="w-10 h-10 rounded-2xl bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 flex items-center justify-center shadow-inner">
                <DoorOpen className="w-5 h-5" />
              </div>
            </div>
            <div className="mt-3 flex items-baseline gap-2">
              <span className="text-3xl font-extrabold text-gray-900 dark:text-white">
                {totalRooms}
              </span>
              <span className="text-xs text-gray-400 font-medium">ta auditoriya</span>
            </div>
          </div>

          {/* Card 2: Ochiq / Faol Xonalar (Emerald) */}
          <div className="bg-white dark:bg-slate-900/80 border border-gray-100 dark:border-slate-800/80 rounded-3xl p-5 shadow-sm hover:shadow-md transition-all duration-200 backdrop-blur-md">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-gray-500 dark:text-gray-400">
                Ochiq / Faol Xonalar
              </span>
              <div className="w-10 h-10 rounded-2xl bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shadow-inner">
                <CheckCircle2 className="w-5 h-5" />
              </div>
            </div>
            <div className="mt-3 flex items-baseline gap-2">
              <span className="text-3xl font-extrabold text-emerald-600 dark:text-emerald-400">
                {openRooms}
              </span>
              <span className="text-xs text-gray-400 font-medium">
                {closedRooms > 0 ? `(${closedRooms} ta yopiq)` : "barchasi ochiq"}
              </span>
            </div>
          </div>

          {/* Card 3: Jami Sig'im / O'rinlar (Violet) */}
          <div className="bg-white dark:bg-slate-900/80 border border-gray-100 dark:border-slate-800/80 rounded-3xl p-5 shadow-sm hover:shadow-md transition-all duration-200 backdrop-blur-md">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-gray-500 dark:text-gray-400">
                Jami Sig'im / O'rinlar
              </span>
              <div className="w-10 h-10 rounded-2xl bg-violet-50 dark:bg-violet-950/50 text-violet-600 dark:text-violet-400 flex items-center justify-center shadow-inner">
                <Users className="w-5 h-5" />
              </div>
            </div>
            <div className="mt-3 flex items-baseline gap-2">
              <span className="text-3xl font-extrabold text-gray-900 dark:text-white">
                {totalPlaces}
              </span>
              <span className="text-xs text-gray-400 font-medium">
                o'quvchi o'rni
              </span>
            </div>
          </div>

          {/* Card 4: O'tkazilayotgan Guruhlar (Amber) */}
          <div className="bg-white dark:bg-slate-900/80 border border-gray-100 dark:border-slate-800/80 rounded-3xl p-5 shadow-sm hover:shadow-md transition-all duration-200 backdrop-blur-md">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-gray-500 dark:text-gray-400">
                Biriktirilgan Guruhlar
              </span>
              <div className="w-10 h-10 rounded-2xl bg-amber-50 dark:bg-amber-950/50 text-amber-600 dark:text-amber-400 flex items-center justify-center shadow-inner">
                <Layers className="w-5 h-5" />
              </div>
            </div>
            <div className="mt-3 flex items-baseline gap-2">
              <span className="text-3xl font-extrabold text-gray-900 dark:text-white">
                {totalGroups}
              </span>
              <span className="text-xs text-gray-400 font-medium">
                {totalStudents > 0 ? `${totalStudents} nafar talaba` : "faol guruh"}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* 4. SEARCH & FILTER TOOLBAR */}
      <div className="flex flex-col md:flex-row gap-4 items-center justify-between bg-white dark:bg-slate-900/80 backdrop-blur-md p-4 rounded-3xl border border-gray-100 dark:border-slate-800/80 shadow-xs">
        {/* Search input */}
        <div className="relative w-full md:w-96">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
          <input
            type="text"
            placeholder="Xona nomi yoki raqami bo'yicha qidiruv..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-gray-50 dark:bg-slate-800/60 border border-gray-200 dark:border-slate-700/60 rounded-2xl text-sm text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
            >
              Tozalash
            </button>
          )}
        </div>

        {/* Status Filter Tabs */}
        <div className="flex items-center gap-1.5 bg-gray-50 dark:bg-slate-800/60 p-1 rounded-2xl border border-gray-200 dark:border-slate-700/60 w-full md:w-auto overflow-x-auto">
          <button
            onClick={() => setFilterStatus("all")}
            className={`flex-1 md:flex-none px-4 py-1.5 rounded-xl text-xs font-semibold transition ${
              filterStatus === "all"
                ? "bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-xs"
                : "text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white"
            }`}
          >
            Barchasi ({totalRooms})
          </button>

          <button
            onClick={() => setFilterStatus("open")}
            className={`flex-1 md:flex-none px-4 py-1.5 rounded-xl text-xs font-semibold transition flex items-center justify-center gap-1.5 ${
              filterStatus === "open"
                ? "bg-white dark:bg-slate-900 text-emerald-600 dark:text-emerald-400 shadow-xs"
                : "text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white"
            }`}
          >
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
            Ochiq ({openRooms})
          </button>

          <button
            onClick={() => setFilterStatus("closed")}
            className={`flex-1 md:flex-none px-4 py-1.5 rounded-xl text-xs font-semibold transition flex items-center justify-center gap-1.5 ${
              filterStatus === "closed"
                ? "bg-white dark:bg-slate-900 text-rose-600 dark:text-rose-400 shadow-xs"
                : "text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white"
            }`}
          >
            <span className="w-1.5 h-1.5 rounded-full bg-rose-500" />
            Yopiq ({closedRooms})
          </button>
        </div>
      </div>

      {/* 5. ROOM CARDS GRID */}
      {loading ? (
        <RoomCardSkeleton />
      ) : error ? (
        <div className="flex flex-col items-center justify-center py-16 px-6 text-center bg-rose-50/50 dark:bg-rose-950/20 rounded-3xl border border-rose-100 dark:border-rose-900/40">
          <div className="w-14 h-14 bg-rose-100 dark:bg-rose-900/50 text-rose-600 dark:text-rose-400 rounded-2xl flex items-center justify-center mb-3 shadow-inner">
            <XCircle className="w-7 h-7" />
          </div>
          <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-1">
            Xatolik yuz berdi
          </h3>
          <p className="text-sm text-gray-500 dark:text-gray-400 max-w-md mb-4">
            {error}
          </p>
          <button
            onClick={() => fetchStatistika()}
            className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-xl shadow transition"
          >
            Qayta urinish
          </button>
        </div>
      ) : filteredStats.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredStats.map((room) => {
            const roomNum = room.roomNumber ?? room.romNumber ?? 0
            const places = Number(room.pleaces) || 0
            const students = Number(room.studentCount) || 0
            const groups = Number(room.groupCount) || 0
            const lessons = Number(room.lessonCount) || 0

            return (
              <div
                key={room.id}
                onClick={() => router.push(`/admin-panel/rooms/${room.id}`)}
                className="group relative overflow-hidden rounded-3xl bg-white dark:bg-slate-900/85 border border-gray-100 dark:border-slate-800/80 shadow-sm hover:shadow-xl hover:border-indigo-500/30 transition-all duration-300 backdrop-blur-md flex flex-col cursor-pointer"
              >
                {/* Top Status Border Accent */}
                <div
                  className={`h-1.5 w-full ${
                    room.isOpen
                      ? "bg-gradient-to-r from-emerald-500 to-teal-400"
                      : "bg-gradient-to-r from-rose-500 to-red-400"
                  }`}
                />

                <div className="p-6 flex-1 flex flex-col justify-between space-y-5">
                  {/* Card Header */}
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="text-lg font-bold text-gray-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors line-clamp-1">
                        {room.name || "Nomsiz xona"}
                      </h3>
                      <div className="flex items-center gap-2 mt-1.5">
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-slate-800 px-2.5 py-0.5 rounded-lg border border-gray-200 dark:border-slate-700/60">
                          <DoorOpen className="w-3.5 h-3.5 text-indigo-500" />
                          #{roomNum}-xona
                        </span>
                        <span className="inline-flex items-center gap-1 text-xs font-medium text-gray-500 dark:text-gray-400 bg-gray-50 dark:bg-slate-800/50 px-2 py-0.5 rounded-lg">
                          <Users className="w-3 h-3 text-violet-500" />
                          {places} o'rin
                        </span>
                      </div>
                    </div>

                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold border ${
                        room.isOpen
                          ? "bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800/60"
                          : "bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 border-rose-200 dark:border-rose-800/60"
                      }`}
                    >
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${
                          room.isOpen ? "bg-emerald-500 animate-pulse" : "bg-rose-500"
                        }`}
                      />
                      {room.isOpen ? "Ochiq" : "Yopiq"}
                    </span>
                  </div>

                  {/* Room Metric Pills */}
                  <div className="space-y-2.5">
                    {/* Groups */}
                    <div className="flex items-center justify-between p-2.5 rounded-2xl bg-gray-50 dark:bg-slate-800/50 group-hover:bg-indigo-50/40 dark:group-hover:bg-slate-800/80 transition-colors">
                      <div className="flex items-center gap-2.5 text-gray-700 dark:text-gray-300">
                        <div className="p-1.5 rounded-xl bg-indigo-100 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400">
                          <Layers className="w-4 h-4" />
                        </div>
                        <span className="text-xs font-medium">Guruhlar soni</span>
                      </div>
                      <span className="text-xs font-bold text-gray-900 dark:text-white">
                        {groups} ta
                      </span>
                    </div>

                    {/* Students */}
                    <div className="flex items-center justify-between p-2.5 rounded-2xl bg-gray-50 dark:bg-slate-800/50 group-hover:bg-indigo-50/40 dark:group-hover:bg-slate-800/80 transition-colors">
                      <div className="flex items-center gap-2.5 text-gray-700 dark:text-gray-300">
                        <div className="p-1.5 rounded-xl bg-blue-100 dark:bg-blue-950 text-blue-600 dark:text-blue-400">
                          <GraduationCap className="w-4 h-4" />
                        </div>
                        <span className="text-xs font-medium">Jami talabalar</span>
                      </div>
                      <span className="text-xs font-bold text-gray-900 dark:text-white">
                        {students} nafar
                      </span>
                    </div>

                    {/* Lessons */}
                    <div className="flex items-center justify-between p-2.5 rounded-2xl bg-gray-50 dark:bg-slate-800/50 group-hover:bg-indigo-50/40 dark:group-hover:bg-slate-800/80 transition-colors">
                      <div className="flex items-center gap-2.5 text-gray-700 dark:text-gray-300">
                        <div className="p-1.5 rounded-xl bg-amber-100 dark:bg-amber-950 text-amber-600 dark:text-amber-400">
                          <Activity className="w-4 h-4" />
                        </div>
                        <span className="text-xs font-medium">Dars jadvali</span>
                      </div>
                      <span className="text-xs font-bold text-gray-900 dark:text-white">
                        {lessons} ta dars
                      </span>
                    </div>
                  </div>

                  {/* Card Footer Action */}
                  <div className="pt-3 border-t border-gray-100 dark:border-slate-800 flex items-center justify-between text-xs font-semibold text-indigo-600 dark:text-indigo-400 group-hover:translate-x-0.5 transition-transform">
                    <span>Xona profiliga o'tish</span>
                    <ArrowRight className="w-4 h-4" />
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      ) : (
        /* Empty State */
        <div className="flex flex-col items-center justify-center py-20 px-6 text-center bg-white dark:bg-slate-900/80 backdrop-blur-md rounded-3xl border border-gray-100 dark:border-slate-800/80 shadow-sm">
          <div className="w-16 h-16 bg-gray-100 dark:bg-slate-800 rounded-3xl flex items-center justify-center text-gray-400 mb-4 shadow-inner">
            <DoorOpen className="w-8 h-8" />
          </div>
          <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-1.5">
            Xonalar topilmadi
          </h3>
          <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 max-w-sm mx-auto mb-5">
            Qidiruv so'rovingizga mos xona topilmadi yoki hali o'quv markaziga
            xonalar kiritilmagan.
          </p>
          <div className="flex items-center gap-3">
            {(searchQuery || filterStatus !== "all") && (
              <button
                onClick={() => {
                  setSearchQuery("")
                  setFilterStatus("all")
                }}
                className="px-4 py-2 bg-gray-100 hover:bg-gray-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-gray-700 dark:text-gray-300 rounded-xl text-xs font-medium transition"
              >
                Filtrlarni tozalash
              </button>
            )}
            <button
              onClick={() => setIsOpenCreateModal(true)}
              className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-semibold shadow transition"
            >
              Yangi xona qo'shish
            </button>
          </div>
        </div>
      )}

      {/* 6. CREATE ROOM MODAL */}
      {isOpenCreateModal && (
        <CreateRoom
          setModal={setIsOpenCreateModal}
          onSuccess={handleRoomCreated}
        />
      )}
    </div>
  )
}
