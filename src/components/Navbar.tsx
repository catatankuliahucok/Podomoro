import React, { useState, useEffect } from 'react';
import { 
  Timer, 
  CheckSquare, 
  BarChart3, 
  Settings, 
  Maximize2, 
  Volume2, 
  VolumeX, 
  Sun, 
  Moon, 
  Globe, 
  Flame,
  Music2,
  Workflow,
  Radio,
  Download,
  Smartphone
} from 'lucide-react';
import { AmbientSoundType, ColorTheme, Language, TimerMode } from '../types';
import { translations } from '../utils/translations';
import { soundService } from '../services/soundService';
import { pwaService } from '../services/pwaService';

interface NavbarProps {
  activeTab: 'timer' | 'tasks' | 'analytics';
  setActiveTab: (tab: 'timer' | 'tasks' | 'analytics') => void;
  language: Language;
  setLanguage: (lang: Language) => void;
  darkMode: boolean;
  setDarkMode: (val: boolean) => void;
  currentMode: TimerMode;
  theme: ColorTheme;
  streak: number;
  completedPomodorosToday: number;
  ambientSound: AmbientSoundType;
  setAmbientSound: (type: AmbientSoundType) => void;
  ambientVolume: number;
  setAmbientVolume: (vol: number) => void;
  onOpenSettings: () => void;
  onEnterZenMode: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  language,
  setLanguage,
  darkMode,
  setDarkMode,
  streak,
  completedPomodorosToday,
  ambientSound,
  setAmbientSound,
  ambientVolume,
  setAmbientVolume,
  onOpenSettings,
  onEnterZenMode,
}) => {
  const t = translations[language];
  const [showAmbientMenu, setShowAmbientMenu] = useState(false);
  const [isInstallable, setIsInstallable] = useState(pwaService.isInstallPromptAvailable());
  const [isInstalled, setIsInstalled] = useState(pwaService.isInstalled());

  useEffect(() => {
    const unsub = pwaService.subscribe(() => {
      setIsInstallable(pwaService.isInstallPromptAvailable());
      setIsInstalled(pwaService.isInstalled());
    });
    return () => unsub();
  }, []);

  const handleInstallClick = async () => {
    if (pwaService.isInstallPromptAvailable()) {
      await pwaService.promptInstall();
    } else {
      onOpenSettings();
    }
  };

  const handleAmbientChange = (type: AmbientSoundType) => {
    setAmbientSound(type);
    soundService.setAmbientSound(type, ambientVolume);
  };

  const handleVolumeChange = (vol: number) => {
    setAmbientVolume(vol);
    soundService.updateAmbientVolume(vol);
  };

  const ambientSoundOptions: { id: AmbientSoundType; label: string; icon: string }[] = [
    { id: 'none', label: t.ambientNone, icon: '🔇' },
    { id: 'whitenoise', label: t.ambientWhitenoise, icon: '📻' },
    { id: 'rain', label: t.ambientRain, icon: '🌧️' },
    { id: 'cafe', label: t.ambientCafe, icon: '☕' },
    { id: 'forest', label: t.ambientForest, icon: '🌲' },
    { id: 'waves', label: t.ambientWaves, icon: '🌊' },
  ];

  return (
    <header className="w-full border-b border-slate-200/90 dark:border-[#242D45] bg-white/95 dark:bg-[#0E1322]/95 backdrop-blur-md sticky top-0 z-30 transition-colors shadow-xs">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-2">
        {/* Brand */}
        <div className="flex items-center gap-3">
          <button 
            onClick={() => setActiveTab('timer')}
            className="flex items-center gap-3 group text-left cursor-pointer focus:outline-none"
            id="nav-brand-btn"
          >
            {/* Node Icon Mark */}
            <div className="relative w-9 h-9 rounded-xl bg-gradient-to-br from-[#FF6D5A] via-[#FF5640] to-[#EA4B71] text-white flex items-center justify-center font-bold shadow-md shadow-[#FF6D5A]/25 group-hover:scale-105 transition-transform">
              <Workflow className="w-5 h-5 text-white" />
              {/* Connector Pin on node */}
              <span className="absolute -right-1 w-2 h-2 rounded-full bg-[#24C789] ring-2 ring-white dark:ring-[#0E1322] animate-pulse" />
            </div>

            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-black text-lg tracking-tight text-slate-900 dark:text-white flex items-center gap-1">
                  <span>Podomoro</span>
                  <span className="text-[#FF6D5A] text-xl leading-none">.</span>
                </span>
                <span className="text-[10px] tracking-wider uppercase font-mono font-bold px-1.5 py-0.5 rounded bg-[#FF6D5A]/10 dark:bg-[#FF6D5A]/20 text-[#FF6D5A] border border-[#FF6D5A]/25">
                  Flow
                </span>
              </div>
              <p className="text-[10px] font-mono text-slate-500 dark:text-slate-400 hidden sm:block leading-none tracking-tight">
                AUTOMATED FOCUS ENGINE
              </p>
            </div>
          </button>
        </div>

        {/* Navigation Tabs */}
        <nav className="flex items-center gap-1 bg-slate-100/90 dark:bg-[#141B2D] p-1 rounded-xl border border-slate-200 dark:border-[#283248]">
          <button
            id="tab-timer-btn"
            onClick={() => setActiveTab('timer')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
              activeTab === 'timer'
                ? 'bg-white dark:bg-[#1F2942] text-slate-900 dark:text-white shadow-sm ring-1 ring-black/5 dark:ring-white/10 text-[#FF6D5A] dark:text-[#ff8a7a]'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Timer className={`w-3.5 h-3.5 ${activeTab === 'timer' ? 'text-[#FF6D5A]' : ''}`} />
            <span>Timer</span>
          </button>

          <button
            id="tab-tasks-btn"
            onClick={() => setActiveTab('tasks')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
              activeTab === 'tasks'
                ? 'bg-white dark:bg-[#1F2942] text-slate-900 dark:text-white shadow-sm ring-1 ring-black/5 dark:ring-white/10 text-[#FF6D5A] dark:text-[#ff8a7a]'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <CheckSquare className={`w-3.5 h-3.5 ${activeTab === 'tasks' ? 'text-[#FF6D5A]' : ''}`} />
            <span>{language === 'id' ? 'Tugas' : 'Tasks'}</span>
          </button>

          <button
            id="tab-analytics-btn"
            onClick={() => setActiveTab('analytics')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
              activeTab === 'analytics'
                ? 'bg-white dark:bg-[#1F2942] text-slate-900 dark:text-white shadow-sm ring-1 ring-black/5 dark:ring-white/10 text-[#FF6D5A] dark:text-[#ff8a7a]'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <BarChart3 className={`w-3.5 h-3.5 ${activeTab === 'analytics' ? 'text-[#FF6D5A]' : ''}`} />
            <span>{language === 'id' ? 'Metrik' : 'Metrics'}</span>
          </button>
        </nav>

        {/* Quick Stats & Controls */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          {/* Daily Streak & Count */}
          <div className="hidden md:flex items-center gap-2 pr-2 border-r border-slate-200 dark:border-[#283248]">
            <div 
              className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-500/10 dark:bg-amber-500/15 text-amber-600 dark:text-amber-400 text-xs font-mono font-bold border border-amber-500/30"
              title={`${streak} ${t.streak}`}
            >
              <Flame className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
              <span>{streak}d STREAK</span>
            </div>

            <div 
              className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#FF6D5A]/10 dark:bg-[#FF6D5A]/15 text-[#FF6D5A] dark:text-[#ff8a7a] text-xs font-mono font-bold border border-[#FF6D5A]/30"
              title={`${completedPomodorosToday} ${t.todayFocus}`}
            >
              <Radio className="w-3 h-3 text-[#FF6D5A] animate-pulse" />
              <span>{completedPomodorosToday} SESSIONS</span>
            </div>
          </div>

          {/* Ambient Sound Popover Toggle */}
          <div className="relative">
            <button
              id="ambient-sound-toggle-btn"
              onClick={() => setShowAmbientMenu(!showAmbientMenu)}
              className={`p-2 rounded-xl text-xs font-medium border flex items-center gap-1.5 transition-all cursor-pointer ${
                ambientSound !== 'none'
                  ? 'bg-[#24C789]/15 text-[#1fa975] dark:text-[#45dfa4] border-[#24C789]/40 ring-2 ring-[#24C789]/20'
                  : 'bg-slate-100 dark:bg-[#141B2D] text-slate-600 dark:text-slate-300 border-slate-200 dark:border-[#283248] hover:bg-slate-200 dark:hover:bg-[#1F2942]'
              }`}
              title={t.ambientSound}
            >
              {ambientSound !== 'none' ? <Volume2 className="w-4 h-4 text-[#24C789] animate-pulse" /> : <Music2 className="w-4 h-4" />}
              <span className="hidden lg:inline text-xs font-mono">
                {ambientSound === 'none' ? 'Audio' : ambientSoundOptions.find(o => o.id === ambientSound)?.label.split(' ')[0]}
              </span>
            </button>

            {showAmbientMenu && (
              <>
                <div 
                  className="fixed inset-0 z-40" 
                  onClick={() => setShowAmbientMenu(false)}
                />
                <div className="absolute right-0 mt-2 w-64 p-3 bg-white dark:bg-[#141B2D] rounded-2xl shadow-2xl border border-slate-200 dark:border-[#283248] z-50 animate-in fade-in zoom-in-95">
                  <div className="flex items-center justify-between pb-2 mb-2 border-b border-slate-100 dark:border-[#283248]">
                    <span className="text-xs font-bold font-mono uppercase tracking-wider text-slate-900 dark:text-white flex items-center gap-1.5">
                      <Music2 className="w-3.5 h-3.5 text-[#FF6D5A]" />
                      {t.ambientSound}
                    </span>
                    {ambientSound !== 'none' && (
                      <button
                        onClick={() => handleAmbientChange('none')}
                        className="text-[11px] text-[#FF6D5A] hover:underline flex items-center gap-1 font-semibold"
                      >
                        <VolumeX className="w-3 h-3" />
                        {t.ambientNone}
                      </button>
                    )}
                  </div>

                  <div className="space-y-1">
                    {ambientSoundOptions.map((opt) => (
                      <button
                        key={opt.id}
                        onClick={() => handleAmbientChange(opt.id)}
                        className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                          ambientSound === opt.id
                            ? 'bg-[#FF6D5A]/15 text-[#FF6D5A] font-bold border border-[#FF6D5A]/30'
                            : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#1F2942]'
                        }`}
                      >
                        <span className="flex items-center gap-2">
                          <span>{opt.icon}</span>
                          <span>{opt.label}</span>
                        </span>
                        {ambientSound === opt.id && <span className="w-2 h-2 rounded-full bg-[#FF6D5A]" />}
                      </button>
                    ))}
                  </div>

                  {ambientSound !== 'none' && (
                    <div className="mt-3 pt-2.5 border-t border-slate-100 dark:border-[#283248]">
                      <div className="flex justify-between text-[11px] font-mono text-slate-500 dark:text-slate-400 mb-1">
                        <span>VOLUME</span>
                        <span>{Math.round(ambientVolume * 100)}%</span>
                      </div>
                      <input
                        type="range"
                        min="0.05"
                        max="1"
                        step="0.05"
                        value={ambientVolume}
                        onChange={(e) => handleVolumeChange(parseFloat(e.target.value))}
                        className="w-full h-1.5 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-[#FF6D5A]"
                      />
                    </div>
                  )}
                </div>
              </>
            )}
          </div>

          {/* Zen Fullscreen Mode */}
          <button
            id="zen-mode-btn"
            onClick={onEnterZenMode}
            className="p-2 rounded-xl bg-slate-100 dark:bg-[#141B2D] text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-[#283248] hover:bg-slate-200 dark:hover:bg-[#1F2942] transition-colors cursor-pointer"
            title={t.zenMode}
          >
            <Maximize2 className="w-4 h-4" />
          </button>

          {/* Dark Mode Toggle */}
          <button
            id="dark-mode-toggle-btn"
            onClick={() => setDarkMode(!darkMode)}
            className="p-2 rounded-xl bg-slate-100 dark:bg-[#141B2D] text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-400/20 hover:bg-slate-200 dark:hover:bg-[#1F2942] transition-colors cursor-pointer"
            title={t.darkMode}
          >
            {darkMode ? <Sun className="w-4 h-4 text-[#FFB703]" /> : <Moon className="w-4 h-4 text-slate-600" />}
          </button>

          {/* Language Switch */}
          <button
            id="lang-toggle-btn"
            onClick={() => setLanguage(language === 'id' ? 'en' : 'id')}
            className="px-2.5 py-1.5 rounded-xl bg-slate-100 dark:bg-[#141B2D] text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-[#283248] hover:bg-slate-200 dark:hover:bg-[#1F2942] transition-colors text-xs font-mono font-bold flex items-center gap-1 cursor-pointer"
            title={t.language}
          >
            <Globe className="w-3.5 h-3.5 text-[#FF6D5A]" />
            <span>{language.toUpperCase()}</span>
          </button>

          {/* Install App Button if not standalone */}
          {!isInstalled && (
            <button
              id="install-pwa-btn"
              onClick={handleInstallClick}
              className={`p-2 rounded-xl border transition-all cursor-pointer flex items-center gap-1.5 ${
                isInstallable
                  ? 'bg-[#FF6D5A]/15 text-[#FF6D5A] border-[#FF6D5A]/40 hover:bg-[#FF6D5A]/25 ring-2 ring-[#FF6D5A]/20 font-bold'
                  : 'bg-slate-100 dark:bg-[#141B2D] text-slate-600 dark:text-slate-300 border-slate-200 dark:border-[#283248] hover:bg-slate-200 dark:hover:bg-[#1F2942]'
              }`}
              title={language === 'id' ? 'Pasang / Install Aplikasi di Perangkat' : 'Install App to Device'}
            >
              <Download className={`w-4 h-4 ${isInstallable ? 'text-[#FF6D5A] animate-bounce' : ''}`} />
              <span className="hidden xl:inline text-xs font-mono font-bold">
                {language === 'id' ? 'Install' : 'Install'}
              </span>
            </button>
          )}

          {/* Settings Modal Button */}
          <button
            id="settings-btn"
            onClick={onOpenSettings}
            className="p-2 rounded-xl bg-slate-100 dark:bg-[#141B2D] text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-[#283248] hover:bg-slate-200 dark:hover:bg-[#1F2942] transition-colors cursor-pointer"
            title={t.settings}
          >
            <Settings className="w-4 h-4" />
          </button>
        </div>
      </div>
    </header>
  );
};
