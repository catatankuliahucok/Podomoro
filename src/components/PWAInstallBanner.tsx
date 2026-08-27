import React, { useState, useEffect } from 'react';
import { Download, WifiOff, Wifi, X, Smartphone, CheckCircle, ShieldCheck, Share, PlusSquare } from 'lucide-react';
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
        <div className="bg-amber-500/15 border-b border-amber-500/30 text-amber-900 dark:text-amber-200 px-4 py-2 text-xs font-mono flex items-center justify-between transition-all">
          <div className="max-w-5xl mx-auto w-full flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <WifiOff className="w-4 h-4 text-amber-500 shrink-0 animate-pulse" />
              <span>
                <strong className="font-bold">Mode Offline Aktif:</strong> {language === 'id' ? 'Aplikasi dapat berjalan 100% tanpa internet. Timer, audio, dan tugas tetap berfungsi normal.' : 'Running in offline mode. Timer, audio synthesizer, and tasks work seamlessly.'}
              </span>
            </div>
            <span className="hidden sm:inline-block px-2 py-0.5 rounded bg-amber-500/20 text-[10px] font-bold">
              OFFLINE READY
            </span>
          </div>
        </div>
      )}

      {/* 2. Dismissible Install Banner for Device App */}
      {!isInstalled && !bannerDismissed && (
        <div className="bg-gradient-to-r from-[#FF6D5A]/10 via-[#7E5BEF]/10 to-[#24C789]/10 border-b border-slate-200 dark:border-[#283248] px-4 py-2.5 transition-colors">
          <div className="max-w-5xl mx-auto w-full flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 text-xs text-slate-700 dark:text-slate-200">
              <div className="w-7 h-7 rounded-lg bg-[#FF6D5A] text-white flex items-center justify-center font-bold shadow-xs shrink-0">
                <Smartphone className="w-4 h-4" />
              </div>
              <div>
                <span className="font-bold text-slate-900 dark:text-white">
                  {language === 'id' ? 'Pasang Podomoro di Perangkat Anda' : 'Install Podomoro App'}
                </span>
                <span className="hidden md:inline text-slate-500 dark:text-slate-400 ml-1.5 font-mono text-[11px]">
                  {language === 'id' ? '• Akses cepat dari desktop/ponsel & berjalan offline' : '• Fast home screen launch & 100% offline capable'}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={handleInstallClick}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#FF6D5A] hover:bg-[#ff5640] text-white text-xs font-bold shadow-xs transition-all cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>{language === 'id' ? 'Install Aplikasi' : 'Install PWA'}</span>
              </button>
              <button
                onClick={() => setBannerDismissed(true)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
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
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs animate-in fade-in">
          <div className="relative w-full max-w-md bg-white dark:bg-[#141B2D] rounded-3xl p-6 shadow-2xl border border-slate-200 dark:border-[#283248] text-slate-900 dark:text-white">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-[#283248] mb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#FF6D5A] text-white flex items-center justify-center shadow-md shadow-[#FF6D5A]/30">
                  <Download className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-base">
                    {language === 'id' ? 'Pasang Aplikasi Podomoro' : 'Install Podomoro PWA'}
                  </h3>
                  <p className="text-xs font-mono text-slate-500 dark:text-slate-400">
                    // PROGRESSIVE WEB APP (OFFLINE READY)
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowInstallModal(false)}
                className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-[#1F2942] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4 text-xs">
              <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-[#0E1322] border border-slate-200 dark:border-[#283248] space-y-2">
                <div className="font-bold text-slate-800 dark:text-slate-200 text-xs flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-[#24C789]" />
                  <span>Keuntungan Menginstal PWA:</span>
                </div>
                <ul className="space-y-1.5 text-slate-600 dark:text-slate-400 list-disc list-inside">
                  <li><strong>100% Offline:</strong> Bekerja normal di pesawat atau tanpa koneksi internet.</li>
                  <li><strong>Akses Cepat:</strong> Ikon langsung di layar utama/desktop tanpa URL bar.</li>
                  <li><strong>Penyimpanan Lokal:</strong> Semua catatan tugas dan riwayat sesi tersimpan aman.</li>
                  <li><strong>Sintesis Audio:</strong> Alarm dan ambient sound dihasilkan mandiri tanpa buffering.</li>
                </ul>
              </div>

              {/* Specific OS Guide */}
              {isIos ? (
                <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-slate-700 dark:text-slate-300 space-y-2.5">
                  <div className="font-bold text-amber-600 dark:text-amber-400 flex items-center gap-1.5">
                    <Share className="w-4 h-4" />
                    <span>Petunjuk Pemasangan di iPhone / iPad (Safari):</span>
                  </div>
                  <ol className="list-decimal list-inside space-y-1.5 text-xs text-slate-600 dark:text-slate-300">
                    <li>Tekan tombol <strong>Share / Bagikan</strong> <Share className="inline w-3.5 h-3.5 mx-0.5 text-blue-500" /> di bilah bawah Safari.</li>
                    <li>Gulir ke bawah dan pilih <strong>"Add to Home Screen / Tambah ke Layar Utama"</strong> <PlusSquare className="inline w-3.5 h-3.5 mx-0.5" />.</li>
                    <li>Tekan <strong>"Add / Tambah"</strong> di pojok kanan atas.</li>
                  </ol>
                </div>
              ) : (
                <div className="space-y-3">
                  <p className="text-slate-600 dark:text-slate-300">
                    Tekan tombol di bawah untuk memasang Podomoro langsung ke perangkat Anda (Windows, macOS, Android, Linux, ChromeOS).
                  </p>
                  {pwaService.isInstallPromptAvailable() && (
                    <button
                      onClick={async () => {
                        await pwaService.promptInstall();
                        setShowInstallModal(false);
                      }}
                      className="w-full py-3 px-4 rounded-xl bg-[#FF6D5A] hover:bg-[#ff5640] text-white font-bold text-xs flex items-center justify-center gap-2 shadow-md shadow-[#FF6D5A]/25 cursor-pointer"
                    >
                      <Download className="w-4 h-4" />
                      <span>Pasang Sekarang ke Perangkat</span>
                    </button>
                  )}
                </div>
              )}
            </div>

            <div className="mt-5 pt-3 border-t border-slate-100 dark:border-[#283248] flex justify-end">
              <button
                onClick={() => setShowInstallModal(false)}
                className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-[#1F2942] text-slate-700 dark:text-slate-200 text-xs font-bold hover:bg-slate-200 cursor-pointer"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
