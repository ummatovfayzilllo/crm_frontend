"use client"

import React, { useEffect, useState, useMemo } from "react"
import { useRouter } from "next/navigation"
import { Eye, Search, Filter, Users, BookOpen, CreditCard, Plus, CheckCircle2, Clock, CheckCircle } from "lucide-react"
import { useAllFetchedData, useSelectedStore } from "@/lib/ui.state"
import { Group } from "@/features/groupes"
import { Groupes } from "@/features"
import CreateGroup from "@/components/modal/CreateGroup"

function GroupesRender() {
    const [allGroups, setAllGroups] = useState<Group[]>([])
    const [loading, setLoading] = useState(true)
    const [fetchError, setFetchError] = useState(false)
    const [searchQuery, setSearchQuery] = useState("")
    const [filterStatus, setFilterStatus] = useState<"all" | "active" | "ended" | "pending">("all")
    const [isOpenModal, setIsOpenModal] = useState<boolean>(false)
    
    const router = useRouter()
    const { groupes } = useAllFetchedData()
    const { setGroupId, setLessonId } = useSelectedStore()

    useEffect(() => {
        if (groupes && groupes.length > 0) {
            setAllGroups(groupes)
            setLoading(false)
            return
        }
        
        Groupes.getAllGroupes()
            .then(res => {
                setAllGroups(res || [])
                setLoading(false)
            })
            .catch(() => {
                setFetchError(true)
                setLoading(false)
            })
    }, [groupes])

    const viewGroup = (groupId: string) => {
        setGroupId(groupId)
        setLessonId(null)
        router.push(`/admin-panel/groupes/${groupId}`)
    }

    const filteredGroups = useMemo(() => {
        return allGroups.filter(group => {
            const matchesSearch = 
                group.name?.toLowerCase().includes(searchQuery.toLowerCase()) || 
                group.courseName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                group.teacherFirstName?.toLowerCase().includes(searchQuery.toLowerCase())
            
            const isEnded = group.isEnd
            const isStarted = group.isStart && !group.isEnd
            const isPending = !group.isStart && !group.isEnd

            let matchesFilter = true
            if (filterStatus === "active") matchesFilter = isStarted
            if (filterStatus === "ended") matchesFilter = isEnded
            if (filterStatus === "pending") matchesFilter = isPending

            return matchesSearch && matchesFilter
        })
    }, [allGroups, searchQuery, filterStatus])

    // Stats
    const stats = useMemo(() => {
        return {
            totalGroups: allGroups.length,
            activeGroups: allGroups.filter(g => g.isStart && !g.isEnd).length,
            totalStudents: allGroups.reduce((acc, g) => acc + (g.studentCount || 0), 0),
            totalLessons: allGroups.reduce((acc, g) => acc + (g.lessonCount || 0), 0)
        }
    }, [allGroups])

    if (loading) {
        return (
            <div className="p-6 space-y-6">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                    <div className="h-8 w-48 bg-gray-200 dark:bg-slate-700/80 rounded-md animate-pulse"></div>
                    <div className="h-10 w-full sm:w-40 bg-gray-200 dark:bg-slate-700/80 rounded-md animate-pulse"></div>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                    {[1, 2, 3, 4].map(i => (
                        <div key={i} className="bg-white dark:bg-slate-900/80 dark:backdrop-blur-md p-6 rounded-xl shadow-sm border border-gray-100 dark:border-slate-700/50">
                            <div className="h-4 w-24 bg-gray-200 dark:bg-slate-700/80 rounded animate-pulse mb-4"></div>
                            <div className="h-8 w-16 bg-gray-200 dark:bg-slate-700/80 rounded animate-pulse"></div>
                        </div>
                    ))}
                </div>

                <div className="flex gap-4 items-center">
                    <div className="h-10 w-64 bg-gray-200 dark:bg-slate-700/80 rounded-md animate-pulse"></div>
                    <div className="h-10 w-32 bg-gray-200 dark:bg-slate-700/80 rounded-md animate-pulse"></div>
                </div>

                <div className="bg-white dark:bg-slate-900/80 dark:backdrop-blur-md rounded-xl shadow-sm border border-gray-100 dark:border-slate-700/50 overflow-hidden">
                    <div className="h-12 bg-gray-50 dark:bg-slate-800/60 border-b border-gray-100 dark:border-slate-700/50 animate-pulse"></div>
                    {[1, 2, 3, 4, 5].map(i => (
                        <div key={i} className="h-16 border-b border-gray-50 bg-white dark:bg-slate-900/80 dark:backdrop-blur-md animate-pulse flex items-center px-6 gap-4">
                             <div className="h-4 w-full bg-gray-100 dark:bg-slate-800/80 rounded"></div>
                        </div>
                    ))}
                </div>
            </div>
        )
    }

    if (fetchError) {
        return (
            <div className="p-8 flex flex-col items-center justify-center h-[60vh]">
                <div className="bg-red-50 text-red-600 p-6 rounded-2xl max-w-md text-center">
                    <h3 className="text-lg font-semibold mb-2">Xatolik yuz berdi</h3>
                    <p>Guruhlarni yuklashning imkoni bo'lmadi. Iltimos, sahifani yangilang.</p>
                </div>
            </div>
        )
    }

    return (
        <div className="p-4 sm:p-6 max-w-[1600px] mx-auto space-y-4 sm:space-y-6">
            {/* Header */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                    <h1 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-gray-100">Guruhlar Boshqaruvi</h1>
                    <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 mt-1">O'quv markazidagi barcha guruhlar ro'yxati va statistikasi</p>
                </div>
                <button 
                    onClick={() => setIsOpenModal(true)}
                    className="w-full sm:w-auto flex justify-center items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2.5 rounded-lg font-medium transition-colors shadow-sm"
                >
                    <Plus className="w-5 h-5" />
                    Yangi guruh
                </button>
            </div>

            {/* Stat Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-white dark:bg-slate-900/80 dark:backdrop-blur-md p-4 sm:p-6 rounded-xl shadow-sm border border-gray-100 dark:border-slate-700/50 hover:shadow-md transition-shadow">
                    <div className="flex items-center justify-between mb-4">
                        <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Jami Guruhlar</p>
                        <div className="p-2 bg-blue-50 text-blue-600 rounded-lg"><BookOpen className="w-5 h-5" /></div>
                    </div>
                    <h3 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-gray-100">{stats.totalGroups}</h3>
                </div>
                <div className="bg-white dark:bg-slate-900/80 dark:backdrop-blur-md p-4 sm:p-6 rounded-xl shadow-sm border border-gray-100 dark:border-slate-700/50 hover:shadow-md transition-shadow">
                    <div className="flex items-center justify-between mb-4">
                        <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Faol Guruhlar</p>
                        <div className="p-2 bg-emerald-50 text-emerald-600 rounded-lg"><CheckCircle2 className="w-5 h-5" /></div>
                    </div>
                    <h3 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-gray-100">{stats.activeGroups}</h3>
                </div>
                <div className="bg-white dark:bg-slate-900/80 dark:backdrop-blur-md p-4 sm:p-6 rounded-xl shadow-sm border border-gray-100 dark:border-slate-700/50 hover:shadow-md transition-shadow">
                    <div className="flex items-center justify-between mb-4">
                        <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Jami O'quvchilar</p>
                        <div className="p-2 bg-purple-50 text-purple-600 rounded-lg"><Users className="w-5 h-5" /></div>
                    </div>
                    <h3 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-gray-100">{stats.totalStudents}</h3>
                </div>
                <div className="bg-white dark:bg-slate-900/80 dark:backdrop-blur-md p-4 sm:p-6 rounded-xl shadow-sm border border-gray-100 dark:border-slate-700/50 hover:shadow-md transition-shadow">
                    <div className="flex items-center justify-between mb-4">
                        <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Jami Darslar</p>
                        <div className="p-2 bg-orange-50 text-orange-600 rounded-lg"><Clock className="w-5 h-5" /></div>
                    </div>
                    <h3 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-gray-100">{stats.totalLessons}</h3>
                </div>
            </div>

            {/* Filters & Search */}
            <div className="bg-white dark:bg-slate-900/80 dark:backdrop-blur-md p-4 rounded-xl shadow-sm border border-gray-100 dark:border-slate-700/50 flex flex-col md:flex-row gap-4 justify-between items-stretch md:items-center">
                <div className="relative w-full md:max-w-md">
                    <Search className="w-5 h-5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input 
                        type="text"
                        placeholder="Guruh, kurs yoki o'qituvchini izlash..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full pl-10 pr-4 py-2 border border-gray-200 dark:border-slate-700/50 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all text-sm"
                    />
                </div>
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                    <div className="hidden sm:flex items-center gap-2">
                        <Filter className="w-4 h-4 text-gray-500 dark:text-gray-400" />
                    </div>
                    <select 
                        value={filterStatus}
                        onChange={(e) => setFilterStatus(e.target.value as any)}
                        className="w-full sm:w-auto border border-gray-200 dark:border-slate-700/50 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white dark:bg-slate-900/80 dark:backdrop-blur-md"
                    >
                        <option value="all">Barcha holatlar</option>
                        <option value="active">Boshlangan</option>
                        <option value="pending">Boshlanmagan</option>
                        <option value="ended">Tugatilgan</option>
                    </select>
                </div>
            </div>

            {/* Table */}
            <div className="bg-white dark:bg-slate-900/80 dark:backdrop-blur-md rounded-xl shadow-sm border border-gray-100 dark:border-slate-700/50 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm whitespace-nowrap">
                        <thead className="bg-gray-50 dark:bg-slate-800/60 text-gray-600 dark:text-gray-300 font-medium border-b border-gray-100 dark:border-slate-700/50">
                            <tr>
                                <th className="px-6 py-4">Guruh & Kurs</th>
                                <th className="px-6 py-4">O'qituvchi</th>
                                <th className="px-6 py-4">Xona / Sana</th>
                                <th className="px-6 py-4 text-center">Statistika</th>
                                <th className="px-6 py-4 text-center">Holat</th>
                                <th className="px-6 py-4 text-center">Amallar</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50">
                            {filteredGroups.length > 0 ? (
                                filteredGroups.map((group) => (
                                    <tr key={group.id} className="hover:bg-gray-50 dark:bg-slate-800/60/80 transition-colors group">
                                        <td className="px-6 py-4">
                                            <div className="font-semibold text-gray-900 dark:text-gray-100">{group.name}</div>
                                            <div className="text-gray-500 dark:text-gray-400 text-xs mt-1 truncate max-w-[200px]">{group.courseName}</div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="text-gray-900 dark:text-gray-100 font-medium">{group.teacherFirstName} {group.teacherLastName}</div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="text-gray-900 dark:text-gray-100">{group.romName} <span className="text-gray-400 text-xs">(#{group.romNumber})</span></div>
                                            <div className="text-gray-500 dark:text-gray-400 text-xs mt-1">
                                                {group.startDate ? new Date(group.startDate).toLocaleDateString() : "Sana yo'q"}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="flex justify-center gap-4 text-xs text-gray-600 dark:text-gray-300">
                                                <div className="flex flex-col items-center gap-1" title="O'quvchilar">
                                                    <Users className="w-4 h-4 text-blue-500" />
                                                    <span>{group.studentCount}</span>
                                                </div>
                                                <div className="flex flex-col items-center gap-1" title="Darslar">
                                                    <BookOpen className="w-4 h-4 text-purple-500" />
                                                    <span>{group.lessonCount}</span>
                                                </div>
                                                <div className="flex flex-col items-center gap-1" title="To'lovlar">
                                                    <CreditCard className="w-4 h-4 text-emerald-500" />
                                                    <span>{group.paymentCount}</span>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 text-center">
                                            {group.isEnd ? (
                                                <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-red-50 text-red-600 border border-red-100">
                                                    Tugagan
                                                </span>
                                            ) : group.isStart ? (
                                                <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-emerald-50 text-emerald-600 border border-emerald-100">
                                                    Boshlangan
                                                </span>
                                            ) : (
                                                <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-yellow-50 text-yellow-600 border border-yellow-100">
                                                    Boshlanmagan
                                                </span>
                                            )}
                                        </td>
                                        <td className="px-6 py-4 text-center">
                                            <button
                                                onClick={() => viewGroup(group.id)}
                                                className="inline-flex items-center justify-center w-8 h-8 rounded-lg text-gray-400 hover:text-blue-600 hover:bg-blue-50 transition-colors"
                                                title="Ko‘rish"
                                            >
                                                <Eye className="w-5 h-5" />
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan={6} className="px-6 py-12 text-center">
                                        <div className="flex flex-col items-center justify-center text-gray-400">
                                            <Search className="w-12 h-12 mb-3 text-gray-300" />
                                            <p className="text-gray-500 dark:text-gray-400 text-sm">Hech narsa topilmadi</p>
                                        </div>
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Modal */}
            {isOpenModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4 overflow-y-auto">
                    <div className="w-full max-w-2xl relative my-8">
                        <CreateGroup setModal={setIsOpenModal} setGroupes={setAllGroups} />
                    </div>
                </div>
            )}
        </div>
    )
}

export default GroupesRender
