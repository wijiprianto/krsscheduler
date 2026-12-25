'use client';

import { useScheduleStore } from '@/lib/store/useScheduleStore';

export function SksSummaryCard() {
  const { courses, selectedCourseIds, maxCredits } = useScheduleStore();

  const totalCredits = courses
    .filter((c) => selectedCourseIds.includes(c.id))
    .reduce((sum, c) => sum + c.credits, 0);

  const ratio = Math.min(1, totalCredits / maxCredits);
  const isOverLimit = totalCredits > maxCredits;
  const radius = 26;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference * (1 - ratio);

  return (
    <div className="adv-glass-card rounded-[26px] p-3.5 anim-section-in anim-stagger-1">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="text-sm font-bold text-slate-900">Ringkasan SKS</h2>
          <div className="mt-2 flex items-baseline gap-1 tabular-nums">
            <span className="text-3xl font-bold text-slate-900">
              {totalCredits}
            </span>
            <span className="text-sm font-medium text-slate-600">
              / {maxCredits} SKS
            </span>
          </div>
          <p className="mt-1.5 text-[11px] text-slate-600">
            Beban Semester:{' '}
            <span
              className={`font-semibold ${
                isOverLimit ? 'text-rose-600' : 'text-emerald-600'
              }`}
            >
              {isOverLimit ? 'Melebihi Kuota' : 'Optimal'}
            </span>{' '}
            • Sisa Kuota: {Math.max(0, maxCredits - totalCredits)} SKS
          </p>
        </div>

        <div className="relative flex h-16 w-16 shrink-0 items-center justify-center">
          <svg className="h-16 w-16 -rotate-90" viewBox="0 0 64 64">
            <circle
              cx="32"
              cy="32"
              r={radius}
              fill="none"
              stroke="#E2E8F0"
              strokeWidth="6"
            />
            <circle
              cx="32"
              cy="32"
              r={radius}
              fill="none"
              stroke={isOverLimit ? '#E11D48' : '#2563EB'}
              strokeWidth="6"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              strokeLinecap="round"
            />
          </svg>
        </div>
      </div>
    </div>
  );
}