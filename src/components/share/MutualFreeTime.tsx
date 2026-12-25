'use client';

import { Users, CheckCircle2 } from 'lucide-react';
import { MutualFreeSlot } from '@/types/schedule';
import { DAY_NAMES, formatMinutes } from '@/lib/constants/palette';

interface MutualFreeTimeProps {
  mutualSlots: MutualFreeSlot[];
  compatibilityPercentage: number;
  hasVisitorSchedule: boolean;
}

export function MutualFreeTime({
  mutualSlots,
  compatibilityPercentage,
  hasVisitorSchedule,
}: MutualFreeTimeProps) {
  return (
    <div className="adv-glass-card rounded-[26px] p-5 anim-section-in anim-stagger-1">
      <div className="flex items-center gap-2">
        <Users className="h-4 w-4 text-blue-600" />
        <h2 className="text-sm font-bold text-slate-900">
          Mutual Free-Time Finder
        </h2>
      </div>
      <p className="mt-1 text-xs text-slate-600">
        {hasVisitorSchedule
          ? 'Irisan jam kosong bersama antara jadwal ini dengan jadwal aktif Anda:'
          : 'Slot waktu luang pada jadwal ini (pilih jadwal Anda di Dashboard untuk mencocokkan):'}
      </p>

      <div className="mt-4 flex items-center gap-3 rounded-xl border-blue-100 bg-blue-500/15 p-3">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-blue-600 text-xs font-bold text-white tabular-nums">
          {compatibilityPercentage}%
        </div>
        <div>
          <p className="text-xs font-bold text-slate-900">
            Waktu Luang Bersama
          </p>
          <p className="text-[11px] text-slate-500">
            {mutualSlots.length} sesi kosong (durasi ≥ 1 jam) ditemukan
          </p>
        </div>
      </div>

      <div className="mt-3 max-h-[260px] space-y-2 overflow-y-auto pr-1">
        {mutualSlots.map((slot, idx) => (
          <div
            key={`${slot.day}-${slot.startMin}-${idx}`}
            className="flex items-center justify-between rounded-xl border-white/45 bg-white/40 px-3 py-2 text-xs"
          >
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
              <span className="font-semibold text-slate-800">
                {DAY_NAMES[slot.day]}
              </span>
            </div>
            <span className="font-medium text-slate-500 tabular-nums">
              {formatMinutes(slot.startMin)} – {formatMinutes(slot.endMin)} (
              {(slot.durationMinutes / 60).toFixed(1)} jam)
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}