'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import {
  Course,
  CurriculumItem,
  GeneratedSchedule,
  GradeLetter,
  PreferenceFilter,
  UserProfile,
} from '@/types/schedule';
import { generateSchedules } from '@/lib/solver/backtrack';

interface ScheduleState {
  profile: UserProfile;
  courses: Course[];
  selectedCourseIds: string[];
  preferences: PreferenceFilter;
  generatedSchedules: GeneratedSchedule[];
  blockedByCourse: Course | null;
  activeCombinationIndex: number;
  pinnedScheduleIds: string[];
  targetGrades: Record<string, GradeLetter>;
  maxCredits: number;
  curriculumRecords: CurriculumItem[];
  targetGraduationGpa: number;
  totalRequiredCredits: number;

  updateProfile: (partial: Partial<UserProfile>) => void;
  setCourses: (courses: Course[], targetSemester?: number) => void;
  addCourse: (course: Course) => void;
  toggleCourseSelection: (courseId: string) => void;
  updatePreferences: (partial: Partial<PreferenceFilter>) => void;
  setActiveCombinationIndex: (index: number) => void;
  togglePinSchedule: (scheduleId: string) => void;
  setTargetGrade: (courseId: string, grade: GradeLetter) => void;
  setCurriculumRecords: (records: CurriculumItem[]) => void;
  addCurriculumItem: (item: CurriculumItem) => void;
  updateCurriculumItem: (
    code: string,
    partial: Partial<CurriculumItem>
  ) => void;
  deleteCurriculumItem: (code: string) => void;
  clearFutureSemesters: (fromSemester?: number) => void;
  resetCurriculumDefault: () => void;
  setTargetGraduationGpa: (gpa: number) => void;
  recomputeSchedules: () => void;
}

const DEFAULT_PREFERENCES: PreferenceFilter = {
  avoidEarlyMorning: false,
  freeDays: [],
  maxGapMinutes: null,
  lockedSections: {},
  sortBy: 'efficiency',
};

const DEFAULT_PROFILE: UserProfile = {
  fullName: '',
  avatarUrl: '',
  background: {
    type: 'default',
    url: '/images/bg-default.jpg',
    overlayOpacity: 0.15,
    isLocalFile: false,
    fileName: '',
    cloudDataUrl: '',
  },
  nim: '',
  studyProgram: '',
  university: '',
  classGroup: '',
  cohortYear: '',
  academicPeriod: '',
  currentSemester: 1,
  maxCredits: 20,
  targetGraduationGpa: 3.5,
  totalRequiredCredits: 144,
  semesterTargetIps: {},
  toeflScore: 0,
  minToeflScore: 450,
  takScore: 0,
  minTakScore: 100,
  reqWajibCredits: 0,
  reqPilihanCredits: 0,
  reqMbkmCredits: 0,
};

function syncCoursesToCurriculum(
  courses: Course[],
  selectedCourseIds: string[],
  existingRecords: CurriculumItem[],
  currentSemester: number,
  targetGrades: Record<string, GradeLetter>
): CurriculumItem[] {
  const selectedCodes = new Set(
    courses
      .filter((c) => selectedCourseIds.includes(c.id))
      .map((c) => c.code.toUpperCase())
  );

  // Gunakan kombinasi semester + kode MK sebagai kunci unik agar semester lama tidak tertimpa
  const recordMap = new Map<string, CurriculumItem>();
  for (const item of existingRecords) {
    const key = `${item.semester}-${item.code.toUpperCase()}`;
    recordMap.set(key, { ...item });
  }

  for (const c of courses) {
    const codeKey = c.code.toUpperCase();
    const targetSem = c.semester || currentSemester;
    const key = `${targetSem}-${codeKey}`;
    const isSelected = selectedCodes.has(codeKey);
    const prev = recordMap.get(key);

    const defaultStatus =
      targetSem < currentSemester
        ? 'passed'
        : isSelected
          ? 'in_progress'
          : 'planned';

    if (prev) {
      const nextStatus =
        prev.status === 'passed'
          ? 'passed'
          : defaultStatus;
      recordMap.set(key, {
        ...prev,
        name: c.name,
        credits: c.credits,
        semester: targetSem,
        category: c.category || prev.category,
        prerequisiteCode: c.prerequisiteCode || prev.prerequisiteCode,
        status: nextStatus,
        grade: targetGrades[c.id] || prev.grade || 'A',
      });
    } else {
      recordMap.set(key, {
        code: c.code,
        name: c.name,
        credits: c.credits,
        semester: targetSem,
        category: c.category || 'wajib',
        prerequisiteCode: c.prerequisiteCode,
        status: defaultStatus,
        grade: targetGrades[c.id] || 'A',
      });
    }
  }

  return Array.from(recordMap.values());
}

export const useScheduleStore = create<ScheduleState>()(
  persist(
    (set, get) => ({
      profile: DEFAULT_PROFILE,
      courses: [],
      selectedCourseIds: [],
      preferences: DEFAULT_PREFERENCES,
      generatedSchedules: [],
      blockedByCourse: null,
      activeCombinationIndex: 0,
      pinnedScheduleIds: [],
      targetGrades: {},
      maxCredits: 20,
      curriculumRecords: [],
      targetGraduationGpa: 3.5,
      totalRequiredCredits: 144,

      updateProfile: (partial) =>
        set((state) => {
          const nextProfile = { ...state.profile, ...partial };
          const nextCurriculum =
            partial.currentSemester !== undefined
              ? state.curriculumRecords.map((item) => {
                  if (item.semester < partial.currentSemester!) {
                    return {
                      ...item,
                      status: 'passed' as const,
                      grade: item.grade || 'A',
                    };
                  }
                  if (item.semester === partial.currentSemester!) {
                    const isSelected = state.courses.some(
                      (c) =>
                        c.code.toUpperCase() === item.code.toUpperCase() &&
                        state.selectedCourseIds.includes(c.id)
                    );
                    return {
                      ...item,
                      status:
                        item.status === 'passed'
                          ? ('passed' as const)
                          : isSelected
                            ? ('in_progress' as const)
                            : ('planned' as const),
                    };
                  }
                  return item;
                })
              : state.curriculumRecords;

          return {
            profile: nextProfile,
            maxCredits: nextProfile.maxCredits,
            targetGraduationGpa: nextProfile.targetGraduationGpa,
            totalRequiredCredits: nextProfile.totalRequiredCredits,
            curriculumRecords: nextCurriculum,
          };
        }),

      setCourses: (courses, targetSemester) => {
        set((state) => {
          const validIds = new Set(courses.map((c) => c.id));
          const nextSelected = state.selectedCourseIds.filter((id) =>
            validIds.has(id)
          );

          // Jika tombol Kosongkan diklik (courses kosong & tanpa targetSemester), jangan hapus riwayat kurikulum
          if (courses.length === 0 && !targetSemester) {
            return {
              courses: [],
              selectedCourseIds: [],
            };
          }

          const effectiveSem = targetSemester || state.profile.currentSemester;
          const normalizedCourses = courses.map((c) => ({
            ...c,
            semester: effectiveSem,
          }));

          // Pertahankan SEMUA semester lain; hanya perbarui semester yang sedang diimpor (effectiveSem)
          const keptRecords = state.curriculumRecords.filter(
            (r) => r.semester !== effectiveSem
          );

          const nextCurriculum = syncCoursesToCurriculum(
            normalizedCourses,
            nextSelected,
            keptRecords,
            state.profile.currentSemester,
            state.targetGrades
          );

          return {
            courses: normalizedCourses,
            selectedCourseIds: nextSelected,
            curriculumRecords: nextCurriculum,
          };
        });
        get().recomputeSchedules();
      },

      addCourse: (course) => {
        set((state) => {
          const nextCourses = [...state.courses, course];
          const nextCurriculum = syncCoursesToCurriculum(
            nextCourses,
            state.selectedCourseIds,
            state.curriculumRecords,
            state.profile.currentSemester,
            state.targetGrades
          );
          return {
            courses: nextCourses,
            curriculumRecords: nextCurriculum,
          };
        });
        get().recomputeSchedules();
      },

      toggleCourseSelection: (courseId) => {
        set((state) => {
          const exists = state.selectedCourseIds.includes(courseId);
          const selectedCourseIds = exists
            ? state.selectedCourseIds.filter((id) => id !== courseId)
            : [...state.selectedCourseIds, courseId];

          const nextCurriculum = syncCoursesToCurriculum(
            state.courses,
            selectedCourseIds,
            state.curriculumRecords,
            state.profile.currentSemester,
            state.targetGrades
          );

          return {
            selectedCourseIds,
            curriculumRecords: nextCurriculum,
            activeCombinationIndex: 0,
          };
        });
        get().recomputeSchedules();
      },

      updatePreferences: (partial) => {
        set((state) => ({
          preferences: { ...state.preferences, ...partial },
          activeCombinationIndex: 0,
        }));
        get().recomputeSchedules();
      },

      setActiveCombinationIndex: (index) =>
        set({ activeCombinationIndex: index }),

      togglePinSchedule: (scheduleId) =>
        set((state) => {
          const exists = state.pinnedScheduleIds.includes(scheduleId);
          if (exists) {
            return {
              pinnedScheduleIds: state.pinnedScheduleIds.filter(
                (id) => id !== scheduleId
              ),
            };
          }
          if (state.pinnedScheduleIds.length >= 3) return state;
          return {
            pinnedScheduleIds: [...state.pinnedScheduleIds, scheduleId],
          };
        }),

      setTargetGrade: (courseId, grade) =>
        set((state) => {
          const nextTargetGrades = { ...state.targetGrades, [courseId]: grade };
          const targetCourse = state.courses.find((c) => c.id === courseId);
          const nextCurriculum = targetCourse
            ? state.curriculumRecords.map((item) =>
                item.code.toUpperCase() === targetCourse.code.toUpperCase() &&
                item.semester === (targetCourse.semester || state.profile.currentSemester)
                  ? { ...item, grade }
                  : item
              )
            : state.curriculumRecords;

          return {
            targetGrades: nextTargetGrades,
            curriculumRecords: nextCurriculum,
          };
        }),

      setCurriculumRecords: (records) => set({ curriculumRecords: records }),

      addCurriculumItem: (item) =>
        set((state) => ({
          curriculumRecords: [...state.curriculumRecords, item],
        })),

      updateCurriculumItem: (code, partial) =>
        set((state) => ({
          curriculumRecords: state.curriculumRecords.map((item) =>
            item.code === code ? { ...item, ...partial } : item
          ),
        })),

      deleteCurriculumItem: (code) =>
        set((state) => ({
          curriculumRecords: state.curriculumRecords.filter(
            (item) => item.code !== code
          ),
        })),

      clearFutureSemesters: (fromSemester = 2) =>
        set((state) => ({
          curriculumRecords: state.curriculumRecords.filter(
            (item) => item.semester < fromSemester
          ),
        })),

      resetCurriculumDefault: () => set({ curriculumRecords: [] }),

      setTargetGraduationGpa: (gpa) =>
        set((state) => ({
          targetGraduationGpa: gpa,
          profile: { ...state.profile, targetGraduationGpa: gpa },
        })),

      recomputeSchedules: () => {
        const { courses, selectedCourseIds, preferences } = get();
        const selectedCourses = courses.filter((c) =>
          selectedCourseIds.includes(c.id)
        );
        const { schedules, blockedByCourse } = generateSchedules(
          selectedCourses,
          preferences
        );
        set({
          generatedSchedules: schedules,
          blockedByCourse,
          activeCombinationIndex: 0,
        });
      },
    }),
    {
      name: 'krs-scheduler-storage',
      onRehydrateStorage: () => (state) => {
        if (!state) return;
        const synced = syncCoursesToCurriculum(
          state.courses,
          state.selectedCourseIds,
          state.curriculumRecords,
          state.profile.currentSemester,
          state.targetGrades
        );
        state.setCurriculumRecords(synced);
        state.recomputeSchedules();
      },
    }
  )
);