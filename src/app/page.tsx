import Link from 'next/link'
import { ActivitySquare, BookOpen, GraduationCap, Users, BarChart2, CheckCircle2, ArrowRight } from 'lucide-react'

export default function LandingPage() {
  return (
    <div className="min-h-screen flex flex-col font-sans bg-gray-50">
      {/* Header */}
      <header className="px-6 py-4 flex justify-between items-center bg-white/80 backdrop-blur-md sticky top-0 z-50 border-b border-gray-100 shadow-sm">
        <div className="text-2xl font-bold text-violet-600 flex items-center gap-2">
           <ActivitySquare />
           <span>EduCRM</span>
        </div>
        <div className="flex gap-4">
          <Link href="/sign" className="px-5 py-2 text-violet-600 font-medium hover:bg-violet-50 rounded-lg transition-colors">
            Kirish
          </Link>
          <Link href="/sign" className="px-5 py-2 bg-violet-600 text-white font-medium rounded-lg hover:bg-violet-700 transition-colors shadow-md">
            Ro'yxatdan o'tish
          </Link>
        </div>
      </header>

      {/* Hero Section */}
      <section className="flex-1 flex flex-col items-center justify-center text-center px-4 py-20 bg-gradient-to-b from-violet-50 to-white">
        <h1 className="text-5xl md:text-6xl font-extrabold text-gray-900 tracking-tight max-w-4xl mb-6 leading-tight">
          O'quv markazingizni <span className="text-violet-600">yangi bosqichga</span> olib chiqing
        </h1>
        <p className="text-xl text-gray-600 mb-10 max-w-2xl">
          Talabalar, o'qituvchilar, darslar va to'lovlarni bitta tizimda oson boshqaring. Barcha jarayonlar endi sizning nazoratingizda.
        </p>
        <Link href="/sign" className="flex items-center gap-2 px-8 py-4 bg-violet-600 text-white text-lg font-semibold rounded-xl hover:bg-violet-700 transition-all shadow-lg hover:shadow-violet-200 hover:-translate-y-1">
          Boshlash <ArrowRight size={20} />
        </Link>
      </section>

      {/* Features Section */}
      <section className="py-20 px-6 max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-3xl font-bold text-gray-900 mb-4">Tizim imkoniyatlari</h2>
          <p className="text-gray-500 text-lg">Markazingizni boshqarish uchun eng kerakli va qulay vositalar</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {[
            { title: "Kurslar & Guruhlar", desc: "Ta'lim yo'nalishlari va guruhlarni oson shakllantiring. Xonalar bandligini nazorat qiling.", icon: <BookOpen size={24} className="text-violet-500" /> },
            { title: "O'quvchilar Boshqaruvi", desc: "Har bir talabaning holati, davomati va natijalarini to'liq kuzatib boring.", icon: <GraduationCap size={24} className="text-blue-500" /> },
            { title: "O'qituvchilar (Staff)", desc: "Xodimlaringiz bazasi, dars jadvallari va oyliklarini tizimli yurishtirish.", icon: <Users size={24} className="text-green-500" /> },
            { title: "Lidlar (Potensial)", desc: "Qiziqish bildirgan mijozlarni ro'yxatga oling va ularni o'quvchiga aylantiring.", icon: <ActivitySquare size={24} className="text-orange-500" /> },
            { title: "Davomat (Attendance)", desc: "Darslardagi yo'qlamalarni bir necha soniyada qulay interfeys orqali kiriting.", icon: <CheckCircle2 size={24} className="text-teal-500" /> },
            { title: "Keng qamrovli Statistika", desc: "Grafiklar va hisobotlar orqali markazingiz o'sishini kunlik nazorat qiling.", icon: <BarChart2 size={24} className="text-rose-500" /> }
          ].map((feature, i) => (
            <div key={i} className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow group">
              <div className="w-12 h-12 bg-violet-50 rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                {feature.icon}
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">{feature.title}</h3>
              <p className="text-gray-600 leading-relaxed">{feature.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 text-center text-gray-500 border-t bg-white">
        <p>© {new Date().getFullYear()} EduCRM. Barcha huquqlar himoyalangan.</p>
      </footer>
    </div>
  )
}
