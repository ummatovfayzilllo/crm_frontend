"use client"

import { useAllFetchedData } from '@/lib/ui.state'
import React, { useState, useEffect } from 'react'
import { Users, GraduationCap, UsersRound, BookOpen, DoorOpen, Clock, Activity, TrendingUp } from "lucide-react"

function Statistika() {
  const { students, teachers, groupes, courses, rooms, lessons } = useAllFetchedData()
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 800)
    return () => clearTimeout(timer)
  }, [])

  const stats = [
    {
      title: "O'quvchilar",
      value: students?.length || 0,
      icon: Users,
      color: "from-blue-500 to-cyan-400",
      bgLight: "bg-blue-50 dark:bg-blue-900/20",
      iconColor: "text-blue-600 dark:text-blue-400",
      description: "Markazda tahsil olayotganlar"
    },
    {
      title: "O'qituvchilar",
      value: teachers?.length || 0,
      icon: GraduationCap,
      color: "from-green-500 to-emerald-400",
      bgLight: "bg-green-50 dark:bg-green-900/20",
      iconColor: "text-green-600 dark:text-green-400",
      description: "Malakali ustozlar jamoasi"
    },
    {
      title: "Guruhlar",
      value: groupes?.length || 0,
      icon: UsersRound,
      color: "from-purple-500 to-fuchsia-400",
      bgLight: "bg-purple-50 dark:bg-purple-900/20",
      iconColor: "text-purple-600 dark:text-purple-400",
      description: "Joriy faol guruhlar"
    },
    {
      title: "Kurslar",
      value: courses?.length || 0,
      icon: BookOpen,
      color: "from-yellow-500 to-orange-400",
      bgLight: "bg-yellow-50 dark:bg-yellow-900/20",
      iconColor: "text-yellow-600 dark:text-yellow-400",
      description: "O'qitilayotgan fanlar"
    },
    {
      title: "Xonalar",
      value: rooms?.length || 0,
      icon: DoorOpen,
      color: "from-pink-500 to-rose-400",
      bgLight: "bg-pink-50 dark:bg-pink-900/20",
      iconColor: "text-pink-600 dark:text-pink-400",
      description: "Foydalanishdagi xonalar"
    },
    {
      title: "Darslar",
      value: lessons?.length || 0,
      icon: Clock,
      color: "from-indigo-500 to-violet-400",
      bgLight: "bg-indigo-50 dark:bg-indigo-900/20",
      iconColor: "text-indigo-600 dark:text-indigo-400",
      description: "Haftalik dars soatlari"
    },
  ]

  if (isLoading) {
    return (
      <div className="p-4 sm:p-6 space-y-6 sm:space-y-8 max-w-7xl mx-auto w-full">
        <div className="flex items-center gap-3 pb-2 border-b border-gray-100 dark:border-gray-800">
          <div className="h-12 w-12 rounded-xl bg-gray-200 dark:bg-gray-800 animate-pulse" />
          <div className="space-y-2">
            <div className="h-6 w-48 rounded bg-gray-200 dark:bg-gray-800 animate-pulse" />
            <div className="h-4 w-64 rounded bg-gray-100 dark:bg-gray-900 animate-pulse" />
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="rounded-2xl border border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-950 p-6 shadow-sm h-40 animate-pulse">
              <div className="flex justify-between items-start">
                <div className="space-y-4 w-full">
                  <div className="h-4 w-24 rounded bg-gray-200 dark:bg-gray-800" />
                  <div className="h-10 w-20 rounded bg-gray-200 dark:bg-gray-800" />
                  <div className="h-3 w-32 rounded bg-gray-100 dark:bg-gray-900 mt-4" />
                </div>
                <div className="h-12 w-12 rounded-xl bg-gray-200 dark:bg-gray-800" />
              </div>
            </div>
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="p-4 sm:p-6 max-w-7xl mx-auto space-y-6 sm:space-y-8 w-full">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-gray-100 dark:border-gray-800">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-blue-50 dark:bg-blue-900/20 rounded-xl text-blue-600 dark:text-blue-400">
            <Activity className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-gray-900 dark:text-white">Umumiy Statistika</h2>
            <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 mt-1">Markazning asosiy ko'rsatkichlari va tahlillari</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
        {stats.map((stat, index) => {
          const Icon = stat.icon
          return (
            <div
              key={index}
              className="group relative overflow-hidden rounded-2xl border border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-950 p-6 shadow-sm transition-all duration-300 hover:shadow-lg hover:-translate-y-1"
            >
              <div className={`absolute top-0 right-0 -mr-8 -mt-8 w-32 h-32 rounded-full bg-gradient-to-br ${stat.color} opacity-[0.08] blur-2xl group-hover:opacity-20 transition-opacity duration-500`} />
              
              <div className="flex justify-between items-start">
                <div className="space-y-3 z-10">
                  <p className="text-sm font-medium text-gray-500 dark:text-gray-400">{stat.title}</p>
                  <div className="flex items-baseline gap-2">
                    <h3 className="text-4xl font-bold text-gray-900 dark:text-white">{stat.value}</h3>
                  </div>
                  <div className="flex items-center gap-1.5 mt-2">
                    <TrendingUp className="w-3.5 h-3.5 text-gray-400" /> 
                    <span className="text-xs text-gray-500 dark:text-gray-400">{stat.description}</span>
                  </div>
                </div>
                <div className={`p-3.5 rounded-xl ${stat.bgLight} transition-colors z-10`}>
                  <Icon className={`w-6 h-6 ${stat.iconColor}`} />
                </div>
              </div>
              
              <div className={`absolute bottom-0 left-0 h-1 w-full bg-gradient-to-r ${stat.color} opacity-0 group-hover:opacity-100 transition-opacity duration-300`} />
            </div>
          )
        })}
      </div>
    </div>
  )
}

export default Statistika
