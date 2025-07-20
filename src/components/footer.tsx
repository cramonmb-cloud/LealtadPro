
"use client";

import { SocialLinks } from './social-links';
import { useState, useEffect } from 'react';
import type { GeneralSettings } from '@/services/settingsService';
import { getGeneralSettings } from '@/services/settingsService';

export function Footer() {
  const [settings, setSettings] = useState<GeneralSettings>({
    appName: 'Fidelidad App',
    appLogoUrl: '',
    copyright: `© ${new Date().getFullYear()} Fidelidad App. All rights reserved.`,
    facebookUrl: '#',
    twitterUrl: '#',
    instagramUrl: '#'
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const fetchedSettings = await getGeneralSettings();
        // Use default values if fetched settings are empty
        setSettings({
            ...fetchedSettings,
            copyright: fetchedSettings.copyright || `© ${new Date().getFullYear()} ${fetchedSettings.appName || 'Fidelidad App'}. All rights reserved.`,
            facebookUrl: fetchedSettings.facebookUrl || '#',
            twitterUrl: fetchedSettings.twitterUrl || '#',
            instagramUrl: fetchedSettings.instagramUrl || '#'
        });
      } catch (error) {
        console.error("Could not fetch footer settings, using defaults.", error);
      } finally {
        setLoading(false);
      }
    };
    fetchSettings();
  }, []);

  return (
    <footer className="py-6 mt-12 border-t border-primary/10">
      <div className="container mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 px-4">
        <p className="text-sm text-muted-foreground">
          {loading ? 'Cargando...' : settings.copyright}
        </p>
        {!loading && <SocialLinks settings={settings} />}
      </div>
    </footer>
  );
}
