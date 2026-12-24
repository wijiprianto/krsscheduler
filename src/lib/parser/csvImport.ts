import { Course, DayOfWeek } from '@/types/schedule';

export interface ParsedRowPreview {
  lecturer?: string;
  rowNumber: number;
  code: string;
  name: string;
  sectionName: string;
  dayLabel: string;
  timeRange: string;
  room: string;
  isValid: boolean;
  error?: string;
}

export interface BulkImportResult {
  courses: Course[];
  previews: ParsedRowPreview[];
  validCount: number;
  errorCount: number;
}

const DAY_MAP: Record<string, DayOfWeek> = {
  senin: 1,
  mon: 1,
  '1': 1,
  selasa: 2,
  tue: 2,
  '2': 2,
  rabu: 3,
  wed: 3,
  '3': 3,
  kamis: 4,
  thu: 4,
  '4': 4,
  jumat: 5,
  "jum'at": 5,
  fri: 5,
  '5': 5,
  sabtu: 6,
  sat: 6,
  '6': 6,
};

function parseTimeToMinutes(timeStr: string): number | null {
  const cleaned = timeStr.trim().replace('.', ':');
  const match = cleaned.match(/^(\d{1,2}):(\d{2})$/);
  if (!match) return null;
  const h = Number(match[1]);
  const m = Number(match[2]);
  if (h < 0 || h > 23 || m < 0 || m > 59) return null;
  return h * 60 + m;
}

export function parseScheduleCsv(rawText: string): BulkImportResult {
  const lines = rawText
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  if (lines.length === 0) {
    return { courses: [], previews: [], validCount: 0, errorCount: 0 };
  }

  const delimiter = lines[0].includes(';') ? ';' : ',';
  const startIndex = lines[0].toLowerCase().includes('kode') ? 1 : 0;

  const courseMap = new Map<string, Course>();
  const previews: ParsedRowPreview[] = [];
  let validCount = 0;
  let errorCount = 0;

  for (let i = startIndex; i < lines.length; i++) {
    const cols = lines[i].split(delimiter).map((c) => c.trim());
    const rowNumber = i + 1;

    if (cols.length < 7) {
      errorCount += 1;
      previews.push({
        rowNumber,
        code: cols[0] || '-',
        name: cols[1] || '-',
        sectionName: cols[3] || '-',
        dayLabel: cols[4] || '-',
        timeRange: '-',
        room: cols[7] || '-',
        isValid: false,
        error: 'Jumlah kolom kurang dari format minimal',
      });
      continue;
    }

    const [code, name, creditsStr, sectionName, dayRaw, startRaw, endRaw, room = 'TBA', lecturer = 'Dosen Prodi'] = cols;
    const credits = Number(creditsStr);
    const day = DAY_MAP[dayRaw.toLowerCase()];
    const startMin = parseTimeToMinutes(startRaw);
    const endMin = parseTimeToMinutes(endRaw);

    if (!code || !name || !sectionName || !day || startMin === null || endMin === null || startMin >= endMin || Number.isNaN(credits)) {
      errorCount += 1;
      previews.push({
        rowNumber,
        code: code || '-',
        name: name || '-',
        sectionName: sectionName || '-',
        dayLabel: dayRaw || '-',
        timeRange: `${startRaw}-${endRaw}`,
        room,
        isValid: false,
        error: 'Format hari, jam, atau SKS tidak valid',
      });
      continue;
    }

    validCount += 1;
    previews.push({
      rowNumber,
      code,
      name,
      sectionName,
      dayLabel: dayRaw,
      timeRange: `${startRaw} - ${endRaw}`,
      room,
      isValid: true,
    });

    const courseKey = code.toUpperCase();
    let course = courseMap.get(courseKey);

    if (!course) {
      course = {
        id: `course-${courseKey.toLowerCase()}`,
        code: courseKey,
        name,
        credits,
        semester: 2,
        category: 'wajib',
        colorIndex: courseMap.size % 7,
        sections: [],
      };
      courseMap.set(courseKey, course);
    }

    let section = course.sections.find(
      (s) => s.sectionName.toLowerCase() === sectionName.toLowerCase()
    );

    if (!section) {
      section = {
        id: `${course.id}-${sectionName.toLowerCase().replace(/\s+/g, '-')}`,
        courseId: course.id,
        sectionName,
        lecturer,
        slots: [],
      };
      course.sections.push(section);
    }

    section.slots.push({
      day,
      startMin,
      endMin,
      room,
    });
  }

  return {
    courses: Array.from(courseMap.values()),
    previews,
    validCount,
    errorCount,
  };
}