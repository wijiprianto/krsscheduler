'use client';
import { GlassSelect } from '@/components/ui/GlassSelect';

import { useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Lock,
  AlertTriangle,
  Plus,
  Pencil,
  Trash2,
  RotateCcw,
  X,
  Check,
} from 'lucide-react';
import { useScheduleStore } from '@/lib/store/useScheduleStore';
import {
  CourseCategory,
  CurriculumItem,
  CurriculumStatus,
  GradeLetter,
} from '@/types/schedule';

const SEMESTERS = [1, 2, 3, 4, 5, 6, 7, 8];
const GRADES: GradeLetter[] = ['A', 'AB', 'B', 'BC', 'C', 'D', 'E'];

interface FormState {
  code: string;
  name: string;
  credits: number;
  category: CourseCategory;
  prerequisiteCode: string;
}

const EMPTY_FORM: FormState = {
  code: '',
  name: '',
  credits: 3,
  category: 'wajib',
  prerequisiteCode: '',
};

export function SemesterRoadmap() {
  const {
    profile,
    curriculumRecords,
    addCurriculumItem,
    updateCurriculumItem,
    deleteCurriculumItem,
    clearFutureSemesters,
    resetCurriculumDefault,
  } = useScheduleStore();

  const [addingSemester, setAddingSemester] = useState<number | null>(null);
  const [editingCode, setEditingCode] = useState<string | null>(null);
  const [form, setForm] = useState<FormState>(EMPTY_FORM);

  const passedCodes = new Set(
    curriculumRecords
      .filter((item) => item.status === 'passed')
      .map((item) => item.code)
  );

  const cycleStatus = (current: CurriculumStatus): CurriculumStatus => {
    if (current === 'planned') return 'in_progress';
    if (current === 'in_progress') return 'passed';
    return 'planned';
  };

  const startAdd = (sem: number) => {
    setEditingCode(null);
    setAddingSemester(sem);
    setForm({
      ...EMPTY_FORM,
      code: `MK${sem}0${curriculumRecords.filter((r) => r.semester === sem).length + 1}`,
    });
  };

  const handleSaveNew = (sem: number) => {
    const trimmedName = form.name.trim();
    const trimmedCode = form.code.trim().toUpperCase();
    if (!trimmedName || !trimmedCode) return;

    const defaultStatus: CurriculumStatus =
      sem < profile.currentSemester
        ? 'passed'
        : sem === profile.currentSemester
          ? 'in_progress'
          : 'planned';

    addCurriculumItem({
      code: trimmedCode,
      name: trimmedName,
      credits: Math.max(1, Math.min(12, Number(form.credits) || 3)),
      semester: sem,
      category: form.category,
      prerequisiteCode: form.prerequisiteCode.trim().toUpperCase() || undefined,
      status: defaultStatus,
      grade: defaultStatus !== 'planned' ? 'A' : undefined,
    });
    setAddingSemester(null);
    setForm(EMPTY_FORM);
  };

  const startEdit = (item: CurriculumItem) => {
    setAddingSemester(null);
    setEditingCode(item.code);
    setForm({
      code: item.code,
      name: item.name,
      credits: item.credits,
      category: item.category,
      prerequisiteCode: item.prerequisiteCode || '',
    });
  };

  const handleSaveEdit = (originalCode: string) => {
    const trimmedName = form.name.trim();
    const trimmedCode = form.code.trim().toUpperCase();
    if (!trimmedName || !trimmedCode) return;

    updateCurriculumItem(originalCode, {
      code: trimmedCode,
      name: trimmedName,
      credits: Math.max(1, Math.min(12, Number(form.credits) || 3)),
      category: form.category,
      prerequisiteCode: form.prerequisiteCode.trim().toUpperCase() || undefined,
    });
    setEditingCode(null);
    setForm(EMPTY_FORM);
  };

  const nextSem = Math.min(8, (profile.currentSemester || 1) + 1);

  return (
    <div className="adv-glass-card rounded-[26px] p-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-sm font-bold text-slate-900">
            Roadmap Kurikulum (Semester 1 – 8)
          </h2>
          <p className="text-xs text-slate-600">
            Klik status untuk ubah Lulus/Diambil/Rencana, atau tambah/ubah/hapus
            mata kuliah per semester
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              if (window.confirm('Reset dan hapus semua mata kuliah di Roadmap Kurikulum (Semester 1–8)?')) {
                resetCurriculumDefault();
              }
            }}
            title="Hapus semua mata kuliah dari Semester 1 sampai 8"
            className="adv-glass-btn inline-flex items-center gap-1 rounded-xl px-2.5 py-1 text-[11px] font-semibold text-rose-700 hover:bg-white/45"
          >
            <RotateCcw className="h-3 w-3 text-rose-600" />
            <span>Reset Semua</span>
          </button>
        </div>
      </div>

      <div className="mb-3 flex items-center gap-4 text-[11px]">
        <span className="inline-flex items-center gap-1 text-emerald-700">
          <CheckCircle2 className="h-3.5 w-3.5" /> Lulus
        </span>
        <span className="inline-flex items-center gap-1 text-blue-700">
          <Clock className="h-3.5 w-3.5" /> Diambil
        </span>
        <span className="inline-flex items-center gap-1 text-slate-600">
          <Lock className="h-3.5 w-3.5" /> Rencana
        </span>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {SEMESTERS.map((sem) => {
          const items = curriculumRecords.filter((r) => r.semester === sem);
          const semCredits = items.reduce((s, i) => s + i.credits, 0);
          const allPassed =
            items.length > 0 && items.every((i) => i.status === 'passed');

          return (
            <div
              key={sem}
              className={`flex flex-col rounded-2xl border p-4 backdrop-blur-md transition-colors ${
                allPassed
                  ? 'border-emerald-300/70 bg-emerald-400/15'
                  : 'border-white/70 bg-white/30'
              }`}
            >
              <div className="mb-3 flex items-center justify-between gap-2">
                <h3 className="text-xs font-bold text-slate-900">
                  Semester {sem}
                </h3>
                <div className="flex items-center gap-1.5">
                  <span className="shrink-0 whitespace-nowrap rounded-lg border border-white/75 bg-white/45 px-2.5 py-0.5 text-[11px] font-semibold text-slate-700 tabular-nums">
                    {semCredits} SKS
                  </span>
                  <button
                    type="button"
                    onClick={() => startAdd(sem)}
                    className="inline-flex items-center gap-1 rounded-lg border border-white/80 bg-white/55 px-2 py-0.5 text-[11px] font-semibold text-blue-700 hover:bg-white/50 backdrop-blur-md"
                  >
                    <Plus className="h-3 w-3" />
                    <span>Matkul</span>
                  </button>
                </div>
              </div>

              <div className="space-y-2">
                {items.length === 0 && addingSemester !== sem && (
                  <div className="rounded-xl border border-dashed border-white/75 bg-white/40 px-3 py-4 text-center text-[11px] text-slate-600">
                    Belum ada mata kuliah di Semester {sem}. Klik{' '}
                    <span className="font-semibold text-blue-700">+ Matkul</span>{' '}
                    jika sudah tahu daftarnya.
                  </div>
                )}

                {items.map((item) => {
                  const hasPrereqWarning =
                    item.prerequisiteCode &&
                    !passedCodes.has(item.prerequisiteCode) &&
                    item.status !== 'passed';

                  if (editingCode === item.code) {
                    return (
                      <div
                        key={item.code}
                        className="space-y-2 rounded-xl border border-blue-300/80 bg-white/45 p-2.5 text-xs backdrop-blur-md"
                      >
                        <div className="grid grid-cols-3 gap-1.5">
                          <input
                            type="text"
                            value={form.code}
                            onChange={(e) =>
                              setForm({ ...form, code: e.target.value })
                            }
                            placeholder="Kode MK"
                            className="adv-glass-input rounded-lg px-2 py-1 text-[11px] font-semibold uppercase"
                          />
                          <input
                            type="text"
                            value={form.name}
                            onChange={(e) =>
                              setForm({ ...form, name: e.target.value })
                            }
                            placeholder="Nama Mata Kuliah"
                            className="adv-glass-input col-span-2 rounded-lg px-2 py-1 text-[11px]"
                          />
                        </div>
                        <div className="grid grid-cols-3 gap-1.5">
                          <input
                            type="number"
                            min={1}
                            max={12}
                            value={form.credits}
                            onChange={(e) =>
                              setForm({
                                ...form,
                                credits: Number(e.target.value),
                              })
                            }
                            placeholder="SKS"
                            className="adv-glass-input rounded-lg px-2 py-1 text-[11px]"
                          />
                          <GlassSelect
                            value={form.category}
                            onChange={(e) =>
                              setForm({
                                ...form,
                                category: e.target.value as CourseCategory,
                              })
                            }
                            className="adv-glass-input rounded-lg px-2 py-1 text-[11px]"
                          >
                            <option value="wajib">Wajib</option>
                            <option value="pilihan">Pilihan</option>
                            <option value="mbkm">MBKM</option>
                          </GlassSelect>
                          <input
                            type="text"
                            value={form.prerequisiteCode}
                            onChange={(e) =>
                              setForm({
                                ...form,
                                prerequisiteCode: e.target.value,
                              })
                            }
                            placeholder="Prasyarat (ops.)"
                            className="adv-glass-input rounded-lg px-2 py-1 text-[11px] uppercase"
                          />
                        </div>
                        <div className="flex justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => setEditingCode(null)}
                            className="adv-glass-btn inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px]"
                          >
                            <X className="h-3 w-3" /> Batal
                          </button>
                          <button
                            type="button"
                            onClick={() => handleSaveEdit(item.code)}
                            className="adv-glass-btn-primary inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-semibold"
                          >
                            <Check className="h-3 w-3" /> Simpan
                          </button>
                        </div>
                      </div>
                    );
                  }

                  return (
                    <div
                      key={item.code}
                      className="group rounded-xl border border-white/75 bg-white/40 p-2.5 backdrop-blur-sm transition-colors hover:bg-white/55"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            updateCurriculumItem(item.code, {
                              status: cycleStatus(item.status),
                              grade: item.grade || 'A',
                            })
                          }
                          className="flex min-w-0 flex-1 items-start gap-2 text-left"
                        >
                          {item.status === 'passed' && (
                            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                          )}
                          {item.status === 'in_progress' && (
                            <Clock className="mt-0.5 h-4 w-4 shrink-0 text-blue-600" />
                          )}
                          {item.status === 'planned' && (
                            <Lock className="mt-0.5 h-4 w-4 shrink-0 text-slate-500" />
                          )}
                          <div className="min-w-0">
                            <p className="truncate text-xs font-bold text-slate-900">
                              {item.name}
                            </p>
                            <p className="text-[10px] text-slate-600">
                              {item.code} • {item.credits} SKS
                            </p>
                          </div>
                        </button>

                        <div className="flex shrink-0 items-center gap-1">
                          {item.status !== 'planned' && (
                            <GlassSelect
                              value={item.grade || 'A'}
                              onChange={(e) =>
                                updateCurriculumItem(item.code, {
                                  grade: e.target.value as GradeLetter,
                                })
                              }
                              className="adv-glass-btn rounded-xl px-2 py-0.5 text-[11px] font-bold text-slate-800"
                            >
                              {GRADES.map((g) => (
                                <option key={g} value={g}>
                                  {g}
                                </option>
                              ))}
                            </GlassSelect>
                          )}
                          <button
                            type="button"
                            onClick={() => startEdit(item)}
                            title="Edit mata kuliah"
                            className="rounded-lg p-1 text-slate-500 opacity-75 hover:bg-white/45 hover:text-blue-700 hover:opacity-100"
                          >
                            <Pencil className="h-3 w-3" />
                          </button>
                          <button
                            type="button"
                            onClick={() => deleteCurriculumItem(item.code)}
                            title="Hapus mata kuliah"
                            className="rounded-lg p-1 text-slate-500 opacity-75 hover:bg-white/45 hover:text-rose-600 hover:opacity-100"
                          >
                            <Trash2 className="h-3 w-3" />
                          </button>
                        </div>
                      </div>

                      {hasPrereqWarning && (
                        <div className="mt-2 flex items-center gap-1.5 rounded-lg border border-sky-300/65 bg-sky-500/15 px-2.5 py-1 text-[10px] font-medium text-slate-800 backdrop-blur-sm">
                          <AlertTriangle className="h-3 w-3 shrink-0 text-sky-700" />
                          <span>
                            Prasyarat belum lulus: {item.prerequisiteCode}
                          </span>
                        </div>
                      )}
                    </div>
                  );
                })}

                {addingSemester === sem && (
                  <div className="space-y-2 rounded-xl border border-blue-300/80 bg-white/45 p-2.5 text-xs backdrop-blur-md">
                    <div className="grid grid-cols-3 gap-1.5">
                      <input
                        type="text"
                        value={form.code}
                        onChange={(e) =>
                          setForm({ ...form, code: e.target.value })
                        }
                        placeholder="Kode MK"
                        className="adv-glass-input rounded-lg px-2 py-1 text-[11px] font-semibold uppercase"
                      />
                      <input
                        type="text"
                        value={form.name}
                        onChange={(e) =>
                          setForm({ ...form, name: e.target.value })
                        }
                        placeholder="Nama Mata Kuliah"
                        className="adv-glass-input col-span-2 rounded-lg px-2 py-1 text-[11px]"
                      />
                    </div>
                    <div className="grid grid-cols-3 gap-1.5">
                      <input
                        type="number"
                        min={1}
                        max={12}
                        value={form.credits}
                        onChange={(e) =>
                          setForm({ ...form, credits: Number(e.target.value) })
                        }
                        placeholder="SKS"
                        className="adv-glass-input rounded-lg px-2 py-1 text-[11px]"
                      />
                      <GlassSelect
                        value={form.category}
                        onChange={(e) =>
                          setForm({
                            ...form,
                            category: e.target.value as CourseCategory,
                          })
                        }
                        className="adv-glass-input rounded-lg px-2 py-1 text-[11px]"
                      >
                        <option value="wajib">Wajib</option>
                        <option value="pilihan">Pilihan</option>
                        <option value="mbkm">MBKM</option>
                      </GlassSelect>
                      <input
                        type="text"
                        value={form.prerequisiteCode}
                        onChange={(e) =>
                          setForm({
                            ...form,
                            prerequisiteCode: e.target.value,
                          })
                        }
                        placeholder="Prasyarat (ops.)"
                        className="adv-glass-input rounded-lg px-2 py-1 text-[11px] uppercase"
                      />
                    </div>
                    <div className="flex justify-end gap-1.5">
                      <button
                        type="button"
                        onClick={() => setAddingSemester(null)}
                        className="adv-glass-btn inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px]"
                      >
                        <X className="h-3 w-3" /> Batal
                      </button>
                      <button
                        type="button"
                        onClick={() => handleSaveNew(sem)}
                        className="adv-glass-btn-primary inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-semibold"
                      >
                        <Plus className="h-3 w-3" /> Tambah
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}