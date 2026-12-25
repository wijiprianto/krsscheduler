'use client';
import { GlassSelect } from '@/components/ui/GlassSelect';

import { useState } from 'react';
import { Upload, CheckCircle2, AlertCircle, Trash2 } from 'lucide-react';
import { useScheduleStore } from '@/lib/store/useScheduleStore';
import { parseScheduleCsv, BulkImportResult } from '@/lib/parser/csvImport';
import { DAY_NAMES, formatMinutes } from '@/lib/constants/palette';


export default function CoursesPage() {
  const { profile, courses, setCourses } = useScheduleStore();
  const [rawCsv, setRawCsv] = useState('');
  const [selectedSemester, setSelectedSemester] = useState<number | null>(null);
  const [previewResult, setPreviewResult] = useState<BulkImportResult | null>(
    null
  );
  const [search, setSearch] = useState('');

  const targetSemester = selectedSemester ?? profile.currentSemester ?? 1;
const handlePreview = () => {
    const res = parseScheduleCsv(rawCsv);
    setPreviewResult(res);
  };

  const handleApplyImport = () => {
    if (!previewResult || previewResult.courses.length === 0) return;
    setCourses(previewResult.courses, targetSemester);
    setPreviewResult(null);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const text = String(ev.target?.result || '');
      setRawCsv(text);
      setPreviewResult(parseScheduleCsv(text));
    };
    reader.readAsText(file);
  };

  const totalSections = courses.reduce((sum, c) => sum + c.sections.length, 0);

  const filteredCourses = courses.filter(
    (c) =>
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.code.toLowerCase().includes(search.toLowerCase()) ||
      c.sections.some((s) =>
        (s.lecturer || '').toLowerCase().includes(search.toLowerCase())
      )
  );

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <div className="adv-glass-card rounded-[26px] p-4 anim-section-in anim-stagger-1">
          <p className="text-xs text-slate-500">Total Sesi Kelas</p>
          <p className="mt-1 text-2xl font-bold text-slate-900 tabular-nums">
            {totalSections}
          </p>
        </div>
        <div className="adv-glass-card rounded-[26px] p-4 anim-section-in anim-stagger-2">
          <p className="text-xs text-slate-500">Mata Kuliah Terdaftar</p>
          <p className="mt-1 text-2xl font-bold text-slate-900 tabular-nums">
            {courses.length}
          </p>
        </div>
        <div className="adv-glass-card rounded-[26px] p-4 anim-section-in anim-stagger-3">
          <p className="text-xs text-slate-500">Total Bobot SKS</p>
          <p className="mt-1 text-2xl font-bold text-slate-900 tabular-nums">
            {courses.reduce((s, c) => s + c.credits, 0)} SKS
          </p>
        </div>
        <div className="adv-glass-card rounded-[26px] p-4 anim-section-in anim-stagger-4">
          <p className="text-xs text-slate-500">Status Penyimpanan</p>
          <p className="mt-1 text-sm font-semibold text-emerald-600">
            Tersimpan Lokal
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="adv-glass-card rounded-[26px] p-5 lg:col-span-7 anim-section-in anim-stagger-5">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-sm font-bold text-slate-900">
              Bank Data Mata Kuliah & Kelas
            </h2>
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Filter kode / MK / dosen..."
                className="adv-glass-input rounded-2xl px-3 py-1.5 text-xs focus:border-blue-500 focus:bg-white/40 focus:outline-none"
              />
              {courses.length > 0 && (
                <button
                  type="button"
                  onClick={() => setCourses([])}
                  className="inline-flex items-center gap-1 rounded-xl border border-rose-200 bg-rose-50 px-2.5 py-1.5 text-xs font-medium text-rose-700 hover:bg-rose-100"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Kosongkan
                </button>
              )}
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-white/55 text-slate-500">
                  <th className="pb-2.5 font-medium">Kode</th>
                  <th className="pb-2.5 font-medium">Mata Kuliah</th>
                  <th className="pb-2.5 font-medium">SKS</th>
                  <th className="pb-2.5 font-medium">Kelas</th>
                  <th className="pb-2.5 font-medium">Jadwal & Ruang</th>
                  <th className="pb-2.5 font-medium">Dosen</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/40">
                {filteredCourses.flatMap((course) =>
                  course.sections.map((sec) => (
                    <tr key={sec.id} className="hover:bg-white/40">
                      <td className="py-2.5 font-semibold text-slate-700">
                        {course.code}
                      </td>
                      <td className="py-2.5 font-medium text-slate-900">
                        {course.name}
                      </td>
                      <td className="py-2.5 tabular-nums">{course.credits}</td>
                      <td className="py-2.5">
                        <span className="rounded-md bg-blue-500/15 px-2 py-0.5 font-semibold text-blue-700">
                          {sec.sectionName}
                        </span>
                      </td>
                      <td className="py-2.5 text-slate-600">
                        {sec.slots
                          .map(
                            (s) =>
                              `${DAY_NAMES[s.day]} ${formatMinutes(s.startMin)}-${formatMinutes(s.endMin)} (${s.room})`
                          )
                          .join(', ')}
                      </td>
                      <td className="py-2.5 text-slate-700">
                        {sec.lecturer || '-'}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="adv-glass-card rounded-[26px] p-5 lg:col-span-5 anim-section-in anim-stagger-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-bold text-slate-900">
                Bulk Import Jadwal (CSV)
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                Unggah file .csv atau tempel data tabel jadwal dari portal kampus.
              </p>
            </div>
          </div>

          <div className="mt-3 flex items-center justify-between gap-3 rounded-2xl border border-white/75 bg-white/35 px-3 py-2 backdrop-blur-sm">
            <span className="text-xs font-semibold text-slate-700">
              Ditujukan untuk:
            </span>
            <GlassSelect
              value={targetSemester}
              onChange={(e) => setSelectedSemester(Number(e.target.value))}
              className="adv-glass-input rounded-xl px-3 py-1.5 text-xs font-bold text-slate-900"
            >
              {[1, 2, 3, 4, 5, 6, 7, 8].map((sem) => (
                <option key={sem} value={sem}>
                  Semester {sem}
                </option>
              ))}
            </GlassSelect>
          </div>

          <label className="mt-3 flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-white/80 bg-white/30 p-3 text-xs font-medium text-slate-700 hover:border-blue-400 hover:bg-white/45">
            <Upload className="h-4 w-4 text-blue-600" />
            <span>Pilih File CSV dari Komputer</span>
            <input
              type="file"
              accept=".csv,.txt"
              onChange={handleFileUpload}
              className="hidden"
            />
          </label>

          <textarea
            rows={6}
            value={rawCsv}
            onChange={(e) => setRawCsv(e.target.value)}
            placeholder={"Contoh format CSV:\nKode_MK,Nama_MK,SKS,Kelas,Hari,Jam_Mulai,Jam_Selesai,Ruang,Dosen\nKODE001,Nama Mata Kuliah,3,A,Senin,08:00,10:30,Ruang 101,Nama Dosen"}
            className="mt-3 w-full adv-glass-input rounded-2xl p-3 font-mono text-[11px] text-slate-800 placeholder:text-slate-400/90 focus:border-blue-500 focus:bg-white/40 focus:outline-none"
          />

          <div className="mt-3 flex gap-2">
            <button
              type="button"
              onClick={handlePreview}
              className="flex-1 adv-glass-tile rounded-2xl px-3 py-2 text-xs font-semibold text-slate-800 hover:bg-white/40"
            >
              Validasi Data
            </button>
            <button
              type="button"
              disabled={!previewResult || previewResult.validCount === 0}
              onClick={handleApplyImport}
              className="flex-1 rounded-xl bg-blue-600 px-3 py-2 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-40"
            >
              Impor ke Sem {targetSemester}
            </button>
          </div>

          {previewResult && (
            <div className="mt-4 adv-glass-input rounded-2xl p-3 text-xs">
              <div className="flex items-center gap-3 font-semibold">
                <span className="inline-flex items-center gap-1 text-emerald-700">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  {previewResult.validCount} Valid
                </span>
                <span className="inline-flex items-center gap-1 text-rose-700">
                  <AlertCircle className="h-3.5 w-3.5" />
                  {previewResult.errorCount} Error
                </span>
                <span className="ml-auto rounded-md bg-blue-500/15 px-2 py-0.5 text-[10px] font-bold text-blue-800">
                  Target: Sem {targetSemester}
                </span>
              </div>
              <div className="mt-2 max-h-32 space-y-1 overflow-y-auto text-[11px]">
                {previewResult.previews.map((row) => (
                  <div
                    key={row.rowNumber}
                    className={`flex justify-between gap-2 rounded px-2 py-1 ${
                      row.isValid
                        ? 'bg-white/40 text-slate-700'
                        : 'bg-rose-50 text-rose-700'
                    }`}
                  >
                    <span className="truncate">
                      Baris {row.rowNumber}: {row.code} ({row.sectionName})
                      {row.lecturer ? ` • ${row.lecturer}` : ''}
                    </span>
                    <span className="shrink-0">
                      {row.isValid ? row.timeRange : row.error}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}