"use client"

import React, { useState } from "react"
import { useAllFetchedData } from "@/lib/ui.state"
import { useRouter } from "next/navigation"
import CreateUser from "@/components/modal/CreateUser"
import { User } from "@/types"
import api from "@/lib/axios"
import fileService from "@/lib/fileService"
import { Button } from "@/components/ui/button";export default function Teachers() {
  const { teachers, loading, error, setTeachers } = useAllFetchedData()
  const router = useRouter()
  const [isOpenModal, setIsOpenModal] = useState<boolean>(false)

  const onSuccess = async (user: User) => {
    try {
      const { data } = await api.post("/admin/create-role", {
        userId: user.id,
        role: "TEACHER",
      })
      console.log(data)
      setTeachers([...teachers, data.staff])
      setIsOpenModal(false)
    } catch (error) {
      console.log(error)
    }
  }

  if (loading) {
    return (
      <div className="p-4 md:p-6 space-y-6 w-full max-w-7xl mx-auto">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-4">
          <div className="h-8 bg-gray-200 dark:bg-slate-700/80 rounded-md w-48 animate-pulse"></div>
          <div className="h-10 bg-gray-200 dark:bg-slate-700/80 rounded-md w-40 animate-pulse"></div>
        </div>
        <div className="bg-white dark:bg-slate-900/80 dark:backdrop-blur-md rounded-2xl shadow-sm border border-gray-100 dark:border-slate-700/50 p-4 space-y-4">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="h-16 bg-gray-50 dark:bg-slate-800/60 rounded-xl animate-pulse"></div>
          ))}
        </div>
      </div>
    )
  }

  if (error) return (
    <div className="flex items-center justify-center h-64 p-4">
      <div className="bg-red-50 text-red-600 px-6 py-4 rounded-xl shadow-sm border border-red-100 flex items-center gap-3">
        <span className="text-xl">⚠️</span>
        <p className="font-medium">Xatolik yuz berdi: {error}</p>
      </div>
    </div>
  )

  return (
    <div className="p-4 md:p-6 max-w-7xl mx-auto w-full">
      {/* HEADER */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-800 dark:text-gray-100 tracking-tight">O‘qituvchilar</h2>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Barcha o'qituvchilar ro'yxati va ularni boshqarish.</p>
        </div>
        <Button 
          variant="default" 
          onClick={() => setIsOpenModal(true)}
          className="bg-blue-600 hover:bg-blue-700 shadow-sm text-sm py-2 px-5 rounded-xl capitalize transition-all w-full sm:w-auto"
        >
          + Yangi qo'shish
        </Button>
      </div>

      {teachers?.length > 0 ? (
        <div className="bg-white dark:bg-slate-900/80 dark:backdrop-blur-md rounded-2xl shadow-sm border border-gray-100 dark:border-slate-700/50 overflow-hidden">
          {/* DESKTOP TABLE */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left text-sm text-gray-600 dark:text-gray-300">
              <thead className="bg-gray-50 dark:bg-slate-800/60 text-gray-700 dark:text-gray-200 font-semibold border-b border-gray-100 dark:border-slate-700/50 uppercase text-xs tracking-wider">
                <tr>
                  <th className="px-6 py-4">#</th>
                  <th className="px-6 py-4">O'qituvchi</th>
                  <th className="px-6 py-4">Aloqa</th>
                  <th className="px-6 py-4">Tug‘ilgan sana</th>
                  <th className="px-6 py-4">Holati</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {teachers.map((t: any, index: number) => (
                  <tr
                    key={t.id}
                    onClick={() => router.push(`/admin-panel/teachers/${t.id}`)}
                    className={`hover:bg-gray-50 dark:hover:bg-slate-800/50 transition-colors cursor-pointer group ${t.isDeleted ? 'opacity-60 grayscale-[50%]' : ''}`}
                  >
                    <td className="px-6 py-4 whitespace-nowrap text-gray-400 group-hover:text-gray-600 dark:text-gray-300 transition-colors">
                      {(index + 1).toString().padStart(2, '0')}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center gap-3">
                        {t.user?.image ? (
                          <img
                            src={fileService.getImageUrl(t.user.image)}
                            alt={t.user.fullName}
                            className="w-10 h-10 rounded-full object-cover border border-gray-200 dark:border-slate-700/50"
                            onError={(e) => {
                              (e.target as HTMLElement).style.display = "none"
                            }}
                          />
                        ) : null}
                        {(!t.user?.image) && (
                          <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-blue-100 to-blue-50 flex items-center justify-center text-blue-600 font-bold border border-blue-100">
                            {t.user?.fullName?.charAt(0).toUpperCase() || "?"}
                          </div>
                        )}
                        <div>
                          <p className="font-semibold text-gray-800 dark:text-gray-100 group-hover:text-blue-600 transition-colors">{t.user?.fullName || "-"}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex flex-col">
                        <span className="text-gray-800 dark:text-gray-100 font-medium">{t.user?.phone || "-"}</span>
                        <span className="text-xs text-gray-400">{t.user?.email || "-"}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-gray-500 dark:text-gray-400">
                      {t.user?.birthDay
                        ? new Date(t.user.birthDay).toLocaleDateString("uz-UZ")
                        : "-"}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {t.isDeleted ? (
                        <span className="inline-flex items-center px-2.5 py-1 rounded-md text-xs font-semibold bg-red-50 text-red-600 border border-red-100/50">
                          O‘chirildi
                        </span>
                      ) : (
                        <span className="inline-flex items-center px-2.5 py-1 rounded-md text-xs font-semibold bg-emerald-50 text-emerald-600 border border-emerald-100/50">
                          Faol
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* MOBILE CARDS */}
          <div className="md:hidden divide-y divide-gray-100">
            {teachers.map((t: any) => (
              <div 
                key={t.id}
                onClick={() => router.push(`/admin-panel/teachers/${t.id}`)}
                className={`p-4 active:bg-gray-50 dark:bg-slate-800/60 transition-colors cursor-pointer ${t.isDeleted ? 'opacity-60' : ''}`}
              >
                <div className="flex justify-between items-start mb-3">
                  <div className="flex items-center gap-3">
                    {t.user?.image ? (
                      <img
                        src={fileService.getImageUrl(t.user.image)}
                        alt={t.user.fullName}
                        className="w-12 h-12 rounded-full object-cover border border-gray-200 dark:border-slate-700/50 shadow-sm"
                        onError={(e) => {
                          (e.target as HTMLElement).style.display = "none"
                        }}
                      />
                    ) : null}
                    {(!t.user?.image) && (
                      <div className="w-12 h-12 rounded-full bg-gradient-to-tr from-blue-100 to-blue-50 flex items-center justify-center text-blue-600 font-bold border border-blue-100 shadow-sm">
                        {t.user?.fullName?.charAt(0).toUpperCase() || "?"}
                      </div>
                    )}
                    <div>
                      <h3 className="font-semibold text-gray-800 dark:text-gray-100 text-base">{t.user?.fullName || "-"}</h3>
                      <p className="text-xs text-gray-500 dark:text-gray-400 font-medium mt-0.5">{t.user?.phone || "-"}</p>
                    </div>
                  </div>
                  <div>
                    {t.isDeleted ? (
                      <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold bg-red-50 text-red-600 uppercase tracking-wide">
                        O‘chirildi
                      </span>
                    ) : (
                      <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-50 text-emerald-600 uppercase tracking-wide">
                        Faol
                      </span>
                    )}
                  </div>
                </div>
                <div className="flex justify-between items-center text-xs text-gray-500 dark:text-gray-400 bg-gray-50 dark:bg-slate-800/60 p-2.5 rounded-lg border border-gray-100 dark:border-slate-700/50">
                  <span className="truncate max-w-[150px]">{t.user?.email || "Email yo'q"}</span>
                  <span className="font-medium text-gray-600 dark:text-gray-300">
                    {t.user?.birthDay ? new Date(t.user.birthDay).toLocaleDateString("uz-UZ") : "Sana yo'q"}
                  </span>
                </div>
              </div>
            ))}
          </div>
          
          {/* FOOTER */}
          <div className="px-6 py-4 bg-gray-50 dark:bg-slate-800/60/50 border-t border-gray-100 dark:border-slate-700/50 text-sm text-gray-500 dark:text-gray-400 flex justify-between items-center">
            <span>Jami o‘qituvchilar: <strong className="text-gray-700 dark:text-gray-200 bg-gray-200 dark:bg-slate-700/80 px-2 py-0.5 rounded-full ml-1">{teachers.length}</strong></span>
          </div>
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-16 px-4 bg-white dark:bg-slate-900/80 dark:backdrop-blur-md rounded-2xl border border-gray-100 dark:border-slate-700/50 border-dashed">
          <div className="w-16 h-16 bg-gray-50 dark:bg-slate-800/60 rounded-full flex items-center justify-center mb-4">
            <span className="text-2xl">📭</span>
          </div>
          <h3 className="text-lg font-medium text-gray-800 dark:text-gray-100 mb-1">Hech narsa topilmadi</h3>
          <p className="text-sm text-gray-500 dark:text-gray-400 text-center max-w-sm">Hozircha tizimda o'qituvchilar mavjud emas. Yangi qo'shish tugmasini bosing.</p>
        </div>
      )}

      {/* MODAL with Backdrop Blur */}
      {isOpenModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-0">
          <div 
            className="absolute inset-0 bg-gray-900/40 backdrop-blur-sm transition-opacity"
            onClick={() => setIsOpenModal(false)}
          />
          <div className="relative z-10 w-full max-w-lg bg-white dark:bg-slate-900/80 dark:backdrop-blur-md rounded-2xl shadow-2xl p-1 overflow-hidden transform transition-all duration-300 scale-100">
            <CreateUser onSuccess={onSuccess} setModal={setIsOpenModal} />
          </div>
        </div>
      )}
    </div>
  )
}
