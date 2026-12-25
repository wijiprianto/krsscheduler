'use client';
import { GlassSelect } from '@/components/ui/GlassSelect';

import { SlidersHorizontal } from 'lucide-react';
import { useScheduleStore } from '@/lib/store/useScheduleStore';
import { DAY_NAMES } from '@/lib/constants/palette';
import { DayOfWeek } from '@/types/schedule';

const DAYS: DayOfWeek[] = [1, 2, 3, 4, 5, 6];

export function PreferencePanel() {
  const { preferences, updatePreferences } = useScheduleStore();

  const toggleFreeDay = (day: DayOfWeek) => {
    const exists = preferences.freeDays.includes(day);
    const nextDays = exists
      ? preferences.freeDays.filter((d) => d !== day)
      : [...preferences.freeDays, day];
    updatePreferences({ freeDays: nextDays });
  };

  return (
    <div className="adv-glass-card rounded-[26px] p-4 anim-section-in anim-stagger-1">
      <div className="mb-3 flex items-center gap-2">
        <SlidersHorizontal className="h-4 w-4 text-blue-600" />
        <h2 className="text-sm font-bold text-slate-900">
          Preferensi Waktu & Kendala
        </h2>
      </div>

      <div className="space-y-3">
        <label className="flex cursor-pointer items-center justify-between rounded-xl border-white/55 p-2.5">
          <div>
            <p className="text-xs font-medium text-slate-900">
              Hindari Kuliah Pagi
            </p>
            <p className="text-[11px] text-slate-600">
              Tolak sesi sebelum pukul 08:00
            </p>
          </div>
          <input
            type="checkbox"
            checked={preferences.avoidEarlyMorning}
            onChange={(e) =>
              updatePreferences({ avoidEarlyMorning: e.target.checked })
            }
            className="h-4 w-4 rounded border-white/65 text-blue-600"
          />
        </label>

        <div>
          <p className="mb-1.5 text-xs font-medium text-slate-600">
            Kosongkan Hari Tertentu (Libur / Magang)
          </p>
          <div className="grid grid-cols-3 gap-1.5">
            {DAYS.map((day) => {
              const active = preferences.freeDays.includes(day);
              return (
                <button
                  key={day}
                  type="button"
                  onClick={() => toggleFreeDay(day)}
                  className={`rounded-lg border px-2 py-1.5 text-xs font-medium transition ${
                    active
                      ? 'border-blue-600 bg-blue-600 text-white'
                      : 'border-white/55 bg-white/40 text-slate-500 hover:adv-glass-input'
                  }`}
                >
                  {DAY_NAMES[day]}
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-slate-600">
            Urutan Prioritas Kombinasi
          </label>
          <GlassSelect
            value={preferences.sortBy}
            onChange={(e) =>
              updatePreferences({
                sortBy: e.target.value as 'efficiency' | 'compact' | 'free_days',
              })
            }
            className="w-full adv-glass-input rounded-2xl px-3 py-2 text-xs text-slate-800 focus:border-blue-500 focus:bg-white/40 focus:outline-none"
          >
            <option value="efficiency">Skor Efisiensi Tertinggi</option>
            <option value="compact">Paling Padat & Kompak (Minim Gap)</option>
            <option value="free_days">Hari Libur Terbanyak</option>
          </GlassSelect>
        </div>
      </div>
    </div>
  );
}