export type TimerMode = 'pomodoro' | 'shortBreak' | 'longBreak';

export type TaskPriority = 'low' | 'medium' | 'high';

export interface Task {
  id: string;
  title: string;
  notes?: string;
  estPomodoros: number;
  completedPomodoros: number;
  isCompleted: boolean;
  createdAt: number;
  priority: TaskPriority;
  category: string;
}

export interface FocusSessionLog {
  id: string;
  mode: TimerMode;
  durationMinutes: number;
  timestamp: number;
  dateString: string; // YYYY-MM-DD
  taskId?: string;
  taskTitle?: string;
}

export type AlarmSoundType = 'bell' | 'chime' | 'digital' | 'gong' | 'zen';
export type AmbientSoundType = 'none' | 'whitenoise' | 'rain' | 'cafe' | 'forest' | 'waves';
export type ColorTheme = 'cyberpunk' | 'synapse' | 'fuchsia' | 'amber' | 'tomato' | 'ocean' | 'minimal';
export type Language = 'id' | 'en';

export interface TimerSettings {
  pomodoroTime: number; // in minutes
  shortBreakTime: number; // in minutes
  longBreakTime: number; // in minutes
  longBreakInterval: number; // every N pomodoros
  autoStartBreaks: boolean;
  autoStartPomodoros: boolean;
  alarmSound: AlarmSoundType;
  alarmVolume: number; // 0 to 1
  ambientSound: AmbientSoundType;
  ambientVolume: number; // 0 to 1
  theme: ColorTheme;
  darkMode: boolean;
  language: Language;
  enableBrowserNotifications: boolean;
  glitchEffects: boolean;
}

export interface DailyStat {
  dateString: string; // YYYY-MM-DD
  focusMinutes: number;
  completedSessions: number;
  completedTasks: number;
}
