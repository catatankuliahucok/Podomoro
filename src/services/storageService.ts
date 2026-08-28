import { DailyStat, FocusSessionLog, Task, TimerSettings } from '../types';

const STORAGE_KEYS = {
  SETTINGS: 'podomoro_settings_v1',
  TASKS: 'podomoro_tasks_v1',
  LOGS: 'podomoro_logs_v1',
  ACTIVE_TASK_ID: 'podomoro_active_task_v1',
  COMPLETED_ROUNDS: 'podomoro_completed_rounds_v1',
};

export const defaultSettings: TimerSettings = {
  pomodoroTime: 25,
  shortBreakTime: 5,
  longBreakTime: 15,
  longBreakInterval: 4,
  autoStartBreaks: false,
  autoStartPomodoros: false,
  alarmSound: 'chime',
  alarmVolume: 0.8,
  ambientSound: 'none',
  ambientVolume: 0.5,
  theme: 'tomato',
  darkMode: false,
  language: 'id',
  enableBrowserNotifications: false,
  glitchEffects: true,
};

const initialSampleTasks: Task[] = [
  {
    id: 'task-1',
    title: 'Pelajari PRD Podomoro v1.0 & Buat Rencana Kerja',
    notes: 'Prioritaskan fitur P0 (Timer & Task list) lalu P1 (Notifikasi & Statistik)',
    estPomodoros: 2,
    completedPomodoros: 1,
    isCompleted: false,
    createdAt: Date.now() - 1000 * 60 * 60 * 2,
    priority: 'high',
    category: 'Perencanaan',
  },
  {
    id: 'task-2',
    title: 'Selesaikan Desain Antarmuka Minimalis Bebas Distraksi',
    notes: 'Pastikan kontras warna nyaman di mata untuk sesi fokus panjang',
    estPomodoros: 3,
    completedPomodoros: 0,
    isCompleted: false,
    createdAt: Date.now() - 1000 * 60 * 60,
    priority: 'medium',
    category: 'Desain',
  },
  {
    id: 'task-3',
    title: 'Istirahat sejenak & minum air putih 💧',
    notes: 'Lakukan peregangan ringan 5 menit',
    estPomodoros: 1,
    completedPomodoros: 1,
    isCompleted: true,
    createdAt: Date.now() - 1000 * 60 * 30,
    priority: 'low',
    category: 'Kesehatan',
  },
];

export const getStoredSettings = (): TimerSettings => {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.SETTINGS);
    if (!raw) return defaultSettings;
    return { ...defaultSettings, ...JSON.parse(raw) };
  } catch {
    return defaultSettings;
  }
};

export const saveStoredSettings = (settings: TimerSettings): void => {
  try {
    localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
  } catch (e) {
    console.error('Failed to save settings:', e);
  }
};

export const getStoredTasks = (): Task[] => {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.TASKS);
    if (!raw) {
      saveStoredTasks(initialSampleTasks);
      return initialSampleTasks;
    }
    return JSON.parse(raw);
  } catch {
    return initialSampleTasks;
  }
};

export const saveStoredTasks = (tasks: Task[]): void => {
  try {
    localStorage.setItem(STORAGE_KEYS.TASKS, JSON.stringify(tasks));
  } catch (e) {
    console.error('Failed to save tasks:', e);
  }
};

export const getStoredLogs = (): FocusSessionLog[] => {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.LOGS);
    if (!raw) {
      // Create some initial sample logs for analytics
      const today = new Date().toISOString().split('T')[0];
      const sampleLogs: FocusSessionLog[] = [
        {
          id: 'log-1',
          mode: 'pomodoro',
          durationMinutes: 25,
          timestamp: Date.now() - 1000 * 60 * 90,
          dateString: today,
          taskId: 'task-1',
          taskTitle: 'Pelajari PRD Podomoro v1.0 & Buat Rencana Kerja',
        },
        {
          id: 'log-2',
          mode: 'shortBreak',
          durationMinutes: 5,
          timestamp: Date.now() - 1000 * 60 * 60,
          dateString: today,
        },
      ];
      saveStoredLogs(sampleLogs);
      return sampleLogs;
    }
    return JSON.parse(raw);
  } catch {
    return [];
  }
};

export const saveStoredLogs = (logs: FocusSessionLog[]): void => {
  try {
    localStorage.setItem(STORAGE_KEYS.LOGS, JSON.stringify(logs));
  } catch (e) {
    console.error('Failed to save logs:', e);
  }
};

export const getActiveTaskId = (): string | null => {
  try {
    return localStorage.getItem(STORAGE_KEYS.ACTIVE_TASK_ID) || null;
  } catch {
    return null;
  }
};

export const saveActiveTaskId = (id: string | null): void => {
  try {
    if (id) {
      localStorage.setItem(STORAGE_KEYS.ACTIVE_TASK_ID, id);
    } else {
      localStorage.removeItem(STORAGE_KEYS.ACTIVE_TASK_ID);
    }
  } catch (e) {
    console.error('Failed to save active task ID:', e);
  }
};

export const getCompletedRounds = (): number => {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.COMPLETED_ROUNDS);
    return raw ? parseInt(raw, 10) : 0;
  } catch {
    return 0;
  }
};

export const saveCompletedRounds = (rounds: number): void => {
  try {
    localStorage.setItem(STORAGE_KEYS.COMPLETED_ROUNDS, rounds.toString());
  } catch (e) {
    console.error('Failed to save completed rounds:', e);
  }
};

// Calculate 7-day stats
export const calculateDailyStats = (logs: FocusSessionLog[], days = 7): DailyStat[] => {
  const result: DailyStat[] = [];
  const now = new Date();

  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(d.getDate() - i);
    const dateStr = d.toISOString().split('T')[0];

    const dayLogs = logs.filter((log) => log.dateString === dateStr && log.mode === 'pomodoro');
    const totalMinutes = dayLogs.reduce((acc, curr) => acc + curr.durationMinutes, 0);

    result.push({
      dateString: dateStr,
      focusMinutes: totalMinutes,
      completedSessions: dayLogs.length,
      completedTasks: dayLogs.filter((l) => !!l.taskId).length,
    });
  }

  return result;
};

// Calculate streak
export const calculateStreak = (logs: FocusSessionLog[]): number => {
  const pomodoroLogs = logs.filter((l) => l.mode === 'pomodoro');
  if (pomodoroLogs.length === 0) return 0;

  const datesWithLogs = Array.from(new Set(pomodoroLogs.map((l) => l.dateString))).sort().reverse();
  const today = new Date().toISOString().split('T')[0];
  const yesterdayDate = new Date();
  yesterdayDate.setDate(yesterdayDate.getDate() - 1);
  const yesterday = yesterdayDate.toISOString().split('T')[0];

  if (!datesWithLogs.includes(today) && !datesWithLogs.includes(yesterday)) {
    return 0;
  }

  let streak = 0;
  let checkDate = datesWithLogs.includes(today) ? new Date() : yesterdayDate;

  while (true) {
    const dateStr = checkDate.toISOString().split('T')[0];
    if (datesWithLogs.includes(dateStr)) {
      streak++;
      checkDate.setDate(checkDate.getDate() - 1);
    } else {
      break;
    }
  }

  return streak;
};
