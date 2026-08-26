"use client"

import React, { useEffect, useState, useRef } from "react"
import { Courses } from "@/features"
import { Course } from "@/types"
import { fileService } from "@/lib/fileService"
import {
  X,
  Upload,
  Check,
  AlertCircle,
  Loader2,
  BookOpen,
  Calendar,
  Clock,
  Trash2,
  Edit3,
} from "lucide-react"

const weekDaysList = [
  { id: 1, name: "Dushanba", short: "Dush" },
  { id: 2, name: "Seshanba", short: "Sesh" },
  { id: 3, name: "Chorshanba", short: "Chor" },
  { id: 4, name: "Payshanba", short: "Pay" },
  { id: 5, name: "Juma", short: "Jum" },
  { id: 6, name: "Shanba", short: "Shan" },
  { id: 0, name: "Yakshanba", short: "Yak" },
]

type CourseUpdateModalProps = {
  open: boolean
  setOpen: React.Dispatch<React.SetStateAction<boolean>>
  course: Course
  onUpdated: (updatedCourse: Course) => void
}

export default function CourseUpdateModal({
  open,
  setOpen,
  course,
  onUpdated,
}: CourseUpdateModalProps) {
  const [form, setForm] = useState({
    name: "",
    price: "",
    durationMont: "",
    durationMinut: "",
    weekDays: [] as number[],
    published: false,
  })

  const [imageFile, setImageFile] = useState<File | null>(null)
  const [imagePreview, setImagePreview] = useState<string | null>(null)
  const [currentImageUrl, setCurrentImageUrl] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [uploadStatus, setUploadStatus] = useState<string | null>(null)
  const [errors, setErrors] = useState<{ [key: string]: string }>({})

  const fileInputRef = useRef<HTMLInputElement>(null)

  // Populate form with existing course data
  useEffect(() => {
    if (course && open) {
      setForm({
        name: course.name || "",
        price: course.price?.toString() || "",
        durationMont: course.durationMont?.toString() || "",
        durationMinut: course.durationMinut?.toString() || "",
        weekDays:
          Array.isArray(course.weekDays) && typeof course.weekDays[0] === "number"
            ? (course.weekDays as number[])
            : [1, 3, 5],
        published: Boolean(course.published),
      })
      setImageFile(null)
      setImagePreview(null)
      setCurrentImageUrl(course.image ? fileService.getImageUrl(course.image) : null)
      setErrors({})
    }
  }, [course, open])

  // Handle local image preview
  useEffect(() => {
    if (!imageFile) {
      setImagePreview(null)
      return
    }
    const objectUrl = URL.createObjectURL(imageFile)
    setImagePreview(objectUrl)

    return () => {
      URL.revokeObjectURL(objectUrl)
    }
  }, [imageFile])

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value, type } = e.target
    const checked = (e.target as HTMLInputElement).checked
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

  const toggleDay = (id: number) => {
    setForm((prev) => {
      const exists = prev.weekDays.includes(id)
      const updatedDays = exists
        ? prev.weekDays.filter((d) => d !== id)
        : [...prev.weekDays, id]
      return {
        ...prev,
        weekDays: updatedDays,
      }
    })

    if (errors.weekDays) {
      setErrors((prev) => {
        const next = { ...prev }
        delete next.weekDays
        return next
      })
    }
  }

  const handleSelectPredefinedDays = (type: "odd" | "even" | "all") => {
    if (type === "odd") {
      setForm((prev) => ({ ...prev, weekDays: [1, 3, 5] }))
    } else if (type === "even") {
      setForm((prev) => ({ ...prev, weekDays: [2, 4, 6] }))
    } else if (type === "all") {
      setForm((prev) => ({ ...prev, weekDays: [1, 2, 3, 4, 5, 6] }))
    }
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      setImageFile(file)
    }
  }

  const handleRemoveNewImage = () => {
    setImageFile(null)
    setImagePreview(null)
    if (fileInputRef.current) {
      fileInputRef.current.value = ""
    }
  }

  const validateForm = () => {
    const newErrors: { [key: string]: string } = {}

    if (!form.name.trim()) {
      newErrors.name = "Kurs nomini kiriting"
    }

    if (!form.price || isNaN(+form.price) || +form.price <= 0) {
      newErrors.price = "Kurs narxini to'g'ri kiriting"
    }

    if (!form.durationMont || isNaN(+form.durationMont) || +form.durationMont <= 0) {
      newErrors.durationMont = "Kurs davomiyligini (oy) kiriting"
    }

    if (!form.durationMinut || isNaN(+form.durationMinut) || +form.durationMinut <= 0) {
      newErrors.durationMinut = "Dars davomiyligini (minut) kiriting"
    }

    if (form.weekDays.length === 0) {
      newErrors.weekDays = "Kamida bitta hafta kunini tanlang"
    }

    return newErrors
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setErrors({})

    const validationErrors = validateForm()
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors)
      return
    }

    setLoading(true)
    let newUploadedFileName: string | null = null

    try {
      // 1. Agar yangi rasm tanlangan bo'lsa, avval Telegram DB Sync FileService ga yuklaymiz
      if (imageFile) {
        setUploadStatus("Yangi rasm serverga yuklanmoqda...")
        newUploadedFileName = await fileService.uploadFile(imageFile)
      }

      // 2. Kurs yangilanishi uchun DTO
      setUploadStatus("Kurs ma'lumotlari yangilanmoqda...")
      const finalImageName =
        newUploadedFileName !== null ? newUploadedFileName : course.image || ""

      const dto = {
        name: form.name.trim(),
        price: Number(form.price),
        durationMont: Number(form.durationMont),
        monthlyDuration: Number(form.durationMont),
        durationMinut: Number(form.durationMinut),
        lessonDuration: Number(form.durationMinut),
        weekDays: form.weekDays,
        lessonInWeek: form.weekDays.length,
        published: form.published,
        image: finalImageName,
      }

      const res = await Courses.coursesApi.update(course.id, dto)

      // 3. Replacement GC: Agar yangi rasm yuklangan bo'lsa va eski rasm mavjud bo'lib yangisidan farq qilsa, eski faylni tozalaymiz
      if (
        newUploadedFileName &&
        course.image &&
        course.image.trim() !== "" &&
        course.image !== newUploadedFileName
      ) {
        console.log("Replacement GC: Eski kurs rasmini tozalash...", course.image)
        fileService.deleteFile(course.image).catch((delErr) => {
          console.error("Eski faylni o'chirishda xatolik:", delErr)
        })
      }

      if (res && res.course) {
        onUpdated(res.course)
      }

      setOpen(false)
    } catch (err: any) {
      console.error("Kursni yangilashda xatolik:", err)

      // 4. GC Rollback: Agar yangi rasm yuklangan bo'lsa-yu, lekin kursni yangilashda xatolik yuz bersa, yangi yuklangan rasmni o'chiramiz
      if (newUploadedFileName) {
        console.warn("GC Rollback: Yangi yuklangan rasmni o'chirish...", newUploadedFileName)
        try {
          await fileService.deleteFile(newUploadedFileName)
        } catch (delError) {
          console.error("Rollback yangi faylni o'chirishda xatolik:", delError)
        }
      }

      const errorMessage =
        err?.response?.data?.message ||
        err?.message ||
        "Kursni yangilashda xatolik yuz berdi. Iltimos qayta urinib ko'ring."
      alert("❌ " + errorMessage)
    } finally {
      setLoading(false)
      setUploadStatus(null)
    }
  }

  if (!open) return null

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-md overflow-y-auto animate-fade-in"
      onClick={(e) => {
        if (e.target === e.currentTarget && !loading) {
          setOpen(false)
        }
      }}
    >
      <div className="relative w-full max-w-2xl bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl border border-gray-100 dark:border-slate-800 rounded-3xl shadow-2xl overflow-hidden my-8 flex flex-col max-h-[90vh]">
        {/* Ambient glow decoration */}
        <div className="absolute -top-24 -right-24 w-56 h-56 bg-indigo-500/10 dark:bg-indigo-500/20 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -left-24 w-56 h-56 bg-emerald-500/10 dark:bg-emerald-500/20 rounded-full blur-3xl pointer-events-none" />

        {/* Modal Header */}
        <div className="relative flex items-center justify-between px-6 py-5 border-b border-gray-100 dark:border-slate-800 bg-gray-50/50 dark:bg-slate-800/40 backdrop-blur-sm">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-indigo-50 dark:bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 rounded-2xl border border-indigo-100 dark:border-indigo-500/20">
              <Edit3 size={22} />
            </div>
            <div>
              <h2 className="text-xl font-bold text-gray-900 dark:text-gray-100 tracking-tight">
                Kursni Tahrirlash
              </h2>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                Kurs ma'lumotlarini va sozlamalarini yangilang
              </p>
            </div>
          </div>
          <button
            onClick={() => !loading && setOpen(false)}
            disabled={loading}
            className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-slate-800 rounded-full transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        {/* Modal Body */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-5">
          {/* Image Upload Box */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-gray-600 dark:text-gray-300 mb-2">
              Kurs Rasmi / Banneri
            </label>
            <input
              type="file"
              ref={fileInputRef}
              accept="image/*"
              onChange={handleFileChange}
              className="hidden"
            />

            {imagePreview || currentImageUrl ? (
              <div className="relative group rounded-2xl overflow-hidden border border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-800/50 h-44 flex items-center justify-center">
                <img
                  src={imagePreview || currentImageUrl!}
                  alt="Kurs rasmi"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="px-3.5 py-2 bg-white/90 dark:bg-slate-900/90 text-gray-800 dark:text-gray-100 text-xs font-medium rounded-xl shadow backdrop-blur-sm hover:bg-white flex items-center gap-1.5"
                  >
                    <Upload size={14} />
                    {imagePreview ? "Boshqa rasm tanlash" : "Yangi rasm yuklash"}
                  </button>
                  {imagePreview && (
                    <button
                      type="button"
                      onClick={handleRemoveNewImage}
                      className="p-2 bg-red-500/90 hover:bg-red-600 text-white rounded-xl shadow backdrop-blur-sm"
                      title="Bekor qilish"
                    >
                      <Trash2 size={16} />
                    </button>
                  )}
                </div>
              </div>
            ) : (
              <div
                onClick={() => fileInputRef.current?.click()}
                className="border-2 border-dashed border-gray-200 dark:border-slate-700 hover:border-indigo-500 dark:hover:border-indigo-400 rounded-2xl p-6 text-center cursor-pointer bg-gray-50/50 dark:bg-slate-800/30 transition-all group"
              >
                <div className="w-12 h-12 mx-auto mb-2 rounded-2xl bg-indigo-50 dark:bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 flex items-center justify-center group-hover:scale-110 transition-transform">
                  <Upload size={22} />
                </div>
                <p className="text-sm font-semibold text-gray-800 dark:text-gray-200">
                  Yangi rasm yuklash uchun bosing
                </p>
                <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">
                  PNG, JPG, WEBP formatlari qo'llab-quvvatlanadi
                </p>
              </div>
            )}
          </div>

          {/* Kurs Nomi */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-gray-600 dark:text-gray-300 mb-1.5">
              Kurs Nomi <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <input
                type="text"
                name="name"
                value={form.name}
                onChange={handleChange}
                placeholder="Masalan: Fullstack Web Dasturlash"
                className={`w-full px-4 py-3 bg-gray-50/80 dark:bg-slate-800/60 border rounded-2xl text-gray-900 dark:text-gray-100 placeholder-gray-400 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500 transition-all ${
                  errors.name ? "border-red-500" : "border-gray-200 dark:border-slate-700"
                }`}
              />
            </div>
            {errors.name && (
              <p className="flex items-center gap-1 text-xs text-red-500 mt-1.5">
                <AlertCircle size={13} />
                {errors.name}
              </p>
            )}
          </div>

          {/* 2-Column Grid: Narxi & Davomiyligi */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Narxi */}
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-gray-600 dark:text-gray-300 mb-1.5">
                Oylik Narxi (so'm) <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <input
                  type="number"
                  name="price"
                  value={form.price}
                  onChange={handleChange}
                  placeholder="800000"
                  min="0"
                  className={`w-full pl-4 pr-12 py-3 bg-gray-50/80 dark:bg-slate-800/60 border rounded-2xl text-gray-900 dark:text-gray-100 placeholder-gray-400 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500 transition-all ${
                    errors.price ? "border-red-500" : "border-gray-200 dark:border-slate-700"
                  }`}
                />
                <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-xs font-semibold text-gray-400">
                  UZS
                </span>
              </div>
              {errors.price && (
                <p className="flex items-center gap-1 text-xs text-red-500 mt-1.5">
                  <AlertCircle size={13} />
                  {errors.price}
                </p>
              )}
            </div>

            {/* Kurs davomiyligi (oy) */}
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-gray-600 dark:text-gray-300 mb-1.5">
                Davomiyligi (oy) <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <input
                  type="number"
                  name="durationMont"
                  value={form.durationMont}
                  onChange={handleChange}
                  placeholder="4"
                  min="1"
                  className={`w-full pl-4 pr-10 py-3 bg-gray-50/80 dark:bg-slate-800/60 border rounded-2xl text-gray-900 dark:text-gray-100 placeholder-gray-400 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500 transition-all ${
                    errors.durationMont ? "border-red-500" : "border-gray-200 dark:border-slate-700"
                  }`}
                />
                <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-xs font-semibold text-gray-400">
                  oy
                </span>
              </div>
              {errors.durationMont && (
                <p className="flex items-center gap-1 text-xs text-red-500 mt-1.5">
                  <AlertCircle size={13} />
                  {errors.durationMont}
                </p>
              )}
            </div>
          </div>

          {/* Dars davomiyligi (minut) */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-gray-600 dark:text-gray-300 mb-1.5">
              Har bir dars davomiyligi (daqiqa) <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <input
                type="number"
                name="durationMinut"
                value={form.durationMinut}
                onChange={handleChange}
                placeholder="90"
                step="5"
                min="10"
                className={`w-full pl-4 pr-16 py-3 bg-gray-50/80 dark:bg-slate-800/60 border rounded-2xl text-gray-900 dark:text-gray-100 placeholder-gray-400 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500 transition-all ${
                  errors.durationMinut ? "border-red-500" : "border-gray-200 dark:border-slate-700"
                }`}
              />
              <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-xs font-semibold text-gray-400">
                daqiqa
              </span>
            </div>
            {errors.durationMinut && (
              <p className="flex items-center gap-1 text-xs text-red-500 mt-1.5">
                <AlertCircle size={13} />
                {errors.durationMinut}
              </p>
            )}
          </div>

          {/* Hafta Kunlari */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="block text-xs font-semibold uppercase tracking-wider text-gray-600 dark:text-gray-300">
                Dars Kunlari (Haftada {form.weekDays.length} kun) <span className="text-red-500">*</span>
              </label>
              <div className="flex gap-1.5 text-xs">
                <button
                  type="button"
                  onClick={() => handleSelectPredefinedDays("odd")}
                  className="px-2 py-0.5 rounded-lg bg-gray-100 dark:bg-slate-800 text-gray-600 dark:text-gray-300 hover:bg-indigo-50 hover:text-indigo-600 transition"
                >
                  Toq
                </button>
                <button
                  type="button"
                  onClick={() => handleSelectPredefinedDays("even")}
                  className="px-2 py-0.5 rounded-lg bg-gray-100 dark:bg-slate-800 text-gray-600 dark:text-gray-300 hover:bg-indigo-50 hover:text-indigo-600 transition"
                >
                  Juft
                </button>
                <button
                  type="button"
                  onClick={() => handleSelectPredefinedDays("all")}
                  className="px-2 py-0.5 rounded-lg bg-gray-100 dark:bg-slate-800 text-gray-600 dark:text-gray-300 hover:bg-indigo-50 hover:text-indigo-600 transition"
                >
                  Har kuni
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {weekDaysList.map((day) => {
                const isSelected = form.weekDays.includes(day.id)
                return (
                  <button
                    key={day.id}
                    type="button"
                    onClick={() => toggleDay(day.id)}
                    className={`flex items-center justify-between px-3.5 py-2.5 rounded-2xl border text-xs font-semibold transition-all ${
                      isSelected
                        ? "bg-indigo-600 text-white border-indigo-600 shadow-sm shadow-indigo-200 dark:shadow-none"
                        : "bg-gray-50/80 dark:bg-slate-800/60 border-gray-200 dark:border-slate-700 text-gray-700 dark:text-gray-300 hover:border-indigo-300 dark:hover:border-slate-600"
                    }`}
                  >
                    <span>{day.name}</span>
                    {isSelected && <Check size={14} className="stroke-[3]" />}
                  </button>
                )
              })}
            </div>
            {errors.weekDays && (
              <p className="flex items-center gap-1 text-xs text-red-500 mt-1.5">
                <AlertCircle size={13} />
                {errors.weekDays}
              </p>
            )}
          </div>

          {/* Published Toggle */}
          <div className="flex items-center justify-between p-4 rounded-2xl bg-gray-50/80 dark:bg-slate-800/50 border border-gray-200 dark:border-slate-700">
            <div>
              <p className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                Kursni e'lon qilish (Faol)
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                Kurs saytda va guruhlar ro'yxatida faol sifatida ko'rsatiladi
              </p>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                name="published"
                checked={form.published}
                onChange={handleChange}
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer dark:bg-slate-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-600"></div>
            </label>
          </div>
        </form>

        {/* Modal Footer */}
        <div className="relative flex items-center justify-end gap-3 px-6 py-4 border-t border-gray-100 dark:border-slate-800 bg-gray-50/50 dark:bg-slate-800/40 backdrop-blur-sm">
          {uploadStatus && (
            <span className="mr-auto text-xs text-indigo-600 dark:text-indigo-400 font-medium flex items-center gap-1.5 animate-pulse">
              <Loader2 size={14} className="animate-spin" />
              {uploadStatus}
            </span>
          )}
          <button
            type="button"
            disabled={loading}
            onClick={() => setOpen(false)}
            className="px-5 py-2.5 rounded-2xl border border-gray-200 dark:border-slate-700 text-sm font-semibold text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-slate-800 transition-colors"
          >
            Bekor qilish
          </button>
          <button
            type="button"
            disabled={loading}
            onClick={handleSubmit}
            className="flex items-center justify-center gap-2 px-6 py-2.5 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold shadow-lg shadow-indigo-500/25 transition-all disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {loading ? (
              <>
                <Loader2 size={16} className="animate-spin" />
                <span>Saqlanmoqda...</span>
              </>
            ) : (
              <span>Saqlash</span>
            )}
          </button>
        </div>
      </div>
    </div>
  )
}
