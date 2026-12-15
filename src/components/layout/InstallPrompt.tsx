import React, { useEffect, useState } from 'react';
import { Download, Share, SquarePlus, X } from 'lucide-react';
import { COMPANY } from '../../data/company';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

const SNOOZE_KEY = 'vk-install-prompt-snoozed-until';
const SNOOZE_DAYS = 7;
const SHOW_DELAY_MS = 4000;

const isStandalone = () =>
  window.matchMedia('(display-mode: standalone)').matches ||
  (navigator as Navigator & { standalone?: boolean }).standalone === true;

const isIos = () =>
  /iphone|ipad|ipod/i.test(navigator.userAgent) ||
  (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

const isSnoozed = () => Number(localStorage.getItem(SNOOZE_KEY) || 0) > Date.now();

export const InstallPrompt: React.FC = () => {
  const [deferred, setDeferred] = useState<BeforeInstallPromptEvent | null>(null);
  const [visible, setVisible] = useState(false);
  const [iosMode] = useState(() => isIos());

  useEffect(() => {
    if (isStandalone() || isSnoozed()) return;

    let timer: number | undefined;
    const reveal = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => setVisible(true), SHOW_DELAY_MS);
    };

    const onBeforeInstall = (e: Event) => {
      e.preventDefault(); // keep the event so we can trigger it from our own button
      setDeferred(e as BeforeInstallPromptEvent);
      reveal();
    };
    const onInstalled = () => {
      setVisible(false);
      setDeferred(null);
    };

    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    window.addEventListener('appinstalled', onInstalled);

    // iOS Safari never fires beforeinstallprompt, so show manual steps instead.
    if (iosMode) reveal();

    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('beforeinstallprompt', onBeforeInstall);
      window.removeEventListener('appinstalled', onInstalled);
    };
  }, [iosMode]);

  const snooze = () => {
    localStorage.setItem(SNOOZE_KEY, String(Date.now() + SNOOZE_DAYS * 86400000));
    setVisible(false);
  };

  const install = async () => {
    if (!deferred) return;
    await deferred.prompt();
    const { outcome } = await deferred.userChoice;
    setDeferred(null);
    if (outcome === 'accepted') setVisible(false);
    else snooze();
  };

  if (!visible || (!deferred && !iosMode)) return null;

  return (
    <div
      role="dialog"
      aria-label={`Install ${COMPANY.name} app`}
      className="fixed inset-x-3 bottom-3 sm:inset-x-auto sm:right-6 sm:bottom-6 sm:w-[380px] z-[55] bg-white text-[#142238] rounded-3xl shadow-2xl border border-slate-200/90 p-4 animate-in fade-in slide-in-from-bottom-6 duration-300"
    >
      <button
        onClick={snooze}
        className="absolute top-3 right-3 text-slate-400 hover:text-slate-600 p-1"
        aria-label="Not now"
      >
        <X size={18} />
      </button>

      <div className="flex items-center gap-3 pr-6">
        <div className="w-14 h-14 rounded-2xl bg-white border border-slate-200 shadow-sm p-1 shrink-0">
          <img
            src="/android-chrome-192x192.png"
            alt=""
            className="w-full h-full object-contain rounded-xl"
          />
        </div>
        <div>
          <h2 className="font-heading font-extrabold text-base leading-tight">
            Install VK Vacations
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Add our app to your home screen for faster access to holiday packages and offers.
          </p>
        </div>
      </div>

      {deferred ? (
        <div className="flex gap-2 mt-4">
          <button
            onClick={install}
            className="flex-1 inline-flex items-center justify-center gap-2 bg-[#0866D9] hover:bg-[#0756b8] text-white font-heading font-bold text-sm rounded-full py-3 transition-colors"
          >
            <Download size={16} />
            <span>Install App</span>
          </button>
          <button
            onClick={snooze}
            className="px-5 text-sm font-semibold text-slate-500 hover:text-slate-700 rounded-full"
          >
            Not now
          </button>
        </div>
      ) : (
        <ol className="mt-4 space-y-2 text-xs text-slate-600">
          <li className="flex items-center gap-2">
            <span className="font-bold text-[#0866D9]">1.</span> Tap
            <Share size={14} className="text-[#0866D9]" /> Share in Safari
          </li>
          <li className="flex items-center gap-2">
            <span className="font-bold text-[#0866D9]">2.</span> Choose
            <SquarePlus size={14} className="text-[#0866D9]" /> “Add to Home Screen”
          </li>
        </ol>
      )}
    </div>
  );
};
