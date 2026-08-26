"use client"

import React, { useEffect, useState, useMemo } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Layers, GraduationCap, Activity, Search, DoorOpen, Users, Plus, CheckCircle2, XCircle } from "lucide-react"
import { Rooms } from "@/features"
import { useRouter } from "next/navigation"
import CreateRoom from "@/components/modal/CreateRoom"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"

function RoomsPage() {
  const [stats, setStats] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [searchQuery, setSearchQuery] = useState("")
  const [filterOpen, setFilterOpen] = useState<string>("all")
  const router = useRouter()
  const [isOpenCreateModal, setIsOpenCreateModal] = useState<boolean>(false)

  useEffect(() => {
    const fetchStatistika = async () => {
      try {
        const res = await Rooms.getAllStatistika()
        if (res?.stats) {
            setStats(res.stats)
        }
      } catch (err: any) {
        setError(err.message || "Xatolik yuz berdi")
      } finally {
        setLoading(false)
      }
    }
    fetchStatistika()
  }, [])

  const filteredStats = useMemo(() => {
    return stats.filter(room => {
      const matchesSearch = (room.name || "").toLowerCase().includes(searchQuery.toLowerCase()) || 
                            String(room.roomNumber).includes(searchQuery);
      const matchesOpen = filterOpen === "all" ? true : filterOpen === "open" ? room.isOpen : filterOpen === "closed" ? !room.isOpen : true;
      return matchesSearch && matchesOpen;
    })
  }, [stats, searchQuery, filterOpen]);

  return (
    <div className="w-full min-h-screen p-6 bg-gray-50 dark:bg-slate-800/60/50">
       <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div>
            <h1 className="text-3xl font-bold tracking-tight text-gray-900 dark:text-gray-100">Xonalar boshqaruvi</h1>
            <p className="text-muted-foreground mt-1">O'quv markazidagi barcha xonalar va ularning bandlik holati</p>
        </div>
        <Button 
          onClick={() => setIsOpenCreateModal(true)}
          className="bg-blue-600 hover:bg-blue-700 text-white shadow-sm flex items-center gap-2"
        >
          <Plus size={18} />
          Yangi xona qo‘shish
        </Button>
      </div>

      <div className="flex flex-col md:flex-row gap-4 mb-6 items-center justify-between bg-white dark:bg-slate-900/80 dark:backdrop-blur-md p-4 rounded-xl shadow-sm border border-gray-100 dark:border-slate-700/50">
          <div className="relative w-full md:w-96">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <Input 
              placeholder="Xona nomi yoki raqami bo'yicha qidiruv..." 
              className="pl-10 bg-gray-50 dark:bg-slate-800/60/50 border-gray-200 dark:border-slate-700/50 focus-visible:ring-blue-500"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 w-full md:w-auto">
             <Button 
                variant={filterOpen === "all" ? "default" : "outline"} 
                onClick={() => setFilterOpen("all")}
                className={`w-full sm:w-auto md:flex-none ${filterOpen === 'all' ? 'bg-blue-600 hover:bg-blue-700 text-white' : 'text-gray-600 dark:text-gray-300 border-gray-200 dark:border-slate-700/50'}`}
             >Barchasi</Button>
             <Button 
                variant={filterOpen === "open" ? "default" : "outline"}
                onClick={() => setFilterOpen("open")}
                className={`w-full sm:w-auto md:flex-none ${filterOpen === 'open' ? 'bg-emerald-600 hover:bg-emerald-700 text-white' : 'text-gray-600 dark:text-gray-300 border-gray-200 dark:border-slate-700/50'}`}
             >Ochiq</Button>
             <Button 
                variant={filterOpen === "closed" ? "default" : "outline"}
                onClick={() => setFilterOpen("closed")}
                className={`w-full sm:w-auto md:flex-none ${filterOpen === 'closed' ? 'bg-red-600 hover:bg-red-700 text-white' : 'text-gray-600 dark:text-gray-300 border-gray-200 dark:border-slate-700/50'}`}
             >Yopiq</Button>
          </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map((i) => (
             <Card key={i} className="shadow-sm border-gray-200 dark:border-slate-700/50 animate-pulse bg-white dark:bg-slate-900/80 dark:backdrop-blur-md overflow-hidden">
                <div className="h-2 w-full bg-gray-200 dark:bg-slate-700/80" />
                <CardHeader className="pb-2">
                    <div className="h-6 bg-gray-200 dark:bg-slate-700/80 rounded w-1/2 mb-2"></div>
                    <div className="h-4 bg-gray-100 dark:bg-slate-800/80 rounded w-3/4"></div>
                </CardHeader>
                <CardContent className="space-y-4 pt-4">
                    <div className="flex justify-between items-center"><div className="h-8 bg-gray-100 dark:bg-slate-800/80 rounded w-1/3"></div><div className="h-6 bg-gray-200 dark:bg-slate-700/80 rounded w-1/6"></div></div>
                    <div className="flex justify-between items-center"><div className="h-8 bg-gray-100 dark:bg-slate-800/80 rounded w-1/3"></div><div className="h-6 bg-gray-200 dark:bg-slate-700/80 rounded w-1/6"></div></div>
                    <div className="flex justify-between items-center"><div className="h-8 bg-gray-100 dark:bg-slate-800/80 rounded w-1/3"></div><div className="h-6 bg-gray-200 dark:bg-slate-700/80 rounded w-1/6"></div></div>
                </CardContent>
             </Card>
          ))}
        </div>
      ) : error ? (
        <div className="flex flex-col items-center justify-center py-20 text-center bg-red-50 rounded-xl border border-red-100">
            <XCircle className="text-red-500 mb-3" size={48} />
            <h3 className="text-lg font-medium text-red-800 mb-1">Xatolik yuz berdi</h3>
            <p className="text-red-600">{error}</p>
        </div>
      ) : filteredStats.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {filteredStats.map((room) => (
            <Card
              key={room.id}
              className="group shadow-sm hover:shadow-md transition-all duration-200 border-gray-200 dark:border-slate-700/50 bg-white dark:bg-slate-900/80 dark:backdrop-blur-md overflow-hidden cursor-pointer flex flex-col"
              onClick={() => router.push(`/admin-panel/rooms/${room.id}`)}
            >
              <div className={`h-2 w-full ${room.isOpen ? 'bg-emerald-500' : 'bg-red-500'}`} />
              <CardHeader className="pb-2 flex flex-row items-start justify-between">
                <div>
                  <CardTitle className="text-xl font-bold text-gray-800 dark:text-gray-100 group-hover:text-blue-600 transition-colors">
                    {room.name || "Nomsiz xona"}
                  </CardTitle>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="inline-flex items-center gap-1 text-sm font-medium text-gray-600 dark:text-gray-300 bg-gray-100 dark:bg-slate-800/80 px-2 py-0.5 rounded-md">
                      <DoorOpen size={14} /> {room.roomNumber}-xona
                    </span>
                    <span className="text-sm text-gray-400">·</span>
                    <span className="text-sm font-medium text-gray-500 dark:text-gray-400 flex items-center gap-1">
                        <Users size={14} /> {room.pleaces || 0} o'rin
                    </span>
                  </div>
                </div>
                <div className={`px-2.5 py-1 rounded-full text-xs font-semibold flex items-center gap-1 ${room.isOpen ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'}`}>
                    {room.isOpen ? <CheckCircle2 size={12} /> : <XCircle size={12} />}
                    {room.isOpen ? "Ochiq" : "Yopiq"}
                </div>
              </CardHeader>

              <CardContent className="pt-4 flex-grow">
                <div className="space-y-3">
                    <div className="flex items-center justify-between p-2 rounded-lg bg-gray-50 dark:bg-slate-800/60 group-hover:bg-blue-50/50 transition-colors">
                        <div className="flex items-center gap-3 text-gray-700 dark:text-gray-200">
                            <div className="p-1.5 rounded-md bg-purple-100 text-purple-600"><Layers size={16} /></div>
                            <span className="text-sm font-medium">Guruhlar</span>
                        </div>
                        <span className="font-bold text-gray-900 dark:text-gray-100">{room.groupCount || 0}</span>
                    </div>

                    <div className="flex items-center justify-between p-2 rounded-lg bg-gray-50 dark:bg-slate-800/60 group-hover:bg-blue-50/50 transition-colors">
                        <div className="flex items-center gap-3 text-gray-700 dark:text-gray-200">
                            <div className="p-1.5 rounded-md bg-green-100 text-green-600"><GraduationCap size={16} /></div>
                            <span className="text-sm font-medium">Talabalar</span>
                        </div>
                        <span className="font-bold text-gray-900 dark:text-gray-100">{room.studentCount || 0}</span>
                    </div>

                    <div className="flex items-center justify-between p-2 rounded-lg bg-gray-50 dark:bg-slate-800/60 group-hover:bg-blue-50/50 transition-colors">
                        <div className="flex items-center gap-3 text-gray-700 dark:text-gray-200">
                            <div className="p-1.5 rounded-md bg-rose-100 text-rose-600"><Activity size={16} /></div>
                            <span className="text-sm font-medium">Darslar</span>
                        </div>
                        <span className="font-bold text-gray-900 dark:text-gray-100">{room.lessonCount || 0}</span>
                    </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-20 text-center bg-white dark:bg-slate-900/80 dark:backdrop-blur-md rounded-xl border border-gray-100 dark:border-slate-700/50 shadow-sm">
          <DoorOpen className="text-gray-300 mb-4" size={64} />
          <h3 className="text-xl font-medium text-gray-900 dark:text-gray-100 mb-2">Xonalar topilmadi</h3>
          <p className="text-gray-500 dark:text-gray-400 max-w-md mx-auto">
            Qidiruv bo'yicha hech qanday xona topilmadi yoki hali xonalar qo'shilmagan.
          </p>
          <Button 
             onClick={() => {setSearchQuery(""); setFilterOpen("all");}}
             variant="outline" 
             className="mt-4 border-gray-200 dark:border-slate-700/50 text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:bg-slate-800/60"
          >
             Filtrlarni tozalash
          </Button>
        </div>
      )}

      {/* CreateRoom modal */}
      {isOpenCreateModal && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex justify-center items-center z-50 transition-all duration-300">
          <div className="animate-in fade-in zoom-in-95 duration-200">
            <CreateRoom
              setModal={setIsOpenCreateModal}
              setRooms={setStats as unknown as () => void}
            />
          </div>
        </div>
      )}
    </div>
  )
}

export default RoomsPage
