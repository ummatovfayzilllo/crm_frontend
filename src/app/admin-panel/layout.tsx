import Providers from "./Providers";
import Header from "@/components/Header";
import Left from "@/components/Left";

export default function AdminLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <Providers>
      <div className="h-screen w-screen flex flex-col overflow-hidden bg-gray-50 dark:bg-[#0b0f19] dark:bg-[url('/gemini-svg.svg')] dark:bg-cover dark:bg-center dark:bg-no-repeat dark:bg-fixed">
        {/* Header */}
        <div className="flex-none">
          <Header />
        </div>

        {/* Asosiy qism */}
        <div className="flex flex-1 overflow-hidden">
          {/* Chap panel (Sidebar) */}
          <div className="hidden md:block w-[240px] lg:w-[260px] border-r border-gray-200/80 dark:border-slate-800/80 overflow-y-auto px-3 bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl pt-4 relative z-10 shrink-0 shadow-xs">
            <Left />
          </div>

          {/* O'ng qism */}
          <div className="flex-1 min-w-0 overflow-y-auto px-4 sm:px-6 bg-transparent dark:bg-black/20 dark:backdrop-blur-sm text-black dark:text-white relative z-0">
              {children}
          </div>
        </div>
      </div>
    </Providers>
  );
}
