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
  ArrowRight,
  Shield,
  Radio,
  Cpu,
  Target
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
  const [isGlitching, setIsGlitching] = useState(false);

  // Trigger manual or automatic glitch burst
  const triggerGlitchBurst = () => {
    setIsGlitching(true);
    setTimeout(() => setIsGlitching(false), 900);
  };

  // Format MM:SS
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const formattedTime = formatTime(timeLeft);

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
        particleCount: 100,
        spread: 80,
        origin: { y: 0.6 },
        colors: ['#00f0ff', '#00ff88', '#d946ef', '#ffaa00']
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

  // Update Page Title with Cyber Monospace format
  useEffect(() => {
    const formatted = formatTime(timeLeft);
    const modeLabel = mode === 'pomodoro' ? 'FOCUS_NODE' : mode === 'shortBreak' ? 'SYNAPSE_RECHARGE' : 'SYSTEM_RESET';
    document.title = `[${formatted}] ${modeLabel} • PODOMORO MATRIX`;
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
    if (confirm(mode === 'pomodoro' ? '[TERMINATE_CYCLE] Lewati sesi fokus saat ini?' : '[TERMINATE_BREAK] Lewati waktu istirahat?')) {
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

  // Active theme color code
  const currentAccentHex = mode === 'pomodoro' ? '#00f0ff' : mode === 'shortBreak' ? '#00ff88' : '#d946ef';

  return (
    <div className="w-full max-w-xl mx-auto flex flex-col items-center">
      {/* Sci-Fi Protocol Selectors */}
      <div className="w-full flex items-center justify-center p-1 bg-[#050a16] border border-[#13274f] mb-6 hud-chamfer shadow-[0_0_20px_rgba(0,0,0,0.8)]">
        <button
          id="mode-pomodoro-btn"
          onClick={() => handleSwitchMode('pomodoro')}
          className={`flex-1 py-2.5 px-3 text-xs sm:text-sm font-chakra font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer hud-chamfer-btn ${
            mode === 'pomodoro'
              ? 'bg-[#00f0ff] text-[#02050c] shadow-[0_0_15px_rgba(0,240,255,0.4)]'
              : 'text-slate-400 hover:text-[#00f0ff] hover:bg-[#00f0ff]/10'
          }`}
        >
          <Zap className="w-3.5 h-3.5" />
          <span>{t.pomodoro}</span>
          <span className="text-[10px] font-techmono opacity-90">[{settings.pomodoroTime}M]</span>
        </button>

        <button
          id="mode-short-break-btn"
          onClick={() => handleSwitchMode('shortBreak')}
          className={`flex-1 py-2.5 px-3 text-xs sm:text-sm font-chakra font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer hud-chamfer-btn ${
            mode === 'shortBreak'
              ? 'bg-[#00ff88] text-[#02050c] shadow-[0_0_15px_rgba(0,255,136,0.4)]'
              : 'text-slate-400 hover:text-[#00ff88] hover:bg-[#00ff88]/10'
          }`}
        >
          <Coffee className="w-3.5 h-3.5" />
          <span>{t.shortBreak}</span>
          <span className="text-[10px] font-techmono opacity-90">[{settings.shortBreakTime}M]</span>
        </button>

        <button
          id="mode-long-break-btn"
          onClick={() => handleSwitchMode('longBreak')}
          className={`flex-1 py-2.5 px-3 text-xs sm:text-sm font-chakra font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer hud-chamfer-btn ${
            mode === 'longBreak'
              ? 'bg-[#d946ef] text-[#02050c] shadow-[0_0_15px_rgba(217,70,239,0.4)]'
              : 'text-slate-400 hover:text-[#d946ef] hover:bg-[#d946ef]/10'
          }`}
        >
          <Moon className="w-3.5 h-3.5" />
          <span>{t.longBreak}</span>
          <span className="text-[10px] font-techmono opacity-90">[{settings.longBreakTime}M]</span>
        </button>
      </div>

      {/* Main Neural HUD Core Dial Card */}
      <div className="relative w-full bg-[#050a16] p-6 sm:p-8 border-2 border-[#13274f] shadow-[0_0_50px_rgba(0,240,255,0.08)] flex flex-col items-center hud-card cyber-glitch-card">
        {/* Dynamic Glitch Scan Line */}
        <div className="cyber-glitch-scan-line" />

        {/* Sci-Fi Decorative Angle Markers & Tech Slashes */}
        <div className="absolute top-3 left-4 flex items-center gap-1 text-[9px] font-techmono text-[#00f0ff]/60">
          <span>// CORE_ID: MATRIX_01</span>
        </div>
        <div className="absolute top-3 right-4 flex items-center gap-2">
          {/* Overcharge Glitch Burst Trigger Button */}
          <button
            onClick={triggerGlitchBurst}
            className={`px-2 py-0.5 text-[9px] font-techmono font-bold border transition-all cursor-pointer hud-chamfer-btn ${
              isGlitching 
                ? 'bg-[#ff2a5f] text-white border-[#ff2a5f] shadow-[0_0_12px_#ff2a5f]' 
                : 'bg-[#02050c] text-[#00f0ff] border-[#00f0ff]/40 hover:bg-[#00f0ff]/20 hover:border-[#00f0ff]'
            }`}
            title="Trigger Cyber Glitch Surge"
          >
            ⚡ GLITCH_SURGE
          </button>
          <span className="text-[9px] font-techmono text-[#00ff88]/70 hidden sm:inline">FREQ: 432.00 Hz</span>
        </div>

        {/* Top Node Status Header */}
        <div className="w-full flex items-center justify-between mt-3 mb-2 text-xs border-b border-[#13274f]/70 pb-2">
          <div className="flex items-center gap-2">
            <span className={`w-2 h-2 rounded-full ${isRunning ? 'bg-[#00ff88] animate-ping' : 'bg-[#ffaa00]'}`} />
            <span className={`font-techmono font-bold text-[11px] uppercase tracking-wider text-slate-300 ${isGlitching ? 'glitch-burst' : ''}`}>
              {isRunning ? '[ PROTOCOL: ACTIVE_FOCUS ]' : '[ PROTOCOL: STANDBY_IDLE ]'}
            </span>
          </div>

          <div className="flex items-center gap-1.5 px-3 py-1 bg-[#02050c] text-[#00f0ff] font-techmono text-[11px] font-bold border border-[#00f0ff]/40 shadow-[0_0_10px_rgba(0,240,255,0.2)] cyber-glitch-hover">
            <Activity className="w-3 h-3 text-[#00f0ff] animate-pulse" />
            <span>CYCLE: 0{currentCycle}/0{settings.longBreakInterval}</span>
          </div>
        </div>

        {/* Holographic Radar & Reticle Progress Dial */}
        <div className="relative w-72 h-72 sm:w-80 sm:h-80 flex items-center justify-center my-3">
          {/* Rotating Sci-Fi Targeting Outer Ring */}
          <div className={`absolute inset-0 border border-[#00f0ff]/20 rounded-full ${isRunning ? 'animate-radar' : ''}`} />
          <div className={`absolute inset-4 border border-dashed border-[#00f0ff]/30 rounded-full ${isRunning ? 'animate-radar-fast' : ''}`} />
          
          {/* Target Reticle Crosshairs */}
          <div className="absolute w-full h-[1px] bg-gradient-to-r from-transparent via-[#00f0ff]/30 to-transparent pointer-events-none" />
          <div className="absolute h-full w-[1px] bg-gradient-to-b from-transparent via-[#00f0ff]/30 to-transparent pointer-events-none" />

          {/* Concentric Cardinal Marks (0°, 90°, 180°, 270°) */}
          <span className="absolute top-1 text-[8px] font-techmono text-[#00f0ff]/50">000°</span>
          <span className="absolute bottom-1 text-[8px] font-techmono text-[#00f0ff]/50">180°</span>
          <span className="absolute left-1 text-[8px] font-techmono text-[#00f0ff]/50">270°</span>
          <span className="absolute right-1 text-[8px] font-techmono text-[#00f0ff]/50">090°</span>

          {/* SVG Progress Core */}
          <svg className="w-full h-full transform -rotate-90" viewBox="0 0 320 320">
            {/* Background Tech Track */}
            <circle
              cx="160"
              cy="160"
              r={radius}
              stroke="#0d1b38"
              strokeWidth="6"
              strokeDasharray="4 6"
              fill="transparent"
            />
            {/* Active Neon Laser Stroke */}
            <circle
              cx="160"
              cy="160"
              r={radius}
              stroke={currentAccentHex}
              strokeWidth="6"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              strokeLinecap="square"
              fill="transparent"
              className="transition-all duration-700 ease-out"
              style={{
                filter: isRunning ? `drop-shadow(0 0 12px ${currentAccentHex})` : `drop-shadow(0 0 4px ${currentAccentHex}60)`
              }}
            />
          </svg>

          {/* Center Digital HUD Display */}
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-4">
            <span className="text-[10px] font-techmono text-[#00f0ff]/80 tracking-widest uppercase mb-0.5 animate-glitch">
              [ NEURAL_TIME_REMAINING ]
            </span>

            <div 
              id="timer-clock-digits"
              className={`text-5xl sm:text-6xl font-black tracking-wider text-white font-orbitron tabular-nums my-1 select-none text-glow-cyan cyber-glitch-text ${isGlitching ? 'glitch-burst' : 'animate-glitch'}`}
              data-text={formattedTime}
            >
              {formattedTime}
            </div>

            <div className="flex items-center gap-1 text-[10px] font-techmono font-semibold px-2 py-0.5 rounded bg-[#02050c] border border-[#13274f] text-[#00ff88]">
              <span className="w-1.5 h-1.5 rounded-full bg-[#00ff88] animate-pulse" />
              <span>{isRunning ? (mode === 'pomodoro' ? 'SYNAPSE: SYNCHRONIZING' : 'SYNAPSE: RECHARGING') : 'READY FOR INPUT'}</span>
            </div>

            {/* Quick +/- HUD Calibration Buttons */}
            {!isRunning && (
              <div className="flex items-center gap-1.5 mt-3">
                <button
                  onClick={() => adjustTime(-300)}
                  className="px-2 py-0.5 bg-[#02050c] hover:bg-[#13274f] text-slate-300 hover:text-[#00f0ff] text-[10px] font-techmono transition-colors cursor-pointer border border-[#13274f] hover:border-[#00f0ff] cyber-glitch-hover"
                  title="-5 Menit"
                >
                  -5M
                </button>
                <button
                  onClick={() => adjustTime(-60)}
                  className="px-2 py-0.5 bg-[#02050c] hover:bg-[#13274f] text-slate-300 hover:text-[#00f0ff] text-[10px] font-techmono transition-colors cursor-pointer border border-[#13274f] hover:border-[#00f0ff] cyber-glitch-hover"
                  title="-1 Menit"
                >
                  -1M
                </button>
                <button
                  onClick={() => adjustTime(60)}
                  className="px-2 py-0.5 bg-[#02050c] hover:bg-[#13274f] text-slate-300 hover:text-[#00f0ff] text-[10px] font-techmono transition-colors cursor-pointer border border-[#13274f] hover:border-[#00f0ff] cyber-glitch-hover"
                  title="+1 Menit"
                >
                  +1M
                </button>
                <button
                  onClick={() => adjustTime(300)}
                  className="px-2 py-0.5 bg-[#02050c] hover:bg-[#13274f] text-slate-300 hover:text-[#00f0ff] text-[10px] font-techmono transition-colors cursor-pointer border border-[#13274f] hover:border-[#00f0ff] cyber-glitch-hover"
                  title="+5 Menit"
                >
                  +5M
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Primary Cyberpunk HUD Actuation Controls */}
        <div className="flex items-center justify-center gap-3 sm:gap-4 my-4 w-full">
          {/* Abort / Reset */}
          <button
            id="timer-reset-btn"
            onClick={handleReset}
            className="p-3.5 bg-[#02050c] text-slate-400 hover:text-[#ff2a5f] hover:bg-[#ff2a5f]/10 border border-[#13274f] hover:border-[#ff2a5f] transition-all active:scale-95 cursor-pointer hud-chamfer-btn shadow-[0_0_10px_rgba(0,0,0,0.5)] cyber-glitch-hover"
            title={`${t.reset} (R)`}
          >
            <RotateCcw className="w-5 h-5" />
          </button>

          {/* Main Action Trigger */}
          <button
            id="timer-start-pause-btn"
            onClick={() => {
              triggerGlitchBurst();
              handleToggleTimer();
            }}
            className={`px-8 py-3.5 font-orbitron font-extrabold text-sm sm:text-base tracking-wider flex items-center justify-center gap-3 transition-all active:scale-95 cursor-pointer min-w-[200px] hud-chamfer cyber-glitch-hover ${
              isRunning
                ? 'bg-[#ffaa00] text-[#02050c] shadow-[0_0_25px_rgba(255,170,0,0.5)]'
                : 'bg-[#00f0ff] hover:bg-[#38f4ff] text-[#02050c] shadow-[0_0_25px_rgba(0,240,255,0.5)] border-t border-white/40'
            }`}
          >
            {isRunning ? (
              <>
                <Pause className="w-4 h-4 fill-current" />
                <span>HALT PROTOCOL</span>
              </>
            ) : (
              <>
                <Play className="w-4 h-4 fill-current ml-0.5" />
                <span>EXECUTE CYCLE</span>
              </>
            )}
          </button>

          {/* Skip */}
          <button
            id="timer-skip-btn"
            onClick={handleSkip}
            className="p-3.5 bg-[#02050c] text-slate-400 hover:text-[#00ff88] hover:bg-[#00ff88]/10 border border-[#13274f] hover:border-[#00ff88] transition-all active:scale-95 cursor-pointer hud-chamfer-btn shadow-[0_0_10px_rgba(0,0,0,0.5)] cyber-glitch-hover"
            title={`${t.skip} (S)`}
          >
            <SkipForward className="w-5 h-5" />
          </button>
        </div>

        {/* Shortcuts Tag */}
        <div className="text-center text-[10px] font-techmono text-slate-500">
          <span className="px-1.5 py-0.5 bg-[#02050c] border border-[#13274f] text-[#00f0ff] mr-1">[SPACE]</span> EXEC / HALT • <span className="px-1.5 py-0.5 bg-[#02050c] border border-[#13274f] text-[#00f0ff] mx-1">[R]</span> RESET • <span className="px-1.5 py-0.5 bg-[#02050c] border border-[#13274f] text-[#00f0ff] ml-1">[S]</span> SKIP
        </div>
      </div>

      {/* Active Target Task Node HUD Frame */}
      <div className="w-full mt-4 bg-[#050a16] p-4 border border-[#13274f] hud-card">
        <div className="flex items-center justify-between mb-2 pb-1.5 border-b border-[#13274f]/70">
          <span className="text-[10px] font-techmono font-bold uppercase tracking-wider text-[#00f0ff] flex items-center gap-1.5">
            <Target className="w-3.5 h-3.5 text-[#00f0ff]" />
            ACTIVE TARGET NODE
          </span>
          <button
            onClick={onOpenTaskManager}
            className="text-xs font-chakra font-semibold text-[#00ff88] hover:text-[#38ffa0] hover:underline cursor-pointer flex items-center gap-1"
          >
            <span>{activeTask ? 'SWAP TARGET' : t.selectTask}</span>
            <ArrowRight className="w-3 h-3" />
          </button>
        </div>

        {activeTask ? (
          <div className="flex items-center justify-between p-3 bg-[#02050c] border border-[#00f0ff]/30 hud-chamfer">
            <div className="flex items-start gap-3 flex-1 min-w-0 mr-3">
              <button
                onClick={() => onToggleTaskComplete(activeTask.id)}
                className="mt-0.5 text-slate-500 hover:text-[#00ff88] transition-colors cursor-pointer"
                title={t.markComplete}
              >
                <CheckCircle2 className={`w-5 h-5 ${activeTask.isCompleted ? 'text-[#00ff88] fill-[#00ff88]/20' : ''}`} />
              </button>
              <div className="min-w-0 flex-1">
                <p className={`text-sm font-chakra font-bold text-white truncate ${activeTask.isCompleted ? 'line-through text-slate-500' : ''}`}>
                  {activeTask.title}
                </p>
                {activeTask.notes && (
                  <p className="text-xs font-techmono text-slate-400 truncate mt-0.5">
                    // {activeTask.notes}
                  </p>
                )}
              </div>
            </div>

            {/* Neural Synapse Counter for Task */}
            <div className="flex items-center gap-1.5 px-2.5 py-1 bg-[#050a16] border border-[#00f0ff]/40 text-xs font-techmono font-bold shrink-0 text-[#00f0ff]">
              <Cpu className="w-3.5 h-3.5 text-[#00f0ff]" />
              <span>
                {activeTask.completedPomodoros}/{activeTask.estPomodoros} SYNAPSES
              </span>
            </div>
          </div>
        ) : (
          <div 
            onClick={onOpenTaskManager}
            className="flex items-center justify-between p-3.5 border border-dashed border-[#13274f] text-slate-400 hover:border-[#00f0ff]/60 hover:text-[#00f0ff] transition-colors cursor-pointer text-xs font-techmono"
          >
            <span>[ NO_ACTIVE_TARGET_ASSIGNED ]</span>
            <span className="font-bold text-[#00f0ff] flex items-center gap-1">
              + ASSIGN TARGET
            </span>
          </div>
        )}
      </div>

      {/* Neural Matrix Motivational Stream */}
      <div className="mt-3 text-center px-4 py-1.5 text-xs text-[#00ff88]/80 font-techmono tracking-wider">
        // {mode === 'pomodoro' ? t.focusQuote : t.breakQuote}
      </div>
    </div>
  );
};

