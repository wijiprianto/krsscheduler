'use client';

import { BrandLogo } from '@/components/brand/BrandLogo';
import { GlassSelect } from '@/components/ui/GlassSelect';

import { Suspense, useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  CalendarDays,
  Database,
  GitCompareArrows,
  GraduationCap,
  Share2,
  PanelLeftClose,
  PanelLeftOpen,
  Settings,
  Menu,
  X,
  Sparkles,
  LogIn,
  LogOut,
  UserCheck,
  CloudCheck,
  Loader2,
  Image as ImageIcon,
  Camera,
  Trash2,
} from 'lucide-react';
import type { User, Session, AuthChangeEvent } from '@supabase/supabase-js';
import { useScheduleStore } from '@/lib/store/useScheduleStore';
import { getSupabaseBrowserClient } from '@/lib/supabase/client';
import { AuthModal } from '@/components/auth/AuthModal';
import { CustomBgModal } from '@/components/layout/CustomBgModal';

const MAIN_NAV = [
  { href: '/', label: 'Dashboard & Generator', badge: 'Utama', icon: CalendarDays },
  { href: '/courses', label: 'Bank Jadwal & Import', icon: Database },
  { href: '/compare', label: 'Perbandingan Jadwal', icon: GitCompareArrows },
  { href: '/curriculum', label: 'Kurikulum & Target IPK', icon: GraduationCap },
];

function SidebarContent() {
  const pathname = usePathname();
  const router = useRouter();
  const store = useScheduleStore();
  const {
    profile,
    courses,
    selectedCourseIds,
    preferences,
    pinnedScheduleIds,
    targetGrades,
    curriculumRecords,
    generatedSchedules,
    activeCombinationIndex,
    updateProfile,
  } = store;

  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openProfile, setOpenProfile] = useState(false);
  const [openCustomBg, setOpenCustomBg] = useState(false);
  const [openAuth, setOpenAuth] = useState(false);
  const [authUser, setAuthUser] = useState<User | null>(null);
  const [syncStatus, setSyncStatus] = useState<'idle' | 'syncing' | 'synced'>('idle');
  const [sharing, setSharing] = useState(false);
  const [avatarError, setAvatarError] = useState(false);
const [formState, setFormState] = useState(profile);

  const hasHydratedCloud = useRef(false);
  const avatarFileInputRef = useRef<HTMLInputElement | null>(null);
  const skipNextUpload = useRef(false);

  useEffect(() => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;

    let mounted = true;

    async function hydrateUserAndSchedule(user: User | null) {
      if (!mounted) return;
      setAuthUser(user);
      setAvatarError(false);

      if (!user) {
        hasHydratedCloud.current = false;
        setSyncStatus('idle');
        return;
      }

      const prevOwnerId = localStorage.getItem('krs-active-user-id');
      const isDifferentAccount = prevOwnerId !== null && prevOwnerId !== user.id;
      localStorage.setItem('krs-active-user-id', user.id);
      window.dispatchEvent(new CustomEvent('krs-bg-updated'));

      const googleName =
        user.user_metadata?.full_name ||
        user.user_metadata?.name ||
        user.email?.split('@')[0] ||
        '';

      setSyncStatus('syncing');
      const { data, error } = await supabase
        .from('user_schedules')
        .select('state')
        .eq('user_id', user.id)
        .maybeSingle();

      if (!mounted) return;

      const emptyBaseState = {
        courses: [],
        selectedCourseIds: [],
        preferences: {
          avoidEarlyMorning: false,
          freeDays: [],
          maxGapMinutes: null,
          lockedSections: {},
          sortBy: 'efficiency' as const,
        },
        generatedSchedules: [],
        blockedByCourse: null,
        activeCombinationIndex: 0,
        pinnedScheduleIds: [],
        targetGrades: {},
        maxCredits: 20,
        curriculumRecords: [],
        targetGraduationGpa: 3.5,
        totalRequiredCredits: 144,
        profile: {
          fullName: googleName,
          nim: '',
          studyProgram: '',
          university: '',
          classGroup: '',
          cohortYear: '',
          academicPeriod: '',
          currentSemester: 1,
          maxCredits: 20,
          targetGraduationGpa: 3.5,
          totalRequiredCredits: 144,
          semesterTargetIps: {},
          toeflScore: 0,
          minToeflScore: 450,
          takScore: 0,
          minTakScore: 100,
          reqWajibCredits: 0,
          reqPilihanCredits: 0,
          reqMbkmCredits: 0,
        },
      };

      if (!error && data?.state && Object.keys(data.state).length > 0) {
        skipNextUpload.current = true;
        useScheduleStore.setState({
          ...emptyBaseState,
          ...data.state,
          profile: {
            ...emptyBaseState.profile,
            ...(data.state.profile || {}),
            fullName: data.state.profile?.fullName?.trim() || googleName,
          },
        });
        useScheduleStore.getState().recomputeSchedules();
      } else {
        skipNextUpload.current = true;
        if (isDifferentAccount || prevOwnerId === null) {
          useScheduleStore.setState(emptyBaseState);
        } else if (!useScheduleStore.getState().profile.fullName) {
          updateProfile({ fullName: googleName });
        }
      }

      const loadedBg = useScheduleStore.getState().profile?.background;
      if (loadedBg && loadedBg.type) {
        localStorage.setItem(`krs-bg-meta-${user.id}`, JSON.stringify(loadedBg));
      }
      window.dispatchEvent(new CustomEvent('krs-bg-updated'));

      hasHydratedCloud.current = true;
      setSyncStatus('synced');
    }

    supabase.auth.getSession().then(({ data: { session } }: { data: { session: Session | null } }) => {
      hydrateUserAndSchedule(session?.user ?? null);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event: AuthChangeEvent, session: Session | null) => {
      hydrateUserAndSchedule(session?.user ?? null);
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (!authUser || !hasHydratedCloud.current) return;
    if (skipNextUpload.current) {
      skipNextUpload.current = false;
      return;
    }

    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;

    const timer = setTimeout(async () => {
      setSyncStatus('syncing');
      const payload = {
        profile,
        courses,
        selectedCourseIds,
        preferences,
        pinnedScheduleIds,
        targetGrades,
        curriculumRecords,
      };

      const { error } = await supabase.from('user_schedules').upsert(
        {
          user_id: authUser.id,
          state: payload,
          updated_at: new Date().toISOString(),
        },
        { onConflict: 'user_id' }
      );

      if (!error) setSyncStatus('synced');
    }, 900);

    return () => clearTimeout(timer);
  }, [
    authUser,
    profile,
    courses,
    selectedCourseIds,
    preferences,
    pinnedScheduleIds,
    targetGrades,
    curriculumRecords,
  ]);

  const handleLogout = async () => {
    const supabase = getSupabaseBrowserClient();
    if (supabase) await supabase.auth.signOut();
    Object.keys(localStorage).forEach((k) => {
      if (k.toLowerCase().includes('krs') || k.toLowerCase().includes('schedule')) {
        localStorage.removeItem(k);
      }
      if (k === 'krs-active-user-id') { localStorage.removeItem(k);
      }
    });
    setAuthUser(null);
    setSyncStatus('idle');
    hasHydratedCloud.current = false;
    window.location.href = '/login';
  };

  const activeSchedule = generatedSchedules[activeCombinationIndex] || null;
  const selectedCredits = courses
    .filter((c) => selectedCourseIds.includes(c.id))
    .reduce((sum, c) => sum + c.credits, 0);

  const authMetaName =
    authUser?.user_metadata?.full_name ||
    authUser?.user_metadata?.name ||
    authUser?.email?.split('@')[0];

  const displayName =
    (profile.fullName?.trim() || authMetaName || 'Mahasiswa');

  const googleAvatarUrl = authUser?.user_metadata?.avatar_url as string | undefined;
  const avatarUrl = profile.avatarUrl?.trim() || googleAvatarUrl;

  const initials = displayName
    .split(' ')
    .map((n: string) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const handleOpenModal = () => {
    setFormState({
      ...profile,
      fullName: displayName,
      avatarUrl: profile.avatarUrl || '',
    });
    setOpenProfile(true);
    setMobileOpen(false);
  };

  const handleAvatarFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.type === 'image/gif') {
      if (file.size > 2 * 1024 * 1024) {
        alert('Ukuran GIF profil maksimal 2 MB agar tetap ringan saat sinkronisasi.');
        return;
      }
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          setFormState((prev) => ({ ...prev, avatarUrl: reader.result as string }));
        }
      };
      reader.readAsDataURL(file);
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const size = 256;
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        // Crop tengah persegi (center-square) agar tidak gepeng
        const minSide = Math.min(img.width, img.height);
        const sx = (img.width - minSide) / 2;
        const sy = (img.height - minSide) / 2;
        ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);

        const dataUrl = canvas.toDataURL('image/webp', 0.86);
        setFormState((prev) => ({ ...prev, avatarUrl: dataUrl }));
      };
      if (typeof reader.result === 'string') {
        img.src = reader.result;
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile({
      ...formState,
      currentSemester: Number(formState.currentSemester),
      maxCredits: Number(formState.maxCredits),
      totalRequiredCredits: Number(formState.totalRequiredCredits),
      toeflScore: Number(formState.toeflScore),
      takScore: Number(formState.takScore),
      avatarUrl: formState.avatarUrl?.trim() || '',
    });
    setOpenProfile(false);
  };

  const handleShareQuick = async () => {
    setMobileOpen(false);
    if (!activeSchedule) {
      router.push('/');
      return;
    }

    const supabase = getSupabaseBrowserClient();
    if (supabase && authUser) {
      setSharing(true);
      const slug = `${displayName
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '')
        .slice(0, 18)}-${Math.random().toString(36).substring(2, 7)}`;

      const { error } = await supabase.from('saved_schedules').insert({
        user_id: authUser.id,
        share_slug: slug,
        title: displayName,
        schedule_snapshot: {
          ownerName: displayName,
          studyProgram: profile.studyProgram,
          cohortYear: profile.cohortYear,
          classGroup: profile.classGroup,
          university: profile.university,
          academicPeriod: profile.academicPeriod,
          schedule: activeSchedule,
          courses,
        },
      });

      setSharing(false);
      if (!error) {
        router.push(`/share/${slug}`);
        return;
      }
    }

    const payload = {
      ownerName: displayName,
      studyProgram: profile.studyProgram,
      cohortYear: profile.cohortYear,
      classGroup: profile.classGroup,
      university: profile.university,
      academicPeriod: profile.academicPeriod,
      schedule: activeSchedule,
      courses,
    };
    const encoded = btoa(encodeURIComponent(JSON.stringify(payload)));
    router.push(`/share/local-${encoded}`);
  };

  const renderNavBody = (isMobile = false) => {
    const isMini = collapsed && !isMobile;

    return (
      <div className="flex h-full flex-col justify-between p-4">
        <div>
          <div
            className={`flex items-center ${
              isMini ? 'justify-center' : 'justify-between'
            } border-b border-white/70 pb-4`}
          >
            <Link
              href="/"
              onClick={() => setMobileOpen(false)}
              className="flex min-w-0 items-center gap-2.5"
            >
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl overflow-hidden p-0">
                <BrandLogo size={40} className="h-full w-full rounded-2xl" />
              </div>
              <div
                className={`overflow-hidden whitespace-nowrap transition-all duration-400 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                  isMini ? 'max-w-0 -translate-x-2 opacity-0' : 'max-w-[140px] translate-x-0 opacity-100'
                }`}
              >
                <h1 className="truncate text-sm font-bold tracking-tight text-slate-900">
                  Cadence
                </h1>
                <p className="truncate text-[11px] font-medium text-slate-600">
                  SKS &amp; IPK Simulator
                </p>
              </div>
            </Link>

            {!isMobile && !isMini && (
              <button
                type="button"
                onClick={() => setCollapsed(true)}
                title="Perkecil Sidebar"
                className="adv-glass-btn shrink-0 rounded-xl p-2 text-slate-500"
              >
                <PanelLeftClose className="h-4 w-4" />
              </button>
            )}
          </div>

          {!isMobile && isMini && (
            <div className="mt-4 flex justify-center">
              <button
                type="button"
                onClick={() => setCollapsed(false)}
                title="Perluas Sidebar"
                className="adv-glass-btn rounded-xl p-2 text-slate-500"
              >
                <PanelLeftOpen className="h-4 w-4" />
              </button>
            </div>
          )}

          <div
            className={`overflow-hidden transition-all duration-450 ease-[cubic-bezier(0.16,1,0.3,1)] ${
              isMini
                ? 'pointer-events-none mt-0 mb-0 max-h-0 -translate-y-1 opacity-0'
                : 'mt-4 mb-5 max-h-36 translate-y-0 opacity-100'
            }`}
          >
            <div className="adv-glass-tile min-w-[200px] whitespace-nowrap rounded-2xl p-3.5">
              <div className="flex items-center justify-between text-[11px]">
                <span className="font-semibold text-slate-600">
                  Semester {profile.currentSemester}
                </span>
                <span className="rounded-full border-white/90 bg-white/40 px-2 py-0.5 font-bold text-blue-600 tabular-nums shadow-2xs">
                  {selectedCredits} / {profile.maxCredits} SKS
                </span>
              </div>
              <div className="mt-2.5 h-2.5 overflow-hidden rounded-full border-white/80 bg-slate-200/50 p-0.5">
                <div
                  style={{
                    width: `${Math.min(
                      100,
                      Math.round((selectedCredits / (profile.maxCredits || 20)) * 100)
                    )}%`,
                  }}
                  className="h-full rounded-full bg-gradient-to-r from-blue-500 via-indigo-500 to-cyan-500 transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]"
                />
              </div>
              <p className="mt-2 truncate text-[10px] font-medium text-slate-500">
                {[profile.studyProgram, profile.classGroup].filter(Boolean).join(' • ') || 'Profil akademik belum diatur'}
              </p>
            </div>
          </div>

          <div className="mt-3 space-y-1">
            <p
              className={`overflow-hidden whitespace-nowrap px-2 text-[10px] font-bold tracking-wider text-slate-500 uppercase transition-all duration-350 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                isMini ? 'max-h-0 pb-0 opacity-0' : 'max-h-6 pb-1.5 opacity-100'
              }`}
            >
              Menu Utama
            </p>
            <nav className="space-y-2">
              {MAIN_NAV.map((item) => {
                const Icon = item.icon;
                const isActive = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    title={isMini ? item.label : undefined}
                    className={`group flex items-center overflow-hidden whitespace-nowrap ${
                      isMini ? 'justify-center px-2' : 'justify-between px-3.5'
                    } rounded-2xl py-2.5 text-xs transition-all duration-400 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                      isActive
                        ? 'border-white bg-gradient-to-r from-white/95 via-blue-50/90 to-indigo-50/85 font-bold text-blue-700 shadow-[0_10px_24px_-6px_rgba(37,99,235,0.24),inset_0_1.5px_1px_rgba(255,255,255,1)]'
                        : 'adv-glass-btn font-medium text-slate-500 hover:text-slate-900'
                    }`}
                  >
                    <div className="flex min-w-0 items-center">
                      <Icon
                        className={`h-4 w-4 shrink-0 transition-colors duration-300 ${
                          isActive
                            ? 'text-blue-600'
                            : 'text-slate-600 group-hover:text-blue-600'
                        }`}
                      />
                      <span
                        className={`overflow-hidden whitespace-nowrap leading-snug transition-all duration-400 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                          isMini
                            ? 'ml-0 max-w-0 -translate-x-1.5 opacity-0'
                            : 'ml-2.5 max-w-[160px] translate-x-0 opacity-100'
                        }`}
                      >
                        {item.label}
                      </span>
                    </div>
                    {item.badge && isActive && (
                      <span
                        className={`shrink-0 overflow-hidden whitespace-nowrap rounded-full border-blue-200/80 bg-blue-500/10 text-[9px] font-bold text-blue-700 transition-all duration-350 ${
                          isMini ? 'max-w-0 px-0 py-0 opacity-0' : 'max-w-[60px] px-1.5 py-0.5 opacity-100'
                        }`}
                      >
                        {item.badge}
                      </span>
                    )}
                  </Link>
                );
              })}
            </nav>
          </div>

          <div className="mt-6 space-y-1">
            <p
              className={`overflow-hidden whitespace-nowrap px-2 text-[10px] font-bold tracking-wider text-slate-500 uppercase transition-all duration-350 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                isMini ? 'max-h-0 pb-0 opacity-0' : 'max-h-6 pb-1.5 opacity-100'
              }`}
            >
              Aksi &amp; Kolaborasi
            </p>
            <div className="space-y-2">
              <button
                type="button"
                disabled={sharing}
                onClick={handleShareQuick}
                title={isMini ? 'Bagikan Jadwal' : undefined}
                className={`adv-glass-btn flex w-full items-center overflow-hidden whitespace-nowrap ${
                  isMini ? 'justify-center px-2' : 'px-3.5'
                } rounded-2xl py-2.5 text-xs transition-all duration-400 ease-[cubic-bezier(0.16,1,0.3,1)] disabled:opacity-60`}
              >
                {sharing ? (
                  <Loader2 className="h-4 w-4 shrink-0 animate-spin text-blue-500" />
                ) : (
                  <Share2 className="h-4 w-4 shrink-0 text-blue-500" />
                )}
                <span
                  className={`overflow-hidden whitespace-nowrap transition-all duration-400 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                    isMini
                      ? 'ml-0 max-w-0 -translate-x-1.5 opacity-0'
                      : 'ml-3 max-w-[160px] translate-x-0 opacity-100'
                  }`}
                >
                  {sharing ? 'Membuat Tautan...' : 'Bagikan Jadwal'}
                </span>
              </button>

              <button
                type="button"
                onClick={handleOpenModal}
                title={isMini ? 'Pengaturan Akademik' : undefined}
                className={`adv-glass-btn flex w-full items-center overflow-hidden whitespace-nowrap ${
                  isMini ? 'justify-center px-2' : 'px-3.5'
                } rounded-2xl py-2.5 text-xs transition-all duration-400 ease-[cubic-bezier(0.16,1,0.3,1)]`}
              >
                <Settings className="h-4 w-4 shrink-0 text-indigo-500" />
                <span
                  className={`overflow-hidden whitespace-nowrap transition-all duration-400 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                    isMini
                      ? 'ml-0 max-w-0 -translate-x-1.5 opacity-0'
                      : 'ml-3 max-w-[160px] translate-x-0 opacity-100'
                  }`}
                >
                  Atur Semester &amp; Profil
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  setOpenCustomBg(true);
                }}
                title={isMini ? 'Custom Background' : undefined}
                className={`adv-glass-btn flex w-full items-center overflow-hidden whitespace-nowrap ${
                  isMini ? 'justify-center px-2' : 'px-3.5'
                } rounded-2xl py-2.5 text-xs transition-all duration-400 ease-[cubic-bezier(0.16,1,0.3,1)]`}
              >
                <ImageIcon className="h-4 w-4 shrink-0 text-emerald-600" />
                <span
                  className={`overflow-hidden whitespace-nowrap transition-all duration-400 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                    isMini
                      ? 'ml-0 max-w-0 -translate-x-1.5 opacity-0'
                      : 'ml-3 max-w-[160px] translate-x-0 opacity-100'
                  }`}
                >
                  Custom Background
                </span>
              </button>
            </div>
          </div>
        </div>

        <div className="pt-4">
          {!authUser ? (
            isMini ? (
              <div className="flex justify-center">
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    setOpenAuth(true);
                  }}
                  title="Masuk / Daftar Akun"
                  className="adv-glass-btn-primary flex h-10 w-10 items-center justify-center rounded-2xl transition hover:scale-105"
                >
                  <LogIn className="h-4 w-4" />
                </button>
              </div>
            ) : (
              <div className="adv-glass-tile rounded-2xl p-3">
                <div className="space-y-2.5">
                  <div className="flex items-center gap-2">
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-blue-500/15 text-blue-700">
                      <UserCheck className="h-4 w-4" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-slate-900">
                        Akun Mahasiswa
                      </p>
                      <p className="truncate text-[10px] text-slate-600">
                        Sinkron cloud &amp; bagikan jadwal
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setMobileOpen(false);
                      setOpenAuth(true);
                    }}
                    className="adv-glass-btn-primary flex w-full items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-bold"
                  >
                    <LogIn className="h-3.5 w-3.5" />
                    <span>Masuk / Daftar</span>
                  </button>
                </div>
              </div>
            )
          ) : (
            <div
              className={`flex items-center ${isMini ? 'mx-auto h-10 w-10 shrink-0 justify-center overflow-hidden rounded-xl p-0' : 'adv-glass-tile w-full min-w-0 gap-3 overflow-hidden rounded-2xl p-3'}`}
            >
              <button
                type="button"
                onClick={handleOpenModal}
                className={isMini ? 'flex h-10 w-10 shrink-0 items-center justify-center p-0' : 'flex min-w-0 flex-1 items-center gap-3 overflow-hidden text-left'}
              >
                {avatarUrl && !avatarError ? (
                  <img
                    src={avatarUrl} key={`${avatarUrl}|${authUser?.id ?? ''}`}
                    alt={displayName}
                    referrerPolicy="no-referrer"
                    onError={() => setAvatarError(true)}
                    className={isMini ? 'h-10 w-10 shrink-0 rounded-xl object-cover' : 'aspect-square h-9 w-9 min-h-9 min-w-9 shrink-0 rounded-xl object-cover'}
                  />
                ) : (
                  <div className={isMini ? 'flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-900 text-sm font-bold text-white' : 'flex aspect-square h-9 w-9 min-h-9 min-w-9 shrink-0 items-center justify-center rounded-xl bg-slate-900 text-xs font-bold text-white'}>
                    {initials || 'MH'}
                  </div>
                )}
                {!isMini && (
                  <div className="min-w-0 flex-1 pr-2">
                    <div className="flex min-w-0 items-center gap-1.5">
                      <p className="truncate text-xs font-bold text-slate-900">
                        {displayName}
                      </p>
                      {syncStatus === 'synced' && (
                        <span title="Tersinkron ke Cloud" className="inline-flex shrink-0"><CloudCheck className="h-3.5 w-3.5 text-emerald-600" /></span>
                      )}
                    </div>
                    <p className="truncate text-[10px] font-medium text-slate-600">
                      {authUser.email || profile.university}
                    </p>
                  </div>
                )}
              </button>

              {!isMini && (
                <button
                  type="button"
                  onClick={handleLogout}
                  title="Keluar Akun"
                  className="shrink-0 rounded-xl p-1.5 text-slate-500 transition hover:bg-rose-500/15 hover:text-rose-600"
                >
                  <LogOut className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <>
      <div className="sticky top-0 z-30 flex items-center justify-between border-b border-white/80 bg-white/40 px-4 py-3 backdrop-blur-2xl lg:hidden">
        <Link href="/" className="flex items-center gap-2.5">
          <div className="adv-glass-btn-primary flex h-9 w-9 items-center justify-center rounded-xl">
            <CalendarDays className="h-4 w-4" />
          </div>
          <div>
            <p className="text-xs font-bold text-slate-900">Cadence</p>
            <p className="text-[10px] font-medium text-slate-500">
              Sem {profile.currentSemester} • {selectedCredits}/{profile.maxCredits} SKS
            </p>
          </div>
        </Link>

        <button
          type="button"
          onClick={() => setMobileOpen(true)}
          className="adv-glass-btn rounded-xl p-2 text-slate-600"
        >
          <Menu className="h-5 w-5" />
        </button>
      </div>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden anim-modal-backdrop">
          <div
            className="fixed inset-0 bg-slate-900/25 backdrop-blur-sm anim-modal-backdrop"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-10 flex w-72 flex-col border-r border-white/85 bg-white/40 backdrop-blur-2xl shadow-2xl">
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              className="adv-glass-btn absolute top-4 right-4 rounded-xl p-1.5 text-slate-500"
            >
              <X className="h-4 w-4" />
            </button>
            {renderNavBody(true)}
          </aside>
        </div>
      )}

      <aside
        className={`sidebar-smooth-width hidden shrink-0 lg:sticky lg:top-3.5 lg:block lg:self-start ${
          collapsed ? 'w-[80px]' : 'w-[248px]'
        }`}
      >
        <div className="adv-glass-card flex h-[calc(100vh-1.75rem)] w-full flex-col overflow-hidden rounded-[26px] anim-section-in anim-stagger-1">
          {renderNavBody(false)}
        </div>
      </aside>

      <AuthModal open={openAuth} onClose={() => setOpenAuth(false)} />
      <CustomBgModal open={openCustomBg} onClose={() => setOpenCustomBg(false)} />

      {openProfile && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/25 p-4 backdrop-blur-md anim-modal-backdrop">
          <div className="adv-glass-card w-full max-w-lg rounded-[28px] p-6 anim-section-in anim-stagger-2">
            <div className="mb-4 flex items-center justify-between border-b border-white/75 pb-3">
              <div className="flex items-center gap-2.5">
                <div className="adv-glass-btn-primary flex h-9 w-9 items-center justify-center rounded-xl">
                  <Sparkles className="h-4 w-4" />
                </div>
                <div>
                  <h2 className="text-sm font-bold text-slate-900">
                    Pengaturan Kondisi Akademik Mahasiswa
                  </h2>
                  <p className="text-[11px] font-medium text-slate-600">
                    Sesuaikan semester aktif, kuota SKS, dan identitas kampus
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setOpenProfile(false)}
                className="adv-glass-btn rounded-xl p-1.5 text-slate-500"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSaveProfile} className="space-y-3 text-xs">
              {/* Custom Foto Profil */}
              <div className="adv-glass-tile flex items-center gap-3.5 rounded-2xl p-3">
                <div className="relative h-14 w-14 shrink-0">
                  {(formState.avatarUrl?.trim() || googleAvatarUrl) ? (
                    <img
                      src={formState.avatarUrl?.trim() || googleAvatarUrl} key={formState.avatarUrl?.trim() || googleAvatarUrl || 'preview'}
                      alt="Preview Foto Profil"
                      referrerPolicy="no-referrer"
                      className="h-14 w-14 rounded-2xl border border-white/90 object-cover shadow-xs"
                    />
                  ) : (
                    <div className="aspect-square shrink-0 adv-glass-btn-primary flex h-14 w-14 items-center justify-center rounded-2xl text-sm font-bold">
                      {initials || 'MH'}
                    </div>
                  )}
                </div>

                <div className="min-w-0 flex-1 space-y-1.5">
                  <p className="text-xs font-bold text-slate-900">Foto Profil Akun</p>
                  <div className="flex flex-wrap items-center gap-2">
                    <input
                      ref={avatarFileInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleAvatarFileSelect}
                      className="hidden"
                    />
                    <button
                      type="button"
                      onClick={() => avatarFileInputRef.current?.click()}
                      className="adv-glass-btn inline-flex items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-[11px] font-bold text-blue-700 hover:bg-white/80"
                    >
                      <Camera className="h-3.5 w-3.5" />
                      <span>Unggah Foto</span>
                    </button>

                    {formState.avatarUrl?.trim() && (
                      <button
                        type="button"
                        onClick={() => setFormState({ ...formState, avatarUrl: '' })}
                        className="inline-flex items-center gap-1 rounded-xl border border-rose-200/80 bg-rose-500/10 px-2.5 py-1.5 text-[11px] font-semibold text-rose-700 hover:bg-rose-500/20"
                      >
                        <Trash2 className="h-3 w-3" />
                        <span>Hapus</span>
                      </button>
                    )}
                  </div>
                  <input
                    type="url"
                    value={formState.avatarUrl?.startsWith('data:') ? '' : (formState.avatarUrl || '')}
                    onChange={(e) => setFormState({ ...formState, avatarUrl: e.target.value })}
                    placeholder="Atau tempel URL foto profil (https://...)"
                    className="adv-glass-input w-full rounded-lg px-2.5 py-1 text-[11px]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block font-semibold text-slate-600">
                    Nama Mahasiswa
                  </label>
                  <input
                    type="text"
                    value={formState.fullName}
                    onChange={(e) =>
                      setFormState({ ...formState, fullName: e.target.value })
                    }
                    className="adv-glass-input w-full rounded-xl px-3 py-2"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-semibold text-slate-600">
                    NIM
                  </label>
                  <input
                    type="text"
                    value={formState.nim}
                    onChange={(e) =>
                      setFormState({ ...formState, nim: e.target.value })
                    }
                    placeholder="103012600..."
                    className="adv-glass-input w-full rounded-xl px-3 py-2"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block font-semibold text-slate-600">
                    Program Studi
                  </label>
                  <input
                    type="text"
                    value={formState.studyProgram}
                    onChange={(e) =>
                      setFormState({
                        ...formState,
                        studyProgram: e.target.value,
                      })
                    }
                    className="adv-glass-input w-full rounded-xl px-3 py-2"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-semibold text-slate-600">
                    Universitas
                  </label>
                  <input
                    type="text"
                    value={formState.university}
                    onChange={(e) =>
                      setFormState({ ...formState, university: e.target.value })
                    }
                    className="adv-glass-input w-full rounded-xl px-3 py-2"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2.5">
                <div>
                  <label className="mb-1 block font-semibold text-slate-600">
                    Kelas Asal
                  </label>
                  <input
                    type="text"
                    value={formState.classGroup}
                    onChange={(e) =>
                      setFormState({ ...formState, classGroup: e.target.value })
                    }
                    className="adv-glass-input w-full rounded-xl px-2.5 py-2"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-semibold text-slate-600">
                    Angkatan
                  </label>
                  <input
                    type="text"
                    value={formState.cohortYear}
                    onChange={(e) =>
                      setFormState({ ...formState, cohortYear: e.target.value })
                    }
                    className="adv-glass-input w-full rounded-xl px-2.5 py-2"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-semibold text-slate-600">
                    Periode Akademik
                  </label>
                  <input
                    type="text"
                    value={formState.academicPeriod}
                    onChange={(e) =>
                      setFormState({
                        ...formState,
                        academicPeriod: e.target.value,
                      })
                    }
                    className="adv-glass-input w-full rounded-xl px-2.5 py-2"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2.5">
                <div>
                  <label className="mb-1 block font-semibold text-slate-600">
                    Semester Sekarang
                  </label>
                  <GlassSelect
                    value={formState.currentSemester}
                    onChange={(e) =>
                      setFormState({
                        ...formState,
                        currentSemester: Number(e.target.value),
                      })
                    }
                    className="adv-glass-input w-full rounded-xl px-2.5 py-2 font-medium"
                  >
                    {[1, 2, 3, 4, 5, 6, 7, 8].map((s) => (
                      <option key={s} value={s}>
                        Semester {s}
                      </option>
                    ))}
                  </GlassSelect>
                </div>
                <div>
                  <label className="mb-1 block font-semibold text-slate-600">
                    Jatah Maks SKS
                  </label>
                  <input
                    type="number"
                    min={12}
                    max={24}
                    value={formState.maxCredits}
                    onChange={(e) =>
                      setFormState({
                        ...formState,
                        maxCredits: Number(e.target.value),
                      })
                    }
                    className="adv-glass-input w-full rounded-xl px-2.5 py-2 font-medium"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-semibold text-slate-600">
                    Total SKS Lulus
                  </label>
                  <input
                    type="number"
                    min={100}
                    max={160}
                    value={formState.totalRequiredCredits}
                    onChange={(e) =>
                      setFormState({
                        ...formState,
                        totalRequiredCredits: Number(e.target.value),
                      })
                    }
                    className="adv-glass-input w-full rounded-xl px-2.5 py-2 font-medium"
                  />
                </div>
              </div>

              <div className="mt-4 flex justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setOpenProfile(false)}
                  className="adv-glass-btn rounded-xl px-4 py-2 text-xs"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="adv-glass-btn-primary rounded-xl px-4 py-2 text-xs"
                >
                  Terapkan ke Semua Halaman
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}

export function Sidebar() {
  return (
    <Suspense
      fallback={
        <aside className="hidden w-[248px] shrink-0 lg:block">
          <div className="adv-glass-card h-[calc(100vh-2.5rem)] rounded-[28px] anim-section-in anim-stagger-3" />
        </aside>
      }
    >
      <SidebarContent />
    </Suspense>
  );
}