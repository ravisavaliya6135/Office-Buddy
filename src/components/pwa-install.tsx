"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { Download, Share, Smartphone, X } from "lucide-react";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

declare global {
  interface Window {
    __pwaDeferredPrompt?: BeforeInstallPromptEvent | null;
  }
}

function subscribeStandalone(callback: () => void) {
  const media = window.matchMedia("(display-mode: standalone)");
  media.addEventListener("change", callback);
  return () => media.removeEventListener("change", callback);
}

function getStandaloneSnapshot() {
  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    (window.navigator as Navigator & { standalone?: boolean }).standalone === true
  );
}

export function PwaInstall() {
  const isStandalone = useSyncExternalStore(subscribeStandalone, getStandaloneSnapshot, () => true);
  const [promptEvent, setPromptEvent] = useState<BeforeInstallPromptEvent | null>(null);
  const [iosGuide, setIosGuide] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js", { scope: "/", updateViaCache: "none" }).catch(() => {});
    }
    if (sessionStorage.getItem("ob_pwa_dismissed") === "1") return;

    const ua = navigator.userAgent;
    const isIos = /iPad|iPhone|iPod/.test(ua) && !(window as Window & { MSStream?: unknown }).MSStream;
    const syncPrompt = () => {
      if (window.__pwaDeferredPrompt) {
        setPromptEvent(window.__pwaDeferredPrompt);
      }
    };

    const timer = setTimeout(() => {
      if (window.__pwaDeferredPrompt) setPromptEvent(window.__pwaDeferredPrompt);
      else if (isIos && !getStandaloneSnapshot()) setIosGuide(true);
    }, 1200);

    window.addEventListener("pwa-prompt-available", syncPrompt);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("pwa-prompt-available", syncPrompt);
    };
  }, []);

  if (isStandalone || dismissed || (!promptEvent && !iosGuide)) return null;

  function dismiss() {
    sessionStorage.setItem("ob_pwa_dismissed", "1");
    setDismissed(true);
  }

  async function install() {
    if (!promptEvent) return;
    await promptEvent.prompt();
    const choice = await promptEvent.userChoice;
    window.__pwaDeferredPrompt = null;
    setPromptEvent(null);
    if (choice.outcome === "dismissed") dismiss();
  }

  return (
    <aside
      aria-label="Install Office Buddy app"
      className="fixed bottom-20 left-1/2 z-40 w-[min(92vw,420px)] -translate-x-1/2 rounded-2xl border border-ink/15 bg-forest p-4 text-white shadow-2xl sm:bottom-5 sm:left-auto sm:right-5 sm:translate-x-0"
    >
      <div className="flex items-start gap-3">
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-lime text-ink">
          <Smartphone size={18} />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-bold">Install Office Buddy</p>
          {promptEvent ? (
            <>
              <p className="mt-1 text-xs leading-5 text-white/70">
                Add to your home screen for quick commute checks and instant full-screen access.
              </p>
              <button onClick={install} className="btn btn-lime mt-3 !min-h-9 !px-4 !py-1.5 text-xs">
                <Download size={14} />
                Install app
              </button>
            </>
          ) : (
            <p className="mt-1 text-xs leading-5 text-white/75">
              Tap <Share size={12} className="inline align-text-bottom text-lime" /> <strong>Share</strong> in Safari, then choose{" "}
              <strong>Add to Home Screen</strong>.
            </p>
          )}
        </div>
        <button onClick={dismiss} className="p-1 text-white/60 hover:text-white" aria-label="Dismiss install prompt">
          <X size={16} />
        </button>
      </div>
    </aside>
  );
}
