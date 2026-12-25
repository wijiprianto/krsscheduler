'use client';

import { Suspense, useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import {
  Copy,
  Check,
  CheckCircle2,
  Download,
  ArrowLeft,
  ArrowUpRight,
} from 'lucide-react';
import {
  Course,
  DayOfWeek,
  GeneratedSchedule,
} from '@/types/schedule';
import { useScheduleStore } from '@/lib/store/useScheduleStore';
import { findMutualFreeTime } from '@/lib/solver/mutual';
import {
  COURSE_PALETTE,
  DAY_NAMES,
  formatMinutes,
} from '@/lib/constants/palette';
import { MutualFreeTime } from '@/components/share/MutualFreeTime';
import { getSupabaseBrowserClient } from '@/lib/supabase/client';
import { downloadScheduleIcs } from '@/lib/export/exportIcs';

const DAYS: DayOfWeek[] = [1, 2, 3, 4, 5, 6];
const START_HOUR = 7;
const END_HOUR = 19;
const TOTAL_MINUTES = (END_HOUR - START_HOUR) * 60;

interface SharedPayload {
  ownerName: string;
  studyProgram?: string;
  cohortYear?: string;
  classGroup?: string;
  university?: string;
  academicPeriod?: string;
  schedule: GeneratedSchedule;
  courses: Course[];
}

function SharedScheduleContent() {
  const params = useParams();
  const router = useRouter();
  const slug = String(params?.slug || '');

  const {
    generatedSchedules,
    activeCombinationIndex,
    setCourses,
    toggleCourseSelection,
  } = useScheduleStore();

  const [sharedData, setSharedData] = useState<SharedPayload | null>(null);
  const [copied, setCopied] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadShared() {
      if (!slug) {
        setLoading(false);
        return;
      }

            if (slug === 'local' || slug.startsWith('local-')) {
        try {
          const hashData = typeof window !== 'undefined' ? window.location.hash.replace(/^#/, '') : '';
          const encoded = slug === 'local' ? hashData : slug.replace('local-', '');
          if (encoded) {
            const decoded = JSON.parse(decodeURIComponent(atob(encoded)));
            setSharedData(decoded);
          } else {
            const cached = typeof window !== 'undefined' ? localStorage.getItem('krs_last_shared_schedule') : null;
            setSharedData(cached ? JSON.parse(cached) : null);
          }
        } catch {
          const cached = typeof window !== 'undefined' ? localStorage.getItem('krs_last_shared_schedule') : null;
          setSharedData(cached ? JSON.parse(cached) : null);
        }
        setLoading(false);
        return;
      }

            const supabase = getSupabaseBrowserClient();
      if (supabase) {
        const { data } = await supabase
          .from('saved_schedules')
          .select('title, schedule_snapshot')
          .eq('share_slug', slug)
          .maybeSingle();

        if (data?.schedule_snapshot) {
          const snap = data.schedule_snapshot;
          setSharedData({
            ownerName: snap.ownerName || data.title || 'Mahasiswa',
            studyProgram: snap.studyProgram,
            cohortYear: snap.cohortYear,
            classGroup: snap.classGroup,
            university: snap.university,
            academicPeriod: snap.academicPeriod,
            schedule: snap.schedule,
            courses: snap.courses,
          });
        }
      }

      setLoading(false);
    }

    loadShared();
  }, [slug]);

  if (loading) {
    return (
      <div className="adv-glass-card rounded-[26px] p-10 text-center text-sm text-slate-600 anim-section-in anim-stagger-1">
        Memuat jadwal yang dibagikan...
      </div>
    );
  }

  if (!sharedData) {
    return (
      <div className="adv-glass-card rounded-[26px] p-10 text-center anim-section-in anim-stagger-2">
        <p className="text-sm font-semibold text-slate-800">
          Tautan jadwal tidak ditemukan atau sudah kedaluwarsa.
        </p>
        <button
          type="button"
          onClick={() => router.push('/')}
          className="mt-4 rounded-xl adv-glass-btn-primary px-4 py-2 text-xs font-semibold"
        >
          Buat Jadwal Sendiri
        </button>
      </div>
    );
  }

  const coursesMap = Object.fromEntries(
    sharedData.courses.map((c) => [c.id, c])
  );
  const visitorSchedule = generatedSchedules[activeCombinationIndex] || null;
  const { mutualSlots, compatibilityPercentage } = findMutualFreeTime(
    sharedData.schedule,
    visitorSchedule
  );

  const initials = sharedData.ownerName
    .split(' ')
    .map((n) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const activeDays = DAYS.filter((day) =>
    sharedData.schedule.sections.some((sec) =>
      sec.slots.some((slot) => slot.day === day)
    )
  );
  const offDays = DAYS.filter((day) => !activeDays.includes(day));

  const handleCopyUrl = async () => {
    await navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDuplicateToWorkspace = () => {
    setCourses(sharedData.courses);
    sharedData.courses.forEach((c) => toggleCourseSelection(c.id));
    router.push('/');
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4 adv-glass-card rounded-[26px] p-5 anim-section-in anim-stagger-3">
        <div className="flex items-center gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full adv-glass-input text-base font-bold text-slate-700">
            {initials || 'MH'}
          </div>
          <div>
            <h1 className="text-lg font-bold text-slate-900">
              {sharedData.ownerName}
            </h1>
            <p className="text-xs text-slate-500">
              {sharedData.studyProgram || 'S1 Teknik Informatika'} • Angkatan{' '}
              {sharedData.cohortYear || '2026'} •{' '}
              {sharedData.classGroup || 'IF-14-02'} •{' '}
              {sharedData.university || 'Telkom University'}
            </p>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
                ● {sharedData.schedule.totalCredits} SKS Terdaftar
              </span>
              <span className="rounded-full adv-glass-input px-2.5 py-0.5 text-[11px] font-medium text-slate-700">
                {sharedData.schedule.sections.length} Mata Kuliah
              </span>
              <span className="inline-flex items-center gap-1 rounded-full adv-glass-input px-2.5 py-0.5 text-[11px] font-medium text-slate-700">
                <CheckCircle2 className="h-3 w-3 text-emerald-600" />
                Bebas Bentrok 100%
              </span>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => router.push('/')}
            className="inline-flex items-center gap-1.5 adv-glass-tile rounded-2xl px-3.5 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-white/50"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Kembali
          </button>
          <button
            type="button"
            onClick={handleDuplicateToWorkspace}
            className="inline-flex items-center gap-1.5 rounded-xl adv-glass-btn-primary px-4 py-2 text-xs font-semibold hover:bg-blue-700"
          >
            <ArrowUpRight className="h-4 w-4" />
            Duplikasi ke Workspace Saya
          </button>
          <button
            type="button"
            onClick={handleCopyUrl}
            className="inline-flex items-center gap-1.5 adv-glass-input rounded-2xl px-3 py-2 text-xs font-semibold text-slate-700 hover:adv-glass-input"
          >
            {copied ? (
              <Check className="h-3.5 w-3.5 text-emerald-600" />
            ) : (
              <Copy className="h-3.5 w-3.5" />
            )}
            {copied ? 'Tersalin' : 'Salin Tautan'}
          </button>
          <button
            type="button"
            onClick={() =>
              downloadScheduleIcs(sharedData.schedule, coursesMap)
            }
            className="inline-flex items-center gap-1.5 adv-glass-tile rounded-2xl px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-white/40"
          >
            <Download className="h-3.5 w-3.5" />
            Unduh Jadwal (.ICS)
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="adv-glass-card flex flex-col rounded-[26px] p-5 lg:col-span-8 anim-section-in anim-stagger-4">
          <div className="mb-4">
            <h2 className="text-sm font-bold text-slate-900">
              Jadwal Kuliah {sharedData.ownerName} (Senin – Sabtu)
            </h2>
            <p className="text-xs text-slate-500">
              Read-Only View •{' '}
              {sharedData.academicPeriod || 'Semester Ganjil 2026/2027'} •{' '}
              {sharedData.schedule.totalCredits} SKS
            </p>
          </div>

          <div className="flex flex-1 flex-col overflow-x-auto rounded-xl border-white/55">
            <div className="flex min-w-[640px] flex-1 flex-col">
              <div className="grid grid-cols-[56px_repeat(6,1fr)] border-b border-white/55 bg-white/40">
                <div className="p-2 text-center text-[11px] font-medium text-slate-400">
                  Jam
                </div>
                {DAYS.map((day) => (
                  <div
                    key={day}
                    className="border-l border-white/55 p-2 text-center text-xs font-semibold text-slate-800"
                  >
                    {DAY_NAMES[day]}
                  </div>
                ))}
              </div>

              <div className="relative grid flex-1 grid-cols-[56px_repeat(6,1fr)]">
                <div className="flex flex-col justify-between divide-y divide-white/40">
                  {Array.from(
                    { length: END_HOUR - START_HOUR + 1 },
                    (_, i) => START_HOUR + i
                  ).map((hour) => (
                    <div
                      key={hour}
                      className="flex-1 pr-2 pt-1 text-right text-[11px] text-slate-500 tabular-nums"
                    >
                      {String(hour).padStart(2, '0')}:00
                    </div>
                  ))}
                </div>

                {DAYS.map((day) => {
                  const dayItems = sharedData.schedule.sections.flatMap((sec) =>
                    sec.slots
                      .filter((slot) => slot.day === day)
                      .map((slot) => ({
                        section: sec,
                        slot,
                        course: coursesMap[sec.courseId],
                      }))
                  );

                  const dayMutual = mutualSlots.filter((m) => m.day === day);

                  return (
                    <div
                      key={day}
                      className="relative border-l border-white/80 bg-white/40"
                    >
                      <div className="flex flex-col justify-between divide-y divide-white/40">
                        {Array.from(
                          { length: END_HOUR - START_HOUR + 1 },
                          (_, i) => START_HOUR + i
                        ).map((hour) => (
                          <div key={hour} className="flex-1" />
                        ))}
                      </div>

                      {dayMutual.map((m, idx) => {
                        const topPercent =
                          ((m.startMin - START_HOUR * 60) / TOTAL_MINUTES) *
                          100;
                        const heightPercent =
                          ((m.endMin - m.startMin) / TOTAL_MINUTES) * 100;

                        return (
                          <div
                            key={`mutual-${idx}`}
                            style={{
                              top: `${topPercent}%`,
                              height: `${heightPercent}%`,
                            }}
                            className="pointer-events-none absolute right-1 left-1 flex items-center justify-center rounded-xl border-dashed border-blue-300 bg-blue-50/40 p-1 text-center"
                          >
                            <span className="text-[10px] font-medium text-blue-600">
                              Slot Luang Bersama (Mutual Free Time)
                            </span>
                          </div>
                        );
                      })}

                      {dayItems.map(({ section, slot, course }, idx) => {
                        if (!course) return null;
                        const palette =
                          COURSE_PALETTE[
                            course.colorIndex % COURSE_PALETTE.length
                          ];
                        const topPercent =
                          ((slot.startMin - START_HOUR * 60) / TOTAL_MINUTES) *
                          100;
                        const heightPercent =
                          ((slot.endMin - slot.startMin) / TOTAL_MINUTES) *
                          100;

                        return (
                          <div
                            key={`${section.id}-${idx}`}
                            style={{
                              top: `${topPercent}%`,
                              height: `${heightPercent}%`,
                            }}
                            className={`absolute right-1 left-1 overflow-hidden rounded-xl border p-2 ${palette.bg} ${palette.border} ${palette.text}`}
                          >
                            <p className="truncate text-[11px] font-bold">
                              {course.name}
                            </p>
                            <p className="text-[10px] font-semibold opacity-80">
                              ({section.sectionName})
                            </p>
                            <p className="text-[10px] opacity-75 tabular-nums">
                              • {formatMinutes(slot.startMin)} -{' '}
                              {formatMinutes(slot.endMin)}
                            </p>
                            <p className="truncate text-[10px] opacity-75">
                              • {slot.room}
                            </p>
                          </div>
                        );
                      })}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-5 lg:col-span-4">
          <MutualFreeTime
            mutualSlots={mutualSlots}
            compatibilityPercentage={compatibilityPercentage}
            hasVisitorSchedule={Boolean(visitorSchedule)}
          />

          <div className="adv-glass-card rounded-[26px] p-5 anim-section-in anim-stagger-5">
            <h2 className="mb-3 text-sm font-bold text-slate-900">
              Daftar Mata Kuliah ({sharedData.schedule.totalCredits} SKS)
            </h2>
            <div className="divide-y divide-white/40 text-xs">
              {sharedData.schedule.sections.map((sec) => {
                const course = coursesMap[sec.courseId];
                if (!course) return null;
                return (
                  <div
                    key={sec.id}
                    className="flex items-center justify-between py-2"
                  >
                    <div className="flex items-center gap-2 truncate">
                      <span className="font-semibold text-slate-400">
                        {course.code}
                      </span>
                      <span className="truncate font-medium text-slate-800">
                        {course.name}
                      </span>
                    </div>
                    <span className="shrink-0 font-bold text-slate-900 tabular-nums">
                      {course.credits} SKS
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="adv-glass-card rounded-[26px] p-5 anim-section-in anim-stagger-6">
            <h2 className="mb-3 text-sm font-bold text-slate-900">
              Statistik Jadwal
            </h2>
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div>
                <p className="text-[11px] font-medium text-slate-600">Hari Kuliah</p>
                <p className="mt-0.5 font-bold text-slate-900">
                  {activeDays.length} Hari
                </p>
              </div>
              <div>
                <p className="text-[11px] font-medium text-slate-600">Total SKS</p>
                <p className="mt-0.5 font-bold text-slate-900 tabular-nums">
                  {sharedData.schedule.totalCredits} SKS
                </p>
              </div>
              <div>
                <p className="text-[11px] font-medium text-slate-600">Hari Libur</p>
                <p className="mt-0.5 font-bold text-slate-900">
                  {offDays.length > 0
                    ? offDays.map((d) => DAY_NAMES[d]).join(' & ')
                    : 'Tidak ada'}
                </p>
              </div>
              <div>
                <p className="text-[11px] font-medium text-slate-600">Total Kelas</p>
                <p className="mt-0.5 font-bold text-slate-900 tabular-nums">
                  {sharedData.schedule.sections.length} Sesi
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function SharedSchedulePage() {
  return (
    <Suspense
      fallback={
        <div className="adv-glass-card rounded-[26px] p-10 text-center text-sm text-slate-600 anim-section-in anim-stagger-6">
          Memuat jadwal yang dibagikan...
        </div>
      }
    >
      <SharedScheduleContent />
    </Suspense>
  );
}