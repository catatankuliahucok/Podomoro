import React from 'react';
import { 
  Minimize2, 
  Play, 
  Pause, 
  RotateCcw, 
  SkipForward, 
  Volume2, 
  VolumeX,
  Sparkles,
  Terminal,
  Cpu
} from 'lucide-react';
import { AmbientSoundType, ColorTheme, Language, Task, TimerMode } from '../types';
import { translations } from '../utils/translations';
import { getThemeConfig } from '../utils/theme';

interface ZenModeProps {
  mode: TimerMode;
  timeLeft: number;
  totalTime: number;
  isRunning: boolean;
  onToggleTimer: () => void;
  onReset: () => void;
  onSkip: () => void;
  onExit: () => void;
  activeTask: Task | null;
  language: Language;
  theme: ColorTheme;
  ambientSound: AmbientSoundType;
  onToggleAmbient: () => void;
}

export const ZenMode: React.FC<ZenModeProps> = ({
  mode,
  timeLeft,
  totalTime,
  isRunning,
  onToggleTimer,
  onReset,
  onSkip,
  onExit,
  activeTask,
  language,
  theme,
  ambientSound,
  onToggleAmbient,
}) => {
  const t = translations[language];
  const themeConfig = getThemeConfig(theme, mode);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const progress = totalTime > 0 ? ((totalTime - timeLeft) / totalTime) * 100 : 0;

  return (
    <div className="fixed inset-0 z-50 bg-[#0A0D14] canvas-grid-dark text-white flex flex-col justify-between p-6 sm:p-12 select-none animate-in fade-in duration-300">
      {/* Top Header Controls */}
      <div className="flex items-center justify-between z-10">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#141B2D] border border-[#283248] shadow-lg">
            <span className="w-2.5 h-2.5 rounded-full bg-[#FF6D5A] animate-pulse" />
            <span className="font-mono font-bold text-xs tracking-wider uppercase text-slate-300">
              {mode === 'pomodoro' ? t.pomodoro : mode === 'shortBreak' ? t.shortBreak : t.longBreak} • EXECUTION MODE
            </span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {/* Ambient quick toggle */}
          <button
            onClick={onToggleAmbient}
            className={`p-3 rounded-2xl border transition-all cursor-pointer ${
              ambientSound !== 'none'
                ? 'bg-[#24C789]/20 text-[#24C789] border-[#24C789]/40'
                : 'bg-[#141B2D] text-slate-400 border-[#283248] hover:text-white hover:border-slate-500'
            }`}
            title="Toggle Ambient Audio"
          >
            {ambientSound !== 'none' ? <Volume2 className="w-5 h-5 animate-pulse" /> : <VolumeX className="w-5 h-5" />}
          </button>

          {/* Exit Zen Mode */}
          <button
            onClick={onExit}
            className="flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-[#141B2D] hover:bg-[#1F2942] text-slate-300 hover:text-white border border-[#283248] text-xs font-mono font-bold transition-colors cursor-pointer"
            title="Keluar (Esc)"
          >
            <Minimize2 className="w-4 h-4 text-[#FF6D5A]" />
            <span className="hidden sm:inline">{t.exitZen} [ESC]</span>
          </button>
        </div>
      </div>

      {/* Main Focus Centerpiece */}
      <div className="relative flex flex-col items-center justify-center my-auto text-center max-w-xl mx-auto w-full z-10">
        {/* Node container with glowing border */}
        <div className="w-full bg-[#141B2D]/90 backdrop-blur-md rounded-3xl p-8 sm:p-12 border-2 border-[#FF6D5A]/40 shadow-2xl shadow-[#FF6D5A]/10 flex flex-col items-center relative">
          {/* Node connector pins */}
          <div className="absolute -top-3 left-1/2 -translate-x-1/2 w-6 h-3 bg-[#FF6D5A] rounded-b-md shadow-md" />
          <div className="absolute -bottom-3 left-1/2 -translate-x-1/2 w-6 h-3 bg-[#FF6D5A] rounded-t-md shadow-md" />

          {activeTask && (
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#0E1322] border border-[#283248] text-slate-200 text-xs font-mono mb-6">
              <span className="w-2 h-2 rounded-full bg-[#24C789]" />
              <span className="font-bold truncate max-w-xs sm:max-w-md">{activeTask.title}</span>
              <span className="text-[#FF6D5A] font-bold">
                [{activeTask.completedPomodoros}/{activeTask.estPomodoros} 🍅]
              </span>
            </div>
          )}

          {/* Large Digital Monospace Display */}
          <div className="text-7xl sm:text-9xl font-black font-mono tracking-tight text-white tabular-nums my-2 drop-shadow-md">
            {formatTime(timeLeft)}
          </div>

          {/* Linear Progress Bar */}
          <div className="w-full max-w-md h-2.5 bg-[#0E1322] rounded-full overflow-hidden my-6 border border-[#283248]">
            <div
              style={{ width: `${progress}%` }}
              className="h-full transition-all duration-700 ease-out bg-[#FF6D5A] shadow-md shadow-[#FF6D5A]/50"
            />
          </div>

          {/* Tactile Control Buttons */}
          <div className="flex items-center justify-center gap-4 my-2">
            <button
              onClick={onReset}
              className="p-4 rounded-2xl bg-[#0E1322] text-slate-400 hover:text-white hover:bg-[#1F2942] border border-[#283248] transition-all active:scale-95 cursor-pointer"
              title={t.reset}
            >
              <RotateCcw className="w-5 h-5" />
            </button>

            <button
              onClick={onToggleTimer}
              className={`px-10 py-4.5 rounded-2xl font-mono font-black text-lg shadow-xl shadow-[#FF6D5A]/25 flex items-center justify-center gap-3 transition-all active:scale-95 cursor-pointer min-w-[210px] ${
                isRunning
                  ? 'bg-white text-slate-950 hover:bg-slate-100'
                  : 'bg-[#FF6D5A] hover:bg-[#ff5640] text-white'
              }`}
            >
              {isRunning ? (
                <>
                  <Pause className="w-5 h-5 fill-current" />
                  <span>PAUSE NODE</span>
                </>
              ) : (
                <>
                  <Play className="w-5 h-5 fill-current ml-0.5" />
                  <span>EXECUTE NODE</span>
                </>
              )}
            </button>

            <button
              onClick={onSkip}
              className="p-4 rounded-2xl bg-[#0E1322] text-slate-400 hover:text-white hover:bg-[#1F2942] border border-[#283248] transition-all active:scale-95 cursor-pointer"
              title={t.skip}
            >
              <SkipForward className="w-5 h-5" />
            </button>
          </div>

          <p className="text-xs font-mono text-slate-500 mt-4">
            Press <span className="text-[#FF6D5A] font-bold">[SPACE]</span> to Trigger/Pause • <span className="text-slate-300 font-bold">[ESC]</span> to Exit
          </p>
        </div>
      </div>

      {/* Footer Quote */}
      <div className="text-center text-xs font-mono text-slate-500 italic z-10">
        // "{mode === 'pomodoro' ? t.focusQuote : t.breakQuote}"
      </div>
    </div>
  );
};

