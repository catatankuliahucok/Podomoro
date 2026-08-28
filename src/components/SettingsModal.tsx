import React, { useState, useEffect } from 'react';
import { 
  X, 
  Settings, 
  Volume2, 
  Palette, 
  Globe, 
  Play, 
  Check,
  Bell,
  Moon,
  Sparkles,
  Sliders,
  Radio,
  SlidersHorizontal,
  Smartphone,
  Download,
  Wifi,
  WifiOff,
  CheckCircle2,
  Terminal,
  Cpu,
  Zap
} from 'lucide-react';
import { 
  AlarmSoundType, 
  AmbientSoundType, 
  ColorTheme, 
  Language, 
  TimerSettings 
} from '../types';
import { translations } from '../utils/translations';
import { soundService } from '../services/soundService';
import { pwaService } from '../services/pwaService';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  settings: TimerSettings;
  onSaveSettings: (newSettings: TimerSettings) => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
  settings,
  onSaveSettings,
}) => {
  const [isOnline, setIsOnline] = useState<boolean>(pwaService.isOnline());
  const [isInstalled, setIsInstalled] = useState<boolean>(pwaService.isInstalled());
  const [canInstall, setCanInstall] = useState<boolean>(pwaService.isInstallPromptAvailable());

  useEffect(() => {
    const unsub = pwaService.subscribe(() => {
      setIsOnline(pwaService.isOnline());
      setIsInstalled(pwaService.isInstalled());
      setCanInstall(pwaService.isInstallPromptAvailable());
    });
    return () => unsub();
  }, []);

  if (!isOpen) return null;

  const t = translations[settings.language];

  const updateSetting = <K extends keyof TimerSettings>(key: K, value: TimerSettings[K]) => {
    const updated = { ...settings, [key]: value };
    onSaveSettings(updated);

    if (key === 'ambientSound' || key === 'ambientVolume') {
      soundService.setAmbientSound(updated.ambientSound, updated.ambientVolume);
    }
  };

  const handleTestAlarm = () => {
    soundService.playAlarm(settings.alarmSound, settings.alarmVolume);
  };

  const alarmOptions: { id: AlarmSoundType; label: string }[] = [
    { id: 'chime', label: 'Quantum Resonator (Harmonic)' },
    { id: 'bell', label: 'Tibetan Synth Bell' },
    { id: 'digital', label: 'Cyber Cybernetic Beep' },
    { id: 'gong', label: 'Deep Abyss Gong' },
    { id: 'zen', label: 'Neural Matrix Pulse' },
  ];

  const ambientOptions: { id: AmbientSoundType; label: string; icon: string }[] = [
    { id: 'none', label: 'MUTED', icon: '🔇' },
    { id: 'whitenoise', label: 'COSMIC STATIC', icon: '📻' },
    { id: 'rain', label: 'NEON RAIN', icon: '🌧️' },
    { id: 'cafe', label: 'CYBER CAFE', icon: '☕' },
    { id: 'forest', label: 'SYNTH BIOSWAMP', icon: '🌲' },
    { id: 'waves', label: 'ETHER WAVES', icon: '🌊' },
  ];

  const themeOptions: { id: ColorTheme; label: string; color: string }[] = [
    { id: 'cyberpunk', label: 'Cyber Abyss (Cyan)', color: 'bg-[#00f0ff]' },
    { id: 'synapse', label: 'Emerald Synapse (Green)', color: 'bg-[#00ff88]' },
    { id: 'fuchsia', label: 'Fuchsia Pulse (Magenta)', color: 'bg-[#d946ef]' },
    { id: 'amber', label: 'Amber Overload (Orange)', color: 'bg-[#ffaa00]' },
    { id: 'tomato', label: 'Crimson Plasma', color: 'bg-[#ff4b4b]' },
    { id: 'ocean', label: 'Deep Matrix Blue', color: 'bg-[#00b4d8]' },
    { id: 'minimal', label: 'Stealth Monochrome', color: 'bg-slate-400' },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
      <div 
        className="fixed inset-0"
        onClick={onClose}
      />
      <div className="relative w-full max-w-xl bg-[#050a16] shadow-[0_0_50px_rgba(0,240,255,0.25)] border-2 border-[#00f0ff] max-h-[90vh] flex flex-col overflow-hidden z-10 hud-card animate-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#13274f] shrink-0 bg-[#02050c]">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-[#00f0ff]/10 text-[#00f0ff] border border-[#00f0ff]/30">
              <SlidersHorizontal className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="font-orbitron font-extrabold text-base sm:text-lg text-white text-glow-cyan">
                  {settings.language === 'id' ? 'KONFIGURASI SISTEM HUD' : 'HUD SYSTEM CONFIG'}
                </h2>
                <span className="px-2 py-0.5 text-[9px] font-techmono font-bold bg-[#00f0ff]/15 text-[#00f0ff] border border-[#00f0ff]/40">
                  SYS_PARAM
                </span>
              </div>
              <p className="text-xs font-techmono text-slate-400">
                // NEURAL ENGINE PARAMETERS & SYNAPSE CHRONOMETRY
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-[#ff2a5f] hover:bg-[#ff2a5f]/10 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="p-6 space-y-6 overflow-y-auto custom-scrollbar">
          {/* Section 1: Timer Durations */}
          <div>
            <h3 className="text-xs font-orbitron font-bold uppercase tracking-wider text-[#00f0ff] mb-3 flex items-center gap-2">
              <Terminal className="w-4 h-4 text-[#00f0ff]" />
              <span>[ 01_SYNAPSE_CHRONO_DURATIONS ]</span>
            </h3>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div>
                <label className="block text-[10px] font-techmono font-bold uppercase text-slate-300 mb-1">
                  FOCUS (MIN)
                </label>
                <input
                  type="number"
                  min={1}
                  max={90}
                  value={settings.pomodoroTime}
                  onChange={(e) => updateSetting('pomodoroTime', Math.max(1, parseInt(e.target.value, 10) || 1))}
                  className="w-full px-3 py-2 bg-[#02050c] border border-[#13274f] text-sm font-techmono font-bold text-[#00f0ff] focus:border-[#00f0ff] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[10px] font-techmono font-bold uppercase text-slate-300 mb-1">
                  RECHARGE (MIN)
                </label>
                <input
                  type="number"
                  min={1}
                  max={30}
                  value={settings.shortBreakTime}
                  onChange={(e) => updateSetting('shortBreakTime', Math.max(1, parseInt(e.target.value, 10) || 1))}
                  className="w-full px-3 py-2 bg-[#02050c] border border-[#13274f] text-sm font-techmono font-bold text-[#00ff88] focus:border-[#00ff88] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[10px] font-techmono font-bold uppercase text-slate-300 mb-1">
                  DEEP SLEEP (MIN)
                </label>
                <input
                  type="number"
                  min={1}
                  max={60}
                  value={settings.longBreakTime}
                  onChange={(e) => updateSetting('longBreakTime', Math.max(1, parseInt(e.target.value, 10) || 1))}
                  className="w-full px-3 py-2 bg-[#02050c] border border-[#13274f] text-sm font-techmono font-bold text-[#d946ef] focus:border-[#d946ef] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[10px] font-techmono font-bold uppercase text-slate-300 mb-1">
                  CYCLE CADENCE
                </label>
                <input
                  type="number"
                  min={2}
                  max={10}
                  value={settings.longBreakInterval}
                  onChange={(e) => updateSetting('longBreakInterval', Math.max(2, parseInt(e.target.value, 10) || 4))}
                  className="w-full px-3 py-2 bg-[#02050c] border border-[#13274f] text-sm font-techmono font-bold text-white focus:border-[#00f0ff] focus:outline-none"
                />
              </div>
            </div>

            {/* Auto Start Toggles */}
            <div className="mt-3.5 space-y-2">
              <label className="flex items-center justify-between p-3 bg-[#02050c] border border-[#13274f] cursor-pointer hover:border-[#00f0ff]/40">
                <span className="text-xs font-techmono font-bold text-slate-300">
                  // AUTO_ACTUATE_RECHARGE_CYCLES
                </span>
                <input
                  type="checkbox"
                  checked={settings.autoStartBreaks}
                  onChange={(e) => updateSetting('autoStartBreaks', e.target.checked)}
                  className="w-4 h-4 accent-[#00f0ff] cursor-pointer"
                />
              </label>

              <label className="flex items-center justify-between p-3 bg-[#02050c] border border-[#13274f] cursor-pointer hover:border-[#00f0ff]/40">
                <span className="text-xs font-techmono font-bold text-slate-300">
                  // AUTO_ENGAGE_NEURAL_FOCUS
                </span>
                <input
                  type="checkbox"
                  checked={settings.autoStartPomodoros}
                  onChange={(e) => updateSetting('autoStartPomodoros', e.target.checked)}
                  className="w-4 h-4 accent-[#00f0ff] cursor-pointer"
                />
              </label>
            </div>
          </div>

          {/* Section 2: Audio & Alarm */}
          <div>
            <h3 className="text-xs font-orbitron font-bold uppercase tracking-wider text-[#00f0ff] mb-3 flex items-center gap-2">
              <Volume2 className="w-4 h-4 text-[#00f0ff]" />
              <span>[ 02_SONIC_HARMONICS_&_SYNTH ]</span>
            </h3>

            {/* Alarm Sound Picker */}
            <div className="space-y-2 mb-4">
              <div className="flex items-center justify-between">
                <label className="text-xs font-techmono font-bold uppercase text-slate-300">
                  NOTIFICATION SYNTHESIS FREQUENCY
                </label>
                <button
                  type="button"
                  onClick={handleTestAlarm}
                  className="text-xs font-techmono font-bold text-[#00f0ff] hover:underline flex items-center gap-1 cursor-pointer"
                >
                  <Play className="w-3 h-3 fill-current" />
                  <span>TEST WAVEFORM</span>
                </button>
              </div>

              <select
                value={settings.alarmSound}
                onChange={(e) => updateSetting('alarmSound', e.target.value as AlarmSoundType)}
                className="w-full px-3.5 py-2.5 bg-[#02050c] border border-[#13274f] text-xs font-techmono font-bold text-[#00f0ff] focus:border-[#00f0ff] focus:outline-none"
              >
                {alarmOptions.map((opt) => (
                  <option key={opt.id} value={opt.id}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Alarm Volume */}
            <div className="mb-4">
              <div className="flex justify-between text-xs font-techmono text-slate-400 mb-1">
                <span>GAIN LEVEL</span>
                <span className="font-bold text-[#00f0ff]">{Math.round(settings.alarmVolume * 100)}%</span>
              </div>
              <input
                type="range"
                min="0.1"
                max="1"
                step="0.05"
                value={settings.alarmVolume}
                onChange={(e) => updateSetting('alarmVolume', parseFloat(e.target.value))}
                className="w-full h-2 bg-[#02050c] rounded-none appearance-none cursor-pointer accent-[#00f0ff] border border-[#13274f]"
              />
            </div>

            {/* Ambient Sound Selection */}
            <div className="space-y-2">
              <label className="text-xs font-techmono font-bold uppercase text-slate-300 block">
                AMBIENT ISOCHRONIC GENERATOR
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {ambientOptions.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => updateSetting('ambientSound', opt.id)}
                    className={`flex items-center gap-2 p-2.5 border text-xs font-techmono font-bold transition-all cursor-pointer hud-chamfer-btn ${
                      settings.ambientSound === opt.id
                        ? 'bg-[#00f0ff] text-[#02050c] border-[#00f0ff] shadow-[0_0_12px_rgba(0,240,255,0.4)]'
                        : 'bg-[#02050c] text-slate-400 border-[#13274f] hover:border-[#00f0ff]/40 hover:text-white'
                    }`}
                  >
                    <span className="text-sm">{opt.icon}</span>
                    <span className="truncate">{opt.label}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Section 3: Theme & Appearance */}
          <div>
            <h3 className="text-xs font-orbitron font-bold uppercase tracking-wider text-[#00f0ff] mb-3 flex items-center gap-2">
              <Palette className="w-4 h-4 text-[#00f0ff]" />
              <span>[ 03_NEURAL_VISUAL_MATRIX ]</span>
            </h3>

            {/* Theme Colors */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 mb-4">
              {themeOptions.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => updateSetting('theme', opt.id)}
                  className={`flex items-center gap-2.5 p-2.5 border text-xs font-techmono font-bold transition-all cursor-pointer hud-chamfer-btn ${
                    settings.theme === opt.id
                      ? 'bg-[#00f0ff]/15 border-[#00f0ff] text-[#00f0ff] shadow-[0_0_10px_rgba(0,240,255,0.3)]'
                      : 'bg-[#02050c] border-[#13274f] text-slate-400 hover:text-white hover:border-[#00f0ff]/30'
                  }`}
                >
                  <span className={`w-3 h-3 ${opt.color} shrink-0 shadow-[0_0_5px_currentColor]`} />
                  <span className="truncate">{opt.label}</span>
                </button>
              ))}
            </div>

            {/* Language, Dark Mode & Glitch FX */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <label className="flex items-center justify-between p-3 bg-[#02050c] border border-[#13274f] cursor-pointer hover:border-[#00f0ff]/40">
                <span className="text-xs font-techmono font-bold text-slate-300 flex items-center gap-2">
                  <Moon className="w-4 h-4 text-[#00f0ff]" />
                  <span>DARK MATRIX</span>
                </span>
                <input
                  type="checkbox"
                  checked={settings.darkMode}
                  onChange={(e) => updateSetting('darkMode', e.target.checked)}
                  className="w-4 h-4 accent-[#00f0ff] cursor-pointer"
                />
              </label>

              <label className="flex items-center justify-between p-3 bg-[#02050c] border border-[#13274f] cursor-pointer hover:border-[#00f0ff]/40">
                <span className="text-xs font-techmono font-bold text-slate-300 flex items-center gap-2">
                  <Zap className="w-4 h-4 text-[#00ff88]" />
                  <span>GLITCH FX</span>
                </span>
                <input
                  type="checkbox"
                  checked={settings.glitchEffects ?? true}
                  onChange={(e) => updateSetting('glitchEffects', e.target.checked)}
                  className="w-4 h-4 accent-[#00ff88] cursor-pointer"
                />
              </label>

              <div className="p-3 bg-[#02050c] border border-[#13274f] flex items-center justify-between">
                <span className="text-xs font-techmono font-bold text-slate-300 flex items-center gap-2">
                  <Globe className="w-4 h-4 text-[#00f0ff]" />
                  <span>LANGUAGE</span>
                </span>
                <select
                  value={settings.language}
                  onChange={(e) => updateSetting('language', e.target.value as Language)}
                  className="text-xs font-techmono font-bold bg-[#050a16] border border-[#13274f] px-2 py-1 text-[#00f0ff] focus:outline-none focus:border-[#00f0ff]"
                >
                  <option value="id">Bahasa Indonesia</option>
                  <option value="en">English</option>
                </select>
              </div>
            </div>
          </div>

          {/* Section 4: PWA Installation & Offline Capabilities */}
          <div>
            <h3 className="text-xs font-orbitron font-bold uppercase tracking-wider text-[#00f0ff] mb-3 flex items-center gap-2">
              <Smartphone className="w-4 h-4 text-[#00f0ff]" />
              <span>[ 04_PWA_DEVICE_DEPLOYMENT_&_OFFLINE ]</span>
            </h3>

            <div className="p-4 bg-[#02050c] border border-[#13274f] space-y-3 hud-chamfer">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 bg-[#00f0ff]/10 text-[#00f0ff] border border-[#00f0ff]/30 flex items-center justify-center font-bold">
                    <Download className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-xs font-orbitron font-bold text-white">
                      OFFLINE CACHE & APPARATUS DEPLOYMENT
                    </h4>
                    <p className="text-[10px] text-slate-400 font-techmono">
                      Service Worker: ACTIVE • Cache Engine: v1.0.0
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <span className={`px-2 py-1 text-[10px] font-techmono font-bold flex items-center gap-1 border ${
                    isOnline 
                      ? 'bg-[#00ff88]/15 text-[#00ff88] border-[#00ff88]/40'
                      : 'bg-[#ffaa00]/15 text-[#ffaa00] border-[#ffaa00]/40'
                  }`}>
                    {isOnline ? <Wifi className="w-3 h-3" /> : <WifiOff className="w-3 h-3" />}
                    <span>{isOnline ? 'LINK_ONLINE' : 'AIR_GAPPED'}</span>
                  </span>

                  {isInstalled && (
                    <span className="px-2 py-1 bg-[#d946ef]/15 text-[#d946ef] border border-[#d946ef]/40 text-[10px] font-techmono font-bold flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3" />
                      <span>STANDALONE</span>
                    </span>
                  )}
                </div>
              </div>

              <div className="text-[11px] font-techmono text-slate-400 leading-relaxed space-y-1">
                <p>
                  • <strong>Air-Gapped Offline Mode:</strong> Chronometer, synth audio synthesizer, and task neural storage operate completely offline.
                </p>
                <p>
                  • <strong>Device Standalone:</strong> Install directly onto Home Screen / Taskbar for dedicated frame execution.
                </p>
              </div>

              {!isInstalled && (
                <div className="pt-2">
                  <button
                    type="button"
                    onClick={async () => {
                      if (canInstall) {
                        await pwaService.promptInstall();
                      } else {
                        alert(settings.language === 'id' ? 'Untuk menginstal pada desktop/Android: buka menu browser (titik tiga) lalu pilih "Install App / Pasang Aplikasi". Pada iOS Safari: pilih Share lalu "Add to Home Screen".' : 'To install: use your browser menu and choose "Install App", or on iOS Safari tap Share > "Add to Home Screen".');
                      }
                    }}
                    className="w-full sm:w-auto px-4 py-2 bg-[#00f0ff] hover:bg-[#4df5ff] text-[#02050c] text-xs font-orbitron font-bold shadow-[0_0_15px_rgba(0,240,255,0.4)] transition-all flex items-center justify-center gap-2 cursor-pointer hud-chamfer-btn"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>{canInstall ? 'INSTALL APPARATUS TO DEVICE' : 'PWA INSTALLATION INSTRUCTIONS'}</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 bg-[#02050c] border-t border-[#13274f] flex flex-col sm:flex-row items-center justify-between gap-3 shrink-0">
          <div className="text-[11px] text-slate-400 font-techmono text-center sm:text-left">
            <div className="text-[#00f0ff] font-bold">// CYBERPUNK HUD SCI-FI NEURAL MATRIX v2.6</div>
            <div className="text-[10px] text-slate-400 mt-0.5">
              Dibuat @2026: <span className="text-white font-bold">Ucok, S.Kom., MT</span> (email: emailsinaga@gmail.com)
            </div>
          </div>
          <button
            onClick={onClose}
            className="flex items-center gap-1.5 px-5 py-2 bg-[#00ff88] hover:bg-[#38ffa0] text-[#02050c] text-xs font-orbitron font-bold shadow-[0_0_15px_rgba(0,255,136,0.4)] transition-all active:scale-95 cursor-pointer w-full sm:w-auto justify-center hud-chamfer-btn"
          >
            <Check className="w-4 h-4" />
            <span>COMMIT & CLOSE</span>
          </button>
        </div>
      </div>
    </div>
  );
};


