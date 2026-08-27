import React, { useEffect, useState, useRef } from 'react';
import { 
  Play, 
  Pause, 
  RotateCcw, 
  SkipForward, 
  CheckCircle2, 
  Sparkles,
  Coffee,
  Brain,
  Moon,
  Plus,
  Minus,
  Zap,
  Activity,
  ArrowRight
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { ColorTheme, Language, Task, TimerMode, TimerSettings } from '../types';
import { translations } from '../utils/translations';
import { getThemeConfig } from '../utils/theme';
import { soundService } from '../services/soundService';

interface TimerDisplayProps {
  mode: TimerMode;
  setMode: (mode: TimerMode) => void;
  timeLeft: number;
  setTimeLeft: React.Dispatch<React.SetStateAction<number>>;
  isRunning: boolean;
  setIsRunning: (running: boolean) => void;
  totalTime: number;
  setTotalTime: (time: number) => void;
  settings: TimerSettings;
  activeTask: Task | null;
  onToggleTaskComplete: (taskId: string) => void;
  onSessionCompleted: (mode: TimerMode, durationMinutes: number) => void;
  completedRounds: number;
  language: Language;
  theme: ColorTheme;
  onOpenTaskManager: () => void;
}

export const TimerDisplay: React.FC<TimerDisplayProps> = ({
  mode,
  setMode,
  timeLeft,
  setTimeLeft,
  isRunning,
  setIsRunning,
  totalTime,
  setTotalTime,
  settings,
  activeTask,
  onToggleTaskComplete,
  onSessionCompleted,
  completedRounds,
  language,
  theme,
  onOpenTaskManager,
}) => {
  const t = translations[language];
  const themeConfig = getThemeConfig(theme, mode);
  const timerRef = useRef<number | null>(null);
  const lastTickRef = useRef<number>(Date.now());
  const [showCelebration, setShowCelebration] = useState(false);

  // Format MM:SS
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // Progress percentage (0 to 100)
  const progress = totalTime > 0 ? ((totalTime - timeLeft) / totalTime) * 100 : 0;

  // Handle Mode Change
  const handleSwitchMode = (newMode: TimerMode) => {
    setIsRunning(false);
    setMode(newMode);
    let duration = settings.pomodoroTime * 60;
    if (newMode === 'shortBreak') duration = settings.shortBreakTime * 60;
    if (newMode === 'longBreak') duration = settings.longBreakTime * 60;
    setTotalTime(duration);
    setTimeLeft(duration);
  };

  // Session Completion Handler
  const handleSessionComplete = () => {
    setIsRunning(false);
    soundService.playAlarm(settings.alarmSound, settings.alarmVolume);
    
    // Confetti celebration
    try {
      confetti({
        particleCount: 90,
        spread: 70,
        origin: { y: 0.6 }
      });
    } catch {
      // fallback
    }

    setShowCelebration(true);
    setTimeout(() => setShowCelebration(false), 5000);

    const durationMinutes = Math.round(totalTime / 60);
    onSessionCompleted(mode, durationMinutes);

    // Auto transition to next mode
    if (mode === 'pomodoro') {
      const nextRounds = completedRounds + 1;
      const isLong = nextRounds % settings.longBreakInterval === 0;
      const nextMode = isLong ? 'longBreak' : 'shortBreak';
      
      if (settings.autoStartBreaks) {
        handleSwitchMode(nextMode);
        setIsRunning(true);
      } else {
        handleSwitchMode(nextMode);
      }
    } else {
      if (settings.autoStartPomodoros) {
        handleSwitchMode('pomodoro');
        setIsRunning(true);
      } else {
        handleSwitchMode('pomodoro');
      }
    }
  };

  // Accurate Background Timer Loop with Date.now() Drift Compensation
  useEffect(() => {
    if (isRunning) {
      lastTickRef.current = Date.now();
      timerRef.current = window.setInterval(() => {
        const now = Date.now();
        const deltaSeconds = Math.round((now - lastTickRef.current) / 1000);

        if (deltaSeconds >= 1) {
          lastTickRef.current = now;
          setTimeLeft((prev) => {
            if (prev <= deltaSeconds) {
              clearInterval(timerRef.current!);
              handleSessionComplete();
              return 0;
            }
            return prev - deltaSeconds;
          });
        }
      }, 500);
    } else {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    }

    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, [isRunning, totalTime, mode, completedRounds, settings]);

  // Update Page Title
  useEffect(() => {
    const formatted = formatTime(timeLeft);
    const modeLabel = mode === 'pomodoro' ? t.pomodoro : mode === 'shortBreak' ? t.shortBreak : t.longBreak;
    document.title = `${formatted} • ${modeLabel} | Podomoro`;
  }, [timeLeft, mode, language]);

  // Keyboard Shortcuts (Space to play/pause, 'r' to reset, 's' to skip)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes((e.target as HTMLElement).tagName)) {
        return;
      }
      if (e.code === 'Space') {
        e.preventDefault();
        setIsRunning(!isRunning);
      } else if (e.key === 'r' || e.key === 'R') {
        e.preventDefault();
        handleReset();
      } else if (e.key === 's' || e.key === 'S') {
        e.preventDefault();
        handleSkip();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isRunning, mode, totalTime, settings]);

  const handleToggleTimer = () => {
    setIsRunning(!isRunning);
  };

  const handleReset = () => {
    setIsRunning(false);
    let duration = settings.pomodoroTime * 60;
    if (mode === 'shortBreak') duration = settings.shortBreakTime * 60;
    if (mode === 'longBreak') duration = settings.longBreakTime * 60;
    setTotalTime(duration);
    setTimeLeft(duration);
  };

  const handleSkip = () => {
    if (confirm(mode === 'pomodoro' ? 'Lewati sesi fokus ini?' : 'Lewati waktu istirahat?')) {
      if (mode === 'pomodoro') {
        const isLong = (completedRounds + 1) % settings.longBreakInterval === 0;
        handleSwitchMode(isLong ? 'longBreak' : 'shortBreak');
      } else {
        handleSwitchMode('pomodoro');
      }
    }
  };

  const adjustTime = (deltaSeconds: number) => {
    setTimeLeft((prev) => Math.max(60, prev + deltaSeconds));
    setTotalTime((prev) => Math.max(60, prev + deltaSeconds));
  };

  // SVG Ring Calculations
  const radius = 135;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (progress / 100) * circumference;

  const currentCycle = (completedRounds % settings.longBreakInterval) + 1;

  return (
    <div className="w-full max-w-xl mx-auto flex flex-col items-center">
      {/* Mode Workflow Tabs */}
      <div className="w-full flex items-center justify-center p-1.5 rounded-2xl bg-white/80 dark:bg-[#141B2D]/90 border border-slate-200 dark:border-[#283248] mb-6 shadow-xs backdrop-blur-sm">
        <button
          id="mode-pomodoro-btn"
          onClick={() => handleSwitchMode('pomodoro')}
          className={`flex-1 py-2.5 px-3 rounded-xl text-xs sm:text-sm font-bold transition-all flex items-center justify-center gap-2 cursor-pointer ${
            mode === 'pomodoro'
              ? 'bg-[#FF6D5A] text-white shadow-md shadow-[#FF6D5A]/25'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          <Zap className="w-3.5 h-3.5" />
          <span>{t.pomodoro}</span>
          <span className="text-[10px] font-mono opacity-80">({settings.pomodoroTime}m)</span>
        </button>

        <button
          id="mode-short-break-btn"
          onClick={() => handleSwitchMode('shortBreak')}
          className={`flex-1 py-2.5 px-3 rounded-xl text-xs sm:text-sm font-bold transition-all flex items-center justify-center gap-2 cursor-pointer ${
            mode === 'shortBreak'
              ? 'bg-[#24C789] text-white shadow-md shadow-[#24C789]/25'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          <Coffee className="w-3.5 h-3.5" />
          <span>{t.shortBreak}</span>
          <span className="text-[10px] font-mono opacity-80">({settings.shortBreakTime}m)</span>
        </button>

        <button
          id="mode-long-break-btn"
          onClick={() => handleSwitchMode('longBreak')}
          className={`flex-1 py-2.5 px-3 rounded-xl text-xs sm:text-sm font-bold transition-all flex items-center justify-center gap-2 cursor-pointer ${
            mode === 'longBreak'
              ? 'bg-[#7E5BEF] text-white shadow-md shadow-[#7E5BEF]/25'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          <Moon className="w-3.5 h-3.5" />
          <span>{t.longBreak}</span>
          <span className="text-[10px] font-mono opacity-80">({settings.longBreakTime}m)</span>
        </button>
      </div>

      {/* Main Timer Dial Card */}
      <div className="relative w-full bg-white dark:bg-[#141B2D] rounded-3xl p-6 sm:p-8 border border-slate-200 dark:border-[#283248] shadow-lg shadow-slate-900/5 dark:shadow-black/40 flex flex-col items-center">
        {/* Decorative Node Handles on Left & Right */}
        <div className="absolute -left-2 top-1/2 -translate-y-1/2 w-4 h-4 rounded-full bg-white dark:bg-[#0E1322] border-2 border-[#FF6D5A] shadow-sm flex items-center justify-center">
          <div className="w-1.5 h-1.5 rounded-full bg-[#FF6D5A]" />
        </div>
        <div className="absolute -right-2 top-1/2 -translate-y-1/2 w-4 h-4 rounded-full bg-white dark:bg-[#0E1322] border-2 border-[#24C789] shadow-sm flex items-center justify-center">
          <div className="w-1.5 h-1.5 rounded-full bg-[#24C789]" />
        </div>

        {/* Top Node Status Header */}
        <div className="w-full flex items-center justify-between mb-3 text-xs">
          <div className="flex items-center gap-2">
            <span className={`w-2 h-2 rounded-full ${isRunning ? 'bg-[#24C789] animate-ping' : 'bg-slate-400'}`} />
            <span className="font-mono font-bold text-[11px] uppercase tracking-wider text-slate-500 dark:text-slate-400">
              {isRunning ? 'STATUS: EXECUTING' : 'STATUS: IDLE'}
            </span>
          </div>

          <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-100 dark:bg-[#1F2942] text-slate-700 dark:text-slate-300 font-mono text-[11px] font-bold border border-slate-200 dark:border-[#2D3A58]">
            <Activity className="w-3 h-3 text-[#FF6D5A]" />
            <span>CYCLE {currentCycle}/{settings.longBreakInterval}</span>
          </div>
        </div>

        {/* SVG Progress Dial */}
        <div className="relative w-64 h-64 sm:w-72 sm:h-72 flex items-center justify-center my-2">
          <svg className="w-full h-full transform -rotate-90" viewBox="0 0 320 320">
            {/* Background Ring */}
            <circle
              cx="160"
              cy="160"
              r={radius}
              className="text-slate-100 dark:text-[#1F2942]"
              strokeWidth="8"
              stroke="currentColor"
              fill="transparent"
            />
            {/* Active Glow Ring */}
            <circle
              cx="160"
              cy="160"
              r={radius}
              stroke={themeConfig.progressStroke}
              strokeWidth="8"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              strokeLinecap="round"
              fill="transparent"
              className="transition-all duration-700 ease-out"
              style={{
                filter: isRunning ? `drop-shadow(0 0 8px ${themeConfig.progressStroke}80)` : 'none'
              }}
            />
          </svg>

          {/* Center Digital Display */}
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-4">
            <div 
              id="timer-clock-digits"
              className="text-5xl sm:text-6xl font-black tracking-tight text-slate-900 dark:text-white tabular-nums my-1 select-none font-mono"
            >
              {formatTime(timeLeft)}
            </div>

            <p className="text-xs font-mono font-medium text-slate-500 dark:text-slate-400 mt-1">
              {isRunning 
                ? (mode === 'pomodoro' ? '• DEEP WORK FOCUS •' : '• BREAK INTERVAL •')
                : 'READY TO START'}
            </p>

            {/* Quick +/- 1 minute buttons */}
            {!isRunning && (
              <div className="flex items-center gap-2 mt-3">
                <button
                  onClick={() => adjustTime(-60)}
                  className="px-2 py-1 rounded-lg bg-slate-100 dark:bg-[#1F2942] hover:bg-slate-200 dark:hover:bg-[#283554] text-slate-600 dark:text-slate-300 text-xs font-mono transition-colors cursor-pointer border border-slate-200 dark:border-[#2D3A58]"
                  title="-1 Menit"
                >
                  -1m
                </button>
                <button
                  onClick={() => adjustTime(60)}
                  className="px-2 py-1 rounded-lg bg-slate-100 dark:bg-[#1F2942] hover:bg-slate-200 dark:hover:bg-[#283554] text-slate-600 dark:text-slate-300 text-xs font-mono transition-colors cursor-pointer border border-slate-200 dark:border-[#2D3A58]"
                  title="+1 Menit"
                >
                  +1m
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Primary Controls */}
        <div className="flex items-center justify-center gap-3 sm:gap-4 my-4 w-full">
          {/* Reset */}
          <button
            id="timer-reset-btn"
            onClick={handleReset}
            className="p-3.5 rounded-2xl bg-slate-100 dark:bg-[#1F2942] text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200 dark:hover:bg-[#283554] border border-slate-200 dark:border-[#2D3A58] transition-all active:scale-95 cursor-pointer"
            title={`${t.reset} (R)`}
          >
            <RotateCcw className="w-5 h-5" />
          </button>

          {/* Main Action Trigger */}
          <button
            id="timer-start-pause-btn"
            onClick={handleToggleTimer}
            className={`px-8 py-4 rounded-2xl font-bold text-base sm:text-lg shadow-xl flex items-center justify-center gap-3 transition-all active:scale-95 cursor-pointer min-w-[190px] ${
              isRunning
                ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900 shadow-slate-900/20'
                : 'bg-[#FF6D5A] hover:bg-[#ff5640] text-white shadow-[#FF6D5A]/30 ring-1 ring-[#FF6D5A]/50'
            }`}
          >
            {isRunning ? (
              <>
                <Pause className="w-5 h-5 fill-current" />
                <span>{t.pause}</span>
              </>
            ) : (
              <>
                <Play className="w-5 h-5 fill-current ml-0.5" />
                <span>{t.start} Flow</span>
              </>
            )}
          </button>

          {/* Skip */}
          <button
            id="timer-skip-btn"
            onClick={handleSkip}
            className="p-3.5 rounded-2xl bg-slate-100 dark:bg-[#1F2942] text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200 dark:hover:bg-[#283554] border border-slate-200 dark:border-[#2D3A58] transition-all active:scale-95 cursor-pointer"
            title={`${t.skip} (S)`}
          >
            <SkipForward className="w-5 h-5" />
          </button>
        </div>

        {/* Shortcuts Tag */}
        <div className="text-center text-[11px] font-mono text-slate-400 dark:text-slate-500">
          <span className="px-2 py-0.5 rounded bg-slate-100 dark:bg-[#1F2942] border border-slate-200 dark:border-[#283248] text-[10px] mr-1">SPACE</span> {t.start} / {t.pause} • <span className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-[#1F2942] border border-slate-200 dark:border-[#283248] text-[10px]">R</span> {t.reset}
        </div>
      </div>

      {/* Active Workflow Task Node Card */}
      <div className="w-full mt-4 bg-white dark:bg-[#141B2D] rounded-2xl p-4 border border-slate-200 dark:border-[#283248] shadow-xs">
        <div className="flex items-center justify-between mb-2">
          <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-[#FF6D5A]" />
            CURRENT ACTIVE TASK
          </span>
          <button
            onClick={onOpenTaskManager}
            className="text-xs font-semibold text-[#FF6D5A] hover:underline cursor-pointer flex items-center gap-1"
          >
            <span>{activeTask ? 'Ganti Tugas' : t.selectTask}</span>
            <ArrowRight className="w-3 h-3" />
          </button>
        </div>

        {activeTask ? (
          <div className="flex items-center justify-between p-3.5 rounded-xl bg-slate-50 dark:bg-[#1A2238] border border-slate-200 dark:border-[#283248]">
            <div className="flex items-start gap-3 flex-1 min-w-0 mr-3">
              <button
                onClick={() => onToggleTaskComplete(activeTask.id)}
                className="mt-0.5 text-slate-400 hover:text-[#24C789] transition-colors cursor-pointer"
                title={t.markComplete}
              >
                <CheckCircle2 className={`w-5 h-5 ${activeTask.isCompleted ? 'text-[#24C789] fill-[#24C789]/20' : ''}`} />
              </button>
              <div className="min-w-0 flex-1">
                <p className={`text-sm font-bold text-slate-900 dark:text-white truncate ${activeTask.isCompleted ? 'line-through text-slate-400' : ''}`}>
                  {activeTask.title}
                </p>
                {activeTask.notes && (
                  <p className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">
                    {activeTask.notes}
                  </p>
                )}
              </div>
            </div>

            {/* Pomodoro counter for task */}
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white dark:bg-[#141B2D] border border-slate-200 dark:border-[#283248] text-xs font-mono font-bold shrink-0 text-[#FF6D5A]">
              <span>🍅</span>
              <span>
                {activeTask.completedPomodoros}/{activeTask.estPomodoros}
              </span>
            </div>
          </div>
        ) : (
          <div 
            onClick={onOpenTaskManager}
            className="flex items-center justify-between p-3.5 rounded-xl border border-dashed border-slate-300 dark:border-[#2D3A58] text-slate-500 dark:text-slate-400 hover:border-[#FF6D5A]/60 transition-colors cursor-pointer text-xs"
          >
            <span>{t.noActiveTask}</span>
            <span className="font-bold text-[#FF6D5A] flex items-center gap-1">
              + {t.addTask}
            </span>
          </div>
        )}
      </div>

      {/* Motivational Automation Quote */}
      <div className="mt-4 text-center px-4 py-2 text-xs text-slate-500 dark:text-slate-400 font-mono">
        // {mode === 'pomodoro' ? t.focusQuote : t.breakQuote}
      </div>
    </div>
  );
};
