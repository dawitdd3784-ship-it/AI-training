export interface Course {
  id: string;
  name: string;
  instructor: string;
  room: string;
  type: 'Theory' | 'Practical/Lab';
  weeklyPeriods: number; // number of periods to allocate per week
  color: string; // Tailwind color class suffix, e.g. "sky", "indigo", "blue"
}

export interface Section {
  id: string;
  name: string; // e.g. "Year II - CSE", "Year III - ICT A"
  courses: Course[];
}

export interface PeriodDetail {
  periodNumber: number;
  label: string; // e.g. "Period 1", "Tea Break", "Lunch Break"
  type: 'class' | 'break';
  startTime: string; // "08:30"
  endTime: string;   // "09:20"
}

export interface TimetableSlot {
  periodNumber: number;
  periodType: 'class' | 'break';
  label: string;
  courseId: string | null;
  courseName: string | null;
  instructor: string | null;
  room: string | null;
  dayName: string;
}

export interface DaySchedule {
  dayName: string; // "Monday", "Tuesday", etc.
  slots: TimetableSlot[];
}

export interface SectionSchedule {
  sectionId: string;
  sectionName: string;
  days: DaySchedule[];
}

export interface GeneratorReport {
  conflictsFound: number;
  distributionScore: number;
  conflictsList: string[];
  notes: string;
}
