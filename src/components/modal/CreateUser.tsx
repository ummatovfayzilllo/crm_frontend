"use client"

import React, { useEffect, useState } from "react"
import { Users } from "@/features"
import { useAllFetchedData } from "@/lib/ui.state"
import { User } from "@/types"
import { fileService } from "@/lib/fileService"
import { Eye, EyeOff, UserPlus, X, Loader2, Upload } from "lucide-react"

interface CreateUserProps {
  onSuccess?: (res: User) => void
  setModal: React.Dispatch<React.SetStateAction<boolean>>
}

function CreateUser({ onSuccess, setModal }: CreateUserProps) {
  const { fetchAll } = useAllFetchedData()

  const [showPassword, setShowPassword] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)

  const [form, setForm] = useState({
    email: "",
    password: "",
    firstName: "",
    lastName: "",
    father: "",
    phone: "",
    birthDay: "",
    image: null as File | null,
  })

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, files } = e.target
    if (name === "image" && files && files[0]) {
      const file = files[0]
      setForm((prev) => ({ ...prev, image: file }))
      setPreviewUrl(URL.createObjectURL(file))
    } else {
      setForm((prev) => ({
        ...prev,
        [name]: value,
      }))
    }
  }

  const resetForm = () => {
    setForm({
      email: "",
      password: "",
      firstName: "",
      lastName: "",
      father: "",
      phone: "",
      birthDay: "",
      image: null,
    })
    setPreviewUrl(null)
  }

  useEffect(() => {
    resetForm()
  }, [])

  const createUser = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)
    let uploadedFileName: string | null = null

    try {
      // 1. File Upload Service ga rasmni yuklash
      if (form.image) {
        try {
          uploadedFileName = await fileService.uploadFile(form.image)
        } catch (uploadError: any) {
          console.error("File Service Error:", uploadError)
          alert(uploadError?.message || "Fayl yuklashda xatolik yuz berdi!")
          setIsSubmitting(false)
          return
        }
      }

      // 2. Asosiy JSON ma'lumotlarni CRM Backend ga tayyorlash
      const dto = {
        email: form.email,
        password: form.password,
        firstName: form.firstName,
        lastName: form.lastName,
        father: form.father || undefined,
        phone: form.phone || undefined,
        birthDay: form.birthDay ? new Date(form.birthDay).toISOString() : new Date().toISOString(),
        image: uploadedFileName,
      }

      try {
        const res = await Users.usersApi.create(dto)
        console.log("✅ User created:", res)

        resetForm()
        if (onSuccess) onSuccess(res.user)
        setModal(false)
      } catch (crmError: any) {
        console.error("❌ CRM Xatolik:", crmError)
        // 3. Garbage Collection / Rollback: Agar CRM xato qaytarsa, yuklangan faylni o'chiramiz
        if (uploadedFileName) {
          console.log(`Orphan fayl (${uploadedFileName}) File Service'dan o'chirilmoqda...`)
          await fileService.deleteFile(uploadedFileName)
        }
        alert(crmError?.response?.data?.message || "Foydalanuvchini saqlashda xatolik yuz berdi. Fayl qayta tozalandi.")
      }
    } catch (error: any) {
      console.error("Umumiy Xatolik:", error)
      alert(error?.message || "Xatolik yuz berdi!")
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="w-full max-w-lg bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-gray-100 dark:border-slate-800 overflow-hidden backdrop-blur-md">
      {/* Header */}
      <div className="flex items-center justify-between p-6 border-b border-gray-100 dark:border-slate-800">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 rounded-xl">
            <UserPlus className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-gray-900 dark:text-white">
              Yangi Foydalanuvchi Qo'shish
            </h2>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              Kerakli ma'lumotlarni to'ldiring
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setModal(false)}
          className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 rounded-xl hover:bg-gray-100 dark:hover:bg-slate-800 transition"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Form */}
      <form onSubmit={createUser} className="p-6 space-y-4 max-h-[80vh] overflow-y-auto">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-gray-700 dark:text-gray-300">
              Ism <span className="text-rose-500">*</span>
            </label>
            <input
              name="firstName"
              type="text"
              placeholder="Ism"
              value={form.firstName}
              onChange={handleChange}
              className="w-full px-3.5 py-2.5 bg-gray-50 dark:bg-slate-800/60 border border-gray-200 dark:border-slate-700 rounded-xl text-sm focus:ring-2 focus:ring-blue-500 outline-none text-gray-900 dark:text-white placeholder-gray-400 transition"
              required
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-gray-700 dark:text-gray-300">
              Familiya <span className="text-rose-500">*</span>
            </label>
            <input
              name="lastName"
              type="text"
              placeholder="Familiya"
              value={form.lastName}
              onChange={handleChange}
              className="w-full px-3.5 py-2.5 bg-gray-50 dark:bg-slate-800/60 border border-gray-200 dark:border-slate-700 rounded-xl text-sm focus:ring-2 focus:ring-blue-500 outline-none text-gray-900 dark:text-white placeholder-gray-400 transition"
              required
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-gray-700 dark:text-gray-300">
            Elektron pochta <span className="text-rose-500">*</span>
          </label>
          <input
            name="email"
            type="email"
            placeholder="example@domain.com"
            value={form.email}
            onChange={handleChange}
            className="w-full px-3.5 py-2.5 bg-gray-50 dark:bg-slate-800/60 border border-gray-200 dark:border-slate-700 rounded-xl text-sm focus:ring-2 focus:ring-blue-500 outline-none text-gray-900 dark:text-white placeholder-gray-400 transition"
            required
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-gray-700 dark:text-gray-300">
            Parol <span className="text-rose-500">*</span>
          </label>
          <div className="relative">
            <input
              name="password"
              type={showPassword ? "text" : "password"}
              placeholder="Parol kiriting"
              value={form.password}
              onChange={handleChange}
              className="w-full px-3.5 py-2.5 pr-10 bg-gray-50 dark:bg-slate-800/60 border border-gray-200 dark:border-slate-700 rounded-xl text-sm focus:ring-2 focus:ring-blue-500 outline-none text-gray-900 dark:text-white placeholder-gray-400 transition"
              required
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
            >
              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-gray-700 dark:text-gray-300">
              Otasining ismi (ixtiyoriy)
            </label>
            <input
              name="father"
              type="text"
              placeholder="Otasining ismi"
              value={form.father}
              onChange={handleChange}
              className="w-full px-3.5 py-2.5 bg-gray-50 dark:bg-slate-800/60 border border-gray-200 dark:border-slate-700 rounded-xl text-sm focus:ring-2 focus:ring-blue-500 outline-none text-gray-900 dark:text-white placeholder-gray-400 transition"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-gray-700 dark:text-gray-300">
              Telefon raqam
            </label>
            <input
              name="phone"
              type="text"
              placeholder="+998 90 123 45 67"
              value={form.phone}
              onChange={handleChange}
              className="w-full px-3.5 py-2.5 bg-gray-50 dark:bg-slate-800/60 border border-gray-200 dark:border-slate-700 rounded-xl text-sm focus:ring-2 focus:ring-blue-500 outline-none text-gray-900 dark:text-white placeholder-gray-400 transition"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-gray-700 dark:text-gray-300">
            Tug‘ilgan sana <span className="text-rose-500">*</span>
          </label>
          <input
            name="birthDay"
            type="date"
            value={form.birthDay}
            onChange={handleChange}
            className="w-full px-3.5 py-2.5 bg-gray-50 dark:bg-slate-800/60 border border-gray-200 dark:border-slate-700 rounded-xl text-sm focus:ring-2 focus:ring-blue-500 outline-none text-gray-900 dark:text-white transition"
            required
          />
        </div>

        {/* Avatar upload with preview */}
        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-gray-700 dark:text-gray-300">
            Profil rasmi (ixtiyoriy)
          </label>
          <div className="flex items-center gap-4">
            {previewUrl && (
              <img
                src={previewUrl}
                alt="Tanlangan rasm"
                className="w-12 h-12 rounded-full object-cover border border-gray-200 dark:border-slate-700 shrink-0"
              />
            )}
            <label className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 bg-gray-50 dark:bg-slate-800/60 border border-dashed border-gray-300 dark:border-slate-700 hover:border-blue-500 rounded-xl cursor-pointer text-xs text-gray-600 dark:text-gray-300 transition">
              <Upload className="w-4 h-4 text-blue-500" />
              <span>{form.image ? form.image.name : "Rasm tanlash (PNG, JPG, WEBP)"}</span>
              <input
                name="image"
                type="file"
                accept="image/*"
                onChange={handleChange}
                className="hidden"
              />
            </label>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center justify-end gap-3 pt-4 border-t border-gray-100 dark:border-slate-800">
          <button
            type="button"
            onClick={() => setModal(false)}
            className="px-4 py-2.5 text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-slate-800 rounded-xl transition"
          >
            Bekor qilish
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
            className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold bg-blue-600 hover:bg-blue-700 text-white rounded-xl shadow-md transition disabled:opacity-50"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Yaratilmoqda...</span>
              </>
            ) : (
              <span>Yaratish</span>
            )}
          </button>
        </div>
      </form>
    </div>
  )
}

export default CreateUser
