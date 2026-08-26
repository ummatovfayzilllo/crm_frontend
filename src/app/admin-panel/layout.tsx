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
          {/* Chap panel */}
          <div className="hidden md:block w-[240px] lg:w-[17%] border-r dark:border-gray-700/50 overflow-y-auto px-2 bg-violet-400 dark:bg-transparent dark:backdrop-blur-sm pt-4 relative z-10 shrink-0">
            <Left />
          </div>

          {/* O'ng qism */}
          <div className="flex-1 min-w-0 overflow-y-auto px-4 sm:px-6 bg-transparent dark:bg-black/40 dark:backdrop-blur-sm text-black dark:text-white relative z-0">
              {children}
          </div>
        </div>
      </div>
    </Providers>
  );
}
