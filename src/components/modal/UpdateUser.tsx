"use client"

import React, { useEffect, useState } from "react"
import { Users } from "@/features"
import { useAllFetchedData } from "@/lib/ui.state"
import { User } from "@/types"
import { fileService } from "@/lib/fileService"
import {
  Eye,
  EyeOff,
  Edit3,
  X,
  Loader2,
  Upload,
  User as UserIcon,
  Mail,
  Phone,
  Calendar,
  Lock,
  Shield,
} from "lucide-react"

interface UpdateUserProps {
  defaultUser: User
  onSuccess?: (res: User) => void
  setModal: React.Dispatch<React.SetStateAction<boolean>> | ((open: boolean) => void)
}

function UpdateUser({ defaultUser, onSuccess, setModal }: UpdateUserProps) {
  const { fetchAll } = useAllFetchedData()

  const [showPassword, setShowPassword] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const [imageFile, setImageFile] = useState<File | null>(null)

  const [defaultFirstName, ...restNames] = (defaultUser.fullName || "").split(" ")
  const defaultLastName = restNames.join(" ")

  const [form, setForm] = useState({
    email: defaultUser.email || "",
    password: "", // do not populate password
    firstName: defaultUser.firstName || defaultFirstName || "",
    lastName: defaultUser.lastName || defaultLastName || "",
    father: defaultUser.father || "",
    phone: defaultUser.phone || "",
    birthDay: defaultUser.birthDay
      ? new Date(defaultUser.birthDay).toISOString().split("T")[0]
      : "",
  })

  const resetForm = () => {
    const [dFirst, ...dRest] = (defaultUser.fullName || "").split(" ")
    const dLast = dRest.join(" ")

    setForm({
      email: defaultUser.email || "",
      password: "",
      firstName: defaultUser.firstName || dFirst || "",
      lastName: defaultUser.lastName || dLast || "",
      father: defaultUser.father || "",
      phone: defaultUser.phone || "",
      birthDay: defaultUser.birthDay
        ? new Date(defaultUser.birthDay).toISOString().split("T")[0]
        : "",
    })
    setImageFile(null)
    setPreviewUrl(null)
  }

  useEffect(() => {
    resetForm()
  }, [defaultUser])

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, files } = e.target
    if (name === "image" && files && files[0]) {
      const file = files[0]
      setImageFile(file)
      setPreviewUrl(URL.createObjectURL(file))
    } else {
      setForm((prev) => ({
        ...prev,
        [name]: value,
      }))
    }
  }

  const handleClose = () => {
    if (!isSubmitting) {
      setModal(false)
    }
  }

  const updateUser = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)
    let uploadedFileName: string | null = null

    try {
      // 1. File Upload Service ga rasmni yuklash (agar yangi rasm tanlangan bo'lsa)
      if (imageFile) {
        try {
          uploadedFileName = await fileService.uploadFile(imageFile)
        } catch (uploadError: any) {
          console.error("File Service Error:", uploadError)
          alert(uploadError?.message || "Fayl yuklashda xatolik yuz berdi!")
          setIsSubmitting(false)
          return
        }
      }

      // 2. Asosiy JSON ma'lumotlarni CRM Backend ga tayyorlash
      const dto: Record<string, any> = {
        email: form.email.trim(),
        firstName: form.firstName.trim(),
        lastName: form.lastName.trim(),
      }
      if (form.father.trim()) dto.father = form.father.trim()
      if (form.phone.trim()) dto.phone = form.phone.trim()
      if (form.birthDay) {
        dto.birthDay = new Date(form.birthDay).toISOString()
      }
      if (form.password.trim()) {
        dto.password = form.password.trim()
      }
      if (uploadedFileName) {
        dto.image = uploadedFileName
      }

      try {
        // Axios interceptor orqali token avtomatik qo'shiladi
        const res = await Users.usersApi.update(defaultUser.id, dto)
        console.log("✅ User updated:", res)

        // Replacement GC: agar yangi rasm yuklangan bo'lsa va defaultUser'da eski rasm bo'lsa, eskisini o'chiramiz
        if (
          uploadedFileName &&
          defaultUser.image &&
          defaultUser.image !== uploadedFileName
        ) {
          fileService.deleteFile(defaultUser.image).catch(console.error)
        }

        resetForm()
        if (onSuccess) onSuccess(res.user)
        setModal(false)
      } catch (crmError: any) {
        console.error("❌ CRM Xatolik:", crmError)
        // 3. Garbage Collection / Rollback: Agar CRM xato qaytarsa, yangi yuklangan faylni o'chiramiz
        if (uploadedFileName) {
          console.log(`Orphan fayl (${uploadedFileName}) File Service'dan o'chirilmoqda...`)
          await fileService.deleteFile(uploadedFileName)
        }
        alert(
          crmError?.response?.data?.message ||
            crmError?.message ||
            "Saqlashda xatolik yuz berdi, yuklangan fayl qayta tozalandi!"
        )
      }
    } catch (error: any) {
      console.error("Umumiy Xatolik:", error)
      alert(error?.message || "Xatolik yuz berdi!")
    } finally {
      setIsSubmitting(false)
    }
  }

  // Current display image URL
  const currentAvatarUrl =
    previewUrl ||
    (defaultUser.image ? fileService.getImageUrl(defaultUser.image) : null)

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200"
      onClick={(e) => {
        if (e.target === e.currentTarget) handleClose()
      }}
    >
      <div className="relative w-full max-w-lg bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-gray-100 dark:border-slate-800 backdrop-blur-md overflow-hidden flex flex-col max-h-[90vh] transition-all">
        {/* Ambient background glow decoration */}
        <div className="absolute top-0 right-0 -mr-16 -mt-16 w-48 h-48 rounded-full bg-indigo-500/10 dark:bg-indigo-500/5 blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 -ml-16 -mb-16 w-48 h-48 rounded-full bg-blue-500/10 dark:bg-blue-500/5 blur-3xl pointer-events-none" />

        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-100 dark:border-slate-800 bg-gray-50/50 dark:bg-slate-800/40 backdrop-blur-sm shrink-0">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400 rounded-xl border border-indigo-100 dark:border-indigo-900/50">
              <Edit3 className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-gray-900 dark:text-white">
                Foydalanuvchini Tahrirlash
              </h2>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                Profil ma'lumotlarini yangilang va saqlang
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleClose}
            disabled={isSubmitting}
            className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 rounded-xl hover:bg-gray-100 dark:hover:bg-slate-800 transition disabled:opacity-50"
            title="Yopish"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={updateUser} className="p-6 space-y-4 overflow-y-auto flex-1">
          {/* Avatar preview and file select */}
          <div className="space-y-1.5 pb-2">
            <label className="text-xs font-semibold text-gray-700 dark:text-gray-300">
              Profil rasmi
            </label>
            <div className="flex items-center gap-4">
              <div className="relative group shrink-0">
                <div className="w-14 h-14 rounded-full overflow-hidden border-2 border-indigo-500/30 dark:border-indigo-400/20 bg-gray-100 dark:bg-slate-800 flex items-center justify-center">
                  {currentAvatarUrl ? (
                    <img
                      src={currentAvatarUrl}
                      alt="Avatar"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <UserIcon className="w-6 h-6 text-gray-400" />
                  )}
                </div>
              </div>

              <label className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 bg-gray-50 dark:bg-slate-800/60 border border-dashed border-gray-300 dark:border-slate-700 hover:border-indigo-500 rounded-xl cursor-pointer text-xs text-gray-600 dark:text-gray-300 transition">
                <Upload className="w-4 h-4 text-indigo-500" />
                <span className="truncate">
                  {imageFile ? imageFile.name : "Yangi rasm tanlash (PNG, JPG, WEBP)"}
                </span>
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

          {/* First name & Last name */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-gray-700 dark:text-gray-300">
                Ism <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <UserIcon className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  name="firstName"
                  type="text"
                  placeholder="Ism"
                  value={form.firstName}
                  onChange={handleChange}
                  className="w-full pl-10 pr-3.5 py-2.5 bg-gray-50 dark:bg-slate-800/60 border border-gray-200 dark:border-slate-700 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 outline-none text-gray-900 dark:text-white placeholder-gray-400 transition"
                  required
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-gray-700 dark:text-gray-300">
                Familiya <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <UserIcon className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  name="lastName"
                  type="text"
                  placeholder="Familiya"
                  value={form.lastName}
                  onChange={handleChange}
                  className="w-full pl-10 pr-3.5 py-2.5 bg-gray-50 dark:bg-slate-800/60 border border-gray-200 dark:border-slate-700 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 outline-none text-gray-900 dark:text-white placeholder-gray-400 transition"
                  required
                />
              </div>
            </div>
          </div>

          {/* Email */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-gray-700 dark:text-gray-300">
              Elektron pochta <span className="text-rose-500">*</span>
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                name="email"
                type="email"
                placeholder="example@domain.com"
                value={form.email}
                onChange={handleChange}
                className="w-full pl-10 pr-3.5 py-2.5 bg-gray-50 dark:bg-slate-800/60 border border-gray-200 dark:border-slate-700 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 outline-none text-gray-900 dark:text-white placeholder-gray-400 transition"
                required
              />
            </div>
          </div>

          {/* Password (optional) */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-gray-700 dark:text-gray-300">
              Yangi parol <span className="text-xs font-normal text-gray-400">(ixtiyoriy)</span>
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                name="password"
                type={showPassword ? "text" : "password"}
                placeholder="O'zgartirmaslik uchun bo'sh qoldiring"
                value={form.password}
                onChange={handleChange}
                className="w-full pl-10 pr-10 py-2.5 bg-gray-50 dark:bg-slate-800/60 border border-gray-200 dark:border-slate-700 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 outline-none text-gray-900 dark:text-white placeholder-gray-400 transition"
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

          {/* Father & Phone */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-gray-700 dark:text-gray-300">
                Otasining ismi <span className="text-xs font-normal text-gray-400">(ixtiyoriy)</span>
              </label>
              <div className="relative">
                <Shield className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  name="father"
                  type="text"
                  placeholder="Otasining ismi"
                  value={form.father}
                  onChange={handleChange}
                  className="w-full pl-10 pr-3.5 py-2.5 bg-gray-50 dark:bg-slate-800/60 border border-gray-200 dark:border-slate-700 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 outline-none text-gray-900 dark:text-white placeholder-gray-400 transition"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-gray-700 dark:text-gray-300">
                Telefon raqam <span className="text-xs font-normal text-gray-400">(ixtiyoriy)</span>
              </label>
              <div className="relative">
                <Phone className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  name="phone"
                  type="text"
                  placeholder="+998 90 123 45 67"
                  value={form.phone}
                  onChange={handleChange}
                  className="w-full pl-10 pr-3.5 py-2.5 bg-gray-50 dark:bg-slate-800/60 border border-gray-200 dark:border-slate-700 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 outline-none text-gray-900 dark:text-white placeholder-gray-400 transition"
                />
              </div>
            </div>
          </div>

          {/* Birthday */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-gray-700 dark:text-gray-300">
              Tug‘ilgan sana
            </label>
            <div className="relative">
              <Calendar className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                name="birthDay"
                type="date"
                value={form.birthDay}
                onChange={handleChange}
                className="w-full pl-10 pr-3.5 py-2.5 bg-gray-50 dark:bg-slate-800/60 border border-gray-200 dark:border-slate-700 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 outline-none text-gray-900 dark:text-white transition"
              />
            </div>
          </div>

          {/* Action buttons */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-gray-100 dark:border-slate-800">
            <button
              type="button"
              onClick={handleClose}
              disabled={isSubmitting}
              className="px-4 py-2.5 text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-slate-800 rounded-xl transition disabled:opacity-50"
            >
              Bekor qilish
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl shadow-md transition disabled:opacity-50 cursor-pointer"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Saqlanmoqda...</span>
                </>
              ) : (
                <span>Saqlash</span>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default UpdateUser

