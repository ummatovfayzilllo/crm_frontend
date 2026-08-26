"use client"

import React, { useEffect, useState } from "react"
import { Staff } from "@/types"
import { Attendentionals } from "@/features"

interface CreateAttendenceProps {
    lessonId: string
    students: Staff[]
}

const CreateAttendence: React.FC<CreateAttendenceProps> = ({ lessonId, students }) => {
    const [attendances, setAttendances] = useState<any[]>([])
    const [loading, setLoading] = useState(false)

    // 📥 Davomatni olish yoki yaratish
    const fetchAttendences = async () => {
        try {
            setLoading(true)
            const attends = await Attendentionals.createAttendentional({
                attendances: students.map(staff => ({
                    studentId: staff.id,
                    kelgan: false
                })),
                lessonId: lessonId
            })
            const data = await Attendentionals.getAttendentionalsByLessonId(lessonId)
            // Agar bazada mavjud bo‘lsa — normalize qilib olamiz
            const existing = (data || []).map((a: any) => ({
                id: a.id,
                lessonId: a.lessonId,
                studentId: a.studentId,
                studentName: a.student?.user?.fullName ?? a.studentName ?? "Noma’lum",
                studentPhone: a.student?.user?.phone ?? a.studentPhone ?? "-",
                studentEmail: a.student?.user?.email ?? a.studentEmail ?? "-",
                kelgan: a.kelgan ?? false,
                kelganVaqti: a.kelganVaqti ?? null,
                isDeleted: a.isDeleted ?? false,
            }))

            // Har bir student uchun — agar davomat bo‘lmasa, default yaratamiz
            const merged = students.map((s) => {
                const found = existing.find((a) => a.studentId === s.id)
                if (found) return found // mavjud bo‘lsa, bazadagini olamiz

                // bo‘lmasa yangi default yaratamiz
                return {
                    id: crypto.randomUUID(),
                    lessonId,
                    studentId: s.id,
                    studentName: s.user.fullName,
                    studentPhone: s.user.phone,
                    studentEmail: s.user.email,
                    kelgan: false,
                    kelganVaqti: null,
                    isDeleted: false,
                }
            })

            setAttendances(merged)
        } catch (err) {
            console.error("Davomatni olishda xatolik:", err)
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        fetchAttendences()
    }, [lessonId, students])

    // 🔄 Checkboxni o‘zgartirish
    const handleToggle = (studentId: string) => {
        setAttendances((prev) =>
            prev.map((item) =>
                item.studentId === studentId
                    ? {
                        ...item,
                        kelgan: !item.kelgan,
                        kelganVaqti: !item.kelgan ? new Date().toISOString() : null,
                    }
                    : item
            )
        )
    }

    // 💾 Saqlash
    const handleSubmit = async () => {
        try {
            setLoading(true)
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

            alert("Davomat muvaffaqiyatli saqlandi ✅")
        } catch (error) {
            console.error(error)
            alert("Davomatni saqlashda xatolik yuz berdi ❌")
        } finally {
            setLoading(false)
        }
    }

    // 🌀 Yuklanish holati
    if (loading && attendances.length === 0) {
        return (
            <div className="flex justify-center p-6">
                <div className="animate-spin h-5 w-5 border-2 border-blue-600 border-t-transparent rounded-full mx-auto"></div>
            </div>
        )
    }

    // 📋 Jadval
    return (
        <div className="space-y-4">
            <h2 className="text-xl font-semibold text-gray-800 dark:text-gray-100">
                🧾 Dars davomat jadvali
            </h2>

            <div className="overflow-x-auto bg-white dark:bg-slate-900/80 dark:backdrop-blur-md shadow-md rounded-lg">
                <table className="min-w-full text-left text-sm whitespace-nowrap">
                    <thead className="bg-blue-600">
                        <tr>
                            <th className="px-4 py-3 text-white font-semibold">#</th>
                            <th className="px-4 py-3 text-white font-semibold">Ism familiya</th>
                            <th className="px-4 py-3 text-white font-semibold">Telefon</th>
                            <th className="px-4 py-3 text-white font-semibold">Email</th>
                            <th className="px-4 py-3 text-white font-semibold">Kelgan</th>
                            <th className="px-4 py-3 text-white font-semibold">Kelgan vaqti</th>
                            <th className="px-4 py-3 text-white font-semibold">Status</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                        {attendances.length > 0 ? (
                            attendances.map((a, index) => (
                                <tr key={a.id} className="hover:bg-gray-50 dark:bg-slate-800/60">
                                    <td className="px-4 py-3">{index + 1}</td>
                                    <td className="px-4 py-3">{a.studentName}</td>
                                    <td className="px-4 py-3">{a.studentPhone}</td>
                                    <td className="px-4 py-3">{a.studentEmail}</td>
                                    <td className="px-4 py-3">
                                        <input
                                            type="checkbox"
                                            checked={a.kelgan || false}
                                            onChange={() => handleToggle(a.studentId)}
                                            className="w-4 h-4 text-blue-600 rounded"
                                        />
                                    </td>
                                    <td className="px-4 py-3">
                                        {a.kelganVaqti
                                            ? new Date(a.kelganVaqti).toLocaleTimeString("uz-UZ")
                                            : "-"}
                                    </td>
                                    <td className="px-4 py-3">
                                        {a.isDeleted ? (
                                            <span className="px-3 py-1 rounded-full bg-red-100 text-red-600 text-xs font-medium">
                                                O‘chirilgan
                                            </span>
                                        ) : (
                                            <span className="px-3 py-1 rounded-full bg-green-100 text-green-600 text-xs font-medium">
                                                Faol
                                            </span>
                                        )}
                                    </td>
                                </tr>
                            ))
                        ) : (
                            <tr>
                                <td colSpan={7} className="px-4 py-8 text-center text-gray-500 dark:text-gray-400">
                                    Davomat ma’lumotlari yo‘q
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>

            <div className="flex justify-end mt-4">
                <button
                    onClick={handleSubmit}
                    disabled={loading}
                    className="bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-medium py-2 px-6 rounded-lg transition"
                >
                    Saqlash
                </button>
            </div>
        </div>
    )
}

export default CreateAttendence
