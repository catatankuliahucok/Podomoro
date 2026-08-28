import React, { useState, useEffect } from 'react';
import { Download, WifiOff, Wifi, X, Smartphone, CheckCircle, ShieldCheck, Share, PlusSquare, Terminal, Cpu } from 'lucide-react';
import { pwaService } from '../services/pwaService';
import { Language } from '../types';

interface PWAInstallBannerProps {
  language: Language;
  onOpenInstallModal?: () => void;
}

export const PWAInstallBanner: React.FC<PWAInstallBannerProps> = ({ language }) => {
  const [isOnline, setIsOnline] = useState<boolean>(pwaService.isOnline());
  const [isInstallable, setIsInstallable] = useState<boolean>(pwaService.isInstallPromptAvailable());
  const [isInstalled, setIsInstalled] = useState<boolean>(pwaService.isInstalled());
  const [showOfflineToast, setShowOfflineToast] = useState<boolean>(false);
  const [showInstallModal, setShowInstallModal] = useState<boolean>(false);
  const [bannerDismissed, setBannerDismissed] = useState<boolean>(false);

  useEffect(() => {
    const unsubscribe = pwaService.subscribe(() => {
      const online = pwaService.isOnline();
      const installable = pwaService.isInstallPromptAvailable();
      const installed = pwaService.isInstalled();

      if (!online && isOnline) {
        setShowOfflineToast(true);
      }
      setIsOnline(online);
      setIsInstallable(installable);
      setIsInstalled(installed);
    });

    return () => unsubscribe();
  }, [isOnline]);

  const handleInstallClick = async () => {
    if (pwaService.isInstallPromptAvailable()) {
      const outcome = await pwaService.promptInstall();
      if (outcome === 'accepted') {
        setShowInstallModal(false);
      }
    } else {
      setShowInstallModal(true);
    }
  };

  const isIos = pwaService.isIos();

  return (
    <>
      {/* 1. Offline Mode Alert Pill */}
      {!isOnline && (
        <div className="bg-[#ffaa00]/10 border-b border-[#ffaa00]/30 text-[#ffaa00] px-4 py-2 text-xs font-techmono flex items-center justify-between transition-all">
          <div className="max-w-5xl mx-auto w-full flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <WifiOff className="w-4 h-4 text-[#ffaa00] shrink-0 animate-pulse" />
              <span>
                <strong className="font-bold">// AIR-GAPPED OFFLINE RUNTIME ENGAGED:</strong> {language === 'id' ? 'Aplikasi berjalan 100% offline. Chrono timer, audio sintesis, dan basis data lokal tetap beroperasi normal.' : 'App running 100% offline. Chronometer, synthesis audio, and local database remain fully operational.'}
              </span>
            </div>
            <span className="hidden sm:inline-block px-2 py-0.5 border border-[#ffaa00]/40 text-[10px] font-bold">
              AIR_GAPPED_READY
            </span>
          </div>
        </div>
      )}

      {/* 2. Dismissible Install Banner for Device App */}
      {!isInstalled && !bannerDismissed && (
        <div className="bg-[#050a16] border-b border-[#13274f] px-4 py-2.5 transition-colors">
          <div className="max-w-5xl mx-auto w-full flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 text-xs text-slate-300">
              <div className="w-7 h-7 bg-[#00f0ff]/10 border border-[#00f0ff]/30 text-[#00f0ff] flex items-center justify-center font-bold shrink-0">
                <Smartphone className="w-4 h-4" />
              </div>
              <div>
                <span className="font-orbitron font-bold text-white text-glow-cyan">
                  {language === 'id' ? 'DEPOY KE PERANGKAT SEBAGAI STANDALONE PWA' : 'DEPLOY STANDALONE PWA APPARATUS'}
                </span>
                <span className="hidden md:inline text-slate-400 ml-2 font-techmono text-[11px]">
                  // {language === 'id' ? 'Jalankan secara mandiri tanpa internet langsung dari homescreen/desktop' : 'Run natively air-gapped from homescreen or taskbar'}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={handleInstallClick}
                className="flex items-center gap-1.5 px-3 py-1 bg-[#00f0ff] hover:bg-[#4df5ff] text-[#02050c] text-xs font-orbitron font-bold shadow-[0_0_12px_rgba(0,240,255,0.4)] transition-all cursor-pointer hud-chamfer-btn"
              >
                <Download className="w-3.5 h-3.5" />
                <span>{language === 'id' ? 'INSTALL PWA' : 'INSTALL PWA'}</span>
              </button>
              <button
                onClick={() => setBannerDismissed(true)}
                className="p-1 text-slate-400 hover:text-white cursor-pointer"
                title="Tutup"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 3. Install Instruction Guide Modal */}
      {showInstallModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-in fade-in">
          <div className="relative w-full max-w-md bg-[#050a16] p-6 shadow-[0_0_50px_rgba(0,240,255,0.25)] border-2 border-[#00f0ff] text-white hud-card">
            <div className="flex items-center justify-between pb-4 border-b border-[#13274f] mb-4">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 bg-[#00f0ff]/10 border border-[#00f0ff]/30 text-[#00f0ff] flex items-center justify-center shadow-[0_0_10px_rgba(0,240,255,0.3)]">
                  <Download className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-orbitron font-extrabold text-base text-white text-glow-cyan">
                    {language === 'id' ? 'PEMASANGAN PWA MANDIRI' : 'STANDALONE PWA INSTALLATION'}
                  </h3>
                  <p className="text-xs font-techmono text-slate-400">
                    // AIR-GAPPED PROGRESSIVE WEB APP
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowInstallModal(false)}
                className="p-1.5 text-slate-400 hover:text-[#ff2a5f] hover:bg-[#ff2a5f]/10 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4 text-xs font-techmono">
              <div className="p-3.5 bg-[#02050c] border border-[#13274f] space-y-2 hud-chamfer">
                <div className="font-orbitron font-bold text-[#00ff88] text-xs flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-[#00ff88]" />
                  <span>// SYSTEM CAPABILITIES:</span>
                </div>
                <ul className="space-y-1.5 text-slate-300 list-disc list-inside">
                  <li><strong>100% Air-Gapped Offline:</strong> Bekerja di pesawat atau tanpa sinyal internet.</li>
                  <li><strong>Instant Boot:</strong> Shortcut mandiri di homescreen/desktop tanpa address bar.</li>
                  <li><strong>Neural Storage:</strong> Tugas dan telemetri tersimpan persisten secara lokal.</li>
                  <li><strong>Web Audio Harmonics:</strong> Generator frekuensi bekerja mandiri tanpa koneksi.</li>
                </ul>
              </div>

              {/* Specific OS Guide */}
              {isIos ? (
                <div className="p-4 bg-[#02050c] border border-[#ffaa00]/40 text-slate-300 space-y-2.5">
                  <div className="font-orbitron font-bold text-[#ffaa00] flex items-center gap-1.5">
                    <Share className="w-4 h-4" />
                    <span>Petunjuk Pemasangan Safari iOS:</span>
                  </div>
                  <ol className="list-decimal list-inside space-y-1.5 text-xs text-slate-300 font-techmono">
                    <li>Tekan tombol <strong>Share / Bagikan</strong> <Share className="inline w-3.5 h-3.5 mx-0.5 text-[#00f0ff]" /> di toolbar Safari.</li>
                    <li>Pilih <strong>"Add to Home Screen / Tambah ke Layar Utama"</strong> <PlusSquare className="inline w-3.5 h-3.5 mx-0.5" />.</li>
                    <li>Tekan <strong>"Add / Tambah"</strong> untuk mengonfirmasi.</li>
                  </ol>
                </div>
              ) : (
                <div className="space-y-3">
                  <p className="text-slate-300">
                    Tekan tombol di bawah untuk mengonfigurasi dan memasang modul PWA ke sistem operasi (Windows, macOS, Android, Linux, ChromeOS).
                  </p>
                  {pwaService.isInstallPromptAvailable() && (
                    <button
                      onClick={async () => {
                        await pwaService.promptInstall();
                        setShowInstallModal(false);
                      }}
                      className="w-full py-2.5 px-4 bg-[#00f0ff] hover:bg-[#4df5ff] text-[#02050c] font-orbitron font-bold text-xs flex items-center justify-center gap-2 shadow-[0_0_15px_rgba(0,240,255,0.4)] cursor-pointer hud-chamfer-btn"
                    >
                      <Download className="w-4 h-4" />
                      <span>PASANG SEKARANG KE PERANGKAT</span>
                    </button>
                  )}
                </div>
              )}
            </div>

            <div className="mt-5 pt-3 border-t border-[#13274f] flex justify-end">
              <button
                onClick={() => setShowInstallModal(false)}
                className="px-4 py-1.5 bg-[#02050c] border border-[#13274f] text-slate-300 hover:text-white text-xs font-orbitron font-bold cursor-pointer hud-chamfer-btn"
              >
                TUTUP
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

