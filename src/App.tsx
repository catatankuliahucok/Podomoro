import React, { useState, useEffect } from 'react';
import { 
  FocusSessionLog, 
  Language, 
  Task, 
  TimerMode, 
  TimerSettings,
  AmbientSoundType
} from './types';
import { 
  getStoredSettings, 
  saveStoredSettings, 
  getStoredTasks, 
  saveStoredTasks, 
  getStoredLogs, 
  saveStoredLogs,
  getActiveTaskId,
  saveActiveTaskId,
  getCompletedRounds,
  saveCompletedRounds,
  calculateStreak
} from './services/storageService';
import { soundService } from './services/soundService';
import { Navbar } from './components/Navbar';
import { TimerDisplay } from './components/TimerDisplay';
import { TaskManager } from './components/TaskManager';
import { AnalyticsView } from './components/AnalyticsView';
import { SettingsModal } from './components/SettingsModal';
import { ZenMode } from './components/ZenMode';
import { PWAInstallBanner } from './components/PWAInstallBanner';
import { translations } from './utils/translations';
import { Sparkles, HelpCircle, CheckCircle2, ChevronRight, X, Terminal, Cpu, Zap, Activity } from 'lucide-react';

export default function App() {
  // Stored state initialization
  const [settings, setSettings] = useState<TimerSettings>(getStoredSettings);
  const [tasks, setTasks] = useState<Task[]>(getStoredTasks);
  const [logs, setLogs] = useState<FocusSessionLog[]>(getStoredLogs);
  const [activeTaskId, setActiveTaskId] = useState<string | null>(getActiveTaskId);
  const [completedRounds, setCompletedRounds] = useState<number>(getCompletedRounds);

  // Active view tab
  const [activeTab, setActiveTab] = useState<'timer' | 'tasks' | 'analytics'>('timer');

  // Timer internal state
  const [mode, setMode] = useState<TimerMode>('pomodoro');
  const [timeLeft, setTimeLeft] = useState<number>(() => settings.pomodoroTime * 60);
  const [totalTime, setTotalTime] = useState<number>(() => settings.pomodoroTime * 60);
  const [isRunning, setIsRunning] = useState<boolean>(false);

  // Modals & Zen mode
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isZenMode, setIsZenMode] = useState(false);
  const [showPrdHelper, setShowPrdHelper] = useState(false);

  const t = translations[settings.language];

  // Sync settings changes to localStorage and DOM
  useEffect(() => {
    saveStoredSettings(settings);
    if (settings.darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [settings]);

  // Sync tasks changes to localStorage
  useEffect(() => {
    saveStoredTasks(tasks);
  }, [tasks]);

  // Sync logs changes to localStorage
  useEffect(() => {
    saveStoredLogs(logs);
  }, [logs]);

  // Sync activeTaskId to localStorage
  useEffect(() => {
    saveActiveTaskId(activeTaskId);
  }, [activeTaskId]);

  // Sync completed rounds to localStorage
  useEffect(() => {
    saveCompletedRounds(completedRounds);
  }, [completedRounds]);

  // Esc key listener for Zen Mode
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isZenMode) {
        setIsZenMode(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isZenMode]);

  // Get current active task object
  const activeTask = tasks.find((t) => t.id === activeTaskId) || null;

  // Streak & Today stats
  const streak = calculateStreak(logs);
  const todayStr = new Date().toISOString().split('T')[0];
  const completedPomodorosToday = logs.filter(
    (l) => l.dateString === todayStr && l.mode === 'pomodoro'
  ).length;

  // Handle Session Completion
  const handleSessionCompleted = (completedMode: TimerMode, durationMinutes: number) => {
    const newLog: FocusSessionLog = {
      id: `log-${Date.now()}`,
      mode: completedMode,
      durationMinutes,
      timestamp: Date.now(),
      dateString: new Date().toISOString().split('T')[0],
      taskId: activeTask?.id,
      taskTitle: activeTask?.title,
    };

    setLogs((prev) => [newLog, ...prev]);

    if (completedMode === 'pomodoro') {
      setCompletedRounds((prev) => prev + 1);

      // Increment active task completed pomodoros
      if (activeTaskId) {
        setTasks((prev) =>
          prev.map((t) =>
            t.id === activeTaskId
              ? { ...t, completedPomodoros: t.completedPomodoros + 1 }
              : t
          )
        );
      }
    }
  };

  const handleToggleTaskComplete = (taskId: string) => {
    setTasks((prev) =>
      prev.map((t) => (t.id === taskId ? { ...t, isCompleted: !t.isCompleted } : t))
    );
  };

  const handleResetLogs = () => {
    setLogs([]);
    setCompletedRounds(0);
  };

  const handleSelectTaskAndFocus = (task: Task) => {
    setActiveTaskId(task.id);
    setActiveTab('timer');
  };

  const handleToggleAmbientInZen = () => {
    if (settings.ambientSound === 'none') {
      setSettings((prev) => ({ ...prev, ambientSound: 'rain' }));
      soundService.setAmbientSound('rain', settings.ambientVolume);
    } else {
      setSettings((prev) => ({ ...prev, ambientSound: 'none' }));
      soundService.setAmbientSound('none');
    }
  };

  return (
    <div className={`min-h-screen flex flex-col font-sans antialiased bg-[#02050c] text-slate-100 cyber-scanlines relative selection:bg-[#00f0ff] selection:text-[#02050c]`}>
      {/* Navigation Header */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        language={settings.language}
        setLanguage={(lang: Language) => setSettings((prev) => ({ ...prev, language: lang }))}
        darkMode={settings.darkMode}
        setDarkMode={(dark: boolean) => setSettings((prev) => ({ ...prev, darkMode: dark }))}
        currentMode={mode}
        theme={settings.theme}
        streak={streak}
        completedPomodorosToday={completedPomodorosToday}
        ambientSound={settings.ambientSound}
        setAmbientSound={(sound: AmbientSoundType) => setSettings((prev) => ({ ...prev, ambientSound: sound }))}
        ambientVolume={settings.ambientVolume}
        setAmbientVolume={(vol: number) => setSettings((prev) => ({ ...prev, ambientVolume: vol }))}
        onOpenSettings={() => setIsSettingsOpen(true)}
        onEnterZenMode={() => setIsZenMode(true)}
      />

      {/* PWA Device Installation & Offline Notification Banner */}
      <PWAInstallBanner language={settings.language} />

      {/* Main Content Area */}
      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8 flex flex-col">
        {/* System HUD Status Banner */}
        <div className="mb-6">
          <div className="bg-[#050a16]/90 backdrop-blur-md border border-[#13274f] p-3 sm:p-3.5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 hud-card shadow-[0_0_15px_rgba(0,240,255,0.08)]">
            <div className="flex items-center gap-3">
              <div className="px-2.5 py-1 bg-[#00f0ff]/10 text-[#00f0ff] font-orbitron font-extrabold text-[11px] shrink-0 border border-[#00f0ff]/30 text-glow-cyan">
                SYS_MATRIX // v2.6
              </div>
              <div className="text-xs font-techmono">
                <span className="text-[#00ff88] font-bold">
                  NEURAL FOCUS RUNTIME ACTIVE:
                </span>{' '}
                <span className="text-slate-400">
                  Synaptic Chrono (P0) • Task Synapses (P0) • Isochronic Synth (P1) • Neural Telemetry (P1) • Air-Gapped PWA.
                </span>
              </div>
            </div>

            <button
              onClick={() => setShowPrdHelper(true)}
              className="px-3 py-1 bg-[#02050c] text-[#00f0ff] text-xs font-techmono font-bold hover:bg-[#00f0ff]/10 transition-all shrink-0 border border-[#00f0ff]/30 flex items-center gap-1.5 cursor-pointer hud-chamfer-btn"
            >
              <HelpCircle className="w-3.5 h-3.5 text-[#00f0ff]" />
              <span>SYS_SPECS</span>
            </button>
          </div>
        </div>

        {/* Tab Views */}
        <div className="flex-1 flex flex-col justify-center">
          {activeTab === 'timer' && (
            <TimerDisplay
              mode={mode}
              setMode={setMode}
              timeLeft={timeLeft}
              setTimeLeft={setTimeLeft}
              isRunning={isRunning}
              setIsRunning={setIsRunning}
              totalTime={totalTime}
              setTotalTime={setTotalTime}
              settings={settings}
              activeTask={activeTask}
              onToggleTaskComplete={handleToggleTaskComplete}
              onSessionCompleted={handleSessionCompleted}
              completedRounds={completedRounds}
              language={settings.language}
              theme={settings.theme}
              onOpenTaskManager={() => setActiveTab('tasks')}
            />
          )}

          {activeTab === 'tasks' && (
            <TaskManager
              tasks={tasks}
              setTasks={setTasks}
              activeTaskId={activeTaskId}
              setActiveTaskId={setActiveTaskId}
              language={settings.language}
              onSelectTaskAndFocus={handleSelectTaskAndFocus}
            />
          )}

          {activeTab === 'analytics' && (
            <AnalyticsView
              logs={logs}
              tasks={tasks}
              onResetLogs={handleResetLogs}
              language={settings.language}
            />
          )}
        </div>
      </main>

      {/* Footer with requested author credit */}
      <footer className="w-full border-t border-[#13274f] py-4 px-6 text-center text-xs text-slate-400 bg-[#02050c]/95 backdrop-blur-md z-10">
        <div className="max-w-5xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 font-techmono">
          <div className="flex flex-col sm:flex-row items-center sm:items-start gap-1.5 sm:gap-3 text-left">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-[#00ff88] shadow-[0_0_8px_#00ff88]" />
              <span className="font-orbitron font-bold text-slate-200 text-glow-cyan text-[11px]">
                CYBERPUNK HUD SCI-FI NEURAL MATRIX
              </span>
            </div>
            <span className="hidden sm:inline text-[#13274f]">•</span>
            <div className="text-[11px] text-slate-300 font-medium">
              Dibuat @2026: <strong className="text-white font-bold text-glow-cyan">Ucok, S.Kom., MT</strong> (<a href="mailto:emailsinaga@gmail.com" className="text-[#00f0ff] hover:underline">email: emailsinaga@gmail.com</a>)
            </div>
          </div>
          <div className="flex items-center gap-3 text-[10px] text-slate-400">
            <button
              onClick={() => setActiveTab('timer')}
              className={`hover:text-[#00f0ff] transition-colors cursor-pointer ${activeTab === 'timer' ? 'text-[#00f0ff] font-bold' : ''}`}
            >
              [ 01_CHRONO ]
            </button>
            <span>•</span>
            <button
              onClick={() => setActiveTab('tasks')}
              className={`hover:text-[#00f0ff] transition-colors cursor-pointer ${activeTab === 'tasks' ? 'text-[#00f0ff] font-bold' : ''}`}
            >
              [ 02_SYNAPSES ]
            </button>
            <span>•</span>
            <button
              onClick={() => setActiveTab('analytics')}
              className={`hover:text-[#00f0ff] transition-colors cursor-pointer ${activeTab === 'analytics' ? 'text-[#00f0ff] font-bold' : ''}`}
            >
              [ 03_TELEMETRY ]
            </button>
            <span>•</span>
            <button
              onClick={() => setIsSettingsOpen(true)}
              className="hover:text-[#00f0ff] transition-colors cursor-pointer"
            >
              [ 04_PARAMS ]
            </button>
          </div>
        </div>
      </footer>

      {/* Settings Modal */}
      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        settings={settings}
        onSaveSettings={setSettings}
      />

      {/* Zen Fullscreen Mode */}
      {isZenMode && (
        <ZenMode
          mode={mode}
          timeLeft={timeLeft}
          totalTime={totalTime}
          isRunning={isRunning}
          onToggleTimer={() => setIsRunning(!isRunning)}
          onReset={() => {
            setIsRunning(false);
            let duration = settings.pomodoroTime * 60;
            if (mode === 'shortBreak') duration = settings.shortBreakTime * 60;
            if (mode === 'longBreak') duration = settings.longBreakTime * 60;
            setTotalTime(duration);
            setTimeLeft(duration);
          }}
          onSkip={() => {
            if (mode === 'pomodoro') {
              const isLong = (completedRounds + 1) % settings.longBreakInterval === 0;
              setMode(isLong ? 'longBreak' : 'shortBreak');
              const d = isLong ? settings.longBreakTime * 60 : settings.shortBreakTime * 60;
              setTotalTime(d);
              setTimeLeft(d);
            } else {
              setMode('pomodoro');
              const d = settings.pomodoroTime * 60;
              setTotalTime(d);
              setTimeLeft(d);
            }
          }}
          onExit={() => setIsZenMode(false)}
          activeTask={activeTask}
          language={settings.language}
          theme={settings.theme}
          ambientSound={settings.ambientSound}
          onToggleAmbient={handleToggleAmbientInZen}
        />
      )}

      {/* PRD MVP Prioritization Roadmap Modal in Cyber HUD */}
      {showPrdHelper && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-in fade-in">
          <div className="relative w-full max-w-xl bg-[#050a16] p-6 shadow-[0_0_50px_rgba(0,240,255,0.25)] border-2 border-[#00f0ff] max-h-[85vh] overflow-y-auto custom-scrollbar hud-card">
            <div className="flex items-center justify-between pb-3 border-b border-[#13274f] mb-4">
              <div className="flex items-center gap-2.5">
                <div className="p-2 bg-[#00f0ff]/10 text-[#00f0ff] border border-[#00f0ff]/30">
                  <Cpu className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-orbitron font-extrabold text-base text-white text-glow-cyan">
                    HUD SYSTEM MVP ARCHITECTURE
                  </h3>
                  <p className="text-xs font-techmono text-slate-400">
                    // CYBER CHRONOMETER SPECS & MATRIX METRICS
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowPrdHelper(false)}
                className="p-1.5 text-slate-400 hover:text-[#ff2a5f] hover:bg-[#ff2a5f]/10 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4 text-xs font-techmono leading-relaxed text-slate-300">
              <p className="text-slate-400">
                // TARGET KPI: 10,000 DAU, 4 CYCLES/DAY, RETENTION W4 &gt;= 35%. MVP SPEC MATRIX:
              </p>

              {/* P0 */}
              <div className="p-3.5 bg-[#02050c] border border-[#00f0ff]/40">
                <div className="flex items-center justify-between font-orbitron font-bold text-[#00f0ff] text-xs mb-1.5">
                  <span className="flex items-center gap-1.5">
                    <span className="w-2 h-2 bg-[#00f0ff] shadow-[0_0_6px_#00f0ff]" />
                    P0: CORE LOOP SYNAPSE (MANDATORY)
                  </span>
                  <span className="text-[9px] px-2 py-0.5 bg-[#00f0ff]/20 text-[#00f0ff] border border-[#00f0ff]/30">SPRINT 1</span>
                </div>
                <ul className="list-disc list-inside space-y-1 text-slate-300 font-techmono text-[11px]">
                  <li><strong>Chrono Engine Precision:</strong> 25m Focus / 5m Recharge / 15m Deep Sleep with Web Worker precision.</li>
                  <li><strong>Actuation Controls:</strong> Engage, Hold, Skip, Reset with Hotkeys (Space / R / S).</li>
                  <li><strong>Synaptic Task Matrix:</strong> Add, edit, purge, and focus on active node synapses.</li>
                </ul>
              </div>

              {/* P1 */}
              <div className="p-3.5 bg-[#02050c] border border-[#00ff88]/40">
                <div className="flex items-center justify-between font-orbitron font-bold text-[#00ff88] text-xs mb-1.5">
                  <span className="flex items-center gap-1.5">
                    <span className="w-2 h-2 bg-[#00ff88] shadow-[0_0_6px_#00ff88]" />
                    P1: RETENTION & NEURAL FOCUS HARMONICS
                  </span>
                  <span className="text-[9px] px-2 py-0.5 bg-[#00ff88]/20 text-[#00ff88] border border-[#00ff88]/30">SPRINT 2</span>
                </div>
                <ul className="list-disc list-inside space-y-1 text-slate-300 font-techmono text-[11px]">
                  <li><strong>Sonic Synthesis & Ambient:</strong> Web Audio synthesizer harmonics (Rain, Cosmic Static, Cyber Cafe).</li>
                  <li><strong>Synapse Nodes Quantum Target:</strong> Target node cycles to estimate deep work capacity.</li>
                  <li><strong>Neural Telemetry Charts:</strong> 7-day chronometer telemetry and active synaptic streak tracking.</li>
                </ul>
              </div>

              {/* P2 */}
              <div className="p-3.5 bg-[#02050c] border border-[#d946ef]/40">
                <div className="flex items-center justify-between font-orbitron font-bold text-[#d946ef] text-xs mb-1.5">
                  <span className="flex items-center gap-1.5">
                    <span className="w-2 h-2 bg-[#d946ef] shadow-[0_0_6px_#d946ef]" />
                    P2: MATRIX VISUAL THEMES & ZEN APPARATUS
                  </span>
                  <span className="text-[9px] px-2 py-0.5 bg-[#d946ef]/20 text-[#d946ef] border border-[#d946ef]/30">SPRINT 3</span>
                </div>
                <ul className="list-disc list-inside space-y-1 text-slate-300 font-techmono text-[11px]">
                  <li><strong>Cyber HUD Palettes:</strong> Cyber-Abyss, Emerald Synapse, Fuchsia Pulse, Deep Matrix Blue, Stealth Monochrome.</li>
                  <li><strong>Zen Fullscreen Apparatus:</strong> Zero-distraction HUD interface with realtime waveform visuals.</li>
                  <li><strong>Air-Gapped PWA Capability:</strong> Full offline cache and device home screen deployment.</li>
                </ul>
              </div>

              <div className="p-3 bg-[#00ff88]/10 text-[#00ff88] border border-[#00ff88]/30 text-xs font-techmono flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>// ALL P0, P1, P2 ARCHITECTURE SYSTEMS DEPLOYED & OPERATIONAL</span>
              </div>
            </div>

            <div className="mt-5 flex justify-end">
              <button
                onClick={() => setShowPrdHelper(false)}
                className="px-5 py-2 bg-[#00f0ff] hover:bg-[#4df5ff] text-[#02050c] text-xs font-orbitron font-bold shadow-[0_0_15px_rgba(0,240,255,0.4)] cursor-pointer hud-chamfer-btn"
              >
                COMMIT & RESUME RUNTIME
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

