
import { getGeneralSettings } from '@/services/settingsService'
import type { MetadataRoute } from 'next'

export const dynamic = 'force-dynamic';
 
export async function GET(): Promise<Response> {
  const settings = await getGeneralSettings();

  const manifest: MetadataRoute.Manifest = {
    name: settings.appName || 'Lealtad Pro',
    short_name: settings.appName || 'Lealtad Pro',
    description: 'Tu centro de recompensas de lealtad.',
    start_url: '/',
    display: 'standalone',
    background_color: '#E6D6FC', // Light Lavender
    theme_color: '#A020F0', // Vibrant Purple
    icons: [
      {
        src: settings.pwaIcon192Url || '/icon-192x192.png',
        sizes: '192x192',
        type: 'image/png',
      },
      {
        src: settings.pwaIcon512Url || '/icon-512x512.png',
        sizes: '512x512',
        type: 'image/png',
      },
       {
        src: settings.pwaIcon512Url || '/icon-512x512.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'maskable'
      }
    ],
  };

  return new Response(JSON.stringify(manifest), {
    headers: {
      'Content-Type': 'application/manifest+json',
    },
  });
}
