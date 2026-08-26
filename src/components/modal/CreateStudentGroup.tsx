"use client"

import React, { useEffect, useState } from "react"
import { Groupes, Staffs, StudentGroupes } from "@/features"
import { useAllFetchedData } from "@/lib/ui.state"
import { Staff, Group } from "@/types"
import { UserPlus, Layers, X, Loader2, CheckCircle2, GraduationCap } from "lucide-react"

interface CreateStudentGroupProps {
  setModal?: React.Dispatch<React.SetStateAction<boolean>>
  onSuccess?: () => void
  defaultStudentId?: string
  defaultGroupId?: string
}

function CreateStudentGroup({
  setModal,
  onSuccess,
  defaultStudentId = "",
  defaultGroupId = "",
}: CreateStudentGroupProps) {
  const { students: globalStudents, groupes: globalGroupes, fetchAll } = useAllFetchedData()

  const [selectedStudent, setSelectedStudent] = useState<string>(defaultStudentId)
  const [selectedGroup, setSelectedGroup] = useState<string>(defaultGroupId)
  const [students, setStudents] = useState<Staff[]>(globalStudents || [])
  const [groupes, setGroupes] = useState<Group[]>(globalGroupes || [])
  const [loadingData, setLoadingData] = useState<boolean>(false)
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false)

  useEffect(() => {
    if (defaultStudentId) setSelectedStudent(defaultStudentId)
    if (defaultGroupId) setSelectedGroup(defaultGroupId)
  }, [defaultStudentId, defaultGroupId])

  useEffect(() => {
    const loadRequiredData = async () => {
      if (globalStudents?.length > 0 && globalGroupes?.length > 0) {
        setStudents(globalStudents)
        setGroupes(globalGroupes)
        return
      }

      setLoadingData(true)
      try {
        const [fetchedStudents, fetchedGroupes] = await Promise.all([
          Staffs.getAllStudents(),
          Groupes.getAllGroupes(),
        ])
        setStudents(fetchedStudents || [])
        setGroupes(fetchedGroupes || [])
      } catch (err) {
        console.error("Ma'lumotlarni yuklashda xatolik:", err)
      } finally {
        setLoadingData(false)
      }
    }

    loadRequiredData()
  }, [globalStudents, globalGroupes])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedStudent || !selectedGroup) {
      alert("Iltimos, talabani va guruhni tanlang.")
      return
    }

    setIsSubmitting(true)
    try {
      await StudentGroupes.createStudentGroup({
        studentId: selectedStudent,
        groupId: selectedGroup,
      })

      alert("✅ Talaba guruhga muvaffaqiyatli biriktirildi!")
      if (onSuccess) onSuccess()
      if (setModal) setModal(false)
    } catch (err: any) {
      console.error("Guruhga biriktirishda xatolik:", err)
      alert(err?.response?.data?.message || err?.message || "Xatolik yuz berdi!")
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="w-full max-w-lg bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-gray-100 dark:border-slate-800 overflow-hidden backdrop-blur-md">
      {/* Header */}
      <div className="flex items-center justify-between p-6 border-b border-gray-100 dark:border-slate-800">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400 rounded-xl">
            <GraduationCap className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-gray-900 dark:text-white">
              Talabani Guruhga Biriktirish
            </h2>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              Talaba va guruhni tanlab biriktiring
            </p>
          </div>
        </div>
        {setModal && (
          <button
            type="button"
            onClick={() => setModal(false)}
            className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 rounded-xl hover:bg-gray-100 dark:hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit} className="p-6 space-y-4">
        {loadingData ? (
          <div className="py-8 flex flex-col items-center justify-center gap-2">
            <Loader2 className="w-6 h-6 animate-spin text-indigo-500" />
            <p className="text-xs text-gray-400">Ma'lumotlar yuklanmoqda...</p>
          </div>
        ) : (
          <>
            {/* Student selection */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-gray-700 dark:text-gray-300">
                Talaba <span className="text-rose-500">*</span>
              </label>
              <select
                value={selectedStudent}
                onChange={(e) => setSelectedStudent(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-gray-50 dark:bg-slate-800/60 border border-gray-200 dark:border-slate-700 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 outline-none text-gray-900 dark:text-white transition"
                required
              >
                <option value="">Talabani tanlang...</option>
                {students.map((student: Staff) => (
                  <option key={student.id} value={student.id}>
                    {student.user?.fullName || student.id} {student.user?.phone ? `(${student.user.phone})` : ""}
                  </option>
                ))}
              </select>
            </div>

            {/* Group selection */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-gray-700 dark:text-gray-300">
                Guruh <span className="text-rose-500">*</span>
              </label>
              <select
                value={selectedGroup}
                onChange={(e) => setSelectedGroup(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-gray-50 dark:bg-slate-800/60 border border-gray-200 dark:border-slate-700 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 outline-none text-gray-900 dark:text-white transition"
                required
              >
                <option value="">Guruhni tanlang...</option>
                {groupes.map((group: Group) => (
                  <option key={group.id} value={group.id}>
                    {group.name} {group.courseName ? `• ${group.courseName}` : ""}
                  </option>
                ))}
              </select>
            </div>

            {/* Actions */}
            <div className="flex items-center justify-end gap-3 pt-4 border-t border-gray-100 dark:border-slate-800">
              {setModal && (
                <button
                  type="button"
                  onClick={() => setModal(false)}
                  className="px-4 py-2.5 text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-slate-800 rounded-xl transition"
                >
                  Bekor qilish
                </button>
              )}
              <button
                type="submit"
                disabled={isSubmitting || !selectedStudent || !selectedGroup}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl shadow-md transition disabled:opacity-50"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Biriktirilmoqda...</span>
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Biriktirish</span>
                  </>
                )}
              </button>
            </div>
          </>
        )}
      </form>
    </div>
  )
}

export default CreateStudentGroup
