'use client';

import { BrandLogo } from '@/components/brand/BrandLogo';
import { GlassSelect } from '@/components/ui/GlassSelect';

import { Suspense, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  CalendarDays,
  Database,
  GitCompareArrows,
  GraduationCap,
  Share2,
  ChevronDown,
  X,
  HelpCircle,
} from 'lucide-react';
import { useScheduleStore } from '@/lib/store/useScheduleStore';

const NAV_ITEMS = [
  { href: '/', label: 'Dashboard / Generator', icon: CalendarDays },
  { href: '/courses', label: 'Bank Jadwal & Import', icon: Database },
  { href: '/compare', label: 'Perbandingan Jadwal', icon: GitCompareArrows },
  { href: '/curriculum', label: 'Simulasi Kurikulum & IPK', icon: GraduationCap },
];

function NavBarContent() {
  const pathname = usePathname();
  const router = useRouter();
  const {
    profile,
    courses,
    generatedSchedules,
    activeCombinationIndex,
    updateProfile,
  } = useScheduleStore();

  const [openProfile, setOpenProfile] = useState(false);
  const [formState, setFormState] = useState(profile);

  const activeSchedule = generatedSchedules[activeCombinationIndex] || null;
  const initials = profile.fullName
    .split(' ')
    .map((n) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const handleOpenModal = () => {
    setFormState(profile);
    setOpenProfile(true);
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
    });
    setOpenProfile(false);
  };

  const handleShareQuick = () => {
    if (!activeSchedule) {
      router.push('/');
      return;
    }
    const payload = {
      ownerName: profile.fullName,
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

  return (
    <>
      <header className="sticky top-0 z-30 bg-white/35 backdrop-blur-md shadow-[0_6px_16px_rgba(197,201,209,0.65)]">
        <div className="mx-auto max-w-[1440px] px-4 py-3 sm:px-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-3">
              <Link href="/" className="flex items-center gap-3">
                <div className="adv-glass-btn-primary flex h-10 w-10 items-center justify-center rounded-2xl">
                  <BrandLogo size={28} />
                </div>
                <div>
                  <h1 className="text-sm font-bold leading-tight text-slate-900">
                    Cadence
                  </h1>
                  <p className="text-[11px] font-medium text-slate-600">
                    SKS Simulator
                  </p>
                </div>
              </Link>

              <div className="hidden items-center gap-2.5 sm:flex">
                <span className="adv-glass-input rounded-xl px-3 py-1.5 text-[11px] font-medium text-slate-600">
                  {profile.studyProgram} • {profile.university}
                </span>
                <span className="adv-glass-card-sm rounded-xl px-3 py-1.5 text-[11px] font-semibold text-blue-600 anim-section-in anim-stagger-1">
                  {profile.academicPeriod} • Sem {profile.currentSemester}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={handleOpenModal}
              className="adv-glass-btn flex items-center gap-2.5 rounded-2xl px-3.5 py-2 text-left"
            >
              <div className="aspect-square shrink-0 adv-glass-input flex h-8 w-8 items-center justify-center rounded-full text-[11px] font-bold text-blue-600">
                {initials || 'MH'}
              </div>
              <div>
                <p className="text-xs font-bold text-slate-900">
                  {profile.fullName}
                </p>
                <p className="text-[10px] text-slate-600">
                  {profile.nim ? `NIM ${profile.nim} • ` : ''}
                  Sem {profile.currentSemester} • Maks {profile.maxCredits} SKS
                </p>
              </div>
              <ChevronDown className={`h-3.5 w-3.5 text-slate-600 transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${openProfile ? 'rotate-180' : ''}`} />
            </button>
          </div>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 pt-1">
            <nav className="flex items-center gap-2 overflow-x-auto py-1">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const isActive = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`flex items-center gap-1.5 whitespace-nowrap rounded-xl px-3.5 py-2 text-xs transition ${
                      isActive
                        ? 'adv-glass-input font-bold text-blue-600'
                        : 'adv-glass-btn font-medium text-slate-500 hover:text-slate-900'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    {item.label}
                  </Link>
                );
              })}
              <button
                type="button"
                onClick={handleShareQuick}
                className="adv-glass-btn flex items-center gap-1.5 whitespace-nowrap rounded-xl px-3.5 py-2 text-xs font-medium text-slate-500 hover:text-slate-900"
              >
                <Share2 className="h-3.5 w-3.5" />
                Bagikan Jadwal
              </button>
            </nav>

            <button
              type="button"
              onClick={handleOpenModal}
              className="adv-glass-btn inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-medium text-slate-500 hover:text-blue-600"
            >
              <HelpCircle className="h-3.5 w-3.5" />
              Atur Semester &amp; Profil
            </button>
          </div>
        </div>
      </header>

      {openProfile && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/35 p-4 backdrop-blur-xs anim-modal-backdrop">
          <div className="adv-glass-card w-full max-w-lg rounded-3xl p-6 anim-section-in anim-stagger-2">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  Pengaturan Kondisi Akademik Mahasiswa
                </h2>
                <p className="text-xs text-slate-600">
                  Sesuaikan semester aktif, kuota SKS, dan identitas kampus Anda
                </p>
              </div>
              <button
                type="button"
                onClick={() => setOpenProfile(false)}
                className="adv-glass-btn rounded-xl p-1.5 text-slate-600"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSaveProfile} className="space-y-3 text-xs">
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
                    className="adv-glass-input w-full rounded-xl px-3 py-2 text-slate-900 focus:outline-none"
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
                    className="adv-glass-input w-full rounded-xl px-3 py-2 text-slate-900 focus:outline-none"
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
                    className="adv-glass-input w-full rounded-xl px-3 py-2 text-slate-900 focus:outline-none"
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
                    className="adv-glass-input w-full rounded-xl px-3 py-2 text-slate-900 focus:outline-none"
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
                    className="adv-glass-input w-full rounded-xl px-2.5 py-2 text-slate-900 focus:outline-none"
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
                    className="adv-glass-input w-full rounded-xl px-2.5 py-2 text-slate-900 focus:outline-none"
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
                    className="adv-glass-input w-full rounded-xl px-2.5 py-2 text-slate-900 focus:outline-none"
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
                    className="adv-glass-input w-full rounded-xl px-2.5 py-2 text-slate-900 focus:outline-none"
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
                    className="adv-glass-input w-full rounded-xl px-2.5 py-2 text-slate-900 focus:outline-none"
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
                    className="adv-glass-input w-full rounded-xl px-2.5 py-2 text-slate-900 focus:outline-none"
                  />
                </div>
              </div>

              <div className="mt-4 flex justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setOpenProfile(false)}
                  className="adv-glass-btn rounded-xl px-4 py-2 font-semibold text-slate-600"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="adv-glass-btn-primary rounded-xl px-4 py-2 font-semibold"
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

export function Navbar() {
  return (
    <Suspense
      fallback={
        <div className="h-24 bg-white/40 px-6 py-3" />
      }
    >
      <NavBarContent />
    </Suspense>
  );
}