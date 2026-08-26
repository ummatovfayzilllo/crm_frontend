"use client"

import React, { useState } from "react"
import { Rooms } from "@/features"
import { Room } from "@/types"
import {
  DoorOpen,
  Hash,
  Users,
  X,
  Loader2,
  CheckCircle2,
  AlertCircle,
  Sparkles,
} from "lucide-react"

interface CreateRoomPropsType {
  setModal: React.Dispatch<React.SetStateAction<boolean>> | ((open: boolean) => void)
  setRooms?: React.Dispatch<React.SetStateAction<any>> | ((rooms: any) => void)
  onSuccess?: (newRoom?: any) => void
}

export default function CreateRoom({ setModal, setRooms, onSuccess }: CreateRoomPropsType) {
  const [form, setForm] = useState({
    name: "",
    romNumber: "",
    pleaces: "",
    isOpen: true,
  })

  const [loading, setLoading] = useState(false)
  const [errors, setErrors] = useState<{ [key: string]: string }>({})
  const [generalError, setGeneralError] = useState<string | null>(null)

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target
    setForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }))
    if (errors[name]) {
      setErrors((prev) => {
        const next = { ...prev }
        delete next[name]
        return next
      })
    }
  }

  const validate = () => {
    const newErrors: { [key: string]: string } = {}
    if (!form.name.trim()) {
      newErrors.name = "Xona nomini kiritish majburiy."
    }
    if (!form.romNumber || Number(form.romNumber) <= 0) {
      newErrors.romNumber = "Xona raqami 0 dan katta bo'lishi kerak."
    }
    if (!form.pleaces || Number(form.pleaces) <= 0) {
      newErrors.pleaces = "Sig'im (o'rinlar) soni 0 dan katta bo'lishi kerak."
    }
    return newErrors
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setGeneralError(null)

    const validationErrors = validate()
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors)
      return
    }

    const data = {
      name: form.name.trim(),
      romNumber: Number(form.romNumber),
      pleaces: Number(form.pleaces),
      isOpen: Boolean(form.isOpen),
    }

    setLoading(true)
    try {
      const result = await Rooms.createRoom(data)

      if (onSuccess) {
        onSuccess(result)
      } else if (setRooms) {
        setRooms((prev: any) => {
          if (Array.isArray(prev)) {
            return [
              ...prev,
              {
                ...result,
                groupCount: 0,
                studentCount: 0,
                lessonCount: 0,
              },
            ]
          }
          return prev
        })
      }

      setModal(false)
    } catch (error: any) {
      console.error("Xona yaratishda xatolik:", error)
      setGeneralError(
        error?.response?.data?.message ||
          error?.message ||
          "Xonani yaratishda kutilmagan xatolik yuz berdi. Qayta urinib ko'ring."
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-md animate-in fade-in duration-200"
      onClick={(e) => {
        if (e.target === e.currentTarget) setModal(false)
      }}
    >
      <div className="relative w-full max-w-lg overflow-hidden rounded-3xl bg-white dark:bg-slate-900 border border-gray-100 dark:border-slate-800 p-6 sm:p-8 shadow-2xl backdrop-blur-xl transition-all duration-300">
        {/* Ambient glow decoration */}
        <div className="absolute -top-16 -right-16 w-48 h-48 rounded-full bg-indigo-500/10 dark:bg-indigo-500/5 blur-3xl pointer-events-none" />
        <div className="absolute -bottom-16 -left-16 w-48 h-48 rounded-full bg-blue-500/10 dark:bg-blue-500/5 blur-3xl pointer-events-none" />

        {/* Header */}
        <div className="flex items-start justify-between pb-5 border-b border-gray-100 dark:border-slate-800">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-indigo-50 dark:bg-indigo-950/50 rounded-2xl text-indigo-600 dark:text-indigo-400 shadow-inner">
              <DoorOpen className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
                Yangi xona qo'shish
              </h2>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                O'quv markazi uchun yangi auditoriya yoki dars xonasini kiritish
              </p>
            </div>
          </div>
          <button
            onClick={() => setModal(false)}
            className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 rounded-xl hover:bg-gray-100 dark:hover:bg-slate-800 transition"
            title="Yopish"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* General Error Alert */}
        {generalError && (
          <div className="mt-4 p-3 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800/60 rounded-2xl flex items-center gap-2.5 text-rose-700 dark:text-rose-300 text-xs">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{generalError}</span>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="mt-6 space-y-4 text-sm">
          {/* Xona nomi */}
          <div>
            <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1.5 uppercase tracking-wider">
              Xona nomi <span className="text-rose-500">*</span>
            </label>
            <div className="relative">
              <DoorOpen className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                name="name"
                placeholder="Masalan: Frontend Lab, Katta Zal, A-101"
                value={form.name}
                onChange={handleChange}
                className={`w-full pl-10 pr-4 py-2.5 bg-gray-50 dark:bg-slate-800/50 border rounded-xl text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 transition ${
                  errors.name
                    ? "border-rose-400 focus:ring-rose-500/20"
                    : "border-gray-200 dark:border-slate-700/60 focus:border-indigo-500 focus:ring-indigo-500/20"
                }`}
              />
            </div>
            {errors.name && (
              <p className="mt-1 text-xs text-rose-500 font-medium">{errors.name}</p>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Xona raqami */}
            <div>
              <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1.5 uppercase tracking-wider">
                Xona raqami <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <Hash className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="number"
                  name="romNumber"
                  placeholder="Masalan: 101"
                  value={form.romNumber}
                  onChange={handleChange}
                  min={1}
                  className={`w-full pl-10 pr-4 py-2.5 bg-gray-50 dark:bg-slate-800/50 border rounded-xl text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 transition ${
                    errors.romNumber
                      ? "border-rose-400 focus:ring-rose-500/20"
                      : "border-gray-200 dark:border-slate-700/60 focus:border-indigo-500 focus:ring-indigo-500/20"
                  }`}
                />
              </div>
              {errors.romNumber && (
                <p className="mt-1 text-xs text-rose-500 font-medium">{errors.romNumber}</p>
              )}
            </div>

            {/* Sig'im (o'rinlar soni) */}
            <div>
              <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1.5 uppercase tracking-wider">
                Sig'im (o'rinlar) <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <Users className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="number"
                  name="pleaces"
                  placeholder="Masalan: 24"
                  value={form.pleaces}
                  onChange={handleChange}
                  min={1}
                  className={`w-full pl-10 pr-4 py-2.5 bg-gray-50 dark:bg-slate-800/50 border rounded-xl text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 transition ${
                    errors.pleaces
                      ? "border-rose-400 focus:ring-rose-500/20"
                      : "border-gray-200 dark:border-slate-700/60 focus:border-indigo-500 focus:ring-indigo-500/20"
                  }`}
                />
              </div>
              {errors.pleaces && (
                <p className="mt-1 text-xs text-rose-500 font-medium">{errors.pleaces}</p>
              )}
            </div>
          </div>

          {/* Xona holati (Status Toggle Card) */}
          <div className="pt-2">
            <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-2 uppercase tracking-wider">
              Xona holati
            </label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setForm((prev) => ({ ...prev, isOpen: true }))}
                className={`flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl border font-medium text-xs transition ${
                  form.isOpen
                    ? "bg-emerald-50 dark:bg-emerald-950/40 border-emerald-500 text-emerald-700 dark:text-emerald-300 shadow-xs"
                    : "bg-gray-50 dark:bg-slate-800/40 border-gray-200 dark:border-slate-700 text-gray-500 hover:bg-gray-100 dark:hover:bg-slate-800"
                }`}
              >
                <span
                  className={`w-2 h-2 rounded-full ${
                    form.isOpen ? "bg-emerald-500 animate-pulse" : "bg-gray-400"
                  }`}
                />
                <span>Ochiq (Faol)</span>
              </button>

              <button
                type="button"
                onClick={() => setForm((prev) => ({ ...prev, isOpen: false }))}
                className={`flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl border font-medium text-xs transition ${
                  !form.isOpen
                    ? "bg-rose-50 dark:bg-rose-950/40 border-rose-500 text-rose-700 dark:text-rose-300 shadow-xs"
                    : "bg-gray-50 dark:bg-slate-800/40 border-gray-200 dark:border-slate-700 text-gray-500 hover:bg-gray-100 dark:hover:bg-slate-800"
                }`}
              >
                <span
                  className={`w-2 h-2 rounded-full ${
                    !form.isOpen ? "bg-rose-500" : "bg-gray-400"
                  }`}
                />
                <span>Yopiq (Nofaol)</span>
              </button>
            </div>
          </div>

          {/* Action buttons */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-gray-100 dark:border-slate-800">
            <button
              type="button"
              onClick={() => setModal(false)}
              disabled={loading}
              className="px-5 py-2.5 bg-gray-100 hover:bg-gray-200 dark:bg-slate-800 dark:hover:bg-slate-700/80 text-gray-700 dark:text-gray-300 rounded-xl font-medium text-xs transition"
            >
              Bekor qilish
            </button>

            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center gap-2 px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white rounded-xl font-semibold text-xs shadow-md hover:shadow-lg transition active:scale-98"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Saqlanmoqda...</span>
                </>
              ) : (
                <>
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Xonani saqlash</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
