'use client';

import { useEffect, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { CalendarDays, Sparkles } from 'lucide-react';
import type { AuthChangeEvent, Session } from '@supabase/supabase-js';
import { getSupabaseBrowserClient } from '@/lib/supabase/client';
import { Sidebar } from '@/components/layout/Sidebar';

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();

  const isPublicShare = pathname.startsWith('/share/');
  const isLoginRoute = pathname === '/login';

  const [showSplash, setShowSplash] = useState(!isPublicShare);
  const [splashExiting, setSplashExiting] = useState(false);
  const [splashStage, setSplashStage] = useState<'checking' | 'ready'>('checking');
  const [authChecked, setAuthChecked] = useState(isPublicShare);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    if (isPublicShare) {
      setShowSplash(false);
      setAuthChecked(true);
      return;
    }

    const supabase = getSupabaseBrowserClient();
    let mounted = true;
    const startTime = Date.now();

    const stageTimer = setTimeout(() => {
      if (mounted) setSplashStage('ready');
    }, 650);

    async function checkSession() {
      let hasUser = false;
      if (supabase) {
        const {
          data: { session },
        } = await supabase.auth.getSession();
        hasUser = Boolean(session?.user);
      }

      if (!mounted) return;
      setIsAuthenticated(hasUser);
      setAuthChecked(true);

      const elapsed = Date.now() - startTime;
      const remaining = Math.max(0, 1500 - elapsed);

      setTimeout(() => {
        if (!mounted) return;
        if (!hasUser && !isLoginRoute) {
          router.replace('/login');
        } else if (hasUser && isLoginRoute) {
          router.replace('/');
        }

        setSplashExiting(true);
        setTimeout(() => {
          if (mounted) setShowSplash(false);
        }, 520);
      }, remaining);
    }

    checkSession();

    const subscription = supabase?.auth.onAuthStateChange((_event: AuthChangeEvent, session: Session | null) => {
      if (!mounted) return;
      const hasUser = Boolean(session?.user);
      setIsAuthenticated(hasUser);
      if (!hasUser && !pathname.startsWith('/share/') && pathname !== '/login') {
        router.replace('/login');
      } else if (hasUser && pathname === '/login') {
        router.replace('/');
      }
    }).data.subscription;

    return () => {
      mounted = false;
      clearTimeout(stageTimer);
      subscription?.unsubscribe();
    };
  }, [isPublicShare, isLoginRoute, pathname, router]);

  if (isPublicShare) {
    return <main className="min-h-screen w-full px-4 py-5">{children}</main>;
  }

  return (
    <>
      {showSplash && (
        <div
          className={`fixed inset-0 z-[100] flex flex-col items-center justify-center bg-slate-900/20 backdrop-blur-2xl transition-all duration-500 ease-out ${
            splashExiting
              ? 'pointer-events-none -translate-y-2 scale-[1.03] opacity-0'
              : 'translate-y-0 scale-100 opacity-100'
          }`}
        >
          {/* Ambient Glow Lembut */}
          <div className="pointer-events-none absolute h-72 w-72 animate-pulse rounded-full bg-blue-500/20 blur-3xl" />

          <div className="adv-glass-card relative flex w-[320px] animate-[splashCardIn_0.65s_cubic-bezier(0.16,1,0.3,1)_forwards] flex-col items-center rounded-[34px] px-8 py-9 text-center shadow-2xl sm:w-[350px]">
            {/* Ikon Logo dengan Ring Cahaya */}
            <div className="relative mb-4">
              <div className="absolute -inset-2.5 rounded-3xl bg-gradient-to-tr from-blue-500/30 to-cyan-400/30 blur-md" />
              <div className="adv-glass-btn-primary relative flex h-16 w-16 animate-[iconPop_0.75s_cubic-bezier(0.22,1,0.36,1)_forwards] items-center justify-center rounded-2xl shadow-xl">
                <CalendarDays className="h-8 w-8" />
              </div>
            </div>

            <div className="inline-flex items-center gap-1.5 rounded-full border border-white/80 bg-white/60 px-3 py-0.5 text-[10px] font-bold text-blue-700 shadow-2xs">
              <Sparkles className="h-3 w-3" />
              <span>Smart Academic Planner</span>
            </div>

            <h1 className="mt-3 text-xl font-extrabold tracking-tight text-slate-900">
              KRS Scheduler
            </h1>

            <p className="mt-1 h-4 text-xs font-medium text-slate-600 transition-opacity duration-300">
              {splashStage === 'checking'
                ? 'Memverifikasi sesi akun...'
                : 'Menyiapkan ruang jadwal & SKS...'}
            </p>

            {/* Progress Bar Halus */}
            <div className="mt-5 h-1.5 w-48 overflow-hidden rounded-full border border-white/70 bg-white/50 p-0.5">
              <div className="h-full w-full origin-left animate-[splashProgress_1.45s_cubic-bezier(0.25,1,0.5,1)_forwards] rounded-full bg-gradient-to-r from-blue-600 via-indigo-500 to-sky-400" />
            </div>
          </div>
        </div>
      )}

      {isLoginRoute ? (
        children
      ) : (
        <div
          className={`mx-auto flex min-h-screen w-full flex-col lg:flex-row lg:items-stretch lg:gap-3.5 lg:p-3.5 ${
            !authChecked || !isAuthenticated ? 'pointer-events-none invisible' : 'visible'
          }`}
        >
          <Sidebar />
          <main className="min-w-0 flex-1 px-4 pb-5 lg:p-0">{children}</main>
        </div>
      )}
    </>
  );
}