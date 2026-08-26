"use client"

import React, { useMemo } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import {
  LayoutDashboard,
  Users,
  BookOpen,
  Layers,
  BarChart2,
  GraduationCap,
  School,
  ChevronRight,
  Sparkles,
  ShieldCheck,
} from "lucide-react"

interface MenuItem {
  id: string
  label: string
  icon: React.ElementType
  path: string
  badge?: string
  color: string
}

const menuItems: MenuItem[] = [
  {
    id: "dashboard",
    label: "Boshqaruv Paneli",
    icon: LayoutDashboard,
    path: "/admin-panel",
    color: "from-indigo-500 to-violet-600",
  },
  {
    id: "teachers",
    label: "O‘qituvchilar",
    icon: Users,
    path: "/admin-panel/teachers",
    color: "from-blue-500 to-indigo-600",
  },
  {
    id: "students",
    label: "Talabalar",
    icon: GraduationCap,
    path: "/admin-panel/students",
    color: "from-emerald-500 to-teal-600",
  },
  {
    id: "groupes",
    label: "Guruhlar",
    icon: Layers,
    path: "/admin-panel/groupes",
    color: "from-amber-500 to-orange-600",
  },
  {
    id: "courses",
    label: "Kurslar",
    icon: BookOpen,
    path: "/admin-panel/courses",
    color: "from-violet-500 to-purple-600",
  },
  {
    id: "rooms",
    label: "Xonalar",
    icon: School,
    path: "/admin-panel/rooms",
    color: "from-rose-500 to-pink-600",
  },
  {
    id: "statistika",
    label: "Statistika",
    icon: BarChart2,
    path: "/admin-panel/statistika",
    color: "from-cyan-500 to-blue-600",
  },
]

function Left() {
  const pathname = usePathname()

  // Aniq va dinamik Active holat tekshiruvi:
  const isItemActive = (itemPath: string) => {
    if (!pathname) return false

    // Bosh sahifa uchun aynan /admin-panel bo'lishi kerak
    if (itemPath === "/admin-panel") {
      return pathname === "/admin-panel" || pathname === "/admin-panel/"
    }

    // Boshqa sahifalar va ularning ichki dinamik yo'llari uchun
    return pathname === itemPath || pathname.startsWith(itemPath + "/")
  }

  return (
    <div className="h-full flex flex-col justify-between py-2">
      {/* 1️⃣ MENYU RO'YXATI */}
      <div className="space-y-1.5">
        <div className="px-3 py-1 mb-2">
          <p className="text-[11px] font-bold uppercase tracking-wider text-gray-400 dark:text-gray-500">
            Asosiy Bo'limlar
          </p>
        </div>

        {menuItems.map((item) => {
          const active = isItemActive(item.path)
          const Icon = item.icon

          return (
            <Link
              key={item.id}
              href={item.path}
              className={cn(
                "group relative flex items-center justify-between w-full px-3.5 py-2.5 rounded-2xl text-sm font-semibold transition-all duration-200",
                active
                  ? "bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-md shadow-indigo-500/20"
                  : "text-gray-600 hover:text-gray-900 hover:bg-gray-100/80 dark:text-gray-300 dark:hover:text-white dark:hover:bg-slate-800/60"
              )}
            >
              <div className="flex items-center gap-3">
                {/* Icon Container */}
                <div
                  className={cn(
                    "p-1.5 rounded-xl transition-transform duration-200 group-hover:scale-110",
                    active
                      ? "bg-white/20 text-white shadow-inner"
                      : "bg-gray-100 dark:bg-slate-800/80 text-gray-500 dark:text-gray-400 group-hover:text-indigo-600 dark:group-hover:text-indigo-400"
                  )}
                >
                  <Icon className="w-4 h-4" />
                </div>

                {/* Label */}
                <span className="tracking-tight">{item.label}</span>
              </div>

              {/* Active Indicator & Chevron */}
              <div className="flex items-center">
                {active ? (
                  <div className="w-1.5 h-4 rounded-full bg-white animate-pulse" />
                ) : (
                  <ChevronRight className="w-3.5 h-3.5 opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all text-gray-400" />
                )}
              </div>
            </Link>
          )
        })}
      </div>

      {/* 2️⃣ PASTKI STATUS VIDJETI */}
      <div className="pt-4 mt-auto border-t border-gray-100 dark:border-slate-800/80 px-2 space-y-3">
        <div className="p-3 rounded-2xl bg-gradient-to-br from-indigo-50/70 to-violet-50/70 dark:from-slate-800/50 dark:to-indigo-950/30 border border-indigo-100/60 dark:border-indigo-900/30">
          <div className="flex items-center justify-between mb-1.5">
            <div className="flex items-center gap-1.5 text-xs font-bold text-indigo-900 dark:text-indigo-300">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
              <span>Tizim Holati</span>
            </div>
            <span className="flex h-2 w-2 relative">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
            </span>
          </div>
          <p className="text-[11px] text-gray-500 dark:text-gray-400 leading-tight">
            Serverlar faol va sinxronlangan
          </p>
        </div>
      </div>
    </div>
  )
}

export default Left

