"use client"

import React, { useState, useEffect } from "react"
import { cn } from "@/lib/utils"
import { UserCircle2, Moon, Sun, LogOut, User, Menu, X } from "lucide-react"
import { useTheme } from "next-themes"
import { useRouter } from "next/navigation"
import Left from "./Left"

function Header() {
  const [dropdownOpen, setDropdownOpen] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [isAnimating, setIsAnimating] = useState(false)
  const { theme, setTheme } = useTheme()
  const router = useRouter()
  const [mounted, setMounted] = useState(false)

  useEffect(() => setMounted(true), [])

  // Mayin to'lqinli ochish
  const handleOpenMobileMenu = () => {
    setMobileMenuOpen(true)
    // Kichik kechikish bilan animatsiyani ishga tushirish (smooth spring-in)
    setTimeout(() => {
      setIsAnimating(true)
    }, 20)
  }

  // Mayin to'lqinli yopish
  const handleCloseMobileMenu = () => {
    setIsAnimating(false)
    // Silliq to'lqinsimon sirg'alib chiqib ketgandan so'ng DOM dan o'chirish
    setTimeout(() => {
      setMobileMenuOpen(false)
    }, 420)
  }

  return (
    <header
      className={cn(
        "w-full h-16 px-4 sm:px-6 flex items-center justify-between",
        "bg-white dark:bg-slate-900/30 dark:backdrop-blur-xl dark:bg-transparent dark:backdrop-blur-md shadow-md border-b dark:border-gray-700 relative z-50"
      )}
    >
      <div className="flex items-center gap-3">
        <button
          onClick={handleOpenMobileMenu}
          className="md:hidden p-2 rounded-xl hover:bg-gray-100 dark:hover:bg-slate-800/60 transition-colors active:scale-90"
        >
          <Menu className="w-6 h-6 text-gray-700 dark:text-gray-200" />
        </button>
        <h1 className="text-lg sm:text-xl font-semibold text-gray-800 dark:text-white">
          🎓 <span className="hidden sm:inline">EduCenter Panel</span>
          <span className="sm:hidden">EduCenter</span>
        </h1>
      </div>

      <div className="flex items-center gap-2 sm:gap-4 relative">
        <button 
          onClick={() => setDropdownOpen(!dropdownOpen)}
          className="flex items-center gap-2 p-2 rounded-full hover:bg-gray-100 dark:hover:bg-slate-800/60 dark:bg-transparent transition-colors"
        >
          <UserCircle2 className="w-6 h-6 sm:w-7 sm:h-7 text-gray-600 dark:text-gray-200" />
        </button>

        {dropdownOpen && (
          <div className="absolute top-12 right-0 w-48 bg-white dark:bg-slate-900/30 dark:backdrop-blur-xl dark:bg-gray-800/90 dark:backdrop-blur-md rounded-md shadow-lg border border-gray-200 dark:border-gray-700 py-2 flex flex-col gap-1 overflow-hidden z-50">
            <button 
              onClick={() => setDropdownOpen(false)}
              className="w-full flex items-center gap-3 px-4 py-2 text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
            >
              <User className="w-4 h-4" /> Profile
            </button>
            <button 
              onClick={() => {
                setTheme(theme === 'dark' ? 'light' : 'dark')
                setDropdownOpen(false)
              }}
              className="w-full flex items-center gap-3 px-4 py-2 text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
            >
              {mounted && theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />} 
              {mounted && theme === 'dark' ? 'Light Mode' : 'Dark Mode'}
            </button>
            <button 
              onClick={() => {
                localStorage.removeItem("access_token");
                setDropdownOpen(false);
                router.push("/sign");
              }}
              className="w-full flex items-center gap-3 px-4 py-2 text-sm text-red-600 dark:text-red-400 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
            >
              <LogOut className="w-4 h-4" /> Exit
            </button>
          </div>
        )}
      </div>

      {/* 🌊 To'lqinlanuvchi (Wave/Spring) Mobil Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-[9999] md:hidden">
          {/* Backdrop qoraytirmasi — mayin paydo bo'lish va o'chish */}
          <div 
            className={cn(
              "fixed inset-0 bg-black/60 backdrop-blur-md transition-opacity duration-400 ease-in-out",
              isAnimating ? "opacity-100" : "opacity-0 pointer-events-none"
            )}
            onClick={handleCloseMobileMenu}
          />

          {/* Drawer Content — Mayin to'lqinsimon Spring Bezier egri chizig'i bilan */}
          <div
            className={cn(
              "fixed inset-y-0 left-0 w-80 max-w-[85vw] h-screen bg-white/95 dark:bg-slate-900/95 backdrop-blur-2xl border-r border-gray-200/80 dark:border-slate-800 shadow-2xl flex flex-col z-10 p-5",
              "transform transition-all duration-400",
              isAnimating
                ? "translate-x-0 opacity-100 ease-[cubic-bezier(0.34,1.3,0.64,1)] scale-100"
                : "-translate-x-full opacity-70 ease-[cubic-bezier(0.4,0,0.2,1)] scale-95"
            )}
          >
            <div className="flex items-center justify-between mb-4 pb-3 border-b border-gray-100 dark:border-slate-800 shrink-0">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-indigo-600 flex items-center justify-center text-white font-bold text-sm shadow-md shadow-indigo-500/30">
                  🎓
                </div>
                <h2 className="text-lg font-extrabold text-gray-900 dark:text-white tracking-tight">
                  EduCenter
                </h2>
              </div>
              <button 
                onClick={handleCloseMobileMenu}
                className="p-2 text-gray-500 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white rounded-xl hover:bg-gray-100 dark:hover:bg-slate-800 transition active:scale-90"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Menu ro'yxati */}
            <div className="flex-1 overflow-y-auto pr-1" onClick={handleCloseMobileMenu}>
              <Left />
            </div>
          </div>
        </div>
      )}
    </header>
  )
}

export default Header
