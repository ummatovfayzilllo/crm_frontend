"use client"

import React from "react"
import { cn } from "@/lib/utils"
import { UserCircle2 } from "lucide-react"
import { ThemeToggle } from "./ThemeToggle"

function Header() {
  return (
    <header
      className={cn(
        "w-full h-16 px-6 flex items-center justify-between",
        "bg-white dark:bg-gray-800 shadow-md border-b dark:border-gray-700"
      )}
    >
      <h1 className="text-xl font-semibold text-gray-800 dark:text-white">
        🎓 EduCenter Panel
      </h1>

      <div className="flex items-center gap-4">
        <ThemeToggle />
        <UserCircle2 className="w-6 h-6 text-gray-600 dark:text-gray-300" />
      </div>
    </header>
  )
}

export default Header
