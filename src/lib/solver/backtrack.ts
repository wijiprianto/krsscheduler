import {
  ClassSection,
  Course,
  GeneratedSchedule,
  PreferenceFilter,
} from '@/types/schedule';
import { isSectionConflict } from './conflict';
import { evaluateSchedule } from './scoring';

export interface SolverResult {
  schedules: GeneratedSchedule[];
  blockedByCourse: Course | null;
}

function passesPreferences(
  section: ClassSection,
  preferences: PreferenceFilter
): boolean {
  for (const slot of section.slots) {
    if (preferences.freeDays.includes(slot.day)) {
      return false;
    }
    if (preferences.avoidEarlyMorning && slot.startMin < 480) {
      return false;
    }
  }
  return true;
}

export function generateSchedules(
  selectedCourses: Course[],
  preferences: PreferenceFilter,
  maxResults = 100
): SolverResult {
  if (selectedCourses.length === 0) {
    return { schedules: [], blockedByCourse: null };
  }

  const coursesMap: Record<string, Course> = {};
  const candidateBuckets: { course: Course; options: ClassSection[] }[] = [];

  for (const course of selectedCourses) {
    coursesMap[course.id] = course;
    const lockedId = preferences.lockedSections[course.id];

    const filteredOptions = course.sections.filter((section) => {
      if (lockedId && section.id !== lockedId) return false;
      return passesPreferences(section, preferences);
    });

    if (filteredOptions.length === 0) {
      return { schedules: [], blockedByCourse: course };
    }

    candidateBuckets.push({ course, options: filteredOptions });
  }

  candidateBuckets.sort((a, b) => a.options.length - b.options.length);

  const validSchedules: GeneratedSchedule[] = [];
  const currentSelection: ClassSection[] = [];

  function backtrack(index: number) {
    if (validSchedules.length >= maxResults) return;

    if (index === candidateBuckets.length) {
      const evaluated = evaluateSchedule([...currentSelection], coursesMap);
      if (
        preferences.maxGapMinutes !== null &&
        evaluated.totalGapMinutes > preferences.maxGapMinutes
      ) {
        return;
      }
      validSchedules.push(evaluated);
      return;
    }

    const { options } = candidateBuckets[index];

    for (const candidate of options) {
      let conflict = false;
      for (const picked of currentSelection) {
        if (isSectionConflict(candidate, picked)) {
          conflict = true;
          break;
        }
      }

      if (!conflict) {
        currentSelection.push(candidate);
        backtrack(index + 1);
        currentSelection.pop();
      }
    }
  }

  backtrack(0);

  validSchedules.sort((a, b) => {
    if (preferences.sortBy === 'compact') {
      return a.totalGapMinutes - b.totalGapMinutes;
    }
    if (preferences.sortBy === 'free_days') {
      return (
        b.freeDaysCount - a.freeDaysCount ||
        b.efficiencyScore - a.efficiencyScore
      );
    }
    return b.efficiencyScore - a.efficiencyScore;
  });

  return {
    schedules: validSchedules,
    blockedByCourse: null,
  };
}