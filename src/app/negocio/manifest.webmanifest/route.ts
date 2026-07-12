
import { getGeneralSettings } from '@/services/settingsService'
import type { MetadataRoute } from 'next'

export const dynamic = 'force-dynamic';
 
export async function GET(): Promise<Response> {
  const settings = await getGeneralSettings();

  const manifest: MetadataRoute.Manifest = {
    name: `Panel de Negocio - ${settings.appName || 'Lealtad Pro'}`,
    short_name: 'Panel Negocio',
    description: 'Panel de administración para tu programa de lealtad.',
    start_url: '/negocio/dashboard',
    display: 'standalone',
    background_color: '#F3F4F6', // light gray
    theme_color: '#3B82F6', // default blue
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
