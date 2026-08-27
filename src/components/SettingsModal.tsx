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
  CheckCircle2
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
    { id: 'chime', label: 'Melodic Marimba (Default)' },
    { id: 'bell', label: 'Tibetan Singing Bell' },
    { id: 'digital', label: 'Modern Digital Beep' },
    { id: 'gong', label: 'Deep Zen Gong' },
    { id: 'zen', label: 'Soothing Harmonic Pulse' },
  ];

  const ambientOptions: { id: AmbientSoundType; label: string; icon: string }[] = [
    { id: 'none', label: t.ambientNone, icon: '🔇' },
    { id: 'whitenoise', label: t.ambientWhitenoise, icon: '📻' },
    { id: 'rain', label: t.ambientRain, icon: '🌧️' },
    { id: 'cafe', label: t.ambientCafe, icon: '☕' },
    { id: 'forest', label: t.ambientForest, icon: '🌲' },
    { id: 'waves', label: t.ambientWaves, icon: '🌊' },
  ];

  const themeOptions: { id: ColorTheme; label: string; color: string }[] = [
    { id: 'tomato', label: 'Coral', color: 'bg-[#FF6D5A]' },
    { id: 'forest', label: 'Automation Green', color: 'bg-[#24C789]' },
    { id: 'twilight', label: 'Workflow Purple', color: 'bg-[#7E5BEF]' },
    { id: 'ocean', label: 'Data Cyan', color: 'bg-[#00B4D8]' },
    { id: 'minimal', label: 'Monochrome', color: 'bg-slate-700' },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs animate-in fade-in duration-200">
      <div 
        className="fixed inset-0"
        onClick={onClose}
      />
      <div className="relative w-full max-w-lg bg-white dark:bg-[#141B2D] rounded-3xl shadow-2xl shadow-black/50 border border-slate-200 dark:border-[#283248] max-h-[90vh] flex flex-col overflow-hidden z-10 animate-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 dark:border-[#283248] shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-[#FF6D5A]/10 text-[#FF6D5A] border border-[#FF6D5A]/25">
              <SlidersHorizontal className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="font-black text-lg text-slate-900 dark:text-white">
                  {t.settings}
                </h2>
                <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-[#FF6D5A]/15 text-[#FF6D5A] border border-[#FF6D5A]/30">
                  PARAMS
                </span>
              </div>
              <p className="text-xs font-mono text-slate-500 dark:text-slate-400">
                // WORKFLOW ENGINE & ENVIRONMENT PREFERENCES
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-[#1F2942] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="p-6 space-y-6 overflow-y-auto custom-scrollbar">
          {/* Section 1: Timer Durations */}
          <div>
            <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-[#FF6D5A] mb-3 flex items-center gap-2">
              <span>⏱️</span>
              <span>{t.timerSettings}</span>
            </h3>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div>
                <label className="block text-[11px] font-mono font-bold uppercase text-slate-700 dark:text-slate-300 mb-1">
                  {t.pomodoro} (m)
                </label>
                <input
                  type="number"
                  min={1}
                  max={90}
                  value={settings.pomodoroTime}
                  onChange={(e) => updateSetting('pomodoroTime', Math.max(1, parseInt(e.target.value, 10) || 1))}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#0E1322] border border-slate-200 dark:border-[#283248] text-sm font-mono font-black text-slate-900 dark:text-white focus:ring-2 focus:ring-[#FF6D5A]/40"
                />
              </div>

              <div>
                <label className="block text-[11px] font-mono font-bold uppercase text-slate-700 dark:text-slate-300 mb-1">
                  Istirahat (m)
                </label>
                <input
                  type="number"
                  min={1}
                  max={30}
                  value={settings.shortBreakTime}
                  onChange={(e) => updateSetting('shortBreakTime', Math.max(1, parseInt(e.target.value, 10) || 1))}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#0E1322] border border-slate-200 dark:border-[#283248] text-sm font-mono font-black text-slate-900 dark:text-white focus:ring-2 focus:ring-[#FF6D5A]/40"
                />
              </div>

              <div>
                <label className="block text-[11px] font-mono font-bold uppercase text-slate-700 dark:text-slate-300 mb-1">
                  Istirahat Pjg (m)
                </label>
                <input
                  type="number"
                  min={1}
                  max={60}
                  value={settings.longBreakTime}
                  onChange={(e) => updateSetting('longBreakTime', Math.max(1, parseInt(e.target.value, 10) || 1))}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#0E1322] border border-slate-200 dark:border-[#283248] text-sm font-mono font-black text-slate-900 dark:text-white focus:ring-2 focus:ring-[#FF6D5A]/40"
                />
              </div>

              <div>
                <label className="block text-[11px] font-mono font-bold uppercase text-slate-700 dark:text-slate-300 mb-1">
                  Interval Sesi
                </label>
                <input
                  type="number"
                  min={2}
                  max={10}
                  value={settings.longBreakInterval}
                  onChange={(e) => updateSetting('longBreakInterval', Math.max(2, parseInt(e.target.value, 10) || 4))}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#0E1322] border border-slate-200 dark:border-[#283248] text-sm font-mono font-black text-slate-900 dark:text-white focus:ring-2 focus:ring-[#FF6D5A]/40"
                />
              </div>
            </div>

            {/* Auto Start Toggles */}
            <div className="mt-3.5 space-y-2">
              <label className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-[#0E1322] border border-slate-200/80 dark:border-[#283248] cursor-pointer">
                <span className="text-xs font-mono font-semibold text-slate-800 dark:text-slate-200">
                  {t.autoStartBreaks}
                </span>
                <input
                  type="checkbox"
                  checked={settings.autoStartBreaks}
                  onChange={(e) => updateSetting('autoStartBreaks', e.target.checked)}
                  className="w-4 h-4 rounded text-[#FF6D5A] accent-[#FF6D5A] cursor-pointer"
                />
              </label>

              <label className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-[#0E1322] border border-slate-200/80 dark:border-[#283248] cursor-pointer">
                <span className="text-xs font-mono font-semibold text-slate-800 dark:text-slate-200">
                  {t.autoStartPomodoros}
                </span>
                <input
                  type="checkbox"
                  checked={settings.autoStartPomodoros}
                  onChange={(e) => updateSetting('autoStartPomodoros', e.target.checked)}
                  className="w-4 h-4 rounded text-[#FF6D5A] accent-[#FF6D5A] cursor-pointer"
                />
              </label>
            </div>
          </div>

          {/* Section 2: Audio & Alarm */}
          <div>
            <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-[#FF6D5A] mb-3 flex items-center gap-2">
              <Volume2 className="w-4 h-4" />
              <span>{t.sounds}</span>
            </h3>

            {/* Alarm Sound Picker */}
            <div className="space-y-2 mb-4">
              <div className="flex items-center justify-between">
                <label className="text-xs font-mono font-bold uppercase text-slate-700 dark:text-slate-300">
                  {t.alarmSound}
                </label>
                <button
                  type="button"
                  onClick={handleTestAlarm}
                  className="text-xs font-mono font-bold text-[#FF6D5A] hover:underline flex items-center gap-1 cursor-pointer"
                >
                  <Play className="w-3 h-3 fill-current" />
                  <span>{t.testSound}</span>
                </button>
              </div>

              <select
                value={settings.alarmSound}
                onChange={(e) => updateSetting('alarmSound', e.target.value as AlarmSoundType)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-[#0E1322] border border-slate-200 dark:border-[#283248] text-sm font-mono font-bold text-slate-900 dark:text-white"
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
              <div className="flex justify-between text-xs font-mono text-slate-600 dark:text-slate-400 mb-1">
                <span>{t.alarmVolume}</span>
                <span className="font-bold">{Math.round(settings.alarmVolume * 100)}%</span>
              </div>
              <input
                type="range"
                min="0.1"
                max="1"
                step="0.05"
                value={settings.alarmVolume}
                onChange={(e) => updateSetting('alarmVolume', parseFloat(e.target.value))}
                className="w-full h-2 bg-slate-200 dark:bg-[#0E1322] rounded-lg appearance-none cursor-pointer accent-[#FF6D5A]"
              />
            </div>

            {/* Ambient Sound Selection */}
            <div className="space-y-2">
              <label className="text-xs font-mono font-bold uppercase text-slate-700 dark:text-slate-300 block">
                {t.ambientSound} (White Noise)
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {ambientOptions.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => updateSetting('ambientSound', opt.id)}
                    className={`flex items-center gap-2 p-2.5 rounded-xl border text-xs font-mono font-semibold transition-all cursor-pointer ${
                      settings.ambientSound === opt.id
                        ? 'bg-[#FF6D5A]/15 text-[#FF6D5A] border-[#FF6D5A]/40 ring-2 ring-[#FF6D5A]/20'
                        : 'bg-slate-50 dark:bg-[#0E1322] text-slate-700 dark:text-slate-300 border-slate-200 dark:border-[#283248] hover:bg-slate-100 dark:hover:bg-[#1F2942]'
                    }`}
                  >
                    <span className="text-base">{opt.icon}</span>
                    <span className="truncate">{opt.label}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Section 3: Theme & Appearance */}
          <div>
            <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-[#FF6D5A] mb-3 flex items-center gap-2">
              <Palette className="w-4 h-4" />
              <span>{t.themeAndDisplay}</span>
            </h3>

            {/* Theme Colors */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 mb-4">
              {themeOptions.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => updateSetting('theme', opt.id)}
                  className={`flex items-center gap-2.5 p-2.5 rounded-xl border text-xs font-mono font-semibold transition-all cursor-pointer ${
                    settings.theme === opt.id
                      ? 'bg-slate-100 dark:bg-[#1F2942] border-[#FF6D5A] ring-2 ring-[#FF6D5A]/20 text-[#FF6D5A]'
                      : 'bg-slate-50 dark:bg-[#0E1322] border-slate-200 dark:border-[#283248] hover:bg-slate-100 dark:hover:bg-[#1F2942] text-slate-700 dark:text-slate-300'
                  }`}
                >
                  <span className={`w-3.5 h-3.5 rounded-full ${opt.color} shrink-0`} />
                  <span className="truncate">{opt.label}</span>
                </button>
              ))}
            </div>

            {/* Language & Dark Mode */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-[#0E1322] border border-slate-200/80 dark:border-[#283248] cursor-pointer">
                <span className="text-xs font-mono font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-2">
                  <Moon className="w-4 h-4 text-slate-500" />
                  <span>{t.darkMode}</span>
                </span>
                <input
                  type="checkbox"
                  checked={settings.darkMode}
                  onChange={(e) => updateSetting('darkMode', e.target.checked)}
                  className="w-4 h-4 rounded text-[#FF6D5A] accent-[#FF6D5A] cursor-pointer"
                />
              </label>

              <div className="p-3 rounded-xl bg-slate-50 dark:bg-[#0E1322] border border-slate-200/80 dark:border-[#283248] flex items-center justify-between">
                <span className="text-xs font-mono font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-2">
                  <Globe className="w-4 h-4 text-slate-500" />
                  <span>{t.language}</span>
                </span>
                <select
                  value={settings.language}
                  onChange={(e) => updateSetting('language', e.target.value as Language)}
                  className="text-xs font-mono font-bold bg-white dark:bg-[#141B2D] border border-slate-200 dark:border-[#283248] rounded-lg px-2 py-1 text-slate-900 dark:text-white"
                >
                  <option value="id">Bahasa Indonesia</option>
                  <option value="en">English</option>
                </select>
              </div>
            </div>
          </div>

          {/* Section 4: PWA Installation & Offline Capabilities */}
          <div>
            <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-[#FF6D5A] mb-3 flex items-center gap-2">
              <Smartphone className="w-4 h-4" />
              <span>Progressive Web App (PWA) & Offline</span>
            </h3>

            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-[#0E1322] border border-slate-200 dark:border-[#283248] space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-xl bg-[#FF6D5A]/10 text-[#FF6D5A] border border-[#FF6D5A]/25 flex items-center justify-center font-bold">
                    <Download className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-slate-900 dark:text-white">
                      Status Instalasi & Offline Cache
                    </h4>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 font-mono">
                      Service Worker: Aktif • Cache: v1.0.0
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <span className={`px-2 py-1 rounded-lg text-[10px] font-mono font-bold flex items-center gap-1 ${
                    isOnline 
                      ? 'bg-[#24C789]/15 text-[#24C789] border border-[#24C789]/30'
                      : 'bg-amber-500/15 text-amber-500 border border-amber-500/30'
                  }`}>
                    {isOnline ? <Wifi className="w-3 h-3" /> : <WifiOff className="w-3 h-3" />}
                    <span>{isOnline ? 'ONLINE' : 'OFFLINE'}</span>
                  </span>

                  {isInstalled && (
                    <span className="px-2 py-1 rounded-lg bg-[#7E5BEF]/15 text-[#7E5BEF] border border-[#7E5BEF]/30 text-[10px] font-mono font-bold flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3" />
                      <span>INSTALLED</span>
                    </span>
                  )}
                </div>
              </div>

              <div className="text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed space-y-1">
                <p>
                  • <strong>Akses Tanpa Internet:</strong> Timer, algoritma audio sintesis, dan manajemen antrean tugas dapat berjalan offline secara utuh.
                </p>
                <p>
                  • <strong>Instalasi Perangkat:</strong> Pasang aplikasi ke layar utama (Home Screen / Taskbar) agar terbuka sebagai aplikasi native mandiri.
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
                    className="w-full sm:w-auto px-4 py-2 rounded-xl bg-[#FF6D5A] hover:bg-[#ff5640] text-white text-xs font-mono font-bold shadow-sm shadow-[#FF6D5A]/25 transition-all flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>{canInstall ? 'Install Podomoro ke Perangkat' : 'Petunjuk Pemasangan PWA'}</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 bg-slate-50 dark:bg-[#0E1322] border-t border-slate-100 dark:border-[#283248] flex flex-col sm:flex-row items-center justify-between gap-3 shrink-0">
          <div className="text-[11px] text-slate-500 dark:text-slate-400 font-mono text-center sm:text-left">
            <div>// PODOMORO AUTOMATION v1.0</div>
            <div className="text-[10px] text-slate-400 dark:text-slate-500 mt-0.5">
              Dibuat @2026: <span className="text-slate-700 dark:text-slate-300 font-bold">Ucok, S.Kom., MT</span> (email: emailsinaga@gmail.com)
            </div>
          </div>
          <button
            onClick={onClose}
            className="flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#FF6D5A] hover:bg-[#ff5640] text-white text-xs font-bold shadow-md shadow-[#FF6D5A]/25 transition-all active:scale-95 cursor-pointer w-full sm:w-auto justify-center"
          >
            <Check className="w-4 h-4" />
            <span>Tutup & Simpan</span>
          </button>
        </div>
      </div>
    </div>
  );
};

