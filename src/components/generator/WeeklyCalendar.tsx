'use client';


import {
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  AlertTriangle,
  Pin,
  RefreshCw,
} from 'lucide-react';
import { useScheduleStore } from '@/lib/store/useScheduleStore';
import {
  COURSE_PALETTE,
  DAY_NAMES,
  formatMinutes,
} from '@/lib/constants/palette';
import { DayOfWeek } from '@/types/schedule';

const DAYS: DayOfWeek[] = [1, 2, 3, 4, 5, 6];
const START_HOUR = 7;
const END_HOUR = 19;
const TOTAL_MINUTES = (END_HOUR - START_HOUR) * 60;

export function WeeklyCalendar({
  calendarRef,
}: {
  calendarRef: React.RefObject<HTMLDivElement | null>;
}) {
  const {
    courses,
    generatedSchedules,
    blockedByCourse,
    activeCombinationIndex,
    pinnedScheduleIds,
    preferences,
    setActiveCombinationIndex,
    togglePinSchedule,
    updatePreferences,
    recomputeSchedules,
  } = useScheduleStore();

  const activeSchedule = generatedSchedules[activeCombinationIndex] || null;
  const coursesMap = Object.fromEntries(courses.map((c) => [c.id, c]));
  const isPinned = activeSchedule
    ? pinnedScheduleIds.includes(activeSchedule.id)
    : false;

  const hours = Array.from(
    { length: END_HOUR - START_HOUR + 1 },
    (_, i) => START_HOUR + i
  );

  return (
    <div className="adv-glass-card flex h-full flex-col rounded-[26px] p-4 anim-section-in anim-stagger-1">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-sm font-bold text-slate-900">
            Jadwal Mingguan (Senin – Sabtu)
          </h2>
          {activeSchedule ? (
            <div className="mt-1 flex flex-wrap items-center gap-2">
              <span className="text-xs text-slate-600">
                Kombinasi Terpilih #{activeCombinationIndex + 1} •
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-medium text-emerald-700">
                <CheckCircle2 className="h-3 w-3" />
                100% Bebas Bentrok
              </span>
              <span className="rounded-full bg-blue-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-blue-700 tabular-nums">
                Skor {activeSchedule.efficiencyScore}%
              </span>
            </div>
          ) : (
            <p className="text-xs text-slate-600">
              Centang mata kuliah di panel kiri untuk menghasilkan jadwal
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={recomputeSchedules}
            className="inline-flex items-center gap-1.5 adv-glass-tile rounded-2xl px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-white/40"
          >
            <RefreshCw className="h-3.5 w-3.5 text-slate-600" />
            Regenerasi Kombinasi
          </button>

          {generatedSchedules.length > 0 && activeSchedule && (
            <>
              <button
                type="button"
                onClick={() => togglePinSchedule(activeSchedule.id)}
                className={`inline-flex items-center gap-1 rounded-xl border px-2.5 py-1.5 text-xs font-medium transition ${
                  isPinned
                    ? 'border-blue-600 bg-blue-500/15 text-blue-700'
                    : 'border-white/55 text-slate-500 hover:bg-white/40'
                }`}
              >
                <Pin className="h-3.5 w-3.5" />
                {isPinned ? 'Disematkan' : 'Sematkan'}
              </button>

              <div className="flex items-center gap-1 adv-glass-input rounded-2xl p-1">
                <button
                  type="button"
                  disabled={activeCombinationIndex === 0}
                  onClick={() =>
                    setActiveCombinationIndex(activeCombinationIndex - 1)
                  }
                  className="rounded-lg p-1 text-slate-500 hover:bg-white/40 disabled:opacity-40"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <span className="px-2 text-xs font-semibold text-slate-800 tabular-nums">
                  #{activeCombinationIndex + 1} dari {generatedSchedules.length}
                </span>
                <button
                  type="button"
                  disabled={
                    activeCombinationIndex >= generatedSchedules.length - 1
                  }
                  onClick={() =>
                    setActiveCombinationIndex(activeCombinationIndex + 1)
                  }
                  className="rounded-lg p-1 text-slate-500 hover:bg-white/40 disabled:opacity-40"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </>
          )}
        </div>
      </div>

      {blockedByCourse && (
        <div className="mb-4 flex items-center justify-between gap-3 rounded-xl border-rose-200 bg-rose-50 p-3 text-xs text-rose-800">
          <div className="flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 shrink-0 text-rose-600" />
            <span>
              Tidak ada kelas <strong>{blockedByCourse.name}</strong> yang cocok
              dengan filter waktu saat ini.
            </span>
          </div>
          <button
            type="button"
            onClick={() =>
              updatePreferences({ avoidEarlyMorning: false, freeDays: [] })
            }
            className="shrink-0 rounded-lg bg-rose-600 px-2.5 py-1 font-medium text-white hover:bg-rose-700"
          >
            Reset Filter
          </button>
        </div>
      )}

      {!blockedByCourse &&
        generatedSchedules.length === 0 &&
        courses.length > 0 && (
          <div className="mb-4 rounded-xl border-amber-300/60 bg-amber-500/15 backdrop-blur-sm p-3 text-xs text-amber-800">
            Semua kombinasi mata kuliah terpilih saling bertabrakan jamnya. Coba
            buka kunci kelas tertentu atau ubah pilihan mata kuliah.
          </div>
        )}

      <div
        ref={calendarRef}
        className="overflow-hidden adv-glass-tile rounded-2xl"
      >
        <div className="w-full">
          <div className="grid w-full grid-cols-[42px_repeat(6,minmax(0,1fr))] border-b border-white/55 bg-white/40">
            <div className="p-2 text-center text-[11px] font-medium text-slate-500">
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

          <div className="relative grid w-full grid-cols-[42px_repeat(6,minmax(0,1fr))]">
            <div className="divide-y divide-white/40">
              {hours.map((hour) => (
                <div
                  key={hour}
                  className="h-12 pr-2 pt-1 text-right text-[11px] text-slate-500 tabular-nums"
                >
                  {String(hour).padStart(2, '0')}:00
                </div>
              ))}
            </div>

            {DAYS.map((day) => {
              const isFreePref = preferences.freeDays.includes(day);
              const dayItems = activeSchedule
                ? activeSchedule.sections.flatMap((sec) =>
                    sec.slots
                      .filter((slot) => slot.day === day)
                      .map((slot) => ({
                        section: sec,
                        slot,
                        course: coursesMap[sec.courseId],
                      }))
                  )
                : [];

              return (
                <div
                  key={day}
                  className={`relative border-l border-white/55 ${
                    isFreePref ? 'bg-white/35' : 'bg-white/40'
                  }`}
                >
                  <div className="divide-y divide-white/40">
                    {hours.map((hour) => (
                      <div key={hour} className="h-12" />
                    ))}
                  </div>

                  {isFreePref && dayItems.length === 0 && (
                    <div className="pointer-events-none absolute inset-0 flex items-center justify-center px-2 text-center">
                      <span className="rounded-full border border-white/80 bg-white/40 px-2.5 py-1 text-[10px] font-medium text-slate-600">
                        ✓ Libur / Kosong (Sesuai Preferensi)
                      </span>
                    </div>
                  )}

                  {dayItems.map(({ section, slot, course }, idx) => {
                    if (!course) return null;
                    const palette =
                      COURSE_PALETTE[course.colorIndex % COURSE_PALETTE.length];
                    const topPercent =
                      ((slot.startMin - START_HOUR * 60) / TOTAL_MINUTES) * 100;
                    const heightPercent =
                      ((slot.endMin - slot.startMin) / TOTAL_MINUTES) * 100;

                    return (
                      <div
                        key={`${section.id}-${idx}`}
                        style={{
                          top: `${topPercent}%`,
                          height: `${heightPercent}%`,
                        }}
                        className={`absolute right-1 left-1 overflow-hidden rounded-xl border p-2 shadow-2xs ${palette.bg} ${palette.border} ${palette.text}`}
                      >
                        <p className="truncate text-[11px] leading-tight font-bold">
                          {course.name}
                        </p>
                        <p className="mt-0.5 text-[10px] font-semibold opacity-80">
                          ({section.sectionName})
                        </p>
                        <p className="mt-0.5 text-[10px] opacity-75 tabular-nums">
                          {formatMinutes(slot.startMin)} -{' '}
                          {formatMinutes(slot.endMin)}
                        </p>
                        <p className="truncate text-[10px] opacity-75">
                          {slot.room}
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
  );
}