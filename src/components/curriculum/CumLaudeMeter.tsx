'use client';

import { Award, CheckCircle2, XCircle } from 'lucide-react';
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

export function CumLaudeMeter() {
  const {
    profile,
    curriculumRecords,
    targetGraduationGpa,
    totalRequiredCredits,
    setTargetGraduationGpa,
    updateProfile,
  } = useScheduleStore();

  const passedItems = curriculumRecords.filter((i) => i.status === 'passed');
  const inProgressItems = curriculumRecords.filter(
    (i) => i.status === 'in_progress'
  );

  const passedCredits = passedItems.reduce((s, i) => s + i.credits, 0);
  const passedPoints = passedItems.reduce(
    (s, i) => s + i.credits * GRADE_POINTS[i.grade || 'A'],
    0
  );
  const currentGpa = passedCredits > 0 ? passedPoints / passedCredits : 0;

  const inProgressCredits = inProgressItems.reduce((s, i) => s + i.credits, 0);
  const inProgressPoints = inProgressItems.reduce(
    (s, i) => s + i.credits * GRADE_POINTS[i.grade || 'A'],
    0
  );

  const projectedCredits = passedCredits + inProgressCredits;
  const projectedGpa =
    projectedCredits > 0
      ? (passedPoints + inProgressPoints) / projectedCredits
      : 0;

  const remainingCredits = Math.max(0, totalRequiredCredits - passedCredits);
  const requiredTotalPoints = targetGraduationGpa * totalRequiredCredits;
  const neededFutureIps =
    remainingCredits > 0
      ? (requiredTotalPoints - passedPoints) / remainingCredits
      : currentGpa;

  const isAchievable = neededFutureIps <= 4.0;
  const arcTotal = 267;
  const arcOffset = arcTotal * (1 - Math.min(1, projectedGpa / 4.0));

  const wajibCredits = curriculumRecords
    .filter((i) => i.category === 'wajib' && i.status !== 'planned')
    .reduce((s, i) => s + i.credits, 0);
  const pilihanCredits = curriculumRecords
    .filter((i) => i.category === 'pilihan' && i.status !== 'planned')
    .reduce((s, i) => s + i.credits, 0);
  const mbkmCredits = curriculumRecords
    .filter((i) => i.category === 'mbkm' && i.status !== 'planned')
    .reduce((s, i) => s + i.credits, 0);

  const reqWajib = profile.reqWajibCredits ?? 120;
  const reqPilihan = profile.reqPilihanCredits ?? 18;
  const reqMbkm = profile.reqMbkmCredits ?? 12;
  const minToefl = profile.minToeflScore ?? 450;
  const minTak = profile.minTakScore ?? 100;

  const hasLowGrade = curriculumRecords.some(
    (i) => i.status === 'passed' && (i.grade === 'D' || i.grade === 'E')
  );

  const applyQuickScenario = (ipsValue: number) => {
    const updated: Record<number, number> = {};
    for (let s = profile.currentSemester; s <= 8; s++) {
      updated[s] = ipsValue;
    }
    updateProfile({ semesterTargetIps: updated });
  };

  return (
    <div className="space-y-5">
      <div className="adv-glass-card rounded-[26px] p-5 anim-section-in anim-stagger-1">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Award className="h-4 w-4 text-blue-600" />
            <h2 className="text-sm font-bold text-slate-900">
              Cum Laude Target Meter
            </h2>
          </div>
          <span className="text-[11px] font-medium text-amber-700">
            Dengan Pujian (≥ 3.51)
          </span>
        </div>

        <div className="mt-4 flex flex-col items-center">
          <div className="relative h-28 w-52">
            <svg viewBox="0 0 200 110" className="h-full w-full overflow-visible">
              <path
                d="M 15 95 A 85 85 0 0 1 185 95"
                fill="none"
                stroke="#E2E8F0"
                strokeWidth="14"
                strokeLinecap="round"
              />
              <path
                d="M 15 95 A 85 85 0 0 1 185 95"
                fill="none"
                stroke="#10B981"
                strokeWidth="14"
                strokeLinecap="round"
                strokeDasharray={arcTotal}
                strokeDashoffset={arcOffset}
              />
            </svg>
            <div className="absolute inset-x-0 bottom-1 text-center tabular-nums">
              <p className="text-3xl font-bold text-emerald-600">
                {projectedGpa.toFixed(2)}
              </p>
              <p className="mt-0.5 text-[11px] font-semibold text-amber-700">
                {projectedGpa >= 3.51
                  ? 'Target: Dengan Pujian (Cum Laude)'
                  : 'Target: Sangat Memuaskan'}
              </p>
            </div>
          </div>
          <div className="mt-1 flex w-48 justify-between text-[11px] font-semibold text-slate-600 tabular-nums">
            <span>0.00</span>
            <span>Target: {targetGraduationGpa.toFixed(2)}</span>
          </div>
        </div>

        <div className="mt-3">
          <div className="mb-1 flex justify-between text-xs">
            <span className="font-medium text-slate-600">
              Geser Target IPK Akhir
            </span>
            <span className="font-bold text-blue-600 tabular-nums">
              {targetGraduationGpa.toFixed(2)}
            </span>
          </div>
          <input
            type="range"
            min={3.0}
            max={4.0}
            step={0.01}
            value={targetGraduationGpa}
            onChange={(e) => setTargetGraduationGpa(Number(e.target.value))}
            className="w-full accent-blue-600"
          />
        </div>

        <div
          className={`mt-3 rounded-xl border p-3 text-center text-xs ${
            isAchievable
              ? 'border-blue-100 bg-blue-500/15 text-blue-900'
              : 'border-rose-200 bg-rose-50 text-rose-800'
          }`}
        >
          {isAchievable ? (
            <p>
              Dibutuhkan rata-rata IPS ≥{' '}
              <strong className="tabular-nums">
                {Math.max(0, neededFutureIps).toFixed(2)}
              </strong>{' '}
              pada sisa <strong>{remainingCredits} SKS</strong> untuk mencapai
              IPK {targetGraduationGpa.toFixed(2)}.
            </p>
          ) : (
            <p>
              Target IPK {targetGraduationGpa.toFixed(2)} butuh IPS{' '}
              {neededFutureIps.toFixed(2)} (&gt; 4.00). Turunkan target IPK.
            </p>
          )}
        </div>
      </div>

      <div className="adv-glass-card rounded-[26px] p-5 anim-section-in anim-stagger-2">
        <h2 className="mb-3 text-sm font-bold text-slate-900">
          Simulator Target IPS Semester
        </h2>

        <div className="space-y-2.5 text-xs">
          {[
            profile.currentSemester,
            Math.min(8, profile.currentSemester + 1),
            Math.min(8, profile.currentSemester + 2),
          ]
            .filter((v, idx, arr) => arr.indexOf(v) === idx)
            .map((sem) => {
              const val = profile.semesterTargetIps?.[sem] ?? 3.8;
              return (
                <div key={sem} className="flex items-center gap-3">
                  <span className="w-24 shrink-0 font-medium text-slate-600">
                    Sem {sem} {sem === profile.currentSemester ? '(Aktif)' : ''}
                  </span>
                  <input
                    type="range"
                    min={2.5}
                    max={4.0}
                    step={0.05}
                    value={val}
                    onChange={(e) =>
                      updateProfile({
                        semesterTargetIps: {
                          ...(profile.semesterTargetIps || {}),
                          [sem]: Number(e.target.value),
                        },
                      })
                    }
                    className="flex-1 accent-blue-600"
                  />
                  <span className="w-10 text-right font-bold text-slate-900 tabular-nums">
                    {val.toFixed(2)}
                  </span>
                </div>
              );
            })}
        </div>

        <div className="mt-4">
          <p className="mb-1.5 text-[11px] font-medium text-slate-600">
            Quick Scenario:
          </p>
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => applyQuickScenario(4.0)}
              className="adv-glass-btn rounded-xl px-2.5 py-1 text-[11px] font-medium text-slate-600 hover:adv-glass-input"
            >
              Optimis (Semua A)
            </button>
            <button
              type="button"
              onClick={() => applyQuickScenario(3.75)}
              className="adv-glass-btn rounded-xl px-2.5 py-1 text-[11px] font-medium text-slate-600 hover:adv-glass-input"
            >
              Stabil (A &amp; AB)
            </button>
            <button
              type="button"
              onClick={() => applyQuickScenario(3.51)}
              className="adv-glass-btn rounded-xl px-2.5 py-1 text-[11px] font-medium text-slate-600 hover:adv-glass-input"
            >
              Minimal Cum Laude
            </button>
          </div>
        </div>
      </div>

      <div className="adv-glass-card rounded-[26px] p-5 anim-section-in anim-stagger-3">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-sm font-bold text-slate-900">
            Distribusi SKS &amp; Syarat Kelulusan
          </h2>
          <span className="text-[10px] text-slate-500">
            Ubah angka &amp; batas
          </span>
        </div>

        <div className="space-y-3 text-xs">
          <div>
            <div className="mb-1 flex items-center justify-between">
              <span className="text-slate-500">Matkul Wajib</span>
              <div className="flex items-center gap-1 font-bold text-slate-900 tabular-nums">
                <span>{wajibCredits} /</span>
                <input
                  type="number"
                  min={1}
                  max={160}
                  value={reqWajib}
                  onChange={(e) =>
                    updateProfile({ reqWajibCredits: Number(e.target.value) })
                  }
                  className="w-12 rounded border-white/55 bg-white/40 px-1 py-0.5 text-right text-xs font-bold text-slate-900"
                />
                <span>SKS</span>
              </div>
            </div>
            <div className="h-2 rounded-full adv-glass-input">
              <div
                style={{
                  width: `${Math.min(100, Math.round((wajibCredits / (reqWajib || 120)) * 100))}%`,
                }}
                className="h-full rounded-full bg-blue-600"
              />
            </div>
          </div>

          <div>
            <div className="mb-1 flex items-center justify-between">
              <span className="text-slate-500">Matkul Pilihan</span>
              <div className="flex items-center gap-1 font-bold text-slate-900 tabular-nums">
                <span>{pilihanCredits} /</span>
                <input
                  type="number"
                  min={0}
                  max={60}
                  value={reqPilihan}
                  onChange={(e) =>
                    updateProfile({ reqPilihanCredits: Number(e.target.value) })
                  }
                  className="w-12 rounded border-white/55 bg-white/40 px-1 py-0.5 text-right text-xs font-bold text-slate-900"
                />
                <span>SKS</span>
              </div>
            </div>
            <div className="h-2 rounded-full adv-glass-input">
              <div
                style={{
                  width: `${Math.min(100, Math.round((pilihanCredits / (reqPilihan || 18)) * 100))}%`,
                }}
                className="h-full rounded-full bg-violet-500"
              />
            </div>
          </div>

          <div>
            <div className="mb-1 flex items-center justify-between">
              <span className="text-slate-500">MBKM / Magang</span>
              <div className="flex items-center gap-1 font-bold text-slate-900 tabular-nums">
                <span>{mbkmCredits} /</span>
                <input
                  type="number"
                  min={0}
                  max={40}
                  value={reqMbkm}
                  onChange={(e) =>
                    updateProfile({ reqMbkmCredits: Number(e.target.value) })
                  }
                  className="w-12 rounded border-white/55 bg-white/40 px-1 py-0.5 text-right text-xs font-bold text-slate-900"
                />
                <span>SKS</span>
              </div>
            </div>
            <div className="h-2 rounded-full adv-glass-input">
              <div
                style={{
                  width: `${Math.min(100, Math.round((mbkmCredits / (reqMbkm || 12)) * 100))}%`,
                }}
                className="h-full rounded-full bg-emerald-500"
              />
            </div>
          </div>

          <div className="space-y-2 border-t border-white/45 pt-3 text-[11px]">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-slate-500">
                {profile.toeflScore >= minToefl ? (
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                ) : (
                  <XCircle className="h-3.5 w-3.5 text-amber-500" />
                )}
                Skor TOEFL / EPrT
              </span>
              <div className="flex items-center gap-1 tabular-nums">
                <input
                  type="number"
                  value={profile.toeflScore}
                  onChange={(e) =>
                    updateProfile({ toeflScore: Number(e.target.value) })
                  }
                  className="w-12 rounded border border-white/80 bg-white/40 px-1 py-0.5 text-right font-bold text-slate-900"
                />
                <span className="text-slate-500">/</span>
                <input
                  type="number"
                  value={minToefl}
                  onChange={(e) =>
                    updateProfile({ minToeflScore: Number(e.target.value) })
                  }
                  className="w-12 rounded border-white/55 bg-white/40 px-1 py-0.5 text-right font-semibold text-slate-500"
                />
              </div>
            </div>

            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-slate-500">
                {profile.takScore >= minTak ? (
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                ) : (
                  <XCircle className="h-3.5 w-3.5 text-amber-500" />
                )}
                TAK / SKKM
              </span>
              <div className="flex items-center gap-1 tabular-nums">
                <input
                  type="number"
                  value={profile.takScore}
                  onChange={(e) =>
                    updateProfile({ takScore: Number(e.target.value) })
                  }
                  className="w-12 rounded border border-white/80 bg-white/40 px-1 py-0.5 text-right font-bold text-slate-900"
                />
                <span className="text-slate-500">/</span>
                <input
                  type="number"
                  value={minTak}
                  onChange={(e) =>
                    updateProfile({ minTakScore: Number(e.target.value) })
                  }
                  className="w-12 rounded border-white/55 bg-white/40 px-1 py-0.5 text-right font-semibold text-slate-500"
                />
              </div>
            </div>

            <div className="flex items-center justify-between pt-0.5">
              <span className="inline-flex items-center gap-1.5 text-slate-500">
                {!hasLowGrade ? (
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                ) : (
                  <XCircle className="h-3.5 w-3.5 text-rose-500" />
                )}
                Tidak ada nilai D / E
              </span>
              <span className="font-semibold text-slate-600">
                {!hasLowGrade ? '(0 SKS)' : '(Ada D/E)'}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}