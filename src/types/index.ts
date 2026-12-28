export type FileCategory = 'pdf' | 'image' | 'doc' | 'other';

export type PriorityLevel = 'high' | 'medium' | 'low';

export interface Semester {
  id: string;
  name: string;
  year: string;
  isActive: boolean;
  createdAt: string;
}

export interface Subject {
  id: string;
  semesterId: string;
  name: string;
  code: string;
  professor: string;
  room: string;
  color: string;
  icon: string;
  creditHours: number;
  createdAt: string;
}

export interface StudyFile {
  id: string;
  subjectId: string;
  title: string;
  originalName: string;
  uri: string;
  mimeType: string;
  size: number;
  category: FileCategory;
  tags: string[];
  description?: string;
  createdAt: string;
}

export interface StudyNote {
  id: string;
  subjectId: string;
  title: string;
  content: string;
  lectureNumber?: string;
  tags: string[];
  isPinned: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ScheduleItem {
  id: string;
  subjectId: string;
  dayOfWeek: number; // 0 = Sunday ... 6 = Saturday
  startTime: string; // "09:00"
  endTime: string;   // "10:30"
  room: string;
  type: 'lecture' | 'lab' | 'section';
}

export interface ExamItem {
  id: string;
  subjectId: string;
  title: string;
  date: string;      // YYYY-MM-DD
  time: string;      // HH:mm
  room: string;
  notes?: string;
}

export interface TaskItem {
  id: string;
  subjectId?: string;
  title: string;
  dueDate?: string;  // YYYY-MM-DD
  priority: PriorityLevel;
  completed: boolean;
  createdAt: string;
}

export interface StudyDataState {
  semesters: Semester[];
  subjects: Subject[];
  files: StudyFile[];
  notes: StudyNote[];
  schedule: ScheduleItem[];
  exams: ExamItem[];
  tasks: TaskItem[];
  activeSemesterId: string;
}
