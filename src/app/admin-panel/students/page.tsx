"use client"

import CreateUser from '@/components/modal/CreateUser'
import api from '@/lib/axios'
import { useAllFetchedData } from '@/lib/ui.state'
import { User } from '@/types'
import { Button } from "@/components/ui/button"
import { useRouter } from 'next/navigation'
import React, { useState, useMemo } from 'react'
import { Search, Plus, Users, GraduationCap, UserPlus } from 'lucide-react'

function StudentsPage() {
  const { students, setStudents, loading } = useAllFetchedData()
  const [isOpenModal, setIsOpenModal] = useState<boolean>(false)
  const [searchTerm, setSearchTerm] = useState('')
  const router = useRouter()

  const onSuccess = async (user: User) => {
    try {
      const { data } = await api.post("/admin/create-role", {
        userId: user.id,
        role: "STUDENT",
      })
      setStudents([...students, data.staff])
    } catch (error) {
      console.log(error)
    }
  }

  const filteredStudents = useMemo(() => {
    return students.filter((student) => {
      const fullName = student.user?.fullName?.toLowerCase() || ''
      const phone = student.user?.phone?.toLowerCase() || ''
      return fullName.includes(searchTerm.toLowerCase()) || phone.includes(searchTerm.toLowerCase())
    })
  }, [students, searchTerm])

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-4 sm:space-y-6 w-full">
      {/* Header section */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 w-full">
        <div className="w-full md:w-auto">
          <h2 className="text-xl sm:text-2xl font-bold text-gray-800 dark:text-gray-100 flex items-center gap-2">
            <GraduationCap className="w-6 h-6 sm:w-8 sm:h-8 text-blue-600" />
            O'quvchilar
          </h2>
          <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">Markazdagi barcha o'quvchilarni boshqarish</p>
        </div>
        <Button onClick={() => setIsOpenModal(true)} className="w-full md:w-auto flex justify-center items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white">
          <Plus className="w-4 h-4" />
          Yangi O'quvchi
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
        <div className="bg-white dark:bg-slate-900/80 dark:backdrop-blur-md p-4 sm:p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-slate-700/50 flex flex-row items-center gap-4">
          <div className="p-4 bg-blue-50 text-blue-600 rounded-xl">
            <Users className="w-6 h-6" />
          </div>
          <div>
            <p className="text-sm text-gray-500 dark:text-gray-400 font-medium">Jami o'quvchilar</p>
            <p className="text-2xl font-bold text-gray-800 dark:text-gray-100">{loading ? '...' : students.length}</p>
          </div>
        </div>
        <div className="bg-white dark:bg-slate-900/80 dark:backdrop-blur-md p-4 sm:p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-slate-700/50 flex flex-row items-center gap-4">
          <div className="p-4 bg-green-50 text-green-600 rounded-xl">
            <UserPlus className="w-6 h-6" />
          </div>
          <div>
            <p className="text-sm text-gray-500 dark:text-gray-400 font-medium">Faol o'quvchilar (Topilgan)</p>
            <p className="text-2xl font-bold text-gray-800 dark:text-gray-100">{loading ? '...' : filteredStudents.length}</p>
          </div>
        </div>
      </div>

      {/* Filters and Table */}
      <div className="bg-white dark:bg-slate-900/80 dark:backdrop-blur-md rounded-2xl shadow-sm border border-gray-100 dark:border-slate-700/50 overflow-hidden w-full">
        <div className="p-4 border-b border-gray-100 dark:border-slate-700/50 flex flex-col md:flex-row justify-between items-center gap-4 w-full">
          <div className="relative w-full md:w-96 lg:w-[400px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Ism yoki telefon orqali qidirish..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-200 dark:border-slate-700/50 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
            />
          </div>
        </div>

        <div className="overflow-x-auto w-full">
          <table className="w-full min-w-[700px] text-left border-collapse">
            <thead>
              <tr className="bg-gray-50 dark:bg-slate-800/60/50">
                <th className="py-3 px-4 sm:py-4 sm:px-6 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">#</th>
                <th className="py-3 px-4 sm:py-4 sm:px-6 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">O'quvchi</th>
                <th className="py-3 px-4 sm:py-4 sm:px-6 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Telefon</th>
                <th className="py-3 px-4 sm:py-4 sm:px-6 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Tug'ilgan sana</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {loading ? (
                // Skeleton loading
                Array.from({ length: 5 }).map((_, index) => (
                  <tr key={index} className="animate-pulse">
                    <td className="py-4 px-6"><div className="h-4 bg-gray-200 dark:bg-slate-700/80 rounded w-4"></div></td>
                    <td className="py-4 px-6">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-gray-200 dark:bg-slate-700/80"></div>
                        <div className="space-y-2">
                          <div className="h-4 bg-gray-200 dark:bg-slate-700/80 rounded w-32"></div>
                          <div className="h-3 bg-gray-200 dark:bg-slate-700/80 rounded w-24"></div>
                        </div>
                      </div>
                    </td>
                    <td className="py-4 px-6"><div className="h-4 bg-gray-200 dark:bg-slate-700/80 rounded w-24"></div></td>
                    <td className="py-4 px-6"><div className="h-4 bg-gray-200 dark:bg-slate-700/80 rounded w-24"></div></td>
                  </tr>
                ))
              ) : filteredStudents.length === 0 ? (
                <tr>
                  <td colSpan={4} className="py-12 text-center">
                    <div className="flex flex-col items-center justify-center text-gray-500 dark:text-gray-400">
                      <Users className="w-12 h-12 mb-3 text-gray-300" />
                      <p className="text-lg font-medium">O'quvchilar topilmadi</p>
                      <p className="text-sm">Qidiruv bo'yicha hech qanday natija yo'q yoki ro'yxat bo'sh.</p>
                    </div>
                  </td>
                </tr>
              ) : (
                filteredStudents.map((student, index) => {
                  const user = student.user
                  const birthDay = user?.birthDay ? new Date(user.birthDay).toLocaleDateString('uz-UZ') : 'Noma\'lum'

                  return (
                    <tr
                      key={student.id}
                      onClick={() => router.push(`/admin-panel/students/${student.id}`)}
                      className="group hover:bg-blue-50/50 transition-colors cursor-pointer"
                    >
                      <td className="py-3 px-4 sm:py-4 sm:px-6 text-sm text-gray-500 dark:text-gray-400">{index + 1}</td>
                      <td className="py-3 px-4 sm:py-4 sm:px-6">
                        <div className="flex items-center gap-3">
                          <img
                            src={user?.image || `https://ui-avatars.com/api/?name=${encodeURIComponent(user?.fullName || 'User')}&background=random`}
                            alt={user?.fullName}
                            className="w-10 h-10 rounded-full object-cover border border-gray-100 dark:border-slate-700/50 shadow-sm"
                          />
                          <div>
                            <p className="font-medium text-gray-900 dark:text-gray-100 group-hover:text-blue-600 transition-colors">{user?.fullName}</p>
                            <p className="text-xs text-gray-500 dark:text-gray-400">{user?.email || 'Email yo\'q'}</p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-4 sm:py-4 sm:px-6">
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 dark:bg-slate-800/80 text-gray-800 dark:text-gray-100">
                          {user?.phone || 'Raqam yo\'q'}
                        </span>
                      </td>
                      <td className="py-3 px-4 sm:py-4 sm:px-6 text-sm text-gray-600 dark:text-gray-300">{birthDay}</td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Backdrop and Content */}
      {isOpenModal && (
        <div className="fixed inset-0 z-50 flex justify-center items-center bg-black/40 backdrop-blur-sm transition-all duration-300">
          <div className="animate-in fade-in zoom-in-95 duration-200">
            <CreateUser onSuccess={onSuccess} setModal={setIsOpenModal} />
          </div>
        </div>
      )}
    </div>
  )
}

export default StudentsPage
