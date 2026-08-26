"use client"

import React, { useEffect, useState } from "react"
import { Groupes, Staffs, Courses, Rooms } from "@/features"
import { X, Layers, UserCheck, GraduationCap, DoorOpen, Calendar, Plus, Loader2, Sparkles } from "lucide-react"
import { Group } from "@/types"

type CreateGroupProps = {
  setModal: React.Dispatch<React.SetStateAction<boolean>>
  setGroupes: React.Dispatch<React.SetStateAction<Group[]>>
}

function CreateGroup({ setModal, setGroupes }: CreateGroupProps) {
  const [teachers, setTeachers] = useState<any[]>([])
  const [courses, setCourses] = useState<any[]>([])
  const [rooms, setRooms] = useState<any[]>([])
  const [loading, setLoading] = useState(false)
  const [isSubmitted, setIsSubmitted] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  const [form, setForm] = useState({
    name: "",
    teacherId: "",
    courseId: "",
    romId: "",
    startDate: "",
    isStart: true,
    isEnd: false,
  })

  useEffect(() => {
    const fetchData = async () => {
      try {
        const staffRes = await Staffs.getAllStaffs()
        const teacherList = (staffRes?.staffs || []).filter((s: any) => s.role === "TEACHER")
        setTeachers(teacherList)

        const courseRes = await Courses.coursesApi.getAll()
        setCourses(courseRes || [])

        const roomRes = await Rooms.getAllRooms()
        setRooms(roomRes || [])
      } catch (err) {
        console.error("❌ Xatolik ma'lumotlarni yuklashda:", err)
      }
    }
    fetchData()
  }, [])

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const target = e.target as HTMLInputElement | HTMLSelectElement
    const { name, value, type } = target
    const checked = (target as HTMLInputElement).checked
    setForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setErrorMessage(null)

    if (!form.name.trim() || !form.teacherId || !form.courseId || !form.romId || !form.startDate) {
      setErrorMessage("Iltimos, barcha maydonlarni to'ldiring!")
      return
    }

    setLoading(true)
    setIsSubmitted(true)

    const dto = {
      name: form.name.trim(),
      teacherId: form.teacherId,
      courseId: form.courseId,
      romId: form.romId,
      isEnd: form.isEnd,
      isStart: form.isStart,
      startDate: new Date(form.startDate).toISOString(),
    }

    try {
      const res = await Groupes.createGroupe(dto)
      setGroupes((prev) => [...prev, res])
      setTimeout(() => {
        setLoading(false)
        setIsSubmitted(false)
        setModal(false)
      }, 500)
    } catch (err: any) {
      console.error("❌ Xatolik guruh yaratishda:", err)
      setErrorMessage(
        err?.response?.data?.message || err?.message || "Guruh yaratishda xatolik yuz berdi"
      )
      setLoading(false)
      setIsSubmitted(false)
    }
  }

  return (
    <div className="relative bg-white/95 dark:bg-slate-900/95 backdrop-blur-2xl rounded-3xl shadow-2xl border border-gray-100 dark:border-slate-800 p-6 sm:p-8 w-full max-w-xl mx-auto transition-all animate-in fade-in zoom-in-95 duration-200">
      {/* Decorative ambient gradients */}
      <div className="absolute top-0 right-0 -mr-12 -mt-12 w-40 h-40 rounded-full bg-indigo-500/10 dark:bg-indigo-500/5 blur-2xl pointer-events-none" />
      <div className="absolute bottom-0 left-0 -ml-12 -mb-12 w-40 h-40 rounded-full bg-blue-500/10 dark:bg-blue-500/5 blur-2xl pointer-events-none" />

      {/* Header */}
      <div className="flex items-center justify-between pb-5 border-b border-gray-100 dark:border-slate-800 mb-6">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-indigo-50 dark:bg-indigo-950/50 flex items-center justify-center text-indigo-600 dark:text-indigo-400 shadow-inner">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-gray-900 dark:text-gray-100">Yangi guruh yaratish</h2>
            <p className="text-xs text-gray-500 dark:text-gray-400">Guruh ma'lumotlarini kiriting va saqlang</p>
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

      {errorMessage && (
        <div className="mb-5 p-3.5 rounded-xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900/50 text-rose-600 dark:text-rose-400 text-sm flex items-center gap-2">
          <span>⚠️</span>
          <p>{errorMessage}</p>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Guruh nomi */}
        <div>
          <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1.5 uppercase tracking-wider">
            Guruh nomi
          </label>
          <div className="relative">
            <Layers className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              name="name"
              placeholder="Masalan: Frontend React 01"
              value={form.name}
              onChange={handleChange}
              disabled={isSubmitted}
              className="w-full pl-10 pr-4 py-2.5 bg-gray-50 dark:bg-slate-800/80 border border-gray-200 dark:border-slate-700/60 rounded-xl text-sm text-gray-900 dark:text-gray-100 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 transition"
              required
            />
          </div>
        </div>

        {/* Kurs & O'qituvchi */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1.5 uppercase tracking-wider">
              Kurs
            </label>
            <div className="relative">
              <GraduationCap className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <select
                name="courseId"
                value={form.courseId}
                onChange={handleChange}
                disabled={isSubmitted}
                className="w-full pl-10 pr-4 py-2.5 bg-gray-50 dark:bg-slate-800/80 border border-gray-200 dark:border-slate-700/60 rounded-xl text-sm text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 transition"
                required
              >
                <option value="">Kursni tanlang</option>
                {courses.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1.5 uppercase tracking-wider">
              O'qituvchi
            </label>
            <div className="relative">
              <UserCheck className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <select
                name="teacherId"
                value={form.teacherId}
                onChange={handleChange}
                disabled={isSubmitted}
                className="w-full pl-10 pr-4 py-2.5 bg-gray-50 dark:bg-slate-800/80 border border-gray-200 dark:border-slate-700/60 rounded-xl text-sm text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 transition"
                required
              >
                <option value="">O'qituvchini tanlang</option>
                {teachers.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.user?.fullName || `${t.user?.firstName || ""} ${t.user?.lastName || ""}`.trim() || "Nomsiz"}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Xona & Boshlanish sanasi */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1.5 uppercase tracking-wider">
              Xona
            </label>
            <div className="relative">
              <DoorOpen className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <select
                name="romId"
                value={form.romId}
                onChange={handleChange}
                disabled={isSubmitted}
                className="w-full pl-10 pr-4 py-2.5 bg-gray-50 dark:bg-slate-800/80 border border-gray-200 dark:border-slate-700/60 rounded-xl text-sm text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 transition"
                required
              >
                <option value="">Xonani tanlang</option>
                {rooms.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.name} (#{r.romNumber})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1.5 uppercase tracking-wider">
              Boshlanish sanasi va vaqti
            </label>
            <div className="relative">
              <Calendar className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="datetime-local"
                name="startDate"
                value={form.startDate}
                onChange={handleChange}
                disabled={isSubmitted}
                className="w-full pl-10 pr-4 py-2.5 bg-gray-50 dark:bg-slate-800/80 border border-gray-200 dark:border-slate-700/60 rounded-xl text-sm text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 transition"
                required
              />
            </div>
          </div>
        </div>

        {/* Holat variantlari */}
        <div className="p-3.5 bg-gray-50 dark:bg-slate-800/50 border border-gray-100 dark:border-slate-800 rounded-2xl flex items-center justify-between">
          <label className="flex items-center gap-2.5 cursor-pointer text-sm text-gray-700 dark:text-gray-300 font-medium">
            <input
              type="checkbox"
              name="isStart"
              checked={form.isStart}
              onChange={handleChange}
              disabled={isSubmitted}
              className="w-4 h-4 text-indigo-600 rounded focus:ring-indigo-500 cursor-pointer"
            />
            <span>Guruhni faollashtirish (Boshlangan)</span>
          </label>

          <label className="flex items-center gap-2.5 cursor-pointer text-sm text-gray-700 dark:text-gray-300 font-medium">
            <input
              type="checkbox"
              name="isEnd"
              checked={form.isEnd}
              onChange={handleChange}
              disabled={isSubmitted}
              className="w-4 h-4 text-rose-600 rounded focus:ring-rose-500 cursor-pointer"
            />
            <span>Tugatilgan</span>
          </label>
        </div>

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
                <span>Guruhni yaratish</span>
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  )
}

export default CreateGroup
