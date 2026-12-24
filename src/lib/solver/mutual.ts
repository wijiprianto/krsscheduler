import {
  DayOfWeek,
  GeneratedSchedule,
  MutualFreeSlot,
  TimeSlot,
} from '@/types/schedule';

const DAYS: DayOfWeek[] = [1, 2, 3, 4, 5, 6];
const CAMPUS_START_MIN = 420;
const CAMPUS_END_MIN = 1080;
const MIN_MUTUAL_DURATION = 60;

export interface MutualAnalysisResult {
  mutualSlots: MutualFreeSlot[];
  compatibilityPercentage: number;
}

function mergeBusyIntervals(slots: TimeSlot[]): { start: number; end: number }[] {
  if (slots.length === 0) return [];
  const sorted = [...slots].sort((a, b) => a.startMin - b.startMin);
  const merged: { start: number; end: number }[] = [
    { start: sorted[0].startMin, end: sorted[0].endMin },
  ];

  for (let i = 1; i < sorted.length; i++) {
    const current = sorted[i];
    const last = merged[merged.length - 1];
    if (current.startMin <= last.end) {
      last.end = Math.max(last.end, current.endMin);
    } else {
      merged.push({ start: current.startMin, end: current.endMin });
    }
  }

  return merged;
}

export function findMutualFreeTime(
  ownerSchedule: GeneratedSchedule,
  visitorSchedule: GeneratedSchedule | null
): MutualAnalysisResult {
  const mutualSlots: MutualFreeSlot[] = [];
  let totalMutualMinutes = 0;
  const totalCampusMinutes = DAYS.length * (CAMPUS_END_MIN - CAMPUS_START_MIN);

  for (const day of DAYS) {
    const ownerDaySlots = ownerSchedule.sections.flatMap((s) =>
      s.slots.filter((slot) => slot.day === day)
    );
    const visitorDaySlots = visitorSchedule
      ? visitorSchedule.sections.flatMap((s) =>
          s.slots.filter((slot) => slot.day === day)
        )
      : [];

    const mergedBusy = mergeBusyIntervals([
      ...ownerDaySlots,
      ...visitorDaySlots,
    ]);

    let cursor = CAMPUS_START_MIN;

    for (const busy of mergedBusy) {
      const clampedStart = Math.max(CAMPUS_START_MIN, busy.start);
      const clampedEnd = Math.min(CAMPUS_END_MIN, busy.end);

      if (clampedStart - cursor >= MIN_MUTUAL_DURATION) {
        const duration = clampedStart - cursor;
        mutualSlots.push({
          day,
          startMin: cursor,
          endMin: clampedStart,
          durationMinutes: duration,
        });
        totalMutualMinutes += duration;
      }

      cursor = Math.max(cursor, clampedEnd);
    }

    if (CAMPUS_END_MIN - cursor >= MIN_MUTUAL_DURATION) {
      const duration = CAMPUS_END_MIN - cursor;
      mutualSlots.push({
        day,
        startMin: cursor,
        endMin: CAMPUS_END_MIN,
        durationMinutes: duration,
      });
      totalMutualMinutes += duration;
    }
  }

  const compatibilityPercentage = Math.min(
    100,
    Math.round((totalMutualMinutes / totalCampusMinutes) * 100)
  );

  return {
    mutualSlots,
    compatibilityPercentage,
  };
}