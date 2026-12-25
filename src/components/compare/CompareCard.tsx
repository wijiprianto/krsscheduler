'use client';


import { useState } from 'react';
import { Check, Clock, CalendarOff, Sun, PinOff, X } from 'lucide-react';
import { Course, DayOfWeek, GeneratedSchedule } from '@/types/schedule';
import {
  COURSE_PALETTE,
  DAY_NAMES,
  formatMinutes,
} from '@/lib/constants/palette';

const DAYS: DayOfWeek[] = [1, 2, 3, 4, 5, 6];
const START_HOUR = 7;
const END_HOUR = 18;
const TOTAL_MINUTES = (END_HOUR - START_HOUR) * 60;

interface CompareCardProps {
  schedule: GeneratedSchedule;
  rankIndex: number;
  coursesMap: Record<string, Course>;
  isPinned: boolean;
  isActive: boolean;
  onSelectSchedule: () => void;
  onUnpin?: () => void;
}

export function CompareCard({
  schedule,
  rankIndex,
  coursesMap,
  isPinned,
  isActive,
  onSelectSchedule,
  onUnpin,
}: CompareCardProps) {
  const [showDetail, setShowDetail] = useState(false);

  const gapHours = (schedule.totalGapMinutes / 60).toFixed(1);
  const freeDayLabels =
    schedule.freeDayNames.length > 0
      ? schedule.freeDayNames.map((d) => DAY_NAMES[d]).join(', ')
      : 'Tidak ada';

  const subtitleLabel =
    schedule.totalGapMinutes === 0
      ? 'Paling Kompak'
      : schedule.morningClassesCount === 0
        ? 'Tanpa Kuliah Pagi'
        : 'Selingan Seimbang';

  return (
    <>
      <div
        className={`flex flex-col justify-between rounded-2xl border bg-white/55 backdrop-blur-md p-5 transition ${
          isActive
            ? 'border-blue-600 ring-2 ring-blue-100'
            : 'border-white/55 hover:border-white/65'
        }`}
      >
        <div>
          <div className="flex items-start justify-between gap-2">
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-bold text-slate-900">
                  Kombinasi #{rankIndex + 1}
                </h3>
                {isPinned && (
                  <span className="rounded-md bg-blue-500/15 px-2 py-0.5 text-[10px] font-semibold text-blue-700">
                    Disematkan
                  </span>
                )}
              </div>
              <p className="mt-0.5 text-xs text-slate-600">
                {subtitleLabel} • Rekomendasi {rankIndex + 1}
              </p>
            </div>

            <div className="flex items-center gap-1.5">
              <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-700 tabular-nums">
                Skor Efisiensi {schedule.efficiencyScore}%
              </span>
              {isPinned && onUnpin && (
                <button
                  type="button"
                  onClick={onUnpin}
                  className="rounded-lg border-white/55 p-1.5 text-slate-600 hover:bg-white/55 backdrop-blur-md"
                >
                  <PinOff className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </div>

          <div className="mt-3 flex flex-wrap gap-1.5 text-[11px]">
            <span className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-2.5 py-1 font-medium text-emerald-700">
              <Clock className="h-3 w-3" />
              {gapHours} Jam Kosong
            </span>
            <span className="inline-flex items-center gap-1 rounded-lg bg-blue-500/15 px-2.5 py-1 font-medium text-blue-700">
              <CalendarOff className="h-3 w-3" />
              {schedule.freeDaysCount} Hari Libur ({freeDayLabels})
            </span>
            <span className="inline-flex items-center gap-1 rounded-lg bg-amber-500/15 backdrop-blur-sm px-2.5 py-1 font-medium text-amber-700">
              <Sun className="h-3 w-3" />
              {schedule.morningClassesCount} Kuliah Pagi
            </span>
          </div>

          <p className="mt-3 text-xs font-semibold text-slate-600 tabular-nums">
            {schedule.totalCredits} SKS • {schedule.sections.length} Mata Kuliah
          </p>

          <div className="mt-2.5 overflow-hidden adv-glass-tile rounded-2xl">
            <div className="grid grid-cols-[52px_1fr] border-b border-white/55 bg-white/55 backdrop-blur-md px-2 py-1 text-[9px] font-medium text-slate-500">
              <span>Hari</span>
              <div className="flex justify-between tabular-nums">
                <span>07:00</span>
                <span>10:00</span>
                <span>13:00</span>
                <span>16:00</span>
                <span>18:00</span>
              </div>
            </div>

            <div className="divide-y divide-white/40">
              {DAYS.map((day) => {
                const dayItems = schedule.sections.flatMap((sec) =>
                  sec.slots
                    .filter((slot) => slot.day === day)
                    .map((slot) => ({
                      section: sec,
                      slot,
                      course: coursesMap[sec.courseId],
                    }))
                );

                return (
                  <div
                    key={day}
                    className="grid grid-cols-[52px_1fr] items-center"
                  >
                    <span className="px-2 py-2 text-[10px] font-semibold text-slate-600">
                      {DAY_NAMES[day]}
                    </span>

                    <div className="relative h-7 border-l border-white/45">
                      {dayItems.length === 0 ? (
                        <div className="flex h-full items-center justify-center">
                          <span className="text-[9px] text-slate-500">
                            ✓ Libur
                          </span>
                        </div>
                      ) : (
                        dayItems.map(({ section, slot, course }, idx) => {
                          if (!course) return null;
                          const palette =
                            COURSE_PALETTE[
                              course.colorIndex % COURSE_PALETTE.length
                            ];
                          const leftPercent = Math.max(
                            0,
                            ((slot.startMin - START_HOUR * 60) /
                              TOTAL_MINUTES) *
                              100
                          );
                          const widthPercent = Math.min(
                            100 - leftPercent,
                            ((slot.endMin - slot.startMin) / TOTAL_MINUTES) *
                              100
                          );

                          return (
                            <div
                              key={`${section.id}-${idx}`}
                              style={{
                                left: `${leftPercent}%`,
                                width: `${widthPercent}%`,
                              }}
                              className={`absolute top-0.5 bottom-0.5 overflow-hidden rounded border px-1 py-0.5 ${palette.bg} ${palette.border} ${palette.text}`}
                            >
                              <p className="truncate text-[8px] leading-tight font-bold">
                                {course.name}
                              </p>
                            </div>
                          );
                        })
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="mt-4 space-y-1.5">
            {schedule.sections.map((sec) => {
              const course = coursesMap[sec.courseId];
              if (!course) return null;
              return (
                <div
                  key={sec.id}
                  className="flex items-center justify-between border-b border-white/45 py-1 text-[11px] last:border-b-0"
                >
                  <div className="flex items-center gap-2 truncate">
                    <span className="font-semibold text-slate-500">
                      {course.code}
                    </span>
                    <span className="truncate font-medium text-slate-800">
                      {course.name} ({sec.sectionName})
                    </span>
                  </div>
                  <span className="shrink-0 font-semibold text-slate-600 tabular-nums">
                    {course.credits} SKS
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="mt-5 flex items-center gap-2">
          <button
            type="button"
            onClick={onSelectSchedule}
            className={`flex flex-1 items-center justify-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-semibold transition ${
              isActive
                ? 'bg-emerald-600 text-white'
                : 'bg-blue-600 text-white hover:bg-blue-700'
            }`}
          >
            <Check className="h-4 w-4" />
            {isActive ? 'Jadwal Aktif' : 'Pilih Jadwal Ini'}
          </button>

          <button
            type="button"
            onClick={() => setShowDetail(true)}
            className="adv-glass-tile rounded-2xl px-3 py-2.5 text-xs font-semibold text-slate-600 hover:bg-white/55 backdrop-blur-md"
          >
            Detail Sesi
          </button>
        </div>
      </div>

      {showDetail && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-xs anim-modal-backdrop">
          <div className="w-full max-w-lg adv-glass-card rounded-[26px] p-6 shadow-xl anim-section-in anim-stagger-1">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900">
                Detail Sesi — Kombinasi #{rankIndex + 1}
              </h3>
              <button
                type="button"
                onClick={() => setShowDetail(false)}
                className="rounded-lg p-1 text-slate-500 hover:adv-glass-input"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="max-h-80 space-y-2.5 overflow-y-auto text-xs">
              {schedule.sections.map((sec) => {
                const course = coursesMap[sec.courseId];
                if (!course) return null;
                return (
                  <div
                    key={sec.id}
                    className="adv-glass-input rounded-2xl p-3"
                  >
                    <div className="flex justify-between font-bold text-slate-900">
                      <span>
                        {course.code} — {course.name}
                      </span>
                      <span className="text-blue-600">{sec.sectionName}</span>
                    </div>
                    <p className="mt-0.5 text-[11px] text-slate-600">
                      Dosen: {sec.lecturer} • {course.credits} SKS
                    </p>
                    <div className="mt-1.5 space-y-1 text-[11px] text-slate-600">
                      {sec.slots.map((s, idx) => (
                        <p key={idx}>
                          • {DAY_NAMES[s.day]}, {formatMinutes(s.startMin)} –{' '}
                          {formatMinutes(s.endMin)} ({s.room})
                        </p>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </>
  );
}