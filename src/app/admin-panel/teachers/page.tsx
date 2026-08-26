"use client"

import React, { useState, useMemo } from "react"
import { useAllFetchedData } from "@/lib/ui.state"
import { useRouter } from "next/navigation"
import CreateUser from "@/components/modal/CreateUser"
import { User } from "@/types"
import api from "@/lib/axios"
import fileService from "@/lib/fileService"
import { Button } from "@/components/ui/button"
import {
  Users,
  Search,
  Plus,
  Filter,
  CheckCircle2,
  XCircle,
  Phone,
  Mail,
  Calendar,
  Sparkles,
  ChevronRight,
  ShieldAlert,
} from "lucide-react"

export default function Teachers() {
  const { teachers = [], loading, error, setTeachers } = useAllFetchedData()
  const router = useRouter()
  const [isOpenModal, setIsOpenModal] = useState<boolean>(false)
  const [searchTerm, setSearchTerm] = useState<string>("")
  const [filterStatus, setFilterStatus] = useState<"all" | "active" | "deleted">("all")

  const onSuccess = async (user: User) => {
    try {
      const { data } = await api.post("/admin/create-role", {
        userId: user.id,
        role: "TEACHER",
      })
      setTeachers([...teachers, data.staff])
      setIsOpenModal(false)
    } catch (error) {
      console.log(error)
    }
  }

  // Filtrlash va qidiruv
  const filteredTeachers = useMemo(() => {
    return teachers.filter((t: any) => {
      const fullName = t.user?.fullName || `${t.user?.firstName || ""} ${t.user?.lastName || ""}`
      const phone = t.user?.phone || ""
      const email = t.user?.email || ""

      const matchesSearch =
        fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        phone.toLowerCase().includes(searchTerm.toLowerCase()) ||
        email.toLowerCase().includes(searchTerm.toLowerCase())

      if (!matchesSearch) return false

      if (filterStatus === "active") return !t.isDeleted
      if (filterStatus === "deleted") return t.isDeleted
      return true
    })
  }, [teachers, searchTerm, filterStatus])

  // Statistika
  const activeCount = useMemo(() => teachers.filter((t: any) => !t.isDeleted).length, [teachers])
  const deletedCount = useMemo(() => teachers.filter((t: any) => t.isDeleted).length, [teachers])

  if (loading && teachers.length === 0) {
    return (
      <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-6 animate-pulse">
        <div className="h-40 rounded-3xl bg-gray-200 dark:bg-slate-800" />
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-24 rounded-2xl bg-gray-200 dark:bg-slate-800" />
          ))}
        </div>
        <div className="h-96 rounded-3xl bg-gray-200 dark:bg-slate-800" />
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center p-6 text-center">
        <div className="w-16 h-16 rounded-full bg-rose-50 dark:bg-rose-950/40 text-rose-500 flex items-center justify-center mb-4">
          <ShieldAlert className="w-8 h-8" />
        </div>
        <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
          Xatolik yuz berdi
        </h3>
        <p className="text-gray-500 dark:text-gray-400 max-w-md mb-6 text-sm">{error}</p>
      </div>
    )
  }

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-6 sm:space-y-8 bg-transparent transition-colors duration-200">
      {/* 1️⃣ HERO BANNER */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-700 p-6 sm:p-8 text-white shadow-xl">
        <div className="absolute top-0 right-0 -mr-16 -mt-16 w-64 h-64 rounded-full bg-white/10 blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-white/15 backdrop-blur-md rounded-full text-xs font-semibold tracking-wide text-indigo-100 border border-white/20">
              <Sparkles className="w-3.5 h-3.5 text-amber-300 animate-pulse" />
              <span>O'qituvchilar Tarkibi</span>
            </div>
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight">
              Ustozlar Boshqaruvi
            </h1>
            <p className="text-indigo-100 text-sm max-w-xl">
              O'quv markazidagi barcha mutaxassislar ro'yxati, ularning darslari va shaxsiy profillari.
            </p>
          </div>

          <Button
            onClick={() => setIsOpenModal(true)}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-white text-indigo-700 hover:bg-indigo-50 rounded-2xl text-sm font-bold shadow-lg transition active:scale-95 w-full sm:w-auto"
          >
            <Plus className="w-4 h-4 text-indigo-600" />
            <span>Yangi O'qituvchi</span>
          </Button>
        </div>
      </div>

      {/* 2️⃣ KPI METRIKALAR */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-4 sm:p-5 rounded-2xl bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border border-gray-100 dark:border-slate-800/80 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-gray-500 dark:text-gray-400">Jami O'qituvchilar</p>
            <p className="text-2xl font-extrabold text-gray-900 dark:text-white mt-1">{teachers.length}</p>
          </div>
          <div className="p-3 bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 rounded-xl">
            <Users className="w-5 h-5" />
          </div>
        </div>

        <div className="p-4 sm:p-5 rounded-2xl bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border border-gray-100 dark:border-slate-800/80 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-gray-500 dark:text-gray-400">Faol Ustozlar</p>
            <p className="text-2xl font-extrabold text-emerald-600 dark:text-emerald-400 mt-1">{activeCount}</p>
          </div>
          <div className="p-3 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 rounded-xl">
            <CheckCircle2 className="w-5 h-5" />
          </div>
        </div>

        <div className="p-4 sm:p-5 rounded-2xl bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border border-gray-100 dark:border-slate-800/80 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-gray-500 dark:text-gray-400">O'chirilgan / Noaktiv</p>
            <p className="text-2xl font-extrabold text-rose-500 dark:text-rose-400 mt-1">{deletedCount}</p>
          </div>
          <div className="p-3 bg-rose-50 dark:bg-rose-950/50 text-rose-500 dark:text-rose-400 rounded-xl">
            <XCircle className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* 3️⃣ QIDIRUV VA FILTRLASH */}
      <div className="p-4 rounded-2xl bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border border-gray-100 dark:border-slate-800/80 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Ism, telefon yoki email qidirish..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-gray-50 dark:bg-slate-800/60 border border-gray-200 dark:border-slate-700/60 rounded-xl text-sm text-gray-900 dark:text-white placeholder-gray-400 focus:outline-hidden focus:ring-2 focus:ring-indigo-500 transition"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <button
            onClick={() => setFilterStatus("all")}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition ${
              filterStatus === "all"
                ? "bg-indigo-600 text-white shadow-xs"
                : "bg-gray-100 dark:bg-slate-800 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-slate-700"
            }`}
          >
            Barchasi ({teachers.length})
          </button>
          <button
            onClick={() => setFilterStatus("active")}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition ${
              filterStatus === "active"
                ? "bg-emerald-600 text-white shadow-xs"
                : "bg-gray-100 dark:bg-slate-800 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-slate-700"
            }`}
          >
            Faollar ({activeCount})
          </button>
          <button
            onClick={() => setFilterStatus("deleted")}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition ${
              filterStatus === "deleted"
                ? "bg-rose-600 text-white shadow-xs"
                : "bg-gray-100 dark:bg-slate-800 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-slate-700"
            }`}
          >
            O'chirilgan ({deletedCount})
          </button>
        </div>
      </div>

      {/* 4️⃣ JADVAL VA KARTALAR */}
      {filteredTeachers?.length > 0 ? (
        <div className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-md rounded-3xl shadow-sm border border-gray-100 dark:border-slate-800/80 overflow-hidden">
          {/* DESKTOP TABLE */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left text-sm text-gray-600 dark:text-gray-300">
              <thead className="bg-gray-50/90 dark:bg-slate-800/70 text-gray-700 dark:text-gray-200 font-semibold border-b border-gray-100 dark:border-slate-800 uppercase text-[11px] tracking-wider">
                <tr>
                  <th className="px-6 py-4">#</th>
                  <th className="px-6 py-4">O'qituvchi</th>
                  <th className="px-6 py-4">Aloqa</th>
                  <th className="px-6 py-4">Tug‘ilgan sana</th>
                  <th className="px-6 py-4">Holati</th>
                  <th className="px-6 py-4 text-right">Amal</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-slate-800">
                {filteredTeachers.map((t: any, index: number) => (
                  <tr
                    key={t.id}
                    onClick={() => router.push(`/admin-panel/teachers/${t.id}`)}
                    className={`hover:bg-gray-50/70 dark:hover:bg-slate-800/40 transition-colors cursor-pointer group ${
                      t.isDeleted ? "opacity-60 grayscale-[40%]" : ""
                    }`}
                  >
                    <td className="px-6 py-4 whitespace-nowrap text-gray-400 group-hover:text-gray-600 dark:text-gray-300 transition-colors text-xs font-semibold">
                      {(index + 1).toString().padStart(2, "0")}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center gap-3">
                        {t.user?.image ? (
                          <img
                            src={fileService.getImageUrl(t.user.image)}
                            alt={t.user.fullName}
                            className="w-10 h-10 rounded-full object-cover border border-gray-200 dark:border-slate-700 shadow-xs"
                            onError={(e) => {
                              (e.target as HTMLElement).style.display = "none"
                            }}
                          />
                        ) : null}
                        {!t.user?.image && (
                          <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-blue-100 to-indigo-50 dark:from-blue-950 dark:to-indigo-900 flex items-center justify-center text-blue-600 dark:text-blue-300 font-bold border border-blue-100 dark:border-blue-800 shadow-xs">
                            {t.user?.fullName?.charAt(0).toUpperCase() || "?"}
                          </div>
                        )}
                        <div>
                          <p className="font-semibold text-gray-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                            {t.user?.fullName || "-"}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex flex-col text-xs">
                        <span className="text-gray-800 dark:text-gray-200 font-medium">
                          {t.user?.phone || "-"}
                        </span>
                        <span className="text-gray-400">{t.user?.email || "-"}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-gray-500 dark:text-gray-400 text-xs">
                      {t.user?.birthDay
                        ? new Date(t.user.birthDay).toLocaleDateString("uz-UZ")
                        : "-"}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {t.isDeleted ? (
                        <span className="inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-semibold bg-rose-50 text-rose-600 dark:bg-rose-950/40 dark:text-rose-400 border border-rose-100 dark:border-rose-900/40">
                          O‘chirildi
                        </span>
                      ) : (
                        <span className="inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-semibold bg-emerald-50 text-emerald-600 dark:bg-emerald-950/40 dark:text-emerald-400 border border-emerald-100 dark:border-emerald-900/40">
                          Faol
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right">
                      <ChevronRight className="w-4 h-4 text-gray-400 group-hover:text-indigo-600 group-hover:translate-x-1 transition-all inline" />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* MOBILE CARDS */}
          <div className="md:hidden divide-y divide-gray-100 dark:divide-slate-800">
            {filteredTeachers.map((t: any) => (
              <div
                key={t.id}
                onClick={() => router.push(`/admin-panel/teachers/${t.id}`)}
                className={`p-4 active:bg-gray-50 dark:active:bg-slate-800/60 transition-colors cursor-pointer ${
                  t.isDeleted ? "opacity-60" : ""
                }`}
              >
                <div className="flex justify-between items-start mb-3">
                  <div className="flex items-center gap-3">
                    {t.user?.image ? (
                      <img
                        src={fileService.getImageUrl(t.user.image)}
                        alt={t.user.fullName}
                        className="w-12 h-12 rounded-full object-cover border border-gray-200 dark:border-slate-700 shadow-sm"
                        onError={(e) => {
                          (e.target as HTMLElement).style.display = "none"
                        }}
                      />
                    ) : null}
                    {!t.user?.image && (
                      <div className="w-12 h-12 rounded-full bg-gradient-to-tr from-blue-100 to-indigo-50 dark:from-blue-950 dark:to-indigo-900 flex items-center justify-center text-blue-600 dark:text-blue-300 font-bold border border-blue-100 dark:border-blue-800 shadow-sm">
                        {t.user?.fullName?.charAt(0).toUpperCase() || "?"}
                      </div>
                    )}
                    <div>
                      <h3 className="font-semibold text-gray-900 dark:text-white text-base">
                        {t.user?.fullName || "-"}
                      </h3>
                      <p className="text-xs text-gray-500 dark:text-gray-400 font-medium mt-0.5">
                        {t.user?.phone || "-"}
                      </p>
                    </div>
                  </div>
                  <div>
                    {t.isDeleted ? (
                      <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-bold bg-rose-50 text-rose-600 dark:bg-rose-950/40 dark:text-rose-400 uppercase tracking-wide">
                        O‘chirildi
                      </span>
                    ) : (
                      <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-bold bg-emerald-50 text-emerald-600 dark:bg-emerald-950/40 dark:text-emerald-400 uppercase tracking-wide">
                        Faol
                      </span>
                    )}
                  </div>
                </div>
                <div className="flex justify-between items-center text-xs text-gray-500 dark:text-gray-400 bg-gray-50 dark:bg-slate-800/60 p-2.5 rounded-xl border border-gray-100 dark:border-slate-700/50">
                  <span className="truncate max-w-[150px]">{t.user?.email || "Email yo'q"}</span>
                  <span className="font-medium text-gray-600 dark:text-gray-300">
                    {t.user?.birthDay ? new Date(t.user.birthDay).toLocaleDateString("uz-UZ") : "Sana yo'q"}
                  </span>
                </div>
              </div>
            ))}
          </div>

          {/* 5️⃣ TOZA VA MUKAMMAL DARK MODE FOOTER */}
          <div className="px-6 py-4 bg-gray-50/80 dark:bg-slate-800/80 backdrop-blur-md border-t border-gray-100 dark:border-slate-800 text-xs text-gray-600 dark:text-gray-300 flex justify-between items-center">
            <span>
              Jami ko'rsatilmoqda:{" "}
              <strong className="text-gray-900 dark:text-white bg-gray-200 dark:bg-slate-700 px-2 py-0.5 rounded-full ml-1 font-bold">
                {filteredTeachers.length}
              </strong>{" "}
              ta o'qituvchi
            </span>
            <span className="text-gray-400 text-[11px]">
              Umumiy: {teachers.length} ta
            </span>
          </div>
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-16 px-4 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md rounded-3xl border border-gray-100 dark:border-slate-800 border-dashed text-center">
          <div className="w-16 h-16 bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400 rounded-2xl flex items-center justify-center mb-4">
            <Users className="w-8 h-8" />
          </div>
          <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-1">
            O'qituvchilar topilmadi
          </h3>
          <p className="text-sm text-gray-500 dark:text-gray-400 max-w-sm mb-4">
            Qidiruv so'rovi bo'yicha hech qanday natija chiqmadi.
          </p>
          <Button
            onClick={() => {
              setSearchTerm("")
              setFilterStatus("all")
            }}
            variant="outline"
            className="rounded-xl text-xs"
          >
            Filtrni tozalash
          </Button>
        </div>
      )}

      {/* MODAL */}
      {isOpenModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-0">
          <div
            className="absolute inset-0 bg-gray-900/40 backdrop-blur-sm transition-opacity"
            onClick={() => setIsOpenModal(false)}
          />
          <div className="relative z-10 w-full max-w-lg bg-white dark:bg-slate-900/90 backdrop-blur-md rounded-3xl shadow-2xl p-1 overflow-hidden transform transition-all duration-300 scale-100">
            <CreateUser onSuccess={onSuccess} setModal={setIsOpenModal} />
          </div>
        </div>
      )}
    </div>
  )
}

