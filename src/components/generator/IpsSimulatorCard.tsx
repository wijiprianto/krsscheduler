'use client';
import { GlassSelect } from '@/components/ui/GlassSelect';

import { useScheduleStore } from '@/lib/store/useScheduleStore';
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

const GRADES: GradeLetter[] = ['A', 'AB', 'B', 'BC', 'C', 'D', 'E'];

export function IpsSimulatorCard() {
  const {
    courses,
    selectedCourseIds,
    targetGrades,
    curriculumRecords,
    setTargetGrade,
  } = useScheduleStore();

  const selectedCourses = courses.filter((c) =>
    selectedCourseIds.includes(c.id)
  );

  const totalCredits = selectedCourses.reduce((sum, c) => sum + c.credits, 0);
  const totalPoints = selectedCourses.reduce((sum, c) => {
    const letter = targetGrades[c.id] || 'A';
    return sum + c.credits * GRADE_POINTS[letter];
  }, 0);

  const projectedIps = totalCredits > 0 ? totalPoints / totalCredits : 0;

  const passedItems = curriculumRecords.filter((i) => i.status === 'passed');
  const passedCredits = passedItems.reduce((s, i) => s + i.credits, 0);
  const passedPoints = passedItems.reduce(
    (s, i) => s + i.credits * GRADE_POINTS[i.grade || 'A'],
    0
  );
  const oldGpa = passedCredits > 0 ? passedPoints / passedCredits : 0;
  const newCumulativeGpa =
    passedCredits + totalCredits > 0
      ? (passedPoints + totalPoints) / (passedCredits + totalCredits)
      : projectedIps;
  const gpaDelta = newCumulativeGpa - oldGpa;

  return (
    <div className="adv-glass-card rounded-[26px] p-3.5 anim-section-in anim-stagger-1">
      <h2 className="text-sm font-bold text-slate-900">
        Simulator Target IPK (IPS)
      </h2>

      <div className="mt-2 flex items-center justify-between text-xs">
        <span className="text-slate-600">Target IPS:</span>
        <span className="font-bold text-slate-900 tabular-nums">
          {projectedIps.toFixed(2)} / 4.00
        </span>
      </div>

      <div className="mt-2 h-2 w-full overflow-hidden rounded-full adv-glass-input">
        <div
          style={{ width: `${Math.min(100, (projectedIps / 4) * 100)}%` }}
          className="h-full rounded-full bg-blue-600 transition-all"
        />
      </div>

      {selectedCourses.length === 0 ? (
        <p className="mt-2 flex h-[188px] items-center justify-center text-center text-xs text-slate-600">
          Pilih mata kuliah untuk mensimulasikan target nilai.
        </p>
      ) : (
        <div className="mt-2 grid h-[188px] grid-cols-2 content-start gap-1.5 overflow-y-auto pr-0.5">
          {selectedCourses.map((course) => {
            const currentGrade = targetGrades[course.id] || 'A';
            return (
              <div
                key={course.id}
                className="flex items-center justify-between gap-1 rounded-lg border-white/45 bg-white/40 px-2 py-1.5"
              >
                <span className="truncate text-[11px] font-medium text-slate-600">
                  {course.name}
                </span>
                <GlassSelect
                  value={currentGrade}
                  onChange={(e) =>
                    setTargetGrade(course.id, e.target.value as GradeLetter)
                  }
                  className="rounded border border-white/80 bg-white/40 px-1 py-0.5 text-[11px] font-bold text-slate-900"
                >
                  {GRADES.map((g) => (
                    <option key={g} value={g}>
                      {g}
                    </option>
                  ))}
                </GlassSelect>
              </div>
            );
          })}
        </div>
      )}

      <div className="mt-2 adv-glass-input rounded-2xl px-3 py-2 text-center text-xs font-medium text-slate-600 tabular-nums">
        Proyeksi IPK Kumulatif:{' '}
        <strong className="text-slate-900">
          {newCumulativeGpa.toFixed(2)}
        </strong>{' '}
        <span
          className={
            gpaDelta >= 0 ? 'font-semibold text-emerald-600' : 'text-rose-600'
          }
        >
          ({gpaDelta >= 0 ? `+${gpaDelta.toFixed(2)}` : gpaDelta.toFixed(2)})
        </span>
      </div>
    </div>
  );
}