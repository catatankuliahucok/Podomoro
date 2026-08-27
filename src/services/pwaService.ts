// PWA Manager Service for Service Worker, Offline Detection, and Device Installation

export interface BeforeInstallPromptEvent extends Event {
  readonly platforms: string[];
  readonly userChoice: Promise<{
    outcome: 'accepted' | 'dismissed';
    platform: string;
  }>;
  prompt(): Promise<void>;
}

type PwaListener = () => void;

class PwaService {
  private deferredPrompt: BeforeInstallPromptEvent | null = null;
  private isOnlineStatus: boolean = typeof navigator !== 'undefined' ? navigator.onLine : true;
  private isInstalledApp: boolean = false;
  private listeners: Set<PwaListener> = new Set();
  private registration: ServiceWorkerRegistration | null = null;

  constructor() {
    if (typeof window !== 'undefined') {
      this.init();
    }
  }

  private init() {
    // 1. Check if already running in standalone/installed mode
    this.checkIsInstalled();

    // 2. Register Service Worker
    this.registerServiceWorker();

    // 3. Listen for BeforeInstallPrompt event
    window.addEventListener('beforeinstallprompt', (e: Event) => {
      e.preventDefault();
      this.deferredPrompt = e as BeforeInstallPromptEvent;
      this.notifyListeners();
    });

    // 4. Listen for app installed event
    window.addEventListener('appinstalled', () => {
      this.deferredPrompt = null;
      this.isInstalledApp = true;
      this.notifyListeners();
      console.log('Podomoro PWA was successfully installed');
    });

    // 5. Listen for Online / Offline connection changes
    window.addEventListener('online', () => {
      this.isOnlineStatus = true;
      this.notifyListeners();
    });

    window.addEventListener('offline', () => {
      this.isOnlineStatus = false;
      this.notifyListeners();
    });
  }

  private checkIsInstalled() {
    if (typeof window === 'undefined') return;
    const isStandalone = window.matchMedia('(display-mode: standalone)').matches || 
      (window.navigator as unknown as { standalone?: boolean }).standalone === true ||
      document.referrer.includes('android-app://');
    this.isInstalledApp = !!isStandalone;
  }

  public registerServiceWorker() {
    if ('serviceWorker' in navigator && process.env.NODE_ENV !== 'test') {
      window.addEventListener('load', () => {
        navigator.serviceWorker
          .register('/sw.js')
          .then((reg) => {
            this.registration = reg;
            console.log('Podomoro Service Worker registered with scope:', reg.scope);

            reg.onupdatefound = () => {
              const installingWorker = reg.installing;
              if (installingWorker) {
                installingWorker.onstatechange = () => {
                  if (installingWorker.state === 'installed' && navigator.serviceWorker.controller) {
                    console.log('New content is available; please refresh.');
                    this.notifyListeners();
                  }
                };
              }
            };
          })
          .catch((error) => {
            console.warn('Service Worker registration failed:', error);
          });
      });
    }
  }

  public isInstallPromptAvailable(): boolean {
    return !!this.deferredPrompt && !this.isInstalledApp;
  }

  public isInstalled(): boolean {
    return this.isInstalledApp;
  }

  public isOnline(): boolean {
    return this.isOnlineStatus;
  }

  public isIos(): boolean {
    if (typeof window === 'undefined') return false;
    const userAgent = window.navigator.userAgent.toLowerCase();
    return /iphone|ipad|ipod/.test(userAgent) && !(window as unknown as { MSStream?: unknown }).MSStream;
  }

  public async promptInstall(): Promise<'accepted' | 'dismissed' | 'unsupported'> {
    if (!this.deferredPrompt) {
      return 'unsupported';
    }

    try {
      await this.deferredPrompt.prompt();
      const choiceResult = await this.deferredPrompt.userChoice;
      if (choiceResult.outcome === 'accepted') {
        this.deferredPrompt = null;
      }
      this.notifyListeners();
      return choiceResult.outcome;
    } catch (e) {
      console.warn('Error during PWA install prompt:', e);
      return 'dismissed';
    }
  }

  public subscribe(listener: PwaListener): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  private notifyListeners() {
    this.listeners.forEach((listener) => {
      try {
        listener();
      } catch (err) {
        console.error('Error in PWA listener callback:', err);
      }
    });
  }
}

export const pwaService = new PwaService();
