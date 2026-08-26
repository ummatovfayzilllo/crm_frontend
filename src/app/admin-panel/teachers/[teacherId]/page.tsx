"use client"

import React, { useMemo, useState, useRef, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { useAllFetchedData } from '@/lib/ui.state'
import { Staff, Group, Lesson } from '@/types'
import api from '@/lib/axios'
import { fileService } from '@/lib/fileService'
import {
  ArrowLeft,
  Camera,
  Upload,
  Mail,
  Phone,
  Calendar,
  Hash,
  Copy,
  Check,
  GraduationCap,
  User,
  Users as UsersIcon,
  BookOpen,
  Clock,
  Layers,
  Loader2,
  AlertCircle,
  ExternalLink,
  ChevronRight,
  ShieldCheck,
  Sparkles,
  Eye,
  EyeOff,
  X,
  Edit3,
} from 'lucide-react'

interface TeacherParamType {
  params: Promise<{ teacherId: string }>
}

function TeacherPage({ params }: TeacherParamType) {
  const { teacherId } = React.use(params)
  const router = useRouter()
  const fileInputRef = useRef<HTMLInputElement>(null)

  // Global Zustand store
  const { teachers, groupes, lessons, loading, error, fetchAll, setTeachers } =
    useAllFetchedData()

  // Local state
  const [isEditModal, setIsEditModal] = useState<boolean>(false)
  const [isUploading, setIsUploading] = useState<boolean>(false)
  const [previewImage, setPreviewImage] = useState<string | null>(null)
  const [imageError, setImageError] = useState<boolean>(false)
  const [isDragging, setIsDragging] = useState<boolean>(false)
  const [copiedField, setCopiedField] = useState<string | null>(null)

  // Edit modal state
  const [editForm, setEditForm] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    birthDay: '',
    password: '',
  })
  const [showPassword, setShowPassword] = useState<boolean>(false)
  const [isSubmittingEdit, setIsSubmittingEdit] = useState<boolean>(false)

  // Auto-fetch if store is empty on direct URL navigation
  useEffect(() => {
    if ((!teachers || teachers.length === 0) && !loading) {
      fetchAll()
    }
  }, [teachers, loading, fetchAll])

  // Find target teacher
  const teacher: Staff | null = useMemo(() => {
    return teachers && teachers.length > 0
      ? teachers.find((t) => t.id === teacherId) || null
      : null
  }, [teachers, teacherId])

  // Populate edit form when teacher loads
  useEffect(() => {
    if (teacher?.user) {
      setEditForm({
        firstName: teacher.user.firstName || '',
        lastName: teacher.user.lastName || '',
        email: teacher.user.email || '',
        phone: teacher.user.phone || '',
        birthDay: teacher.user.birthDay
          ? new Date(teacher.user.birthDay).toISOString().split('T')[0]
          : '',
        password: '',
      })
    }
  }, [teacher])

  // Teacher groups & lessons & stats
  const teacherGroups: Group[] = useMemo(() => {
    if (!teacher || !groupes) return []
    return groupes.filter((g) => g.teacherId === teacher.id)
  }, [teacher, groupes])

  const totalStudents: number = useMemo(() => {
    return teacherGroups.reduce((sum, g) => sum + (g.studentCount || 0), 0)
  }, [teacherGroups])

  const uniqueCoursesCount: number = useMemo(() => {
    const courseIds = new Set(teacherGroups.map((g) => g.courseId))
    return courseIds.size
  }, [teacherGroups])

  const teacherLessons: Lesson[] = useMemo(() => {
    if (!teacher || !lessons) return []
    return lessons.filter((l) => l.teacherId === teacher.id)
  }, [teacher, lessons])

  // Avatar initials generator
  const getInitials = (name?: string): string => {
    if (!name) return 'OP'
    const parts = name.trim().split(/\s+/)
    if (parts.length >= 2) {
      return (parts[0][0] + parts[1][0]).toUpperCase()
    }
    return name.slice(0, 2).toUpperCase()
  }

  // Format date helper
  const formatDate = (dateStr?: string | null): string => {
    if (!dateStr) return "Ko'rsatilmagan"
    try {
      const d = new Date(dateStr)
      if (isNaN(d.getTime())) return dateStr
      return d.toLocaleDateString('uz-UZ', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      })
    } catch {
      return dateStr
    }
  }

  // Copy to clipboard helper
  const handleCopy = (text: string, field: string) => {
    if (!text) return
    navigator.clipboard.writeText(text)
    setCopiedField(field)
    setTimeout(() => setCopiedField(null), 2000)
  }

  // R1: Avatar Upload Handler
  const handleAvatarFile = async (file: File) => {
    // 1. Validation
    const allowedTypes = ['image/png', 'image/jpeg', 'image/jpg', 'image/webp']
    if (!allowedTypes.includes(file.type)) {
      alert("Faqat PNG, JPG, JPEG yoki WEBP formatidagi rasmlar qabul qilinadi!")
      return
    }

    const maxSize = 5 * 1024 * 1024 // 5MB
    if (file.size > maxSize) {
      alert("Fayl hajmi 5MB dan oshmasligi kerak!")
      return
    }

    if (!teacher || !teacher.user) {
      alert("O'qituvchi ma'lumotlari topilmadi!")
      return
    }

    // 2. Optimistic Preview
    const objectUrl = URL.createObjectURL(file)
    setPreviewImage(objectUrl)
    setImageError(false)
    setIsUploading(true)

    let uploadedFileName: string | null = null
    const oldImage = teacher.user.image

    try {
      // Step 1: Upload to File Service
      uploadedFileName = await fileService.uploadFile(file)

      // Step 2: Patch CRM user with uploaded filename
      await api.patch(`/users/avatar/${teacher.user.id}`, {
        image: uploadedFileName,
      })

      // Step 3: Replacement GC: If teacher had previous avatar, clean it up from file server
      if (oldImage && oldImage !== uploadedFileName) {
        fileService.deleteFile(oldImage).catch(console.error)
      }

      // Step 4: Update global state reactively without page reload
      const updatedTeachers = teachers.map((t) => {
        if (t.id === teacher.id) {
          return {
            ...t,
            user: {
              ...t.user,
              image: uploadedFileName,
            },
          }
        }
        return t
      })

      setTeachers(updatedTeachers)
      setPreviewImage(null) // State is now driven by teacher.user.image
      alert("Avatar muvaffaqiyatli yangilandi!")
    } catch (err: any) {
      console.error("Avatar upload error:", err)
      // Rollback preview
      setPreviewImage(null)

      // Garbage collection / Rollback orphan file if CRM update failed
      if (uploadedFileName) {
        try {
          await fileService.deleteFile(uploadedFileName)
        } catch (cleanupErr) {
          console.error("Cleanup error:", cleanupErr)
        }
      }

      alert(err?.message || "Avatarni yangilashda xatolik yuz berdi. Qayta urinib ko'ring.")
    } finally {
      setIsUploading(false)
    }
  }

  // File picker change
  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (files && files[0]) {
      handleAvatarFile(files[0])
    }
  }

  // Drag and drop handlers
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragging(true)
  }

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragging(false)
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragging(false)
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleAvatarFile(e.dataTransfer.files[0])
    }
  }

  // Edit user submit handler
  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!teacher || !teacher.user) return

    setIsSubmittingEdit(true)
    try {
      const dto: Record<string, any> = {
        firstName: editForm.firstName,
        lastName: editForm.lastName,
        email: editForm.email,
        phone: editForm.phone,
        birthDay: editForm.birthDay,
      }
      if (editForm.password && editForm.password.trim().length > 0) {
        dto.password = editForm.password
      }

      await api.patch(`/users/update-one/${teacher.user.id}`, dto)

      // Update global state reactively
      const updatedTeachers = teachers.map((t) => {
        if (t.id === teacher.id) {
          return {
            ...t,
            user: {
              ...t.user,
              firstName: editForm.firstName,
              lastName: editForm.lastName,
              fullName: `${editForm.firstName} ${editForm.lastName}`.trim(),
              email: editForm.email,
              phone: editForm.phone,
              birthDay: editForm.birthDay,
            },
          }
        }
        return t
      })

      setTeachers(updatedTeachers)
      setIsEditModal(false)
      alert("O'qituvchi ma'lumotlari muvaffaqiyatli saqlandi!")
    } catch (err: any) {
      console.error("Update teacher error:", err)
      alert(err?.response?.data?.message || err?.message || "Tahrirlashda xatolik yuz berdi!")
    } finally {
      setIsSubmittingEdit(false)
    }
  }

  // Loading skeleton screen
  if (loading && (!teachers || teachers.length === 0)) {
    return (
      <div className="p-4 md:p-8 space-y-6 w-full max-w-7xl mx-auto animate-pulse">
        <div className="h-8 bg-gray-200 dark:bg-slate-800 rounded-lg w-64" />
        <div className="h-48 bg-gray-200 dark:bg-slate-800 rounded-2xl" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-28 bg-gray-200 dark:bg-slate-800 rounded-2xl" />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="h-96 bg-gray-200 dark:bg-slate-800 rounded-2xl" />
          <div className="lg:col-span-2 h-96 bg-gray-200 dark:bg-slate-800 rounded-2xl" />
        </div>
      </div>
    )
  }

  // Teacher not found screen
  if (!teacher) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center p-6 text-center">
        <div className="w-20 h-20 bg-rose-50 dark:bg-rose-950/30 text-rose-500 rounded-full flex items-center justify-center mb-4 shadow-inner">
          <AlertCircle className="w-10 h-10" />
        </div>
        <h2 className="text-2xl font-bold text-gray-800 dark:text-gray-100 mb-2">
          O'qituvchi topilmadi
        </h2>
        <p className="text-gray-500 dark:text-gray-400 max-w-md mb-6">
          Qidirilayotgan o'qituvchi bazada mavjud emas yoki tizimdan o'chirilgan bo'lishi mumkin.
        </p>
        <button
          onClick={() => router.push('/admin-panel/teachers')}
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-medium rounded-xl shadow-md transition"
        >
          <ArrowLeft className="w-4 h-4" />
          O'qituvchilar ro'yxatiga qaytish
        </button>
      </div>
    )
  }

  // Resolve current avatar image source
  const currentImageSrc =
    previewImage ||
    (teacher.user?.image ? fileService.getImageUrl(teacher.user.image) : null)

  return (
    <div className="p-4 md:p-6 lg:p-8 space-y-6 w-full max-w-7xl mx-auto min-h-screen bg-transparent transition-colors duration-200">
      {/* 1. TOP NAVIGATION & BREADCRUMBS */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
          <button
            onClick={() => router.back()}
            className="p-2 hover:bg-gray-100 dark:hover:bg-slate-800 rounded-xl transition text-gray-700 dark:text-gray-200 flex items-center justify-center shadow-xs border border-gray-200 dark:border-slate-700/60"
            title="Ortga qaytish"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div className="flex items-center gap-1.5 ml-2 font-medium">
            <Link
              href="/admin-panel"
              className="hover:text-indigo-600 dark:hover:text-indigo-400 transition"
            >
              Bosh sahifa
            </Link>
            <ChevronRight className="w-4 h-4 text-gray-400" />
            <Link
              href="/admin-panel/teachers"
              className="hover:text-indigo-600 dark:hover:text-indigo-400 transition"
            >
              O'qituvchilar
            </Link>
            <ChevronRight className="w-4 h-4 text-gray-400" />
            <span className="text-gray-900 dark:text-gray-100 font-semibold truncate max-w-[200px]">
              {teacher.user?.fullName || "O'qituvchi profili"}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2.5 self-end sm:self-auto">
          <button
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-2 px-4 py-2 bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-700/80 hover:border-indigo-500 text-gray-700 dark:text-gray-200 font-medium rounded-xl text-sm shadow-xs hover:shadow-md transition active:scale-98"
          >
            <Upload className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
            <span>Rasm yuklash</span>
          </button>
          <button
            onClick={() => setIsEditModal(true)}
            className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-medium rounded-xl text-sm shadow-md hover:shadow-lg transition active:scale-98"
          >
            <Edit3 className="w-4 h-4" />
            <span>Profilni tahrirlash</span>
          </button>
        </div>
      </div>

      {/* 2. HERO PROFILE BANNER CARD */}
      <div className="relative overflow-hidden rounded-3xl bg-white dark:bg-slate-900/90 border border-gray-100 dark:border-slate-800 shadow-xl p-6 sm:p-8 backdrop-blur-md">
        {/* Subtle decorative background gradient */}
        <div className="absolute top-0 right-0 -mr-16 -mt-16 w-64 h-64 rounded-full bg-indigo-500/10 dark:bg-indigo-500/5 blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 -ml-16 -mb-16 w-64 h-64 rounded-full bg-violet-500/10 dark:bg-violet-500/5 blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row items-center md:items-start gap-6 lg:gap-8">
          {/* R1: Interactive Avatar Area with Hover Overlay & Drag-Drop */}
          <div className="relative group shrink-0">
            <input
              type="file"
              ref={fileInputRef}
              accept="image/png,image/jpeg,image/webp,image/jpg"
              onChange={handleFileInputChange}
              className="hidden"
            />
            <div
              onClick={() => fileInputRef.current?.click()}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              className={`w-32 h-32 sm:w-36 sm:h-36 rounded-full overflow-hidden relative cursor-pointer ring-4 shadow-xl transition-all duration-300 ${
                isDragging
                  ? 'ring-indigo-500 scale-105 shadow-indigo-500/30'
                  : 'ring-indigo-500/30 dark:ring-indigo-400/20 group-hover:ring-indigo-600 dark:group-hover:ring-indigo-400 group-hover:shadow-2xl'
              }`}
              title="Rasmni almashtirish uchun bosing yoki faylni bu yerga tashlang"
            >
              {currentImageSrc && !imageError ? (
                <img
                  src={currentImageSrc}
                  alt={teacher.user?.fullName || 'Avatar'}
                  onError={() => setImageError(true)}
                  className="w-full h-full object-cover transition duration-300 group-hover:scale-105"
                />
              ) : (
                <div className="w-full h-full bg-gradient-to-tr from-indigo-600 via-indigo-500 to-violet-600 flex items-center justify-center text-white font-bold text-3xl sm:text-4xl shadow-inner select-none">
                  {getInitials(teacher.user?.fullName)}
                </div>
              )}

              {/* Hover Overlay */}
              <div className="absolute inset-0 bg-black/60 backdrop-blur-xs flex flex-col items-center justify-center text-white opacity-0 group-hover:opacity-100 transition-opacity duration-200 p-2 text-center select-none">
                <Camera className="w-7 h-7 mb-1 drop-shadow" />
                <span className="text-xs font-semibold leading-tight">
                  Rasmni o'zgartirish
                </span>
              </div>

              {/* Uploading Spinner Overlay */}
              {isUploading && (
                <div className="absolute inset-0 bg-indigo-950/80 backdrop-blur-xs flex flex-col items-center justify-center text-white z-20">
                  <Loader2 className="w-8 h-8 animate-spin text-indigo-400 mb-1" />
                  <span className="text-[11px] font-medium">Yuklanmoqda...</span>
                </div>
              )}
            </div>

            {/* Floating Camera Badge Button */}
            <button
              onClick={(e) => {
                e.stopPropagation()
                fileInputRef.current?.click()
              }}
              disabled={isUploading}
              className="absolute bottom-1 right-1 p-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-full shadow-lg border-2 border-white dark:border-slate-900 transition-transform active:scale-90 hover:scale-110"
              title="Rasmni yangilash"
            >
              <Camera className="w-4 h-4" />
            </button>
          </div>

          {/* Teacher Basic Details */}
          <div className="flex-1 text-center md:text-left space-y-3">
            <div className="flex flex-wrap items-center justify-center md:justify-start gap-2.5">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 font-semibold text-xs rounded-full border border-emerald-200 dark:border-emerald-800/60">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                Faol
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300 font-semibold text-xs rounded-full border border-indigo-200 dark:border-indigo-800/60">
                <GraduationCap className="w-3.5 h-3.5" />
                {teacher.role || "O'qituvchi"}
              </span>
              <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-gray-100 dark:bg-slate-800 text-gray-600 dark:text-gray-300 text-xs rounded-full">
                <Hash className="w-3 h-3 text-gray-400" />
                ID: {teacher.id.slice(0, 8)}...
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 dark:text-white tracking-tight">
              {teacher.user?.fullName || 'Noma’lum O‘qituvchi'}
            </h1>

            <p className="text-sm text-gray-500 dark:text-gray-400 flex items-center justify-center md:justify-start gap-2">
              <Calendar className="w-4 h-4 text-indigo-500" />
              Tizimga kiritilgan: {formatDate(teacher.user?.birthDay ? '2025-01-15' : null)}
            </p>

            {/* Quick Contact Badges */}
            <div className="flex flex-wrap items-center justify-center md:justify-start gap-3 pt-1">
              {teacher.user?.email && (
                <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-gray-50 dark:bg-slate-800/70 border border-gray-200 dark:border-slate-700/60 rounded-xl text-xs text-gray-700 dark:text-gray-200">
                  <Mail className="w-3.5 h-3.5 text-indigo-500" />
                  <span>{teacher.user.email}</span>
                  <button
                    onClick={() => handleCopy(teacher.user.email, 'top-email')}
                    className="text-gray-400 hover:text-indigo-600 transition"
                    title="Nusxa olish"
                  >
                    {copiedField === 'top-email' ? (
                      <Check className="w-3.5 h-3.5 text-emerald-500" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                  </button>
                </div>
              )}

              {teacher.user?.phone && (
                <a
                  href={`tel:${teacher.user.phone}`}
                  className="inline-flex items-center gap-2 px-3 py-1.5 bg-gray-50 dark:bg-slate-800/70 border border-gray-200 dark:border-slate-700/60 rounded-xl text-xs text-gray-700 dark:text-gray-200 hover:border-indigo-500 transition"
                >
                  <Phone className="w-3.5 h-3.5 text-emerald-500" />
                  <span>{teacher.user.phone}</span>
                </a>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* 3. KPI STAT CARDS (4-Card Grid) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Stat 1: Guruhlar */}
        <div className="bg-white dark:bg-slate-900/80 border border-gray-100 dark:border-slate-800/80 rounded-2xl p-5 shadow-sm hover:shadow-md transition-all">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-gray-500 dark:text-gray-400">
              Biriktirilgan Guruhlar
            </span>
            <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
              <Layers className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-bold text-gray-900 dark:text-white">
              {teacherGroups.length}
            </span>
            <span className="text-xs text-gray-400">ta faol guruh</span>
          </div>
        </div>

        {/* Stat 2: O'quvchilar */}
        <div className="bg-white dark:bg-slate-900/80 border border-gray-100 dark:border-slate-800/80 rounded-2xl p-5 shadow-sm hover:shadow-md transition-all">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-gray-500 dark:text-gray-400">
              Jami O'quvchilar
            </span>
            <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 flex items-center justify-center">
              <UsersIcon className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-bold text-gray-900 dark:text-white">
              {totalStudents}
            </span>
            <span className="text-xs text-gray-400">nafar talaba</span>
          </div>
        </div>

        {/* Stat 3: Kurslar */}
        <div className="bg-white dark:bg-slate-900/80 border border-gray-100 dark:border-slate-800/80 rounded-2xl p-5 shadow-sm hover:shadow-md transition-all">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-gray-500 dark:text-gray-400">
              O'qitilayotgan Kurslar
            </span>
            <div className="w-10 h-10 rounded-xl bg-violet-50 dark:bg-violet-950/50 text-violet-600 dark:text-violet-400 flex items-center justify-center">
              <BookOpen className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-bold text-gray-900 dark:text-white">
              {uniqueCoursesCount}
            </span>
            <span className="text-xs text-gray-400">ta yo'nalish</span>
          </div>
        </div>

        {/* Stat 4: Darslar */}
        <div className="bg-white dark:bg-slate-900/80 border border-gray-100 dark:border-slate-800/80 rounded-2xl p-5 shadow-sm hover:shadow-md transition-all">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-gray-500 dark:text-gray-400">
              Dars Mashg'ulotlari
            </span>
            <div className="w-10 h-10 rounded-xl bg-amber-50 dark:bg-amber-950/50 text-amber-600 dark:text-amber-400 flex items-center justify-center">
              <Clock className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-bold text-gray-900 dark:text-white">
              {teacherLessons.length}
            </span>
            <span className="text-xs text-gray-400">ta dars jadvali</span>
          </div>
        </div>
      </div>

      {/* 4. MAIN CONTENT 2-COLUMN GRID */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* LEFT COLUMN: Shaxsiy Ma'lumotlar Kartasi (1/3) */}
        <div className="bg-white dark:bg-slate-900/80 border border-gray-100 dark:border-slate-800/80 rounded-3xl p-6 shadow-sm space-y-6 h-fit">
          <div className="flex items-center justify-between border-b border-gray-100 dark:border-slate-800 pb-4">
            <div className="flex items-center gap-2.5">
              <div className="p-2 bg-indigo-50 dark:bg-indigo-950/50 rounded-xl text-indigo-600 dark:text-indigo-400">
                <User className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-gray-900 dark:text-white">
                Shaxsiy Ma'lumotlar
              </h3>
            </div>
            <button
              onClick={() => setIsEditModal(true)}
              className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
            >
              Tahrirlash
            </button>
          </div>

          <div className="space-y-4 text-sm">
            {/* Email */}
            <div className="space-y-1">
              <span className="text-xs text-gray-400 uppercase tracking-wider font-semibold">
                Elektron pochta
              </span>
              <div className="flex items-center justify-between bg-gray-50 dark:bg-slate-800/50 p-2.5 rounded-xl border border-gray-100 dark:border-slate-700/50">
                <div className="flex items-center gap-2 truncate">
                  <Mail className="w-4 h-4 text-indigo-500 shrink-0" />
                  <span className="text-gray-800 dark:text-gray-200 font-medium truncate">
                    {teacher.user?.email || "Ko'rsatilmagan"}
                  </span>
                </div>
                {teacher.user?.email && (
                  <button
                    onClick={() => handleCopy(teacher.user.email, 'side-email')}
                    className="text-gray-400 hover:text-indigo-600 ml-2"
                  >
                    {copiedField === 'side-email' ? (
                      <Check className="w-4 h-4 text-emerald-500" />
                    ) : (
                      <Copy className="w-4 h-4" />
                    )}
                  </button>
                )}
              </div>
            </div>

            {/* Telefon */}
            <div className="space-y-1">
              <span className="text-xs text-gray-400 uppercase tracking-wider font-semibold">
                Telefon raqam
              </span>
              <div className="flex items-center justify-between bg-gray-50 dark:bg-slate-800/50 p-2.5 rounded-xl border border-gray-100 dark:border-slate-700/50">
                <div className="flex items-center gap-2">
                  <Phone className="w-4 h-4 text-emerald-500 shrink-0" />
                  <a
                    href={`tel:${teacher.user?.phone}`}
                    className="text-gray-800 dark:text-gray-200 font-medium hover:text-indigo-600"
                  >
                    {teacher.user?.phone || "Ko'rsatilmagan"}
                  </a>
                </div>
                {teacher.user?.phone && (
                  <button
                    onClick={() => handleCopy(teacher.user.phone, 'side-phone')}
                    className="text-gray-400 hover:text-indigo-600 ml-2"
                  >
                    {copiedField === 'side-phone' ? (
                      <Check className="w-4 h-4 text-emerald-500" />
                    ) : (
                      <Copy className="w-4 h-4" />
                    )}
                  </button>
                )}
              </div>
            </div>

            {/* Tug'ilgan sana */}
            <div className="space-y-1">
              <span className="text-xs text-gray-400 uppercase tracking-wider font-semibold">
                Tug‘ilgan sana
              </span>
              <div className="flex items-center gap-2 bg-gray-50 dark:bg-slate-800/50 p-2.5 rounded-xl border border-gray-100 dark:border-slate-700/50 text-gray-800 dark:text-gray-200 font-medium">
                <Calendar className="w-4 h-4 text-amber-500 shrink-0" />
                <span>{formatDate(teacher.user?.birthDay)}</span>
              </div>
            </div>

            {/* Tizim identifikatori */}
            <div className="space-y-1">
              <span className="text-xs text-gray-400 uppercase tracking-wider font-semibold">
                Xodim ID raqami
              </span>
              <div className="flex items-center justify-between bg-gray-50 dark:bg-slate-800/50 p-2.5 rounded-xl border border-gray-100 dark:border-slate-700/50 font-mono text-xs text-gray-700 dark:text-gray-300">
                <div className="flex items-center gap-2 truncate">
                  <Hash className="w-4 h-4 text-gray-400 shrink-0" />
                  <span className="truncate">{teacher.id}</span>
                </div>
                <button
                  onClick={() => handleCopy(teacher.id, 'teacher-id')}
                  className="text-gray-400 hover:text-indigo-600 ml-2"
                >
                  {copiedField === 'teacher-id' ? (
                    <Check className="w-4 h-4 text-emerald-500" />
                  ) : (
                    <Copy className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: Guruhlar va Darslar (2/3) */}
        <div className="lg:col-span-2 space-y-6">
          {/* Biriktirilgan Guruhlar Jadvali */}
          <div className="bg-white dark:bg-slate-900/80 border border-gray-100 dark:border-slate-800/80 rounded-3xl p-6 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="p-2 bg-indigo-50 dark:bg-indigo-950/50 rounded-xl text-indigo-600 dark:text-indigo-400">
                  <Layers className="w-5 h-5" />
                </div>
                <h3 className="text-base font-bold text-gray-900 dark:text-white">
                  Biriktirilgan Guruhlar ({teacherGroups.length})
                </h3>
              </div>
              <Link
                href="/admin-panel/groupes"
                className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1"
              >
                Barchasi <ChevronRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {teacherGroups.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm text-gray-600 dark:text-gray-300">
                  <thead className="bg-gray-50 dark:bg-slate-800/60 text-gray-700 dark:text-gray-300 text-xs font-semibold uppercase tracking-wider rounded-xl">
                    <tr>
                      <th className="px-4 py-3 rounded-l-xl">Guruh</th>
                      <th className="px-4 py-3">Kurs</th>
                      <th className="px-4 py-3">Xona</th>
                      <th className="px-4 py-3">Talabalar</th>
                      <th className="px-4 py-3">Holat</th>
                      <th className="px-4 py-3 text-right rounded-r-xl">Amal</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 dark:divide-slate-800">
                    {teacherGroups.map((g) => (
                      <tr
                        key={g.id}
                        className="hover:bg-gray-50/80 dark:hover:bg-slate-800/50 transition-colors"
                      >
                        <td className="px-4 py-3.5 font-semibold text-gray-900 dark:text-white whitespace-nowrap">
                          {g.name}
                        </td>
                        <td className="px-4 py-3.5 text-gray-600 dark:text-gray-300 whitespace-nowrap">
                          {g.courseName || "Kurs"}
                        </td>
                        <td className="px-4 py-3.5 text-gray-600 dark:text-gray-300 whitespace-nowrap">
                          {g.romName ? `${g.romName} #${g.romNumber}` : '—'}
                        </td>
                        <td className="px-4 py-3.5 whitespace-nowrap">
                          <span className="inline-flex items-center gap-1 font-medium text-gray-800 dark:text-gray-200">
                            <UsersIcon className="w-3.5 h-3.5 text-gray-400" />
                            {g.studentCount || 0}
                          </span>
                        </td>
                        <td className="px-4 py-3.5 whitespace-nowrap">
                          {g.isEnd ? (
                            <span className="px-2.5 py-0.5 text-xs font-semibold bg-gray-100 text-gray-600 rounded-full">
                              Tugagan
                            </span>
                          ) : g.isStart ? (
                            <span className="px-2.5 py-0.5 text-xs font-semibold bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400 rounded-full border border-emerald-200 dark:border-emerald-800">
                              Faol
                            </span>
                          ) : (
                            <span className="px-2.5 py-0.5 text-xs font-semibold bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-400 rounded-full border border-amber-200 dark:border-amber-800">
                              Kutilmoqda
                            </span>
                          )}
                        </td>
                        <td className="px-4 py-3.5 text-right whitespace-nowrap">
                          <Link
                            href={`/admin-panel/groupes/${g.id}`}
                            className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
                          >
                            O'tish <ExternalLink className="w-3 h-3" />
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="py-10 text-center text-gray-400 dark:text-gray-500 border border-dashed border-gray-200 dark:border-slate-800 rounded-2xl">
                <Layers className="w-8 h-8 mx-auto mb-2 opacity-50" />
                <p className="text-sm">Hozircha biriktirilgan guruhlar mavjud emas.</p>
              </div>
            )}
          </div>

          {/* Dars Jadvali */}
          <div className="bg-white dark:bg-slate-900/80 border border-gray-100 dark:border-slate-800/80 rounded-3xl p-6 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="p-2 bg-amber-50 dark:bg-amber-950/50 rounded-xl text-amber-600 dark:text-amber-400">
                  <Clock className="w-5 h-5" />
                </div>
                <h3 className="text-base font-bold text-gray-900 dark:text-white">
                  Dars Mashg'ulotlari ({teacherLessons.length})
                </h3>
              </div>
            </div>

            {teacherLessons.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm text-gray-600 dark:text-gray-300">
                  <thead className="bg-gray-50 dark:bg-slate-800/60 text-gray-700 dark:text-gray-300 text-xs font-semibold uppercase tracking-wider rounded-xl">
                    <tr>
                      <th className="px-4 py-3 rounded-l-xl">#</th>
                      <th className="px-4 py-3">Guruh</th>
                      <th className="px-4 py-3">Boshlanish</th>
                      <th className="px-4 py-3">Xona</th>
                      <th className="px-4 py-3 text-right rounded-r-xl">Davomat</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 dark:divide-slate-800">
                    {teacherLessons.map((l, index) => (
                      <tr
                        key={l.id}
                        className="hover:bg-gray-50/80 dark:hover:bg-slate-800/50 transition-colors"
                      >
                        <td className="px-4 py-3 font-semibold text-gray-400">
                          {(index + 1).toString().padStart(2, '0')}
                        </td>
                        <td className="px-4 py-3 font-medium text-gray-900 dark:text-white whitespace-nowrap">
                          {l.groupName || `Guruh ${l.groupId}`}
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap">
                          {formatDate(l.startDate)}
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap">
                          {l.roomName ? `${l.roomName} #${l.roomNumber}` : '—'}
                        </td>
                        <td className="px-4 py-3 text-right font-medium whitespace-nowrap">
                          <span className="text-emerald-600 dark:text-emerald-400">
                            {l.attendCount || 0}
                          </span>
                          <span className="text-gray-400"> / {l.studentsCount || 0}</span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="py-10 text-center text-gray-400 dark:text-gray-500 border border-dashed border-gray-200 dark:border-slate-800 rounded-2xl">
                <Clock className="w-8 h-8 mx-auto mb-2 opacity-50" />
                <p className="text-sm">Hozircha rejalashtirilgan darslar mavjud emas.</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 5. SELF-CONTAINED EDIT MODAL */}
      {isEditModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="relative w-full max-w-lg bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-gray-100 dark:border-slate-800 overflow-hidden">
            {/* Header */}
            <div className="flex items-center justify-between p-6 border-b border-gray-100 dark:border-slate-800">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400 rounded-xl">
                  <Edit3 className="w-5 h-5" />
                </div>
                <h3 className="text-lg font-bold text-gray-900 dark:text-white">
                  O'qituvchi ma'lumotlarini tahrirlash
                </h3>
              </div>
              <button
                onClick={() => setIsEditModal(false)}
                className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 rounded-xl hover:bg-gray-100 dark:hover:bg-slate-800 transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleEditSubmit} className="p-6 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-gray-700 dark:text-gray-300">
                    Ism <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={editForm.firstName}
                    onChange={(e) =>
                      setEditForm((prev) => ({ ...prev, firstName: e.target.value }))
                    }
                    className="w-full px-3.5 py-2.5 bg-gray-50 dark:bg-slate-800/60 border border-gray-200 dark:border-slate-700 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 outline-none text-gray-900 dark:text-white"
                    placeholder="Ism"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-gray-700 dark:text-gray-300">
                    Familiya <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={editForm.lastName}
                    onChange={(e) =>
                      setEditForm((prev) => ({ ...prev, lastName: e.target.value }))
                    }
                    className="w-full px-3.5 py-2.5 bg-gray-50 dark:bg-slate-800/60 border border-gray-200 dark:border-slate-700 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 outline-none text-gray-900 dark:text-white"
                    placeholder="Familiya"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-gray-700 dark:text-gray-300">
                  Elektron pochta <span className="text-rose-500">*</span>
                </label>
                <input
                  type="email"
                  required
                  value={editForm.email}
                  onChange={(e) =>
                    setEditForm((prev) => ({ ...prev, email: e.target.value }))
                  }
                  className="w-full px-3.5 py-2.5 bg-gray-50 dark:bg-slate-800/60 border border-gray-200 dark:border-slate-700 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 outline-none text-gray-900 dark:text-white"
                  placeholder="name@example.com"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-gray-700 dark:text-gray-300">
                    Telefon raqam
                  </label>
                  <input
                    type="text"
                    value={editForm.phone}
                    onChange={(e) =>
                      setEditForm((prev) => ({ ...prev, phone: e.target.value }))
                    }
                    className="w-full px-3.5 py-2.5 bg-gray-50 dark:bg-slate-800/60 border border-gray-200 dark:border-slate-700 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 outline-none text-gray-900 dark:text-white"
                    placeholder="+998 90 123 45 67"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-gray-700 dark:text-gray-300">
                    Tug‘ilgan sana
                  </label>
                  <input
                    type="date"
                    value={editForm.birthDay}
                    onChange={(e) =>
                      setEditForm((prev) => ({ ...prev, birthDay: e.target.value }))
                    }
                    className="w-full px-3.5 py-2.5 bg-gray-50 dark:bg-slate-800/60 border border-gray-200 dark:border-slate-700 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 outline-none text-gray-900 dark:text-white"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-gray-700 dark:text-gray-300">
                  Yangi parol (ixtiyoriy)
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={editForm.password}
                    onChange={(e) =>
                      setEditForm((prev) => ({ ...prev, password: e.target.value }))
                    }
                    className="w-full px-3.5 py-2.5 pr-10 bg-gray-50 dark:bg-slate-800/60 border border-gray-200 dark:border-slate-700 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 outline-none text-gray-900 dark:text-white"
                    placeholder="Parolni o'zgartirmaslik uchun bo'sh qoldiring"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  >
                    {showPassword ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>

              {/* Actions */}
              <div className="flex items-center justify-end gap-3 pt-4 border-t border-gray-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsEditModal(false)}
                  className="px-4 py-2.5 text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-slate-800 rounded-xl transition"
                >
                  Bekor qilish
                </button>
                <button
                  type="submit"
                  disabled={isSubmittingEdit}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl shadow-md transition disabled:opacity-50"
                >
                  {isSubmittingEdit ? (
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
      )}
    </div>
  )
}

export default TeacherPage
