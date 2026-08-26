"use client"

import React from "react"
import { useRouter, usePathname } from "next/navigation"
import { TargetFolderStore } from "@/lib/ui.state"
import { LeftTargetType } from "@/lib/ui.state"
import { cn } from "@/lib/utils"
import {
  Users,
  BookOpen,
  Layers,
  BarChart2,
  GraduationCap,
  ActivitySquare,
} from "lucide-react"

// 🔹 Lids uchun yangi tip qo‘shamiz
type ExtendedLeftTargetType = LeftTargetType | "lids"

const menuItems: {
  id: ExtendedLeftTargetType
  label: string
  icon: React.ReactNode
  path: string
}[] = [
  { id: "teachers", label: "O‘qituvchilar", icon: <Users size={18} />, path: "/admin-panel/teachers" },
  { id: "students", label: "Talabalar", icon: <GraduationCap size={18} />, path: "/admin-panel/students" },
  { id: "groupes", label: "Guruhlar", icon: <Layers size={18} />, path: "/admin-panel/groupes" },
  { id: "courses", label: "Kurslar", icon: <BookOpen size={18} />, path: "/admin-panel/courses" },
  { id: "lids", label: "Xonalar", icon: <ActivitySquare size={18} />, path: "/admin-panel/rooms" },
  { id: "statistika", label: "Statistika", icon: <BarChart2 size={18} />, path: "/admin-panel/statistika" },
]

function Left() {
  const router = useRouter()
  const pathname = usePathname()
  const { currentFolder, setFolder } = TargetFolderStore()

  const handleClick = (target: ExtendedLeftTargetType, path: string) => {
    setFolder(target as LeftTargetType)
    router.push(path)
  }

  return (
    <div className="h-full flex flex-col gap-2 py-3">
      {menuItems.map((item) => {
        const active =
          currentFolder === item.id || pathname.startsWith(item.path)
        return (
          <button
            key={item.id}
            onClick={() => handleClick(item.id, item.path)}
            className={cn(
              "flex items-center gap-2 w-full px-3 py-2 rounded-xl text-sm font-medium transition-colors",
              active
                ? "bg-violet-600 text-white shadow-md dark:bg-violet-600/80"
                : "text-gray-700 hover:bg-violet-100 hover:text-violet-700 dark:text-gray-300 dark:hover:bg-slate-800/60 dark:hover:text-white dark:bg-transparent"
            )}
          >
            {item.icon}
            {item.label}
          </button>
        )
      })}
    </div>
  )
}

export default Left
