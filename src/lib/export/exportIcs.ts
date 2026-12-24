import { Course, DayOfWeek, GeneratedSchedule } from '@/types/schedule';

function getNextDateForDay(dayOfWeek: DayOfWeek): Date {
  const now = new Date();
  const currentJsDay = now.getDay();
  const targetJsDay = dayOfWeek;
  const diff = (targetJsDay - currentJsDay + 7) % 7;
  const result = new Date(now);
  result.setDate(now.getDate() + diff);
  return result;
}

function formatIcsDateTime(baseDate: Date, totalMinutes: number): string {
  const year = baseDate.getFullYear();
  const month = String(baseDate.getMonth() + 1).padStart(2, '0');
  const day = String(baseDate.getDate()).padStart(2, '0');
  const hours = String(Math.floor(totalMinutes / 60)).padStart(2, '0');
  const mins = String(totalMinutes % 60).padStart(2, '0');
  return `${year}${month}${day}T${hours}${mins}00`;
}

export function downloadScheduleIcs(
  schedule: GeneratedSchedule,
  coursesMap: Record<string, Course>
) {
  const lines: string[] = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//KRS Scheduler//SKS Simulator//ID',
    'CALSCALE:GREGORIAN',
  ];

  const stamp = formatIcsDateTime(new Date(), 0) + 'Z';

  schedule.sections.forEach((section) => {
    const course = coursesMap[section.courseId];
    if (!course) return;

    section.slots.forEach((slot, idx) => {
      const eventDate = getNextDateForDay(slot.day);
      const dtStart = formatIcsDateTime(eventDate, slot.startMin);
      const dtEnd = formatIcsDateTime(eventDate, slot.endMin);

      lines.push('BEGIN:VEVENT');
      lines.push(`UID:${section.id}-${idx}@krs-scheduler.local`);
      lines.push(`DTSTAMP:${stamp}`);
      lines.push(`DTSTART:${dtStart}`);
      lines.push(`DTEND:${dtEnd}`);
      lines.push('RRULE:FREQ=WEEKLY;COUNT=16');
      lines.push(`SUMMARY:${course.name} (${section.sectionName})`);
      lines.push(`LOCATION:${slot.room}`);
      lines.push(
        `DESCRIPTION:Kode MK: ${course.code} | SKS: ${course.credits} | Dosen: ${section.lecturer}`
      );
      lines.push('END:VEVENT');
    });
  });

  lines.push('END:VCALENDAR');

  const blob = new Blob([lines.join('\r\n')], {
    type: 'text/calendar;charset=utf-8',
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'jadwal-kuliah-krs.ics';
  link.click();
  URL.revokeObjectURL(url);
}