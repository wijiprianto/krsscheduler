import type { Metadata } from 'next';
import './globals.css';
import { Sidebar } from '@/components/layout/Sidebar';

export const metadata: Metadata = {
  title: 'KRS Scheduler & SKS Simulator',
  description: 'Sistem Perencanaan KRS Anti-Bentrok & Simulasi IPK Mahasiswa',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="id">
      <body className="relative min-h-screen overflow-x-hidden bg-sky-200 text-slate-900 antialiased">
        <div
          className="pointer-events-none fixed inset-0 -z-20 bg-cover bg-center bg-no-repeat"
          style={{ backgroundImage: "url('/images/bg-totoro.jpg')" }}
        />
        <div className="pointer-events-none fixed inset-0 -z-10 bg-gradient-to-b from-sky-900/10 via-white/10 to-emerald-950/15" />

        <div className="mx-auto flex min-h-screen w-full flex-col lg:flex-row lg:items-stretch lg:gap-3.5 lg:p-3.5">
          <Sidebar />
          <main className="min-w-0 flex-1 px-4 pb-5 lg:p-0">
            {children}
          </main>
        </div>
      </body>
    </html>
  );
}