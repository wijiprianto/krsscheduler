export type DayOfWeek = 1 | 2 | 3 | 4 | 5 | 6;

export type CourseCategory = 'wajib' | 'pilihan' | 'mbkm';

export type GradeLetter = 'A' | 'AB' | 'B' | 'BC' | 'C' | 'D' | 'E';

export type CurriculumStatus = 'passed' | 'in_progress' | 'planned';

export interface TimeSlot {
  day: DayOfWeek;
  startMin: number;
  endMin: number;
  room: string;
}

export interface ClassSection {
  id: string;
  courseId: string;
  sectionName: string;
  lecturer: string;
  slots: TimeSlot[];
}

export interface Course {
  id: string;
  code: string;
  name: string;
  credits: number;
  semester: number;
  category: CourseCategory;
  prerequisiteCode?: string;
  colorIndex: number;
  sections: ClassSection[];
}

export interface PreferenceFilter {
  avoidEarlyMorning: boolean;
  freeDays: DayOfWeek[];
  maxGapMinutes: number | null;
  lockedSections: Record<string, string>;
  sortBy: 'efficiency' | 'compact' | 'free_days';
}

export interface GeneratedSchedule {
  id: string;
  sections: ClassSection[];
  totalCredits: number;
  efficiencyScore: number;
  totalGapMinutes: number;
  freeDaysCount: number;
  freeDayNames: DayOfWeek[];
  morningClassesCount: number;
}

export interface MutualFreeSlot {
  day: DayOfWeek;
  startMin: number;
  endMin: number;
  durationMinutes: number;
}

export interface CurriculumItem {
  code: string;
  name: string;
  credits: number;
  semester: number;
  category: CourseCategory;
  prerequisiteCode?: string;
  status: CurriculumStatus;
  grade?: GradeLetter;
}

export interface UserProfile {
  fullName: string;
  avatarUrl?: string;
  background?: {
    type: 'default' | 'image' | 'gif' | 'video';
    url: string;
    overlayOpacity: number;
    isLocalFile?: boolean;
    fileName?: string;
    cloudDataUrl?: string;
  };
  nim: string;
  studyProgram: string;
  university: string;
  classGroup: string;
  cohortYear: string;
  academicPeriod: string;
  currentSemester: number;
  maxCredits: number;
  targetGraduationGpa: number;
  totalRequiredCredits: number;
  semesterTargetIps: Record<number, number>;
  toeflScore: number;
  minToeflScore: number;
  takScore: number;
  minTakScore: number;
  reqWajibCredits: number;
  reqPilihanCredits: number;
  reqMbkmCredits: number;
}