'use client';

import { useScheduleStore } from '@/lib/store/useScheduleStore';
import { SemesterRoadmap } from '@/components/curriculum/SemesterRoadmap';
import { CumLaudeMeter } from '@/components/curriculum/CumLaudeMeter';
import { GradeLetter } from '@/types/schedule';

const GRADE_POINTS: Record<GradeLetter, number> = {
  A: 4.0,
  AB: 3.5,
  B: 3.0,
  BC: 2.5,
  C: 2.0,
  D: 1.0,
  E: 0.0,
};

export default function CurriculumPage() {
  const {
    curriculumRecords,
    targetGraduationGpa,
    totalRequiredCredits,
  } = useScheduleStore();

  const passedItems = curriculumRecords.filter((i) => i.status === 'passed');
  const passedCredits = passedItems.reduce((s, i) => s + i.credits, 0);
  const passedPoints = passedItems.reduce(
    (s, i) => s + i.credits * GRADE_POINTS[i.grade || 'A'],
    0
  );
  const currentGpa =
    passedCredits > 0 ? (passedPoints / passedCredits).toFixed(2) : '0.00';

  const remainingCredits = Math.max(0, totalRequiredCredits - passedCredits);
  const estimatedSemestersLeft = Math.max(1, Math.ceil(remainingCredits / 20));

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <div className="adv-glass-card rounded-[26px] p-4 anim-section-in anim-stagger-1">
          <p className="text-xs text-slate-500">SKS Kelulusan</p>
          <p className="mt-1 text-2xl font-bold text-slate-900 tabular-nums">
            {passedCredits} / {totalRequiredCredits}
          </p>
          <p className="mt-0.5 text-[11px] text-slate-500">
            Sisa {remainingCredits} SKS
          </p>
        </div>

        <div className="adv-glass-card rounded-[26px] p-4 anim-section-in anim-stagger-2">
          <p className="text-xs text-slate-500">IPK Kumulatif Saat Ini</p>
          <p className="mt-1 text-2xl font-bold text-slate-900 tabular-nums">
            {currentGpa}
          </p>
          <p className="mt-0.5 text-[11px] text-emerald-600">
            Dari {passedItems.length} matkul lulus
          </p>
        </div>

        <div className="adv-glass-card rounded-[26px] p-4 anim-section-in anim-stagger-3">
          <p className="text-xs text-slate-500">Target IPK Akhir</p>
          <p className="mt-1 text-2xl font-bold text-blue-600 tabular-nums">
            {targetGraduationGpa.toFixed(2)}
          </p>
          <p className="mt-0.5 text-[11px] text-slate-500">
            Predikat Cum Laude
          </p>
        </div>

        <div className="adv-glass-card rounded-[26px] p-4 anim-section-in anim-stagger-4">
          <p className="text-xs text-slate-500">Estimasi Sisa Studi</p>
          <p className="mt-1 text-2xl font-bold text-slate-900 tabular-nums">
            {estimatedSemestersLeft} Semester
          </p>
          <p className="mt-0.5 text-[11px] text-slate-500">
            Asumsi beban 20 SKS/sem
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-12">
        <div className="min-w-0 lg:col-span-8">
          <SemesterRoadmap />
        </div>
        <div className="min-w-0 lg:col-span-4 lg:sticky lg:top-4 lg:self-start">
          <CumLaudeMeter />
        </div>
      </div>
    </div>
  );
}