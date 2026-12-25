import { Suspense } from 'react';
import type { Metadata } from 'next';
import './globals.css';
import { AppShell } from '@/components/layout/AppShell';
import { DynamicBackground } from '@/components/layout/DynamicBackground';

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
        <DynamicBackground />
        <Suspense fallback={null}><AppShell>{children}</AppShell></Suspense>
      </body>
    </html>
  );
}