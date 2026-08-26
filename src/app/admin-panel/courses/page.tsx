"use client"

import React, { useEffect, useState, useMemo } from "react"
import { Courses } from "@/features"
import { useAllFetchedData, useSelectedStore } from "@/lib/ui.state"
import { useRouter } from "next/navigation"
import CreateCourse from "@/components/modal/CreateCourse"
import CourseUpdateModal from "@/components/modal/UodateCourseModal"
import { Course } from "@/types"
import {
    Edit,
    Plus,
    Search,
    BookOpen,
    Clock,
    Calendar,
    CheckCircle2,
    XCircle,
    Eye,
    TrendingUp,
    Filter
} from "lucide-react"

function CoursesRender() {
    const [courses, setCourses] = useState<Course[]>([])
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState<string | null>(null)
    const { setCourseId } = useSelectedStore()
    const { courses: GlobalCourses } = useAllFetchedData()
    const [isOpenModal, setIsOpenModal] = useState<boolean>(false)
    const [isOpenUpdateModal, setIsOpenUpdateModal] = useState<boolean>(false)
    const [selectedCourse, setSelectedCourse] = useState<Course | null>(null)

    // Filter and Search state
    const [searchQuery, setSearchQuery] = useState("")
    const [filterStatus, setFilterStatus] = useState<"all" | "published" | "draft">("all")

    const router = useRouter()

    const fetchData = async () => {
        if (GlobalCourses && GlobalCourses[0]) {
            setCourses(GlobalCourses)
            return
        }
        setLoading(true)
        setError(null)
        try {
            const allCoursesRender = await Courses.coursesApi.getAll()
            setCourses(allCoursesRender || [])
        } catch (err) {
            console.error(err)
            setError("Kurslarni yuklashda xatolik yuz berdi!")
        } finally {
            setLoading(false)
        }
    }

    const handleUpdatedCourse = async (course: Course) => {
        try {
            setCourses((prev) => prev.map(c => (c.id === course.id ? course : c)))
        } catch (error) {
            console.log(error)
        }
    }

    const updateCoursePublished = async (course: Course, e: React.MouseEvent) => {
        e.stopPropagation()
        try {
            setCourses((prev) =>
                prev.map((c) =>
                    c.id === course.id ? { ...c, published: !c.published } : c
                )
            )
        } catch (error) {
            console.error("Kursni yangilashda xatolik:", error)
        }
    }

    useEffect(() => {
        fetchData()
    }, [])

    // Derived state for dashboard
    const filteredCourses = useMemo(() => {
        return courses.filter(course => {
            const matchesSearch = course.name.toLowerCase().includes(searchQuery.toLowerCase())
            const matchesFilter =
                filterStatus === "all" ||
                (filterStatus === "published" && course.published) ||
                (filterStatus === "draft" && !course.published)
            return matchesSearch && matchesFilter
        })
    }, [courses, searchQuery, filterStatus])

    const totalCourses = courses.length
    const publishedCourses = courses.filter(c => c.published).length
    const draftCourses = totalCourses - publishedCourses

    if (error) return (
        <div className="flex items-center justify-center h-full min-h-[400px]">
            <div className="bg-red-50 text-red-500 p-4 rounded-xl border border-red-200 shadow-sm flex items-center gap-3">
                <XCircle size={24} />
                <p className="font-medium">{error}</p>
            </div>
        </div>
    )

    return (
        <div className="p-4 sm:p-6 max-w-7xl mx-auto space-y-6 sm:space-y-8 animate-fade-in">
            {/* Header Section */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl sm:text-3xl font-bold text-gray-800 dark:text-gray-100 tracking-tight">Kurslar Boshqaruvi</h1>
                    <p className="text-gray-500 dark:text-gray-400 mt-1 text-sm sm:text-base">Platformadagi barcha kurslarni boshqarish va tahlil qilish</p>
                </div>
                <button
                    onClick={() => setIsOpenModal(true)}
                    className="flex items-center justify-center w-full md:w-auto gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2.5 rounded-xl font-medium transition-all shadow-sm shadow-indigo-200"
                >
                    <Plus size={20} />
                    <span>Yangi kurs qo'shish</span>
                </button>
            </div>

            {/* Statistics Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
                {loading ? (
                    Array.from({ length: 3 }).map((_, i) => (
                        <div key={i} className="bg-white dark:bg-slate-900/80 dark:backdrop-blur-md rounded-2xl p-6 border border-gray-100 dark:border-slate-700/50 shadow-sm animate-pulse">
                            <div className="h-10 w-10 bg-gray-200 dark:bg-slate-700/80 rounded-lg mb-4"></div>
                            <div className="h-8 w-24 bg-gray-200 dark:bg-slate-700/80 rounded mb-2"></div>
                            <div className="h-4 w-32 bg-gray-200 dark:bg-slate-700/80 rounded"></div>
                        </div>
                    ))
                ) : (
                    <>
                        <div className="bg-white dark:bg-slate-900/80 dark:backdrop-blur-md rounded-2xl p-6 border border-gray-100 dark:border-slate-700/50 shadow-sm flex items-start gap-4">
                            <div className="p-3 bg-blue-50 text-blue-600 rounded-xl">
                                <BookOpen size={24} />
                            </div>
                            <div>
                                <h3 className="text-3xl font-bold text-gray-800 dark:text-gray-100">{totalCourses}</h3>
                                <p className="text-sm text-gray-500 dark:text-gray-400 font-medium mt-1">Jami Kurslar</p>
                            </div>
                        </div>
                        <div className="bg-white dark:bg-slate-900/80 dark:backdrop-blur-md rounded-2xl p-6 border border-gray-100 dark:border-slate-700/50 shadow-sm flex items-start gap-4">
                            <div className="p-3 bg-emerald-50 text-emerald-600 rounded-xl">
                                <CheckCircle2 size={24} />
                            </div>
                            <div>
                                <h3 className="text-3xl font-bold text-gray-800 dark:text-gray-100">{publishedCourses}</h3>
                                <p className="text-sm text-gray-500 dark:text-gray-400 font-medium mt-1">Faol (Published)</p>
                            </div>
                        </div>
                        <div className="bg-white dark:bg-slate-900/80 dark:backdrop-blur-md rounded-2xl p-6 border border-gray-100 dark:border-slate-700/50 shadow-sm flex items-start gap-4">
                            <div className="p-3 bg-amber-50 text-amber-600 rounded-xl">
                                <TrendingUp size={24} />
                            </div>
                            <div>
                                <h3 className="text-3xl font-bold text-gray-800 dark:text-gray-100">{draftCourses}</h3>
                                <p className="text-sm text-gray-500 dark:text-gray-400 font-medium mt-1">Kutilayotgan (Draft)</p>
                            </div>
                        </div>
                    </>
                )}
            </div>

            {/* Toolbar (Search & Filter) */}
            <div className="flex flex-col md:flex-row gap-4 bg-white dark:bg-slate-900/80 dark:backdrop-blur-md p-4 rounded-2xl border border-gray-100 dark:border-slate-700/50 shadow-sm">
                <div className="relative flex-1 w-full">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                    <input
                        type="text"
                        placeholder="Kurs nomini qidiring..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full pl-10 pr-4 py-2.5 bg-gray-50 dark:bg-slate-800/60 border border-gray-200 dark:border-slate-700/50 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all text-sm"
                    />
                </div>
                <div className="flex items-center gap-2 w-full md:w-auto overflow-x-auto pb-1 md:pb-0">
                    <div className="flex bg-gray-50 dark:bg-slate-800/60 p-1 rounded-xl border border-gray-200 dark:border-slate-700/50 min-w-max">
                        {(["all", "published", "draft"] as const).map((status) => (
                            <button
                                key={status}
                                onClick={() => setFilterStatus(status)}
                                className={`px-4 py-1.5 text-sm font-medium rounded-lg transition-colors capitalize ${
                                    filterStatus === status
                                        ? "bg-white dark:bg-slate-900/80 dark:backdrop-blur-md text-indigo-600 shadow-sm border border-gray-100 dark:border-slate-700/50"
                                        : "text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:text-gray-200"
                                }`}
                            >
                                {status === "all" ? "Barchasi" : status === "published" ? "Faol" : "Nofaol"}
                            </button>
                        ))}
                    </div>
                </div>
            </div>

            {/* Course Grid */}
            {loading ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6">
                    {Array.from({ length: 8 }).map((_, i) => (
                        <div key={i} className="bg-white dark:bg-slate-900/80 dark:backdrop-blur-md rounded-2xl overflow-hidden border border-gray-100 dark:border-slate-700/50 shadow-sm">
                            <div className="h-48 bg-gray-200 dark:bg-slate-700/80 animate-pulse"></div>
                            <div className="p-5 space-y-4">
                                <div className="h-6 w-3/4 bg-gray-200 dark:bg-slate-700/80 rounded animate-pulse"></div>
                                <div className="space-y-2">
                                    <div className="h-4 w-1/2 bg-gray-200 dark:bg-slate-700/80 rounded animate-pulse"></div>
                                    <div className="h-4 w-2/3 bg-gray-200 dark:bg-slate-700/80 rounded animate-pulse"></div>
                                </div>
                                <div className="pt-4 flex gap-2 border-t border-gray-100 dark:border-slate-700/50">
                                    <div className="h-9 w-full bg-gray-200 dark:bg-slate-700/80 rounded-xl animate-pulse"></div>
                                    <div className="h-9 w-full bg-gray-200 dark:bg-slate-700/80 rounded-xl animate-pulse"></div>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            ) : filteredCourses.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6">
                    {filteredCourses.map((course) => (
                        <div
                            key={course.id}
                            className="bg-white dark:bg-slate-900/80 dark:backdrop-blur-md rounded-2xl overflow-hidden border border-gray-100 dark:border-slate-700/50 shadow-sm hover:shadow-lg transition-shadow duration-300 group flex flex-col"
                        >
                            {/* Card Image */}
                            <div className="relative h-48 bg-gray-100 dark:bg-slate-800/80 overflow-hidden">
                                {course.image ? (
                                    <img
                                        src={course.image.startsWith("http") ? course.image : `http://localhost:15976/${course.image}`}
                                        alt={course.name}
                                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                                    />
                                ) : (
                                    <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-indigo-50 to-blue-50 text-indigo-300">
                                        <BookOpen size={48} />
                                    </div>
                                )}
                                
                                {/* Status Badge */}
                                <div className="absolute top-3 left-3">
                                    <span className={`px-2.5 py-1 text-xs font-semibold rounded-full shadow-sm backdrop-blur-md ${
                                        course.published 
                                        ? "bg-emerald-500/90 text-white" 
                                        : "bg-amber-500/90 text-white"
                                    }`}>
                                        {course.published ? "Faol" : "Nofaol"}
                                    </span>
                                </div>

                                {/* Edit Button Overlay */}
                                <button
                                    onClick={(e) => {
                                        e.stopPropagation()
                                        setIsOpenUpdateModal(true)
                                        setSelectedCourse(course)
                                    }}
                                    className="absolute top-3 right-3 p-2 bg-white dark:bg-slate-900/80 dark:backdrop-blur-md/90 hover:bg-white dark:bg-slate-900/80 dark:backdrop-blur-md text-gray-700 dark:text-gray-200 rounded-full shadow-sm backdrop-blur-md opacity-0 group-hover:opacity-100 transition-opacity"
                                >
                                    <Edit size={16} />
                                </button>
                            </div>

                            {/* Card Content */}
                            <div className="p-5 flex-1 flex flex-col">
                                <h3 className="text-xl font-bold text-gray-800 dark:text-gray-100 line-clamp-1 mb-3" title={course.name}>
                                    {course.name}
                                </h3>

                                <div className="space-y-2.5 mb-6 flex-1">
                                    <div className="flex items-center text-sm text-gray-600 dark:text-gray-300">
                                        <span className="font-semibold text-indigo-600 w-24">Narxi:</span>
                                        <span className="font-medium">{course.price.toLocaleString("uz-UZ")} UZS</span>
                                    </div>
                                    <div className="flex items-center text-sm text-gray-600 dark:text-gray-300">
                                        <Clock className="w-4 h-4 mr-2 text-gray-400" />
                                        <span>{course.durationMont} oy • {course.durationMinut} daqiqa/dars</span>
                                    </div>
                                    <div className="flex items-center text-sm text-gray-600 dark:text-gray-300">
                                        <Calendar className="w-4 h-4 mr-2 text-gray-400" />
                                        <span className="truncate" title={course.weekDays.join(", ")}>
                                            {course.weekDays.length ? course.weekDays.join(", ") : "Belgilanmagan"}
                                        </span>
                                    </div>
                                </div>

                                {/* Actions */}
                                <div className="flex items-center gap-2 pt-4 border-t border-gray-100 dark:border-slate-700/50">
                                    <button
                                        onClick={(e) => updateCoursePublished(course, e)}
                                        className={`flex-1 py-2 text-sm font-medium rounded-xl transition-colors ${
                                            course.published
                                                ? "bg-amber-50 text-amber-700 hover:bg-amber-100"
                                                : "bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                                        }`}
                                    >
                                        {course.published ? "Bekor qilish" : "E'lon qilish"}
                                    </button>
                                    <button
                                        onClick={() => {
                                            setCourseId(course.id)
                                            router.push(`/admin-panel/courses/${course.id}`)
                                        }}
                                        className="flex-1 py-2 text-sm font-medium rounded-xl bg-indigo-50 text-indigo-700 hover:bg-indigo-100 transition-colors flex items-center justify-center gap-1.5"
                                    >
                                        <Eye size={16} />
                                        <span>Ko'rish</span>
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            ) : (
                <div className="bg-white dark:bg-slate-900/80 dark:backdrop-blur-md rounded-2xl p-12 text-center border border-gray-100 dark:border-slate-700/50 shadow-sm flex flex-col items-center justify-center">
                    <div className="w-20 h-20 bg-gray-50 dark:bg-slate-800/60 rounded-full flex items-center justify-center mb-4">
                        <Filter className="text-gray-400" size={32} />
                    </div>
                    <h3 className="text-lg font-bold text-gray-800 dark:text-gray-100 mb-1">Kurslar topilmadi</h3>
                    <p className="text-gray-500 dark:text-gray-400 max-w-sm mx-auto">
                        Qidiruv so'rovingiz yoki filtrlaringizga mos keladigan kurslar mavjud emas.
                    </p>
                    <button
                        onClick={() => {
                            setSearchQuery("")
                            setFilterStatus("all")
                        }}
                        className="mt-6 text-indigo-600 font-medium hover:underline"
                    >
                        Filtrlarni tozalash
                    </button>
                </div>
            )}

            {/* Modals with Backdrop Blur */}
            {isOpenUpdateModal && selectedCourse && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm animate-fade-in">
                    <CourseUpdateModal 
                        course={selectedCourse} 
                        onUpdated={handleUpdatedCourse} 
                        open={isOpenUpdateModal} 
                        setOpen={setIsOpenUpdateModal} 
                    />
                </div>
            )}
            
            {isOpenModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm animate-fade-in">
                    <CreateCourse 
                        setModal={setIsOpenModal} 
                        setCourses={setCourses} 
                    />
                </div>
            )}
        </div>
    )
}

export default CoursesRender
