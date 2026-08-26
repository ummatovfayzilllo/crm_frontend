"use client"
import React, { useState } from 'react'
import { useRouter } from 'next/navigation'
import { ActivitySquare, LogIn, UserPlus, Eye, EyeOff } from 'lucide-react'
import Link from 'next/link'

export default function SignPage() {
  const [isLogin, setIsLogin] = useState(true)
  const router = useRouter()

  
  const [emailOrPhone, setEmailOrPhone] = useState("")
  const [password, setPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [errorMsg, setErrorMsg] = useState("")

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setErrorMsg("")
    try {
      if (isLogin) {
        // Login qismi
        const res = await fetch("http://localhost:15976/api/auth/login", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: emailOrPhone, password })
        })
        const data = await res.json()

        if (!res.ok) {
           setErrorMsg(data.message || "Tizimga kirishda xatolik yuz berdi")
           return
        }
        
        // Tokenni saqlash (axios 'access_token' ni o'qiydi)
        const token = data.accessToken || data.token || (data.data && data.data.accessToken)
        if (token) {
          localStorage.setItem("access_token", token)
          router.push('/admin-panel')
        } else {
          setErrorMsg("Server tokenni qaytarmadi!")
        }
      } else {
        // Hozircha faqat Login ni to'liq uladik. Ro'yxatdan o'tish uchun:
        alert("Ro'yxatdan o'tish hozircha API'ga ulanmagan.")
      }
    } catch (err) {
      setErrorMsg("Internet yoki Server bilan aloqa yo'q")
    }
  }


  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4 relative">
      
      {/* Orqaga qaytish */}
      <Link href="/" className="absolute top-6 left-6 text-gray-500 hover:text-gray-900 font-medium transition-colors">
        &larr; Asosiy sahifaga
      </Link>

      <div className="w-full max-w-md bg-white rounded-2xl shadow-xl overflow-hidden border border-gray-100">
        {/* Header qismi */}
        <div className="p-8 pb-6 text-center border-b border-gray-100 bg-violet-50/50">
          <div className="flex justify-center mb-4 text-violet-600">
            <ActivitySquare size={48} />
          </div>
          <h2 className="text-2xl font-bold text-gray-900">
            {isLogin ? "Tizimga kirish" : "Ro'yxatdan o'tish"}
          </h2>
          <p className="text-sm text-gray-500 mt-2">
            EduCRM portaliga xush kelibsiz
          </p>
        </div>

        {/* Form qismi */}
        <div className="p-8 pt-6">
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            
            {!isLogin && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">To'liq ismingiz</label>
                <input 
                  type="text" 
                  placeholder="Ism Familiya" 
                  className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-violet-500 outline-none transition-all"
                  required={!isLogin}
                />
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Telefon raqam yoki Email</label>
              <input 
                type="text" 
                placeholder="Email yoki Telefon" value={emailOrPhone} onChange={(e)=>setEmailOrPhone(e.target.value)} 
                className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-violet-500 outline-none transition-all"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Parol</label>
              <input 
                type="password" 
                placeholder="********" value={password} onChange={(e)=>setPassword(e.target.value)} 
                className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-violet-500 outline-none transition-all"
                required
              />
            </div>

            
            {errorMsg && <p className="text-red-500 text-sm text-center font-medium">{errorMsg}</p>}
            <button 

              className="mt-4 w-full flex items-center justify-center gap-2 bg-violet-600 hover:bg-violet-700 text-white font-medium py-3 rounded-xl shadow-md shadow-violet-200 transition-all hover:-translate-y-0.5"
            >
              {isLogin ? <><LogIn size={18} /> Kirish</> : <><UserPlus size={18} /> Ro'yxatdan o'tish</>}
            </button>
          </form>

          {/* Swap tugmasi */}
          <div className="mt-6 text-center">
            <p className="text-gray-500 text-sm">
              {isLogin ? "Akkauntingiz yo'qmi?" : "Allaqachon ro'yxatdan o'tganmisiz?"}
              <button 
                type="button"
                onClick={() => setIsLogin(!isLogin)}
                className="ml-2 font-semibold text-violet-600 hover:text-violet-700 transition-colors"
              >
                {isLogin ? "Ro'yxatdan o'tish" : "Tizimga kirish"}
              </button>
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
