import Providers from "@/components/Providers";
import Sidebar from "@/components/Sidebar";
import MobileNav from "@/components/MobileNav";

export default function ProtectedLayout({ children }: { children: React.ReactNode }) {
  return (
    <Providers>
      <div className="flex min-h-screen bg-slate-50">
        <Sidebar />
        <div className="flex-1 flex flex-col min-w-0">
          <MobileNav />
          <main className="flex-1 p-6 lg:p-8 max-w-6xl w-full mx-auto">
            {children}
          </main>
        </div>
      </div>
    </Providers>
  );
}
