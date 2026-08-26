"use client"

import React, { useEffect, useState, useMemo } from "react"
import { Staff } from "@/types"
import { Attendentionals } from "@/features"
import { fileService } from "@/lib/fileService"
import {
  CheckCircle2,
  XCircle,
  Clock,
  Save,
  Loader2,
  UserCheck,
  UserX,
  Phone,
  Mail,
  Sparkles,
  CheckCheck,
} from "lucide-react"

interface CreateAttendenceProps {
  lessonId: string
  students: Staff[]
}

interface AttendanceRecord {
  id: string
  lessonId: string
  studentId: string
  studentName: string
  studentPhone: string
  studentEmail: string
  studentImage?: string | null
  kelgan: boolean
  kelganVaqti: string | null
  isDeleted: boolean
}

const CreateAttendence: React.FC<CreateAttendenceProps> = ({ lessonId, students }) => {
  const [attendances, setAttendances] = useState<AttendanceRecord[]>([])
  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [saveSuccess, setSaveSuccess] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  // 📥 Fetch / Initialize attendance data
  const fetchAttendences = async () => {
    try {
      setLoading(true)
      setErrorMessage(null)

      if (students && students.length > 0) {
        // Try creating or ensuring records exist in backend
        try {
          await Attendentionals.createAttendentional({
            attendances: students.map((staff) => ({
              studentId: staff.id,
              kelgan: false,
            })),
            lessonId: lessonId,
          })
        } catch (e) {
          // If already exists, ignore
        }
      }

      const data = await Attendentionals.getAttendentionalsByLessonId(lessonId)
      const existing = (data || []).map((a: any) => ({
        id: a.id,
        lessonId: a.lessonId,
        studentId: a.studentId,
        studentName: a.student?.user?.fullName ?? a.studentName ?? "Noma'lum",
        studentPhone: a.student?.user?.phone ?? a.studentPhone ?? "-",
        studentEmail: a.student?.user?.email ?? a.studentEmail ?? "-",
        studentImage: a.student?.user?.image ?? null,
        kelgan: a.kelgan ?? false,
        kelganVaqti: a.kelganVaqti ?? null,
        isDeleted: a.isDeleted ?? false,
      }))

      // Merge with provided students list
      const merged: AttendanceRecord[] = (students || []).map((s) => {
        const found = existing.find((a) => a.studentId === s.id)
        if (found) {
          return {
            ...found,
            studentName: s.user?.fullName || found.studentName,
            studentPhone: s.user?.phone || found.studentPhone,
            studentEmail: s.user?.email || found.studentEmail,
            studentImage: s.user?.image || found.studentImage,
          }
        }

        return {
          id: crypto.randomUUID(),
          lessonId,
          studentId: s.id,
          studentName: s.user?.fullName || "Nomsiz",
          studentPhone: s.user?.phone || "-",
          studentEmail: s.user?.email || "-",
          studentImage: s.user?.image || null,
          kelgan: false,
          kelganVaqti: null,
          isDeleted: false,
        }
      })

      setAttendances(merged)
    } catch (err: any) {
      console.error("Davomatni olishda xatolik:", err)
      setErrorMessage("Davomat ma'lumotlarini yuklashda xatolik yuz berdi.")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchAttendences()
  }, [lessonId, students])

  // 🔄 Toggle present/absent for single student
  const handleToggle = (studentId: string) => {
    setAttendances((prev) =>
      prev.map((item) => {
        if (item.studentId === studentId) {
          const nextState = !item.kelgan
          return {
            ...item,
            kelgan: nextState,
            kelganVaqti: nextState ? new Date().toISOString() : null,
          }
        }
        return item
      })
    )
    setSaveSuccess(false)
  }

  // ⚡ Bulk actions
  const markAllPresent = () => {
    const nowIso = new Date().toISOString()
    setAttendances((prev) =>
      prev.map((item) => ({
        ...item,
        kelgan: true,
        kelganVaqti: item.kelganVaqti || nowIso,
      }))
    )
    setSaveSuccess(false)
  }

  const markAllAbsent = () => {
    setAttendances((prev) =>
      prev.map((item) => ({
        ...item,
        kelgan: false,
        kelganVaqti: null,
      }))
    )
    setSaveSuccess(false)
  }

  // 💾 Save attendance changes
  const handleSubmit = async () => {
    try {
      setSaving(true)
      setSaveSuccess(false)
      setErrorMessage(null)

      await Promise.all(
        attendances.map(async (p) => {
          const payload = {
            lessonId,
            studentId: p.studentId,
            kelganVaqti: p.kelgan ? p.kelganVaqti : undefined,
            kelgan: p.kelgan,
            isDeleted: p.isDeleted,
          }
          return Attendentionals.updateAttendentional(p.id, payload)
        })
      )

      setSaveSuccess(true)
      setTimeout(() => setSaveSuccess(false), 4000)
    } catch (error: any) {
      console.error("Davomatni saqlash xatosi:", error)
      setErrorMessage("Davomatni saqlashda xatolik yuz berdi. Qayta urinib ko'ring.")
    } finally {
      setSaving(false)
    }
  }

  // Stats calculation
  const stats = useMemo(() => {
    const total = attendances.length
    const present = attendances.filter((a) => a.kelgan).length
    const absent = total - present
    const rate = total > 0 ? Math.round((present / total) * 100) : 0
    return { total, present, absent, rate }
  }, [attendances])

  // Helper initials
  const getInitials = (name?: string) => {
    if (!name) return "ST"
    const parts = name.trim().split(/\s+/)
    if (parts.length >= 2) {
      return (parts[0][0] + parts[1][0]).toUpperCase()
    }
    return name.slice(0, 2).toUpperCase()
  }

  if (loading && attendances.length === 0) {
    return (
      <div className="py-12 flex flex-col items-center justify-center space-y-3">
        <Loader2 className="w-8 h-8 animate-spin text-indigo-600 dark:text-indigo-400" />
        <p className="text-sm text-gray-500 dark:text-gray-400">Davomat ma'lumotlari yuklanmoqda...</p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Top Header & Stats Summary */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-2xl bg-indigo-50/50 dark:bg-indigo-950/30 border border-indigo-100 dark:border-indigo-900/40">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-indigo-600 text-white flex items-center justify-center shadow-md">
            <CheckCheck className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-gray-900 dark:text-gray-100">
              Davomat holati: <span className="text-indigo-600 dark:text-indigo-400">{stats.rate}%</span>
            </h3>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              Jami: {stats.total} ta • Kelgan: {stats.present} ta • Kelmagan: {stats.absent} ta
            </p>
          </div>
        </div>

        {/* Quick bulk action buttons */}
        <div className="flex items-center gap-2 self-end sm:self-auto">
          <button
            type="button"
            onClick={markAllPresent}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300 text-xs font-semibold rounded-xl hover:bg-emerald-100 transition"
          >
            <UserCheck className="w-3.5 h-3.5" />
            Hammasi keldi
          </button>
          <button
            type="button"
            onClick={markAllAbsent}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 text-xs font-semibold rounded-xl hover:bg-rose-100 transition"
          >
            <UserX className="w-3.5 h-3.5" />
            Hammasi kelmadi
          </button>
        </div>
      </div>

      {errorMessage && (
        <div className="p-3.5 rounded-xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900/50 text-rose-600 dark:text-rose-400 text-sm flex items-center gap-2">
          <span>⚠️</span>
          <p>{errorMessage}</p>
        </div>
      )}

      {saveSuccess && (
        <div className="p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900/50 text-emerald-600 dark:text-emerald-400 text-sm flex items-center gap-2 animate-in fade-in duration-200">
          <CheckCircle2 className="w-4 h-4" />
          <p>Davomat muvaffaqiyatli saqlandi!</p>
        </div>
      )}

      {/* Attendance Matrix Table */}
      <div className="overflow-hidden rounded-2xl border border-gray-100 dark:border-slate-800 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm whitespace-nowrap">
            <thead className="bg-gray-50/80 dark:bg-slate-800/80 text-gray-600 dark:text-gray-300 text-xs uppercase font-semibold border-b border-gray-100 dark:border-slate-800">
              <tr>
                <th className="px-5 py-3.5 w-12 text-center">#</th>
                <th className="px-5 py-3.5">Talaba</th>
                <th className="px-5 py-3.5">Aloqa</th>
                <th className="px-5 py-3.5 text-center">Ishtirok (Kelgan)</th>
                <th className="px-5 py-3.5">Kelgan vaqti</th>
                <th className="px-5 py-3.5 text-center">Holat</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-slate-800/60">
              {attendances.length > 0 ? (
                attendances.map((a, index) => {
                  const avatarUrl = a.studentImage ? fileService.getImageUrl(a.studentImage) : null

                  return (
                    <tr
                      key={a.id}
                      className={`hover:bg-gray-50/60 dark:hover:bg-slate-800/40 transition-colors ${
                        a.kelgan ? "bg-emerald-50/20 dark:bg-emerald-950/10" : ""
                      }`}
                    >
                      <td className="px-5 py-3.5 text-center text-xs font-semibold text-gray-400">
                        {(index + 1).toString().padStart(2, "0")}
                      </td>
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3">
                          {avatarUrl ? (
                            <img
                              src={avatarUrl}
                              alt={a.studentName}
                              className="w-9 h-9 rounded-full object-cover border border-gray-200 dark:border-slate-700"
                              onError={(e) => {
                                (e.target as HTMLElement).style.display = "none"
                              }}
                            />
                          ) : (
                            <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-indigo-500 to-violet-500 text-white flex items-center justify-center text-xs font-bold shadow-xs">
                              {getInitials(a.studentName)}
                            </div>
                          )}
                          <div>
                            <p className="font-semibold text-gray-900 dark:text-gray-100">{a.studentName}</p>
                            <span className="text-xs text-gray-400">ID: {a.studentId.slice(0, 8)}...</span>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-3.5">
                        <div className="space-y-0.5 text-xs">
                          <div className="flex items-center gap-1.5 text-gray-700 dark:text-gray-300">
                            <Phone className="w-3 h-3 text-gray-400" />
                            <span>{a.studentPhone}</span>
                          </div>
                          {a.studentEmail && a.studentEmail !== "-" && (
                            <div className="flex items-center gap-1.5 text-gray-400">
                              <Mail className="w-3 h-3 text-gray-400" />
                              <span>{a.studentEmail}</span>
                            </div>
                          )}
                        </div>
                      </td>
                      <td className="px-5 py-3.5 text-center">
                        <button
                          type="button"
                          onClick={() => handleToggle(a.studentId)}
                          className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                            a.kelgan
                              ? "bg-emerald-500 text-white shadow-md shadow-emerald-500/20 hover:bg-emerald-600"
                              : "bg-gray-100 dark:bg-slate-800 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-slate-700"
                          }`}
                        >
                          {a.kelgan ? (
                            <>
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              <span>Keldi</span>
                            </>
                          ) : (
                            <>
                              <XCircle className="w-3.5 h-3.5" />
                              <span>Kelmadi</span>
                            </>
                          )}
                        </button>
                      </td>
                      <td className="px-5 py-3.5 text-xs text-gray-600 dark:text-gray-300">
                        {a.kelganVaqti ? (
                          <div className="flex items-center gap-1 text-emerald-600 dark:text-emerald-400 font-medium">
                            <Clock className="w-3.5 h-3.5" />
                            <span>
                              {new Date(a.kelganVaqti).toLocaleTimeString("uz-UZ", {
                                hour: "2-digit",
                                minute: "2-digit",
                              })}
                            </span>
                          </div>
                        ) : (
                          <span className="text-gray-400">—</span>
                        )}
                      </td>
                      <td className="px-5 py-3.5 text-center">
                        {a.isDeleted ? (
                          <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 text-xs font-medium border border-rose-200 dark:border-rose-900/50">
                            O'chirilgan
                          </span>
                        ) : (
                          <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 text-xs font-medium border border-emerald-200 dark:border-emerald-900/50">
                            Faol
                          </span>
                        )}
                      </td>
                    </tr>
                  )
                })
              ) : (
                <tr>
                  <td colSpan={6} className="px-6 py-10 text-center text-gray-400">
                    Guruhda hozircha talabalar mavjud emas.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Save Button */}
      <div className="flex justify-end pt-2">
        <button
          onClick={handleSubmit}
          disabled={saving || attendances.length === 0}
          className="inline-flex items-center gap-2 px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-sm rounded-xl shadow-lg shadow-indigo-600/20 hover:shadow-indigo-600/30 transition active:scale-98 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {saving ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Saqlanmoqda...</span>
            </>
          ) : (
            <>
              <Save className="w-4 h-4" />
              <span>Davomatni saqlash</span>
            </>
          )}
        </button>
      </div>
    </div>
  )
}

export default CreateAttendence
