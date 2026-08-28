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
  Cpu,
  Radio,
  Download,
  Shield,
  Activity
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

  const ambientSoundOptions: { id: AmbientSoundType; label: string; icon: string; freq: string }[] = [
    { id: 'none', label: t.ambientNone, icon: '🔇', freq: 'OFFLINE' },
    { id: 'whitenoise', label: t.ambientWhitenoise, icon: '📻', freq: '432 Hz' },
    { id: 'rain', label: t.ambientRain, icon: '🌧️', freq: 'SYNTH_RAIN' },
    { id: 'cafe', label: t.ambientCafe, icon: '☕', freq: 'CYBER_HUB' },
    { id: 'forest', label: t.ambientForest, icon: '🌲', freq: 'BIO_DOME' },
    { id: 'waves', label: t.ambientWaves, icon: '🌊', freq: 'PULSE_FLUX' },
  ];

  return (
    <header className="w-full border-b border-[#13274f] bg-[#02050c]/90 backdrop-blur-xl sticky top-0 z-30 transition-colors shadow-[0_4px_25px_rgba(0,0,0,0.8)]">
      {/* Top Telemetry Diagnostic Line */}
      <div className="w-full bg-[#050a16] border-b border-[#13274f]/80 px-4 py-0.5 flex items-center justify-between text-[9px] font-techmono text-[#00f0ff]/70 tracking-widest uppercase">
        <div className="flex items-center gap-3">
          <span className="flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-[#00ff88] animate-ping" />
            <span>[ NEURAL_LINK: SYNCHRONIZED ]</span>
          </span>
          <span className="hidden sm:inline text-slate-500">|</span>
          <span className="hidden sm:inline text-slate-400">SYS.CORE // MATRIX_ENGINE_v2.6</span>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-[#00f0ff] animate-glitch">STATUS: NOMINAL</span>
          <span className="hidden sm:inline text-[#d946ef]">[ LATENCY: 0.2ms ]</span>
          <span className="hidden md:inline px-1.5 py-0.2 border border-[#00f0ff]/40 text-[8px] text-[#00f0ff]">
            GLITCH_MATRIX: ACTIVE
          </span>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-2">
        {/* Brand with Sci-Fi HUD Shield & Orbitron Typography */}
        <div className="flex items-center gap-3">
          <button 
            onClick={() => setActiveTab('timer')}
            className="flex items-center gap-3 group text-left cursor-pointer focus:outline-none"
            id="nav-brand-btn"
          >
            {/* Holographic HUD Mark */}
            <div className="relative w-10 h-10 bg-[#050a16] border border-[#00f0ff]/60 flex items-center justify-center font-bold hud-chamfer-btn shadow-[0_0_15px_rgba(0,240,255,0.3)] group-hover:shadow-[0_0_25px_rgba(0,240,255,0.6)] group-hover:border-[#00f0ff] transition-all cyber-glitch-hover">
              <Cpu className="w-5 h-5 text-[#00f0ff] animate-pulse" />
              {/* Corner Notches */}
              <span className="absolute top-0 left-0 w-1.5 h-1.5 bg-[#00f0ff]" />
              <span className="absolute bottom-0 right-0 w-1.5 h-1.5 bg-[#00ff88]" />
            </div>

            <div>
              <div className="flex items-center gap-2">
                <span 
                  className="font-orbitron font-extrabold text-lg tracking-wider text-white flex items-center gap-1 text-glow-cyan cyber-glitch-text cyber-glitch-hover"
                  data-text="PODOMORO"
                >
                  <span>PODOMORO</span>
                </span>
                <span className="text-[9px] tracking-widest uppercase font-techmono font-bold px-1.5 py-0.5 bg-[#00f0ff]/10 text-[#00f0ff] border border-[#00f0ff]/40 animate-glitch-fast">
                  MATRIX
                </span>
              </div>
              <p className="text-[10px] font-techmono text-[#00ff88] hidden sm:block leading-none tracking-wider">
                // NEURAL FOCUS PROTOCOL
              </p>
            </div>
          </button>
        </div>

        {/* Navigation Tabs - Sci-Fi HUD Command Deck */}
        <nav className="flex items-center gap-1 bg-[#050a16] p-1 border border-[#13274f] hud-chamfer">
          <button
            id="tab-timer-btn"
            onClick={() => setActiveTab('timer')}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 text-xs sm:text-sm font-chakra font-bold tracking-wide transition-all cursor-pointer hud-chamfer-btn cyber-glitch-hover ${
              activeTab === 'timer'
                ? 'bg-[#00f0ff] text-[#02050c] shadow-[0_0_15px_rgba(0,240,255,0.5)]'
                : 'text-slate-400 hover:text-[#00f0ff] hover:bg-[#00f0ff]/10'
            }`}
          >
            <Timer className="w-3.5 h-3.5" />
            <span>TIMER</span>
          </button>

          <button
            id="tab-tasks-btn"
            onClick={() => setActiveTab('tasks')}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 text-xs sm:text-sm font-chakra font-bold tracking-wide transition-all cursor-pointer hud-chamfer-btn cyber-glitch-hover ${
              activeTab === 'tasks'
                ? 'bg-[#00ff88] text-[#02050c] shadow-[0_0_15px_rgba(0,255,136,0.5)]'
                : 'text-slate-400 hover:text-[#00ff88] hover:bg-[#00ff88]/10'
            }`}
          >
            <CheckSquare className="w-3.5 h-3.5" />
            <span>{language === 'id' ? 'TUGAS' : 'TASKS'}</span>
          </button>

          <button
            id="tab-analytics-btn"
            onClick={() => setActiveTab('analytics')}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 text-xs sm:text-sm font-chakra font-bold tracking-wide transition-all cursor-pointer hud-chamfer-btn cyber-glitch-hover ${
              activeTab === 'analytics'
                ? 'bg-[#d946ef] text-[#02050c] shadow-[0_0_15px_rgba(217,70,239,0.5)]'
                : 'text-slate-400 hover:text-[#d946ef] hover:bg-[#d946ef]/10'
            }`}
          >
            <BarChart3 className="w-3.5 h-3.5" />
            <span>{language === 'id' ? 'METRIK' : 'METRICS'}</span>
          </button>
        </nav>

        {/* Quick Stats & Controls */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          {/* Daily Streak & Count Telemetry */}
          <div className="hidden md:flex items-center gap-2 pr-2 border-r border-[#13274f]">
            <div 
              className="flex items-center gap-1.5 px-2.5 py-1 bg-[#050a16] text-[#00ff88] text-xs font-techmono font-bold border border-[#00ff88]/40 shadow-[0_0_10px_rgba(0,255,136,0.15)]"
              title={`${streak} ${t.streak}`}
            >
              <Flame className="w-3.5 h-3.5 text-[#00ff88] fill-[#00ff88]" />
              <span>{streak}d STREAK</span>
            </div>

            <div 
              className="flex items-center gap-1.5 px-2.5 py-1 bg-[#050a16] text-[#00f0ff] text-xs font-techmono font-bold border border-[#00f0ff]/40 shadow-[0_0_10px_rgba(0,240,255,0.15)]"
              title={`${completedPomodorosToday} ${t.todayFocus}`}
            >
              <Activity className="w-3 h-3 text-[#00f0ff] animate-pulse" />
              <span>{completedPomodorosToday} CYCLES</span>
            </div>
          </div>

          {/* Ambient Sound Matrix Popover Toggle */}
          <div className="relative">
            <button
              id="ambient-sound-toggle-btn"
              onClick={() => setShowAmbientMenu(!showAmbientMenu)}
              className={`p-2 text-xs font-chakra font-semibold border transition-all cursor-pointer flex items-center gap-1.5 hud-chamfer-btn ${
                ambientSound !== 'none'
                  ? 'bg-[#00ff88]/20 text-[#00ff88] border-[#00ff88] shadow-[0_0_15px_rgba(0,255,136,0.3)]'
                  : 'bg-[#050a16] text-slate-300 border-[#13274f] hover:border-[#00f0ff] hover:text-[#00f0ff]'
              }`}
              title={t.ambientSound}
            >
              {ambientSound !== 'none' ? <Volume2 className="w-4 h-4 text-[#00ff88] animate-pulse" /> : <Music2 className="w-4 h-4" />}
              <span className="hidden lg:inline text-xs font-techmono">
                {ambientSound === 'none' ? 'AUDIO' : ambientSoundOptions.find(o => o.id === ambientSound)?.label.split(' ')[0]}
              </span>
            </button>

            {showAmbientMenu && (
              <>
                <div 
                  className="fixed inset-0 z-40" 
                  onClick={() => setShowAmbientMenu(false)}
                />
                <div className="absolute right-0 mt-2 w-72 p-3.5 bg-[#050a16] rounded-none shadow-[0_0_35px_rgba(0,240,255,0.25)] border-2 border-[#00f0ff]/60 z-50 animate-in fade-in zoom-in-95 hud-card">
                  <div className="flex items-center justify-between pb-2 mb-2 border-b border-[#13274f]">
                    <span className="text-xs font-bold font-orbitron uppercase tracking-wider text-[#00f0ff] flex items-center gap-1.5">
                      <Music2 className="w-3.5 h-3.5 text-[#00f0ff]" />
                      NEURAL AUDIO SYNTH
                    </span>
                    {ambientSound !== 'none' && (
                      <button
                        onClick={() => handleAmbientChange('none')}
                        className="text-[10px] text-[#ff2a5f] hover:underline flex items-center gap-1 font-techmono font-bold"
                      >
                        <VolumeX className="w-3 h-3" />
                        TERMINATE
                      </button>
                    )}
                  </div>

                  <div className="space-y-1.5">
                    {ambientSoundOptions.map((opt) => (
                      <button
                        key={opt.id}
                        onClick={() => handleAmbientChange(opt.id)}
                        className={`w-full flex items-center justify-between px-3 py-2 text-xs font-chakra transition-colors cursor-pointer border ${
                          ambientSound === opt.id
                            ? 'bg-[#00f0ff]/15 text-[#00f0ff] font-bold border-[#00f0ff] shadow-[0_0_10px_rgba(0,240,255,0.25)]'
                            : 'text-slate-300 border-[#13274f]/60 hover:bg-[#13274f]/40 hover:text-white'
                        }`}
                      >
                        <span className="flex items-center gap-2">
                          <span>{opt.icon}</span>
                          <span>{opt.label}</span>
                        </span>
                        <span className="text-[10px] font-techmono text-slate-400">
                          {opt.freq}
                        </span>
                      </button>
                    ))}
                  </div>

                  {ambientSound !== 'none' && (
                    <div className="mt-3 pt-2.5 border-t border-[#13274f]">
                      <div className="flex justify-between text-[10px] font-techmono text-[#00f0ff] mb-1">
                        <span>SYNTH GAIN AMPLITUDE</span>
                        <span>{Math.round(ambientVolume * 100)}%</span>
                      </div>
                      <input
                        type="range"
                        min="0.05"
                        max="1"
                        step="0.05"
                        value={ambientVolume}
                        onChange={(e) => handleVolumeChange(parseFloat(e.target.value))}
                        className="w-full h-1.5 bg-[#13274f] rounded-none appearance-none cursor-pointer accent-[#00f0ff]"
                      />
                    </div>
                  )}
                </div>
              </>
            )}
          </div>

          {/* Zen Matrix Fullscreen Mode */}
          <button
            id="zen-mode-btn"
            onClick={onEnterZenMode}
            className="p-2 bg-[#050a16] text-slate-300 border border-[#13274f] hover:border-[#00f0ff] hover:text-[#00f0ff] transition-colors cursor-pointer hud-chamfer-btn shadow-[0_0_10px_rgba(0,0,0,0.5)]"
            title="Neural Zen Void Matrix"
          >
            <Maximize2 className="w-4 h-4" />
          </button>

          {/* Dark Mode Toggle */}
          <button
            id="dark-mode-toggle-btn"
            onClick={() => setDarkMode(!darkMode)}
            className="p-2 bg-[#050a16] text-slate-300 border border-[#13274f] hover:border-[#00f0ff] hover:text-[#00f0ff] transition-colors cursor-pointer hud-chamfer-btn"
            title={t.darkMode}
          >
            {darkMode ? <Sun className="w-4 h-4 text-[#ffaa00]" /> : <Moon className="w-4 h-4 text-[#00f0ff]" />}
          </button>

          {/* Language Switch */}
          <button
            id="lang-toggle-btn"
            onClick={() => setLanguage(language === 'id' ? 'en' : 'id')}
            className="px-2.5 py-1.5 bg-[#050a16] text-slate-300 border border-[#13274f] hover:border-[#00f0ff] hover:text-[#00f0ff] transition-colors text-xs font-techmono font-bold flex items-center gap-1 cursor-pointer hud-chamfer-btn"
            title={t.language}
          >
            <Globe className="w-3.5 h-3.5 text-[#00f0ff]" />
            <span>{language.toUpperCase()}</span>
          </button>

          {/* Install App Button if not standalone */}
          {!isInstalled && (
            <button
              id="install-pwa-btn"
              onClick={handleInstallClick}
              className={`p-2 border transition-all cursor-pointer flex items-center gap-1.5 hud-chamfer-btn ${
                isInstallable
                  ? 'bg-[#00f0ff]/20 text-[#00f0ff] border-[#00f0ff] shadow-[0_0_15px_rgba(0,240,255,0.4)] font-bold animate-pulse'
                  : 'bg-[#050a16] text-slate-300 border-[#13274f] hover:border-[#00f0ff] hover:text-[#00f0ff]'
              }`}
              title={language === 'id' ? 'Pasang / Deploy ke Cyberdeck' : 'Deploy to Device Cyberdeck'}
            >
              <Download className="w-4 h-4 text-[#00f0ff]" />
              <span className="hidden xl:inline text-xs font-techmono font-bold">
                DEPLOY
              </span>
            </button>
          )}

          {/* Settings Modal Button */}
          <button
            id="settings-btn"
            onClick={onOpenSettings}
            className="p-2 bg-[#050a16] text-slate-300 border border-[#13274f] hover:border-[#00f0ff] hover:text-[#00f0ff] transition-colors cursor-pointer hud-chamfer-btn"
            title={t.settings}
          >
            <Settings className="w-4 h-4" />
          </button>
        </div>
      </div>
    </header>
  );
};

