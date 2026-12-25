'use client';

import { useRef } from 'react';
import { useRouter } from 'next/navigation';
import { toPng } from 'html-to-image';
import {
  Download,
  CalendarPlus,
  Share2,
  CalendarCheck2,
} from 'lucide-react';
import { useScheduleStore } from '@/lib/store/useScheduleStore';
import { getSupabaseBrowserClient } from '@/lib/supabase/client';
import { CourseChecklist } from '@/components/generator/CourseChecklist';
import { PreferencePanel } from '@/components/generator/PreferencePanel';
import { WeeklyCalendar } from '@/components/generator/WeeklyCalendar';
import { SksSummaryCard } from '@/components/generator/SksSummaryCard';
import { IpsSimulatorCard } from '@/components/generator/IpsSimulatorCard';
import { downloadScheduleIcs } from '@/lib/export/exportIcs';

export default function DashboardPage() {
  const router = useRouter();
  const {
    profile,
    courses,
    generatedSchedules,
    activeCombinationIndex,
  } = useScheduleStore();
  const calendarRef = useRef<HTMLDivElement | null>(null);

  const activeSchedule = generatedSchedules[activeCombinationIndex] || null;
  const coursesMap = Object.fromEntries(courses.map((c) => [c.id, c]));

  const handleExportPng = async () => {
    if (!calendarRef.current) return;
    const dataUrl = await toPng(calendarRef.current, { pixelRatio: 2 });
    const link = document.createElement('a');
    link.download = 'jadwal-krs-anti-bentrok.png';
    link.href = dataUrl;
    link.click();
  };

  const handleExportIcs = () => {
    if (!activeSchedule) return;
    downloadScheduleIcs(activeSchedule, coursesMap);
  };

  const handleSyncGoogleCalendar = () => {
    if (!activeSchedule) return;
    downloadScheduleIcs(activeSchedule, coursesMap);
    window.open('https://calendar.google.com/calendar/u/0/r/settings/export', '_blank');
  };

  const handleShareSchedule = () => {
    if (!activeSchedule) return;
    const payload = {
      ownerName: profile.fullName,
      studyProgram: profile.studyProgram,
      cohortYear: profile.cohortYear,
      classGroup: profile.classGroup,
      university: profile.university,
      academicPeriod: profile.academicPeriod,
      schedule: activeSchedule,
      courses: courses.filter((c) => activeSchedule.sections.some((s) => s.courseId === c.id)),
    };
    const jsonStr = JSON.stringify(payload);
    localStorage.setItem('krs_last_shared_schedule', jsonStr);
    const encoded = btoa(encodeURIComponent(jsonStr));
    window.location.assign(`/share/local#${encoded}`);
  };

  return (
    <div className="grid grid-cols-1 gap-3.5 xl:h-[calc(100vh-1.75rem)] xl:grid-cols-12 xl:overflow-hidden">
      <aside className="flex min-h-0 min-w-0 flex-col gap-3.5 xl:col-span-3 xl:h-full">
        <div className="min-h-0 flex-1 overflow-hidden">
          <CourseChecklist />
        </div>
        <div className="shrink-0">
          <PreferencePanel />
        </div>
      </aside>

      <section className="flex min-h-0 min-w-0 flex-col xl:col-span-6 xl:h-full">
        <WeeklyCalendar calendarRef={calendarRef} />
      </section>

      <aside className="flex min-h-0 min-w-0 flex-col gap-3 xl:col-span-3 xl:h-full xl:overflow-y-auto xl:pr-0.5">
        <SksSummaryCard />
        <IpsSimulatorCard />

        <div className="adv-glass-card flex min-h-0 flex-1 flex-col justify-start gap-2.5 rounded-[26px] p-3.5">
          <h2 className="text-xs font-bold text-slate-900">
            Aksi &amp; Ekspor Jadwal
          </h2>
          <div className="space-y-2">
            <button
              type="button"
              onClick={handleExportPng}
              disabled={!activeSchedule}
              className="adv-glass-input flex w-full items-center justify-between rounded-2xl px-3 py-2 text-xs font-semibold text-slate-800 transition-all hover:bg-white/75 disabled:cursor-not-allowed disabled:opacity-45"
            >
              <span className="flex items-center gap-2">
                <Download className="h-3.5 w-3.5 text-blue-600" />
                Unduh Gambar Jadwal (PNG)
              </span>
            </button>

            <button
              type="button"
              onClick={handleExportIcs}
              disabled={!activeSchedule}
              className="adv-glass-input flex w-full items-center justify-between rounded-2xl px-3 py-2 text-xs font-semibold text-slate-800 transition-all hover:bg-white/75 disabled:cursor-not-allowed disabled:opacity-45"
            >
              <span className="flex items-center gap-2">
                <CalendarPlus className="h-3.5 w-3.5 text-emerald-600" />
                Ekspor Kalender (.ICS)
              </span>
            </button>

            <button
              type="button"
              onClick={handleSyncGoogleCalendar}
              disabled={!activeSchedule}
              className="adv-glass-input flex w-full items-center justify-between rounded-2xl px-3 py-2 text-xs font-semibold text-slate-800 transition-all hover:bg-white/75 disabled:cursor-not-allowed disabled:opacity-45"
            >
              <span className="flex items-center gap-2">
                <CalendarCheck2 className="h-3.5 w-3.5 text-indigo-600" />
                Sinkron ke Google Calendar
              </span>
            </button>

            <button
              type="button"
              onClick={handleShareSchedule}
              disabled={!activeSchedule}
              className="flex w-full items-center justify-center gap-2 rounded-2xl bg-blue-600 px-3 py-2 text-xs font-bold text-white shadow-sm transition-all hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-45"
            >
              <Share2 className="h-3.5 w-3.5" />
              Bagikan Tautan Jadwal
            </button>
          </div>
        </div>
      </aside>
    </div>
  );
}