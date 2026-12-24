import {
  ClassSection,
  Course,
  DayOfWeek,
  GeneratedSchedule,
  TimeSlot,
} from '@/types/schedule';

const ALL_DAYS: DayOfWeek[] = [1, 2, 3, 4, 5, 6];
const TRANSITION_TOLERANCE_MIN = 15;
const MORNING_THRESHOLD_MIN = 480;

export function evaluateSchedule(
  sections: ClassSection[],
  coursesMap: Record<string, Course>
): GeneratedSchedule {
  const slotsByDay: Record<DayOfWeek, TimeSlot[]> = {
    1: [],
    2: [],
    3: [],
    4: [],
    5: [],
    6: [],
  };

  let morningClassesCount = 0;

  for (const section of sections) {
    for (const slot of section.slots) {
      slotsByDay[slot.day].push(slot);
      if (slot.startMin < MORNING_THRESHOLD_MIN) {
        morningClassesCount += 1;
      }
    }
  }

  let totalGapMinutes = 0;
  const freeDayNames: DayOfWeek[] = [];

  for (const day of ALL_DAYS) {
    const daySlots = slotsByDay[day].sort((a, b) => a.startMin - b.startMin);

    if (daySlots.length === 0) {
      freeDayNames.push(day);
      continue;
    }

    for (let i = 0; i < daySlots.length - 1; i++) {
      const rawGap = daySlots[i + 1].startMin - daySlots[i].endMin;
      if (rawGap > TRANSITION_TOLERANCE_MIN) {
        totalGapMinutes += rawGap - TRANSITION_TOLERANCE_MIN;
      }
    }
  }

  const totalCredits = sections.reduce((sum, section) => {
    const course = coursesMap[section.courseId];
    return sum + (course ? course.credits : 0);
  }, 0);

  const gapHours = totalGapMinutes / 60;
  const rawScore =
    80 - 5 * gapHours - 4 * morningClassesCount + 6 * freeDayNames.length;
  const efficiencyScore = Math.max(0, Math.min(100, Math.round(rawScore)));

  const id = sections
    .map((s) => s.id)
    .sort()
    .join('_');

  return {
    id,
    sections,
    totalCredits,
    efficiencyScore,
    totalGapMinutes,
    freeDaysCount: freeDayNames.length,
    freeDayNames,
    morningClassesCount,
  };
}