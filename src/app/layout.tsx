import { Plus_Jakarta_Sans, JetBrains_Mono } from 'next/font/google';
import { Suspense } from 'react';
import type { Metadata } from 'next';
import './globals.css';
import { AppShell } from '@/components/layout/AppShell';
import { DynamicBackground } from '@/components/layout/DynamicBackground';

const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-sans',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-mono',
  display: 'swap',
});
export const metadata: Metadata = {
  title: 'Cadence — Conflict-Free Course Planner & GPA Simulator',
  description: 'Susun jadwal kuliah anti-bentrok, simulasikan target IPS, dan bagikan rencana KRS dalam satu tampilan.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="id" className={`${jakarta.variable} ${jetbrainsMono.variable}`}>
      <body className={`font-sans antialiased relative min-h-screen overflow-x-clip bg-sky-200 text-slate-900`}>
        <DynamicBackground />
        <Suspense fallback={null}><AppShell>{children}</AppShell></Suspense>
      </body>
    </html>
  );
}