'use client';
import { GlassSelect } from '@/components/ui/GlassSelect';

import { useState } from 'react';
import { Search, Lock, Unlock } from 'lucide-react';
import { useScheduleStore } from '@/lib/store/useScheduleStore';
import { COURSE_PALETTE } from '@/lib/constants/palette';

export function CourseChecklist() {
  const {
    courses,
    selectedCourseIds,
    preferences,
    toggleCourseSelection,
    updatePreferences,
  } = useScheduleStore();
  const [query, setQuery] = useState('');

  const filtered = courses.filter(
    (c) =>
      c.name.toLowerCase().includes(query.toLowerCase()) ||
      c.code.toLowerCase().includes(query.toLowerCase())
  );

  const handleLockSection = (courseId: string, sectionId: string) => {
    const nextLocked = { ...preferences.lockedSections };
    if (!sectionId) {
      delete nextLocked[courseId];
    } else {
      nextLocked[courseId] = sectionId;
    }
    updatePreferences({ lockedSections: nextLocked });
  };

  return (
    <div className="adv-glass-card flex h-full flex-col rounded-[26px] p-4 anim-section-in anim-stagger-1">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-sm font-bold text-slate-900">
          Pilih Mata Kuliah (KRS)
        </h2>
        <span className="rounded-full adv-glass-input px-2.5 py-0.5 text-xs font-medium text-slate-500">
          {selectedCourseIds.length} Dipilih
        </span>
      </div>

      <div className="relative mb-3">
        <Search className="pointer-events-none absolute top-2.5 left-3 h-4 w-4 text-slate-500" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Cari kode atau nama matkul..."
          className="w-full adv-glass-input rounded-2xl py-2 pr-3 pl-9 text-xs text-slate-900 placeholder:text-slate-500 focus:border-blue-500 focus:bg-white/40 focus:outline-none"
        />
      </div>

      <div className="flex min-h-0 flex-1 flex-col space-y-2 overflow-y-auto pr-1">
        {filtered.map((course) => {
          const isSelected = selectedCourseIds.includes(course.id);
          const palette = COURSE_PALETTE[course.colorIndex % COURSE_PALETTE.length];
          const lockedSectionId = preferences.lockedSections[course.id] || '';

          return (
            <div
              key={course.id}
              className={`rounded-xl border p-2.5 transition ${
                isSelected
                  ? 'border-blue-200 bg-blue-50/40'
                  : 'border-white/80 bg-white/40 hover:bg-white/40'
              }`}
            >
              <label className="flex cursor-pointer items-start justify-between gap-2">
                <div className="flex items-start gap-2.5">
                  <input
                    type="checkbox"
                    checked={isSelected}
                    onChange={() => toggleCourseSelection(course.id)}
                    className="mt-0.5 h-4 w-4 rounded border-white/65 text-blue-600 focus:ring-blue-500"
                  />
                  <div>
                    <div className="flex items-center gap-1.5">
                      <span className={`h-2 w-2 rounded-full ${palette.dot}`} />
                      <span className="text-xs font-bold text-slate-900">
                        {course.name}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-600">
                      {course.code} • {course.sections.length} opsi kelas
                    </p>
                  </div>
                </div>
                <span className="rounded-md adv-glass-input px-2 py-0.5 text-[11px] font-semibold text-slate-600 tabular-nums">
                  {course.credits} SKS
                </span>
              </label>

              {isSelected && course.sections.length > 1 && (
                <div className="mt-2 flex items-center gap-1.5 border-t border-white/75 pt-2">
                  {lockedSectionId ? (
                    <Lock className="h-3.5 w-3.5 text-amber-600" />
                  ) : (
                    <Unlock className="h-3.5 w-3.5 text-slate-500" />
                  )}
                  <GlassSelect
                    value={lockedSectionId}
                    onChange={(e) => handleLockSection(course.id, e.target.value)}
                    className="w-full adv-glass-input rounded-xl px-2 py-1 text-[11px] text-slate-600 focus:border-blue-500 focus:outline-none"
                  >
                    <option value="">Otomatis (Semua Kelas)</option>
                    {course.sections.map((sec) => (
                      <option key={sec.id} value={sec.id}>
                        Kunci Kelas: {sec.sectionName}
                      </option>
                    ))}
                  </GlassSelect>
                </div>
              )}
            </div>
          );
        })}
        {filtered.length === 0 && (
          <div className="flex flex-1 min-h-[260px] items-center justify-center px-6 py-10 text-center">
            <p className="max-w-[26ch] text-sm font-medium leading-relaxed text-slate-600/90">
              {courses.length === 0 ? 'Masukkan data kelas terlebih dahulu.' : 'Mata kuliah tidak ditemukan.'}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
