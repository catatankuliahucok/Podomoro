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
  Cpu,
  Zap,
  Activity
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

  const formattedTime = formatTime(timeLeft);

  const progress = totalTime > 0 ? ((totalTime - timeLeft) / totalTime) * 100 : 0;

  const modeColor = mode === 'pomodoro' ? '#00f0ff' : mode === 'shortBreak' ? '#00ff88' : '#d946ef';

  return (
    <div className="fixed inset-0 z-50 bg-[#02050c] cyber-scanlines text-white flex flex-col justify-between p-6 sm:p-12 select-none animate-in fade-in duration-300">
      {/* Background Neural Grid */}
      <div className="absolute inset-0 bg-[radial-gradient(#00f0ff_1px,transparent_1px)] [background-size:32px_32px] opacity-10 pointer-events-none" />

      {/* Top Header Controls */}
      <div className="flex items-center justify-between z-10">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 px-3 py-1.5 bg-[#050a16] border border-[#13274f] shadow-lg hud-card">
            <span className="w-2.5 h-2.5 rounded-full shadow-[0_0_8px_currentColor]" style={{ backgroundColor: modeColor, color: modeColor }} />
            <span className="font-techmono font-bold text-xs tracking-wider uppercase text-slate-300">
              {mode === 'pomodoro' ? 'NEURAL FOCUS' : mode === 'shortBreak' ? 'SYNAPTIC RECHARGE' : 'DEEP SLEEP'} // APPARATUS ACTIVE
            </span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {/* Ambient quick toggle */}
          <button
            onClick={onToggleAmbient}
            className={`p-3 border transition-all cursor-pointer hud-chamfer-btn ${
              ambientSound !== 'none'
                ? 'bg-[#00ff88]/20 text-[#00ff88] border-[#00ff88]/50 shadow-[0_0_12px_rgba(0,255,136,0.4)]'
                : 'bg-[#050a16] text-slate-400 border-[#13274f] hover:text-white hover:border-[#00f0ff]/40'
            }`}
            title="Toggle Ambient Audio"
          >
            {ambientSound !== 'none' ? <Volume2 className="w-5 h-5 animate-pulse" /> : <VolumeX className="w-5 h-5" />}
          </button>

          {/* Exit Zen Mode */}
          <button
            onClick={onExit}
            className="flex items-center gap-2 px-4 py-2 bg-[#050a16] hover:bg-[#00f0ff]/10 text-slate-300 hover:text-[#00f0ff] border border-[#13274f] hover:border-[#00f0ff] text-xs font-orbitron font-bold transition-colors cursor-pointer hud-chamfer-btn"
            title="Disengage Zen Mode (Esc)"
          >
            <Minimize2 className="w-4 h-4 text-[#00f0ff]" />
            <span className="hidden sm:inline">DISENGAGE [ESC]</span>
          </button>
        </div>
      </div>

      {/* Main Focus Centerpiece */}
      <div className="relative flex flex-col items-center justify-center my-auto text-center max-w-2xl mx-auto w-full z-10">
        {/* Node container with glowing border */}
        <div className="w-full bg-[#050a16]/95 backdrop-blur-md p-8 sm:p-12 border-2 shadow-[0_0_60px_rgba(0,240,255,0.2)] flex flex-col items-center relative hud-card"
          style={{ borderColor: modeColor }}
        >
          {/* HUD Corner Tech Markers */}
          <div className="absolute top-2 left-2 text-[9px] font-techmono text-slate-500">// CHRONO_CORE</div>
          <div className="absolute top-2 right-2 text-[9px] font-techmono text-slate-500">APPARATUS_v2.6</div>
          <div className="absolute bottom-2 left-2 text-[9px] font-techmono text-slate-500">STATUS: {isRunning ? 'ENGAGED' : 'HOLD'}</div>
          <div className="absolute bottom-2 right-2 text-[9px] font-techmono text-slate-500">GAIN: 100%</div>

          {activeTask && (
            <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-[#02050c] border border-[#13274f] text-slate-200 text-xs font-techmono mb-6 hud-chamfer">
              <span className="w-2 h-2 rounded-full bg-[#00ff88] shadow-[0_0_6px_#00ff88]" />
              <span className="font-bold truncate max-w-xs sm:max-w-md">{activeTask.title}</span>
              <span className="text-[#00f0ff] font-bold">
                [{activeTask.completedPomodoros}/{activeTask.estPomodoros} SYNAPSES]
              </span>
            </div>
          )}

          {/* Large Digital Orbitron Display with Glitch RGB-split */}
          <div 
            className="text-7xl sm:text-9xl font-black font-orbitron tracking-tight text-white tabular-nums my-2 drop-shadow-[0_0_30px_rgba(0,240,255,0.4)] text-glow-cyan cyber-glitch-text animate-glitch"
            data-text={formattedTime}
          >
            {formattedTime}
          </div>

          {/* Linear Progress Bar */}
          <div className="w-full max-w-md h-2 bg-[#02050c] overflow-hidden my-6 border border-[#13274f]">
            <div
              style={{ width: `${progress}%`, backgroundColor: modeColor }}
              className="h-full transition-all duration-700 ease-out shadow-[0_0_12px_currentColor]"
            />
          </div>

          {/* Tactile Control Buttons */}
          <div className="flex items-center justify-center gap-4 my-2">
            <button
              onClick={onReset}
              className="p-4 bg-[#02050c] text-slate-400 hover:text-white hover:border-[#00f0ff]/50 border border-[#13274f] transition-all active:scale-95 cursor-pointer hud-chamfer-btn cyber-glitch-hover"
              title={t.reset}
            >
              <RotateCcw className="w-5 h-5" />
            </button>

            <button
              onClick={onToggleTimer}
              className={`px-10 py-4 font-orbitron font-extrabold text-base shadow-[0_0_25px_rgba(0,240,255,0.4)] flex items-center justify-center gap-3 transition-all active:scale-95 cursor-pointer min-w-[220px] hud-chamfer-btn cyber-glitch-hover ${
                isRunning
                  ? 'bg-white text-[#02050c] hover:bg-slate-200'
                  : 'bg-[#00f0ff] hover:bg-[#4df5ff] text-[#02050c]'
              }`}
            >
              {isRunning ? (
                <>
                  <Pause className="w-5 h-5 fill-current" />
                  <span>HOLD SYNAPSE</span>
                </>
              ) : (
                <>
                  <Play className="w-5 h-5 fill-current ml-0.5" />
                  <span>ACTUATE CORE</span>
                </>
              )}
            </button>

            <button
              onClick={onSkip}
              className="p-4 bg-[#02050c] text-slate-400 hover:text-white hover:border-[#00f0ff]/50 border border-[#13274f] transition-all active:scale-95 cursor-pointer hud-chamfer-btn cyber-glitch-hover"
              title={t.skip}
            >
              <SkipForward className="w-5 h-5" />
            </button>
          </div>

          <p className="text-xs font-techmono text-slate-400 mt-4">
            Press <span className="text-[#00f0ff] font-bold">[SPACE]</span> to Actuate/Hold • <span className="text-[#00ff88] font-bold">[ESC]</span> to Disengage
          </p>
        </div>
      </div>

      {/* Footer System Telemetry */}
      <div className="text-center text-xs font-techmono text-slate-400 italic z-10">
        // "{mode === 'pomodoro' ? 'Maintain cognitive focus until synaptic loop terminates.' : 'Allow cerebral buffers to recalibrate before next pulse.'}"
      </div>
    </div>
  );
};


