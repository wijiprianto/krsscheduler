'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft, GitCompareArrows } from 'lucide-react';
import { useScheduleStore } from '@/lib/store/useScheduleStore';
import { CompareCard } from '@/components/compare/CompareCard';

export default function ComparePage() {
  const router = useRouter();
  const {
    courses,
    generatedSchedules,
    pinnedScheduleIds,
    activeCombinationIndex,
    setActiveCombinationIndex,
    togglePinSchedule,
  } = useScheduleStore();

  const coursesMap = Object.fromEntries(courses.map((c) => [c.id, c]));

  const pinnedSchedules = generatedSchedules.filter((s) =>
    pinnedScheduleIds.includes(s.id)
  );

  const candidates =
    pinnedSchedules.length > 0
      ? pinnedSchedules
      : generatedSchedules.slice(0, 3);

  const handleChoose = (scheduleId: string) => {
    const foundIdx = generatedSchedules.findIndex((s) => s.id === scheduleId);
    if (foundIdx !== -1) {
      setActiveCombinationIndex(foundIdx);
      router.push('/');
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4 adv-glass-card rounded-[26px] p-5 anim-section-in anim-stagger-1">
        <div>
          <div className="flex items-center gap-2">
            <GitCompareArrows className="h-5 w-5 text-blue-600" />
            <h1 className="text-lg font-bold text-slate-900">
              Bandingkan Kombinasi Jadwal KRS
            </h1>
          </div>
          <p className="mt-1 text-xs text-slate-500">
            {pinnedSchedules.length > 0
              ? `Menampilkan ${pinnedSchedules.length} kombinasi yang Anda sematkan dari Dashboard.`
              : `Menampilkan 3 rekomendasi kombinasi terbaik dari ${generatedSchedules.length} opsi bebas bentrok.`}
          </p>
        </div>

        <Link
          href="/"
          className="inline-flex items-center gap-2 adv-glass-input rounded-2xl px-4 py-2 text-xs font-semibold text-slate-700 hover:adv-glass-input"
        >
          <ArrowLeft className="h-4 w-4" />
          Kembali ke Dashboard
        </Link>
      </div>

      {candidates.length === 0 ? (
        <div className="adv-glass-card rounded-[26px] p-10 text-center anim-section-in anim-stagger-2">
          <p className="text-sm font-medium text-slate-700">
            Belum ada kombinasi jadwal yang tersedia untuk dibandingkan.
          </p>
          <Link
            href="/"
            className="mt-3 inline-block rounded-xl adv-glass-btn-primary px-4 py-2 text-xs font-semibold"
          >
            Pilih Mata Kuliah di Dashboard
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
          {candidates.map((schedule) => {
            const globalIndex = generatedSchedules.findIndex(
              (s) => s.id === schedule.id
            );
            return (
              <CompareCard
                key={schedule.id}
                schedule={schedule}
                rankIndex={globalIndex}
                coursesMap={coursesMap}
                isPinned={pinnedScheduleIds.includes(schedule.id)}
                isActive={globalIndex === activeCombinationIndex}
                onSelectSchedule={() => handleChoose(schedule.id)}
                onUnpin={() => togglePinSchedule(schedule.id)}
              />
            );
          })}
        </div>
      )}
    </div>
  );
}