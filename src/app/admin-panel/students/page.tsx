"use client"

import React, { useState, useMemo, useEffect } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { useAllFetchedData } from "@/lib/ui.state"
import { Staff, User } from "@/types"
import api from "@/lib/axios"
import { fileService } from "@/lib/fileService"
import CreateUser from "@/components/modal/CreateUser"
import { Button } from "@/components/ui/button"
import {
  GraduationCap,
  Users,
  UserCheck,
  UserX,
  Layers,
  Search,
  Plus,
  ChevronRight,
  Phone,
  Mail,
  Calendar,
  Sparkles,
  ArrowRight,
  Filter,
  ExternalLink,
} from "lucide-react"

export default function StudentsPage() {
  const { students, setStudents, groupes, loading, error, fetchAll } = useAllFetchedData()
  const [isOpenModal, setIsOpenModal] = useState<boolean>(false)
  const [searchTerm, setSearchTerm] = useState<string>("")
  const [statusFilter, setStatusFilter] = useState<"all" | "active" | "deleted">("all")
  const router = useRouter()

  // Auto-fetch if store is empty on direct navigation
  useEffect(() => {
    if ((!students || students.length === 0) && !loading) {
      fetchAll()
    }
  }, [students, loading, fetchAll])

  const onSuccess = async (user: User) => {
    try {
      const { data } = await api.post("/admin/create-role", {
        userId: user.id,
        role: "STUDENT",
      })
      if (data?.staff) {
        setStudents([...students, data.staff])
      } else {
        fetchAll()
      }
      setIsOpenModal(false)
    } catch (error) {
      console.error("Talaba rolini biriktirishda xatolik:", error)
      fetchAll()
      setIsOpenModal(false)
    }
  }

  // Filtered students list
  const filteredStudents = useMemo(() => {
    if (!students) return []
    return students.filter((student) => {
      const fullName = student.user?.fullName?.toLowerCase() || ""
      const phone = student.user?.phone?.toLowerCase() || ""
      const email = student.user?.email?.toLowerCase() || ""
      const query = searchTerm.toLowerCase().trim()

      const matchesSearch =
        fullName.includes(query) || phone.includes(query) || email.includes(query)

      const matchesStatus =
        statusFilter === "all" ||
        (statusFilter === "active" && !student.isDeleted) ||
        (statusFilter === "deleted" && student.isDeleted)

      return matchesSearch && matchesStatus
    })
  }, [students, searchTerm, statusFilter])

  // KPI Statistics
  const totalStudents = students?.length || 0
  const activeStudents = useMemo(
    () => students?.filter((s) => !s.isDeleted).length || 0,
    [students]
  )
  const deletedStudents = useMemo(
    () => students?.filter((s) => s.isDeleted).length || 0,
    [students]
  )
  const totalGroupEnrollments = useMemo(() => {
    if (!groupes) return 0
    return groupes.reduce((sum, g) => sum + (g.studentCount || 0), 0)
  }, [groupes])

  // Helper for initials
  const getInitials = (name?: string): string => {
    if (!name) return "TL"
    const parts = name.trim().split(/\s+/)
    if (parts.length >= 2) {
      return (parts[0][0] + parts[1][0]).toUpperCase()
    }
    return name.slice(0, 2).toUpperCase()
  }

  // Loading skeleton screen
  if (loading && (!students || students.length === 0)) {
    return (
      <div className="p-4 md:p-6 lg:p-8 max-w-7xl mx-auto space-y-6 w-full animate-pulse">
        {/* Breadcrumb Skeleton */}
        <div className="h-6 bg-gray-200 dark:bg-slate-800 rounded-lg w-48" />

        {/* Hero Banner Skeleton */}
        <div className="h-44 bg-gray-200 dark:bg-slate-800 rounded-3xl" />

        {/* 4 KPI Cards Skeleton */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-28 bg-gray-200 dark:bg-slate-800 rounded-2xl" />
          ))}
        </div>

        {/* Table Skeleton */}
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-gray-100 dark:border-slate-800 space-y-4">
          <div className="h-10 bg-gray-100 dark:bg-slate-800/60 rounded-xl w-72" />
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="h-16 bg-gray-50 dark:bg-slate-800/40 rounded-2xl" />
          ))}
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-[400px] p-6">
        <div className="bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 px-6 py-4 rounded-2xl shadow-sm border border-rose-200 dark:border-rose-800/60 flex items-center gap-3">
          <span className="text-xl">⚠️</span>
          <p className="font-medium">Xatolik yuz berdi: {error}</p>
        </div>
      </div>
    )
  }

  return (
    <div className="p-4 md:p-6 lg:p-8 max-w-7xl mx-auto space-y-6 w-full min-h-screen bg-transparent transition-colors duration-200">
      {/* 1. BREADCRUMBS */}
      <div className="flex items-center gap-1.5 text-sm text-gray-500 dark:text-gray-400 font-medium">
        <Link
          href="/admin-panel"
          className="hover:text-indigo-600 dark:hover:text-indigo-400 transition"
        >
          Bosh sahifa
        </Link>
        <ChevronRight className="w-4 h-4 text-gray-400" />
        <span className="text-gray-900 dark:text-gray-100 font-semibold">
          Talabalar
        </span>
      </div>

      {/* 2. GLASSMORHPIC HERO BANNER */}
      <div className="relative overflow-hidden rounded-3xl bg-white dark:bg-slate-900/90 border border-gray-100 dark:border-slate-800 shadow-xl p-6 sm:p-8 backdrop-blur-md">
        {/* Ambient Glow Lights */}
        <div className="absolute top-0 right-0 -mr-16 -mt-16 w-64 h-64 rounded-full bg-blue-500/10 dark:bg-blue-500/5 blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 -ml-16 -mb-16 w-64 h-64 rounded-full bg-indigo-500/10 dark:bg-indigo-500/5 blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 rounded-full text-xs font-semibold border border-blue-100 dark:border-blue-900/50">
              <Sparkles className="w-3.5 h-3.5" />
              <span>O'quvchilar boshqaruv paneli</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 dark:text-white tracking-tight">
              Talabalar Ro'yxati
            </h1>
            <p className="text-sm text-gray-500 dark:text-gray-400 max-w-xl">
              Markazdagi barcha talabalarni ko'rish, yangi o'quvchi qo'shish, profillarni boshqarish va guruhlarga biriktirish.
            </p>
          </div>

          <Button
            onClick={() => setIsOpenModal(true)}
            className="shrink-0 bg-blue-600 hover:bg-blue-700 text-white shadow-lg shadow-blue-600/20 px-5 py-2.5 rounded-xl font-semibold text-sm transition-all active:scale-98 flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            <span>Yangi o'quvchi qo'shish</span>
          </Button>
        </div>
      </div>

      {/* 3. 4 KPI METRIC CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: Jami Talabalar (Blue) */}
        <div className="bg-white dark:bg-slate-900/80 border border-gray-100 dark:border-slate-800/80 rounded-2xl p-5 shadow-sm hover:shadow-md transition-all">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-gray-500 dark:text-gray-400">
              Jami Talabalar
            </span>
            <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 flex items-center justify-center">
              <Users className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-bold text-gray-900 dark:text-white">
              {totalStudents}
            </span>
            <span className="text-xs text-gray-400">nafar talaba</span>
          </div>
        </div>

        {/* Card 2: Faol Talabalar (Emerald) */}
        <div className="bg-white dark:bg-slate-900/80 border border-gray-100 dark:border-slate-800/80 rounded-2xl p-5 shadow-sm hover:shadow-md transition-all">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-gray-500 dark:text-gray-400">
              Faol Talabalar
            </span>
            <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
              <UserCheck className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-bold text-gray-900 dark:text-white">
              {activeStudents}
            </span>
            <span className="text-xs text-emerald-600 dark:text-emerald-400 font-medium">
              o'qish davomida
            </span>
          </div>
        </div>

        {/* Card 3: Nofaol / O'chirilgan (Rose) */}
        <div className="bg-white dark:bg-slate-900/80 border border-gray-100 dark:border-slate-800/80 rounded-2xl p-5 shadow-sm hover:shadow-md transition-all">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-gray-500 dark:text-gray-400">
              Nofaol / O'chirilgan
            </span>
            <div className="w-10 h-10 rounded-xl bg-rose-50 dark:bg-rose-950/50 text-rose-600 dark:text-rose-400 flex items-center justify-center">
              <UserX className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-bold text-gray-900 dark:text-white">
              {deletedStudents}
            </span>
            <span className="text-xs text-rose-500 font-medium">
              tizimdan chiqarilgan
            </span>
          </div>
        </div>

        {/* Card 4: Guruhlarga Biriktirilganlar (Violet) */}
        <div className="bg-white dark:bg-slate-900/80 border border-gray-100 dark:border-slate-800/80 rounded-2xl p-5 shadow-sm hover:shadow-md transition-all">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-gray-500 dark:text-gray-400">
              Guruh A'zoliklari
            </span>
            <div className="w-10 h-10 rounded-xl bg-violet-50 dark:bg-violet-950/50 text-violet-600 dark:text-violet-400 flex items-center justify-center">
              <Layers className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-bold text-gray-900 dark:text-white">
              {totalGroupEnrollments}
            </span>
            <span className="text-xs text-violet-500 font-medium">
              jami biriktirishlar
            </span>
          </div>
        </div>
      </div>

      {/* 4. SEARCH, FILTER & TABLE WORKSPACE */}
      <div className="bg-white dark:bg-slate-900/80 border border-gray-100 dark:border-slate-800/80 rounded-3xl shadow-sm overflow-hidden backdrop-blur-md">
        {/* Filter Toolbar */}
        <div className="p-4 sm:p-6 border-b border-gray-100 dark:border-slate-800 flex flex-col sm:flex-row justify-between items-stretch sm:items-center gap-4">
          {/* Search Input */}
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Ism, telefon yoki email bo'yicha qidirish..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-gray-50 dark:bg-slate-800/60 border border-gray-200 dark:border-slate-700/60 rounded-xl text-sm focus:ring-2 focus:ring-blue-500 outline-none text-gray-900 dark:text-white placeholder-gray-400 transition"
            />
          </div>

          {/* Status Tabs */}
          <div className="flex items-center gap-1 bg-gray-50 dark:bg-slate-800/60 p-1 rounded-xl border border-gray-100 dark:border-slate-700/50 text-xs font-semibold self-start sm:self-auto">
            <button
              onClick={() => setStatusFilter("all")}
              className={`px-3 py-1.5 rounded-lg transition ${
                statusFilter === "all"
                  ? "bg-white dark:bg-slate-900 text-gray-900 dark:text-white shadow-xs"
                  : "text-gray-500 dark:text-gray-400 hover:text-gray-800"
              }`}
            >
              Barchasi ({students?.length || 0})
            </button>
            <button
              onClick={() => setStatusFilter("active")}
              className={`px-3 py-1.5 rounded-lg transition ${
                statusFilter === "active"
                  ? "bg-white dark:bg-slate-900 text-emerald-600 dark:text-emerald-400 shadow-xs"
                  : "text-gray-500 dark:text-gray-400 hover:text-gray-800"
              }`}
            >
              Faol ({activeStudents})
            </button>
            <button
              onClick={() => setStatusFilter("deleted")}
              className={`px-3 py-1.5 rounded-lg transition ${
                statusFilter === "deleted"
                  ? "bg-white dark:bg-slate-900 text-rose-600 dark:text-rose-400 shadow-xs"
                  : "text-gray-500 dark:text-gray-400 hover:text-gray-800"
              }`}
            >
              O'chirilgan ({deletedStudents})
            </button>
          </div>
        </div>

        {/* DESKTOP TABLE */}
        {filteredStudents.length > 0 ? (
          <>
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left text-sm text-gray-600 dark:text-gray-300">
                <thead className="bg-gray-50/80 dark:bg-slate-800/60 text-gray-700 dark:text-gray-200 font-semibold border-b border-gray-100 dark:border-slate-800 uppercase text-xs tracking-wider">
                  <tr>
                    <th className="px-6 py-4">#</th>
                    <th className="px-6 py-4">Talaba</th>
                    <th className="px-6 py-4">Aloqa</th>
                    <th className="px-6 py-4">Tug‘ilgan sana</th>
                    <th className="px-6 py-4">Holati</th>
                    <th className="px-6 py-4 text-right">Amal</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50 dark:divide-slate-800/60">
                  {filteredStudents.map((student: Staff, index: number) => {
                    const user = student.user
                    const avatarUrl = user?.image
                      ? fileService.getImageUrl(user.image)
                      : null
                    const formattedDate = user?.birthDay
                      ? new Date(user.birthDay).toLocaleDateString("uz-UZ", {
                          year: "numeric",
                          month: "short",
                          day: "numeric",
                        })
                      : "—"

                    return (
                      <tr
                        key={student.id}
                        onClick={() => router.push(`/admin-panel/students/${student.id}`)}
                        className={`hover:bg-blue-50/40 dark:hover:bg-slate-800/50 transition-colors cursor-pointer group ${
                          student.isDeleted ? "opacity-60 grayscale-[40%]" : ""
                        }`}
                      >
                        <td className="px-6 py-4 whitespace-nowrap text-gray-400 group-hover:text-gray-600 dark:text-gray-400 font-mono text-xs">
                          {(index + 1).toString().padStart(2, "0")}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center gap-3">
                            {avatarUrl ? (
                              <img
                                src={avatarUrl}
                                alt={user?.fullName || "Avatar"}
                                className="w-10 h-10 rounded-full object-cover border border-gray-200 dark:border-slate-700 shadow-xs"
                                onError={(e) => {
                                  // Fallback to initials if image load fails
                                  e.currentTarget.style.display = "none"
                                }}
                              />
                            ) : null}
                            <div
                              className={`w-10 h-10 rounded-full bg-gradient-to-tr from-blue-100 via-indigo-100 to-violet-100 dark:from-blue-950/60 dark:to-indigo-950/60 flex items-center justify-center text-blue-600 dark:text-blue-400 font-bold text-xs border border-blue-200 dark:border-blue-800/40 shrink-0 ${
                                avatarUrl ? "hidden" : "flex"
                              }`}
                            >
                              {getInitials(user?.fullName)}
                            </div>
                            <div>
                              <p className="font-semibold text-gray-900 dark:text-gray-100 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                                {user?.fullName || "Noma'lum talaba"}
                              </p>
                              <p className="text-xs text-gray-400 font-normal">
                                {user?.email || "Email mavjud emas"}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex flex-col">
                            <span className="text-gray-800 dark:text-gray-200 font-medium">
                              {user?.phone || "—"}
                            </span>
                            {user?.father && (
                              <span className="text-xs text-gray-400 truncate max-w-[180px]">
                                Otasi: {user.father}
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-gray-500 dark:text-gray-400">
                          {formattedDate}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          {student.isDeleted ? (
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-rose-50 text-rose-600 dark:bg-rose-950/40 dark:text-rose-400 border border-rose-100 dark:border-rose-800/50">
                              O‘chirildi
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-600 dark:bg-emerald-950/40 dark:text-emerald-400 border border-emerald-100 dark:border-emerald-800/50">
                              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                              Faol
                            </span>
                          )}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-right">
                          <span className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 dark:text-blue-400 group-hover:translate-x-0.5 transition-transform">
                            Profil <ChevronRight className="w-3.5 h-3.5" />
                          </span>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>

            {/* MOBILE CARDS */}
            <div className="md:hidden divide-y divide-gray-100 dark:divide-slate-800">
              {filteredStudents.map((student: Staff) => {
                const user = student.user
                const avatarUrl = user?.image
                  ? fileService.getImageUrl(user.image)
                  : null

                return (
                  <div
                    key={student.id}
                    onClick={() => router.push(`/admin-panel/students/${student.id}`)}
                    className={`p-4 active:bg-gray-50 dark:active:bg-slate-800 transition-colors cursor-pointer space-y-3 ${
                      student.isDeleted ? "opacity-60" : ""
                    }`}
                  >
                    <div className="flex justify-between items-start">
                      <div className="flex items-center gap-3">
                        {avatarUrl ? (
                          <img
                            src={avatarUrl}
                            alt={user?.fullName || "Avatar"}
                            className="w-12 h-12 rounded-full object-cover border border-gray-200 dark:border-slate-700 shadow-sm"
                          />
                        ) : (
                          <div className="w-12 h-12 rounded-full bg-gradient-to-tr from-blue-100 to-indigo-100 dark:from-blue-950 dark:to-indigo-950 flex items-center justify-center text-blue-600 dark:text-blue-400 font-bold text-sm border border-blue-200 dark:border-blue-800">
                            {getInitials(user?.fullName)}
                          </div>
                        )}
                        <div>
                          <h3 className="font-semibold text-gray-900 dark:text-white text-base">
                            {user?.fullName || "Noma'lum talaba"}
                          </h3>
                          <p className="text-xs text-gray-500 dark:text-gray-400 font-medium">
                            {user?.phone || "Telefon yo'q"}
                          </p>
                        </div>
                      </div>

                      {student.isDeleted ? (
                        <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold bg-rose-50 text-rose-600 uppercase tracking-wide">
                          O‘chirildi
                        </span>
                      ) : (
                        <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-50 text-emerald-600 uppercase tracking-wide">
                          Faol
                        </span>
                      )}
                    </div>

                    <div className="flex justify-between items-center text-xs text-gray-500 dark:text-gray-400 bg-gray-50 dark:bg-slate-800/60 p-2.5 rounded-xl border border-gray-100 dark:border-slate-700/50">
                      <span className="truncate max-w-[180px]">
                        {user?.email || "Email yo'q"}
                      </span>
                      <span className="font-medium text-gray-700 dark:text-gray-300">
                        {user?.birthDay
                          ? new Date(user.birthDay).toLocaleDateString("uz-UZ")
                          : "Sana yo'q"}
                      </span>
                    </div>
                  </div>
                )
              })}
            </div>

            {/* TABLE FOOTER */}
            <div className="px-6 py-4 bg-gray-50/50 dark:bg-slate-800/40 border-t border-gray-100 dark:border-slate-800 text-sm text-gray-500 dark:text-gray-400 flex flex-col sm:flex-row justify-between items-center gap-2">
              <span>
                Ko'rsatilgan talabalar:{" "}
                <strong className="text-gray-800 dark:text-gray-200">
                  {filteredStudents.length}
                </strong>{" "}
                / {totalStudents}
              </span>
              <span className="text-xs text-gray-400">
                Profilni ko'rish yoki tahrirlash uchun qator ustiga bosing
              </span>
            </div>
          </>
        ) : (
          <div className="flex flex-col items-center justify-center py-16 px-4 border-dashed border-gray-200 dark:border-slate-800 text-center">
            <div className="w-16 h-16 bg-blue-50 dark:bg-blue-950/50 rounded-2xl flex items-center justify-center mb-4 text-blue-500">
              <Users className="w-8 h-8" />
            </div>
            <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-1">
              Talabalar topilmadi
            </h3>
            <p className="text-sm text-gray-500 dark:text-gray-400 max-w-sm mb-4">
              Qidiruv bo'yicha hech qanday natija topilmadi yoki hozircha tizimda talabalar mavjud emas.
            </p>
            <Button
              onClick={() => setIsOpenModal(true)}
              className="bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-semibold px-4 py-2"
            >
              + Yangi talaba qo'shish
            </Button>
          </div>
        )}
      </div>

      {/* CREATE USER MODAL with Backdrop Blur */}
      {isOpenModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="relative z-10 w-full max-w-lg">
            <CreateUser onSuccess={onSuccess} setModal={setIsOpenModal} />
          </div>
        </div>
      )}
    </div>
  )
}

