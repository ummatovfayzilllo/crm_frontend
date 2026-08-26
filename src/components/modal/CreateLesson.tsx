"use client"

import React, { useEffect, useState } from "react"
import { Group, Lesson } from "@/types"
import { Lessons, Staffs } from "@/features"
import { useAllFetchedData } from "@/lib/ui.state"
import { X, Calendar, Clock, UserCheck, BookOpen, Loader2, Sparkles, Plus } from "lucide-react"

interface CreateLessonProps {
  group: Group
  setModal: React.Dispatch<React.SetStateAction<boolean>>
  setLessons: React.Dispatch<React.SetStateAction<Lesson[]>>
}

function CreateLesson({ props }: { props: CreateLessonProps }) {
  const { group, setModal, setLessons } = props

  const [teachers, setTeachers] = useState<any[]>([])
  const [selectedTeacher, setSelectedTeacher] = useState<string>(group.teacherId || "")
  const [date, setDate] = useState("") // YYYY-MM-DD
  const [time, setTime] = useState("09:00") // HH:mm
  const [loading, setLoading] = useState<boolean>(false)
  const [error, setError] = useState<string>("")

  const { teachers: AllTeachers } = useAllFetchedData()

  useEffect(() => {
    const fetchData = async () => {
      try {
        if (AllTeachers && AllTeachers.length > 0) {
          setTeachers(AllTeachers)
          return
        }
        setLoading(true)
        const teachersData = await Staffs.getAllTeachers()
        setTeachers(teachersData || [])
      } catch (err) {
        console.error("Error fetching teachers:", err)
      } finally {
        setLoading(false)
      }
    }
    fetchData()
  }, [AllTeachers])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")

    if (!selectedTeacher || !date || !time) {
      setError("Iltimos, o‘qituvchi, sana va vaqtni tanlang!")
      return
    }

    try {
      setLoading(true)
      const startDate = new Date(`${date}T${time}:00`).toISOString()

      const payload = {
        groupId: group.id,
        startDate,
        teacherId: selectedTeacher,
      }

      const res = await Lessons.createLesson(payload)
      setLessons((prev) => [...prev, res as Lesson])
      setModal(false)
    } catch (err: any) {
      console.error("Error creating lesson:", err)
      const msg =
        err?.response?.data?.message ||
        err?.message ||
        "Dars yaratishda xatolik yuz berdi. Qayta urinib ko'ring."
      setError(msg)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="relative bg-white/95 dark:bg-slate-900/95 backdrop-blur-2xl rounded-3xl shadow-2xl border border-gray-100 dark:border-slate-800 p-6 sm:p-8 w-full max-w-lg mx-auto transition-all animate-in fade-in zoom-in-95 duration-200">
      {/* Ambient background decoration */}
      <div className="absolute top-0 right-0 -mr-12 -mt-12 w-40 h-40 rounded-full bg-violet-500/10 dark:bg-violet-500/5 blur-2xl pointer-events-none" />
      <div className="absolute bottom-0 left-0 -ml-12 -mb-12 w-40 h-40 rounded-full bg-indigo-500/10 dark:bg-indigo-500/5 blur-2xl pointer-events-none" />

      {/* Header */}
      <div className="flex items-center justify-between pb-5 border-b border-gray-100 dark:border-slate-800 mb-6">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-indigo-50 dark:bg-indigo-950/50 flex items-center justify-center text-indigo-600 dark:text-indigo-400 shadow-inner">
            <BookOpen className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-gray-900 dark:text-gray-100">Yangi dars qo'shish</h2>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              Guruh: <span className="font-semibold text-indigo-600 dark:text-indigo-400">{group.name}</span>
            </p>
          </div>
        </div>
        <button
          onClick={() => setModal(false)}
          disabled={loading}
          className="p-2 rounded-xl text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-slate-800 transition"
          aria-label="Yopish"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {error && (
        <div className="mb-5 p-3.5 rounded-xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900/50 text-rose-600 dark:text-rose-400 text-sm flex items-center gap-2">
          <span>⚠️</span>
          <p>{error}</p>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* O'qituvchi */}
        <div>
          <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1.5 uppercase tracking-wider">
            O'qituvchi
          </label>
          <div className="relative">
            <UserCheck className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <select
              value={selectedTeacher}
              onChange={(e) => setSelectedTeacher(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-gray-50 dark:bg-slate-800/80 border border-gray-200 dark:border-slate-700/60 rounded-xl text-sm text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 transition"
              required
            >
              <option value="">O'qituvchini tanlang</option>
              {teachers.map((teacher: any) => (
                <option key={teacher.id} value={teacher.id}>
                  {teacher.user?.fullName || `${teacher.user?.firstName || ""} ${teacher.user?.lastName || ""}`.trim() || "Nomsiz"}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Sana va Vaqt */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1.5 uppercase tracking-wider">
              Dars sanasi
            </label>
            <div className="relative">
              <Calendar className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 bg-gray-50 dark:bg-slate-800/80 border border-gray-200 dark:border-slate-700/60 rounded-xl text-sm text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 transition"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1.5 uppercase tracking-wider">
              Boshlanish vaqti
            </label>
            <div className="relative">
              <Clock className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="time"
                value={time}
                onChange={(e) => setTime(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 bg-gray-50 dark:bg-slate-800/80 border border-gray-200 dark:border-slate-700/60 rounded-xl text-sm text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 transition"
                required
              />
            </div>
          </div>
        </div>

        {date && time && (
          <div className="p-3.5 bg-indigo-50/60 dark:bg-indigo-950/40 border border-indigo-100 dark:border-indigo-900/50 rounded-2xl text-xs text-indigo-900 dark:text-indigo-200 flex items-center justify-between">
            <span className="font-medium">Rejalashtirilgan vaqt:</span>
            <span className="font-bold">
              {new Date(`${date}T${time}:00`).toLocaleDateString("uz-UZ", {
                weekday: "short",
                year: "numeric",
                month: "short",
                day: "numeric",
              })}{" "}
              • {time}
            </span>
          </div>
        )}

        {/* Actions */}
        <div className="flex items-center justify-end gap-3 pt-4 border-t border-gray-100 dark:border-slate-800">
          <button
            type="button"
            onClick={() => setModal(false)}
            disabled={loading}
            className="px-5 py-2.5 text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-slate-800 rounded-xl transition"
          >
            Bekor qilish
          </button>
          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center gap-2 px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold rounded-xl shadow-lg shadow-indigo-600/20 hover:shadow-indigo-600/30 transition active:scale-98 disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Yaratilmoqda...</span>
              </>
            ) : (
              <>
                <Plus className="w-4 h-4" />
                <span>Darsni saqlash</span>
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  )
}

export default CreateLesson
