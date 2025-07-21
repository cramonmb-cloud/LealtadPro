
"use client";

import { useState, useEffect } from 'react';

// This interface is not always available in the standard TS lib.
// We define it to avoid type errors.
interface BeforeInstallPromptEvent extends Event {
  readonly platforms: string[];
  readonly userChoice: Promise<{
    outcome: 'accepted' | 'dismissed';
    platform: string;
  }>;
  prompt(): Promise<void>;
}

export const usePwaInstall = () => {
  const [installPrompt, setInstallPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [canInstall, setCanInstall] = useState(false);

  useEffect(() => {
    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      
      const isStandalone = window.matchMedia('(display-mode: standalone)').matches;
      
      if (!isStandalone) {
        setInstallPrompt(e as BeforeInstallPromptEvent);
        setCanInstall(true);
      }
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    };
  }, []);

  const install = async () => {
    if (!installPrompt) {
      return;
    }
    await installPrompt.prompt();
    const { outcome } = await installPrompt.userChoice;
    if (outcome === 'accepted') {
      console.log('User accepted the install prompt');
      setCanInstall(false);
      setInstallPrompt(null);
    } else {
      console.log('User dismissed the install prompt');
    }
  };

  return { canInstall, install };
};
