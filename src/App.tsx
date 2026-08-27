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
import { Sparkles, HelpCircle, CheckCircle2, ChevronRight, X } from 'lucide-react';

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
    <div className={`min-h-screen flex flex-col font-sans antialiased transition-colors ${
      settings.darkMode 
        ? 'dark bg-[#0A0D14] canvas-grid-dark text-slate-100' 
        : 'bg-[#F4F6FB] canvas-grid-light text-slate-900'
    }`}>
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
        {/* PRD MVP Strategy Info Pill */}
        <div className="mb-6">
          <div className="bg-white/80 dark:bg-[#141B2D]/90 backdrop-blur-xs border border-slate-200 dark:border-[#283248] rounded-2xl p-3.5 sm:p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-xs">
            <div className="flex items-center gap-3">
              <div className="px-2.5 py-1 rounded-lg bg-[#FF6D5A] text-white font-mono font-black text-xs shrink-0 shadow-sm shadow-[#FF6D5A]/30">
                PODOMORO ENGINE v1.0
              </div>
              <div className="text-xs">
                <span className="font-bold text-slate-900 dark:text-white">
                  Automated Focus & Task Execution:
                </span>{' '}
                <span className="text-slate-600 dark:text-slate-300">
                  Engine Timer (P0) • Task Queue (P0) • Web Audio Alarm & Synthesizer (P1) • Telemetry & Analytics (P1) • Custom Themes (P2).
                </span>
              </div>
            </div>

            <button
              onClick={() => setShowPrdHelper(true)}
              className="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-[#1F2942] text-slate-800 dark:text-slate-200 text-xs font-mono font-bold hover:border-[#FF6D5A] transition-all shrink-0 border border-slate-200 dark:border-[#283248] flex items-center gap-1.5 cursor-pointer"
            >
              <HelpCircle className="w-3.5 h-3.5 text-[#FF6D5A]" />
              <span>MVP SPECS</span>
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

      {/* Footer */}
      <footer className="w-full border-t border-slate-200/80 dark:border-[#283248] py-5 px-6 text-center text-xs text-slate-500 dark:text-slate-400 bg-white/70 dark:bg-[#0E1322]/90 backdrop-blur-xs">
        <div className="max-w-5xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 font-mono">
          <div className="flex flex-col sm:flex-row items-center sm:items-start gap-1.5 sm:gap-3 text-left">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-[#24C789]" />
              <span className="font-bold text-slate-800 dark:text-slate-200">
                Podomoro Workflow Automation
              </span>
            </div>
            <span className="hidden sm:inline text-slate-300 dark:text-slate-600">•</span>
            <div className="text-[11px] text-slate-600 dark:text-slate-300 font-medium">
              Dibuat @2026: <strong className="text-slate-900 dark:text-white font-bold">Ucok, S.Kom., MT</strong> (<a href="mailto:emailsinaga@gmail.com" className="text-[#FF6D5A] hover:underline">email: emailsinaga@gmail.com</a>)
            </div>
          </div>
          <div className="flex items-center gap-3 text-[11px]">
            <button
              onClick={() => setActiveTab('timer')}
              className={`hover:text-[#FF6D5A] transition-colors cursor-pointer ${activeTab === 'timer' ? 'text-[#FF6D5A] font-bold' : ''}`}
            >
              // TIMER
            </button>
            <span>•</span>
            <button
              onClick={() => setActiveTab('tasks')}
              className={`hover:text-[#FF6D5A] transition-colors cursor-pointer ${activeTab === 'tasks' ? 'text-[#FF6D5A] font-bold' : ''}`}
            >
              // TASKS
            </button>
            <span>•</span>
            <button
              onClick={() => setActiveTab('analytics')}
              className={`hover:text-[#FF6D5A] transition-colors cursor-pointer ${activeTab === 'analytics' ? 'text-[#FF6D5A] font-bold' : ''}`}
            >
              // TELEMETRY
            </button>
            <span>•</span>
            <button
              onClick={() => setIsSettingsOpen(true)}
              className="hover:text-[#FF6D5A] transition-colors cursor-pointer"
            >
              // PARAMS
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

      {/* PRD MVP Prioritization Roadmap Modal */}
      {showPrdHelper && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs animate-in fade-in">
          <div className="relative w-full max-w-xl bg-white dark:bg-[#141B2D] rounded-3xl p-6 shadow-2xl border border-slate-200 dark:border-[#283248] max-h-[85vh] overflow-y-auto custom-scrollbar">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-[#283248] mb-4">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-[#FF6D5A]/10 text-[#FF6D5A] border border-[#FF6D5A]/25">
                  <Sparkles className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-black text-base text-slate-900 dark:text-white">
                    Podomoro MVP Specification
                  </h3>
                  <p className="text-xs font-mono text-slate-500 dark:text-slate-400">
                    // ARCHITECTURE & PRD PRIORITIZATION MATRIX
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowPrdHelper(false)}
                className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-[#1F2942] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
              <p className="font-mono">
                Berdasarkan target KPI (10.000 DAU, 4 sesi/hari, retensi W4 ≥ 35%), berikut adalah matriks prioritas fitur untuk peluncuran <strong>Minimum Viable Product (MVP)</strong>:
              </p>

              {/* P0 */}
              <div className="p-3.5 rounded-2xl bg-[#FF6D5A]/10 border border-[#FF6D5A]/30">
                <div className="flex items-center justify-between font-mono font-bold text-[#FF6D5A] text-sm mb-1.5">
                  <span className="flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-[#FF6D5A]" />
                    P0: Core Loop Must-Have (Wajib Rilis)
                  </span>
                  <span className="text-[10px] px-2 py-0.5 rounded bg-[#FF6D5A]/20 text-[#FF6D5A]">SPRINT 1</span>
                </div>
                <ul className="list-disc list-inside space-y-1 text-slate-700 dark:text-slate-200 font-sans">
                  <li><strong>Timer Pomodoro Akurat:</strong> Siklus 25m Fokus / 5m Istirahat / 15m Long Break tanpa drift background.</li>
                  <li><strong>Kontrol Timer Lengkap:</strong> Start, Pause, Skip, Reset dengan shortcut keyboard (Spasi/R/S).</li>
                  <li><strong>To-Do List Terintegrasi:</strong> Tambah, edit, hapus, dan pilih tugas aktif untuk dikerjakan.</li>
                </ul>
              </div>

              {/* P1 */}
              <div className="p-3.5 rounded-2xl bg-amber-500/10 border border-amber-500/30">
                <div className="flex items-center justify-between font-mono font-bold text-amber-500 text-sm mb-1.5">
                  <span className="flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-amber-500" />
                    P1: Retention & Engagement (Should-Have)
                  </span>
                  <span className="text-[10px] px-2 py-0.5 rounded bg-amber-500/20 text-amber-500">SPRINT 2</span>
                </div>
                <ul className="list-disc list-inside space-y-1 text-slate-700 dark:text-slate-200 font-sans">
                  <li><strong>Notifikasi & Ambient Noise:</strong> Alarm melodi Web Audio + Suara latar (Hujan, White Noise, Cafe) untuk fokus deep work.</li>
                  <li><strong>Estimasi Sesi Pomodoro:</strong> Target 🍅 per tugas agar pengguna dapat mengukur kapasitas kerja.</li>
                  <li><strong>Grafik Statistik & Streak:</strong> Pelacak hari beruntun (Streak) & grafik harian/mingguan untuk retensi W4.</li>
                </ul>
              </div>

              {/* P2 */}
              <div className="p-3.5 rounded-2xl bg-[#7E5BEF]/10 border border-[#7E5BEF]/30">
                <div className="flex items-center justify-between font-mono font-bold text-[#7E5BEF] dark:text-[#a28af7] text-sm mb-1.5">
                  <span className="flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-[#7E5BEF]" />
                    P2: Personalization & Delight (Nice-to-Have)
                  </span>
                  <span className="text-[10px] px-2 py-0.5 rounded bg-[#7E5BEF]/20 text-[#7E5BEF]">SPRINT 3</span>
                </div>
                <ul className="list-disc list-inside space-y-1 text-slate-700 dark:text-slate-300 font-sans">
                  <li><strong>Tema Warna & Dark Mode:</strong> 5 pilihan tema (Tomato, Forest, Twilight, Ocean, Minimal).</li>
                  <li><strong>Mode Zen Layar Penuh:</strong> Antarmuka minimalis bebas distraksi berlatar grid canvas modern.</li>
                  <li><strong>Bilingual ID / EN:</strong> Dukungan penuh Bahasa Indonesia & Bahasa Inggris.</li>
                </ul>
              </div>

              <div className="p-3 rounded-xl bg-[#24C789]/10 text-[#24C789] border border-[#24C789]/30 text-xs font-mono font-medium flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>// ALL P0, P1, P2 MVP REQUIREMENTS IMPLEMENTED & ACTIVE</span>
              </div>
            </div>

            <div className="mt-5 flex justify-end">
              <button
                onClick={() => setShowPrdHelper(false)}
                className="px-5 py-2.5 rounded-xl bg-[#FF6D5A] hover:bg-[#ff5640] text-white text-xs font-mono font-bold shadow-md shadow-[#FF6D5A]/25 cursor-pointer"
              >
                CLOSE & RESUME EXECUTION
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
