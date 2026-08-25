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
      <div className="h-screen w-screen flex flex-col overflow-hidden bg-white dark:bg-gray-900">
        {/* Header */}
        <div className="flex-none">
          <Header />
        </div>

        {/* Asosiy qism */}
        <div className="flex flex-1 overflow-hidden">
          {/* Chap panel */}
          <div className="!w-[17%] border-r dark:border-gray-700 overflow-y-auto px-2 bg-violet-400 dark:bg-violet-900 pt-4">
            <Left />
          </div>

          {/* O'ng qism */}
          <div className="flex-1 overflow-y-auto !w-[73%] px-4 bg-gray-50 dark:bg-gray-900 text-black dark:text-white">
              {children}
          </div>
        </div>
      </div>
    </Providers>
  );
}
