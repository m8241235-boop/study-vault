import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { generateId } from '../constants/theme';
import { SEED_DATA } from '../data/seedData';
import { deleteLocalFile, loadStudyData, saveStudyData } from '../storage/localStorage';
import {
  ExamItem,
  ScheduleItem,
  Semester,
  StudyDataState,
  StudyFile,
  StudyNote,
  Subject,
  TaskItem,
} from '../types';

interface StudyContextValue {
  data: StudyDataState;
  isLoading: boolean;
  activeSemester: Semester | undefined;
  activeSubjects: Subject[];

  // Semesters
  setActiveSemester: (id: string) => void;
  addSemester: (name: string, year: string) => void;
  deleteSemester: (id: string) => void;

  // Subjects
  addSubject: (input: Omit<Subject, 'id' | 'createdAt'>) => void;
  updateSubject: (id: string, input: Partial<Omit<Subject, 'id' | 'createdAt'>>) => void;
  deleteSubject: (id: string) => void;

  // Files
  addFile: (input: Omit<StudyFile, 'id' | 'createdAt'>) => void;
  updateFile: (id: string, input: Partial<Pick<StudyFile, 'title' | 'tags' | 'description'>>) => void;
  deleteFile: (id: string) => void;

  // Notes
  addNote: (input: Omit<StudyNote, 'id' | 'createdAt' | 'updatedAt'>) => void;
  updateNote: (id: string, input: Partial<Omit<StudyNote, 'id' | 'createdAt'>>) => void;
  togglePinNote: (id: string) => void;
  deleteNote: (id: string) => void;

  // Schedule
  addScheduleItem: (input: Omit<ScheduleItem, 'id'>) => void;
  deleteScheduleItem: (id: string) => void;

  // Exams
  addExam: (input: Omit<ExamItem, 'id'>) => void;
  deleteExam: (id: string) => void;

  // Tasks
  addTask: (input: Omit<TaskItem, 'id' | 'createdAt' | 'completed'>) => void;
  toggleTask: (id: string) => void;
  deleteTask: (id: string) => void;

  // Helpers
  getSubjectById: (id?: string) => Subject | undefined;
  allTags: string[];
}

const StudyContext = createContext<StudyContextValue | null>(null);

export function StudyProvider({ children }: { children: React.ReactNode }) {
  const [data, setData] = useState<StudyDataState>(SEED_DATA);
  const [isLoading, setIsLoading] = useState(true);
  const hasHydrated = useRef(false);

  useEffect(() => {
    let mounted = true;
    loadStudyData().then((loaded) => {
      if (!mounted) return;
      setData(loaded);
      hasHydrated.current = true;
      setIsLoading(false);
    });
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    if (!hasHydrated.current) return;
    const timer = setTimeout(() => {
      saveStudyData(data);
    }, 150);
    return () => clearTimeout(timer);
  }, [data]);

  const setActiveSemester = useCallback((id: string) => {
    setData((prev) => ({
      ...prev,
      activeSemesterId: id,
      semesters: prev.semesters.map((s) => ({ ...s, isActive: s.id === id })),
    }));
  }, []);

  const addSemester = useCallback((name: string, year: string) => {
    const newSem: Semester = {
      id: generateId('sem'),
      name,
      year,
      isActive: true,
      createdAt: new Date().toISOString(),
    };
    setData((prev) => ({
      ...prev,
      activeSemesterId: newSem.id,
      semesters: [
        newSem,
        ...prev.semesters.map((s) => ({ ...s, isActive: false })),
      ],
    }));
  }, []);

  const deleteSemester = useCallback((id: string) => {
    setData((prev) => {
      if (prev.semesters.length <= 1) return prev;
      const subjectIdsToRemove = new Set(
        prev.subjects.filter((s) => s.semesterId === id).map((s) => s.id)
      );
      const remainingFiles = prev.files.filter((f) => {
        if (subjectIdsToRemove.has(f.subjectId)) {
          deleteLocalFile(f.uri);
          return false;
        }
        return true;
      });
      const remainingSemesters = prev.semesters.filter((s) => s.id !== id);
      const nextActive =
        prev.activeSemesterId === id ? remainingSemesters[0].id : prev.activeSemesterId;
      return {
        ...prev,
        semesters: remainingSemesters.map((s) => ({ ...s, isActive: s.id === nextActive })),
        activeSemesterId: nextActive,
        subjects: prev.subjects.filter((s) => s.semesterId !== id),
        files: remainingFiles,
        notes: prev.notes.filter((n) => !subjectIdsToRemove.has(n.subjectId)),
        schedule: prev.schedule.filter((sc) => !subjectIdsToRemove.has(sc.subjectId)),
        exams: prev.exams.filter((ex) => !subjectIdsToRemove.has(ex.subjectId)),
        tasks: prev.tasks.filter((t) => !t.subjectId || !subjectIdsToRemove.has(t.subjectId)),
      };
    });
  }, []);

  const addSubject = useCallback((input: Omit<Subject, 'id' | 'createdAt'>) => {
    const newSub: Subject = {
      ...input,
      id: generateId('sub'),
      createdAt: new Date().toISOString(),
    };
    setData((prev) => ({
      ...prev,
      subjects: [newSub, ...prev.subjects],
    }));
  }, []);

  const updateSubject = useCallback(
    (id: string, input: Partial<Omit<Subject, 'id' | 'createdAt'>>) => {
      setData((prev) => ({
        ...prev,
        subjects: prev.subjects.map((s) => (s.id === id ? { ...s, ...input } : s)),
      }));
    },
    []
  );

  const deleteSubject = useCallback((id: string) => {
    setData((prev) => {
      const remainingFiles = prev.files.filter((f) => {
        if (f.subjectId === id) {
          deleteLocalFile(f.uri);
          return false;
        }
        return true;
      });
      return {
        ...prev,
        subjects: prev.subjects.filter((s) => s.id !== id),
        files: remainingFiles,
        notes: prev.notes.filter((n) => n.subjectId !== id),
        schedule: prev.schedule.filter((sc) => sc.subjectId !== id),
        exams: prev.exams.filter((ex) => ex.subjectId !== id),
        tasks: prev.tasks.filter((t) => t.subjectId !== id),
      };
    });
  }, []);

  const addFile = useCallback((input: Omit<StudyFile, 'id' | 'createdAt'>) => {
    const newFile: StudyFile = {
      ...input,
      id: generateId('file'),
      createdAt: new Date().toISOString(),
    };
    setData((prev) => ({
      ...prev,
      files: [newFile, ...prev.files],
    }));
  }, []);

  const updateFile = useCallback(
    (id: string, input: Partial<Pick<StudyFile, 'title' | 'tags' | 'description'>>) => {
      setData((prev) => ({
        ...prev,
        files: prev.files.map((f) => (f.id === id ? { ...f, ...input } : f)),
      }));
    },
    []
  );

  const deleteFile = useCallback((id: string) => {
    setData((prev) => {
      const target = prev.files.find((f) => f.id === id);
      if (target) deleteLocalFile(target.uri);
      return {
        ...prev,
        files: prev.files.filter((f) => f.id !== id),
      };
    });
  }, []);

  const addNote = useCallback((input: Omit<StudyNote, 'id' | 'createdAt' | 'updatedAt'>) => {
    const now = new Date().toISOString();
    const newNote: StudyNote = {
      ...input,
      id: generateId('note'),
      createdAt: now,
      updatedAt: now,
    };
    setData((prev) => ({
      ...prev,
      notes: [newNote, ...prev.notes],
    }));
  }, []);

  const updateNote = useCallback(
    (id: string, input: Partial<Omit<StudyNote, 'id' | 'createdAt'>>) => {
      setData((prev) => ({
        ...prev,
        notes: prev.notes.map((n) =>
          n.id === id ? { ...n, ...input, updatedAt: new Date().toISOString() } : n
        ),
      }));
    },
    []
  );

  const togglePinNote = useCallback((id: string) => {
    setData((prev) => ({
      ...prev,
      notes: prev.notes.map((n) =>
        n.id === id ? { ...n, isPinned: !n.isPinned } : n
      ),
    }));
  }, []);

  const deleteNote = useCallback((id: string) => {
    setData((prev) => ({
      ...prev,
      notes: prev.notes.filter((n) => n.id !== id),
    }));
  }, []);

  const addScheduleItem = useCallback((input: Omit<ScheduleItem, 'id'>) => {
    setData((prev) => ({
      ...prev,
      schedule: [...prev.schedule, { ...input, id: generateId('sch') }],
    }));
  }, []);

  const deleteScheduleItem = useCallback((id: string) => {
    setData((prev) => ({
      ...prev,
      schedule: prev.schedule.filter((sc) => sc.id !== id),
    }));
  }, []);

  const addExam = useCallback((input: Omit<ExamItem, 'id'>) => {
    setData((prev) => ({
      ...prev,
      exams: [...prev.exams, { ...input, id: generateId('ex') }],
    }));
  }, []);

  const deleteExam = useCallback((id: string) => {
    setData((prev) => ({
      ...prev,
      exams: prev.exams.filter((ex) => ex.id !== id),
    }));
  }, []);

  const addTask = useCallback((input: Omit<TaskItem, 'id' | 'createdAt' | 'completed'>) => {
    const newTask: TaskItem = {
      ...input,
      id: generateId('task'),
      completed: false,
      createdAt: new Date().toISOString(),
    };
    setData((prev) => ({
      ...prev,
      tasks: [newTask, ...prev.tasks],
    }));
  }, []);

  const toggleTask = useCallback((id: string) => {
    setData((prev) => ({
      ...prev,
      tasks: prev.tasks.map((t) =>
        t.id === id ? { ...t, completed: !t.completed } : t
      ),
    }));
  }, []);

  const deleteTask = useCallback((id: string) => {
    setData((prev) => ({
      ...prev,
      tasks: prev.tasks.filter((t) => t.id !== id),
    }));
  }, []);

  const getSubjectById = useCallback(
    (id?: string) => (id ? data.subjects.find((s) => s.id === id) : undefined),
    [data.subjects]
  );

  const activeSemester = useMemo(
    () =>
      data.semesters.find((s) => s.id === data.activeSemesterId) ||
      data.semesters[0],
    [data.semesters, data.activeSemesterId]
  );

  const activeSubjects = useMemo(
    () => data.subjects.filter((s) => s.semesterId === activeSemester?.id),
    [data.subjects, activeSemester?.id]
  );

  const allTags = useMemo(() => {
    const set = new Set<string>();
    data.files.forEach((f) => f.tags.forEach((t) => set.add(t)));
    data.notes.forEach((n) => n.tags.forEach((t) => set.add(t)));
    return Array.from(set);
  }, [data.files, data.notes]);

  const value = useMemo(
    () => ({
      data,
      isLoading,
      activeSemester,
      activeSubjects,
      setActiveSemester,
      addSemester,
      deleteSemester,
      addSubject,
      updateSubject,
      deleteSubject,
      addFile,
      updateFile,
      deleteFile,
      addNote,
      updateNote,
      togglePinNote,
      deleteNote,
      addScheduleItem,
      deleteScheduleItem,
      addExam,
      deleteExam,
      addTask,
      toggleTask,
      deleteTask,
      getSubjectById,
      allTags,
    }),
    [
      data,
      isLoading,
      activeSemester,
      activeSubjects,
      setActiveSemester,
      addSemester,
      deleteSemester,
      addSubject,
      updateSubject,
      deleteSubject,
      addFile,
      updateFile,
      deleteFile,
      addNote,
      updateNote,
      togglePinNote,
      deleteNote,
      addScheduleItem,
      deleteScheduleItem,
      addExam,
      deleteExam,
      addTask,
      toggleTask,
      deleteTask,
      getSubjectById,
      allTags,
    ]
  );

  return <StudyContext.Provider value={value}>{children}</StudyContext.Provider>;
}

export function useStudy() {
  const ctx = useContext(StudyContext);
  if (!ctx) {
    throw new Error('useStudy must be used inside StudyProvider');
  }
  return ctx;
}
