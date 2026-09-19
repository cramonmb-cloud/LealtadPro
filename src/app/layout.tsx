
import type {Metadata} from 'next';
import { ThemeProvider } from '@/hooks/use-theme';
import './globals.css';
import { Toaster } from '@/components/ui/toaster';

import { getGeneralSettings } from '@/services/settingsService';

export async function generateMetadata() {
  const settings = await getGeneralSettings().catch(() => null);
  const logo = settings?.appLogoUrl;
  
  const icons = logo ? {
    icon: logo,
    shortcut: logo,
    apple: logo,
  } : undefined;

  const baseUrl = process.env.NEXT_PUBLIC_APP_URL
    || (process.env.NEXT_PUBLIC_VERCEL_URL ? `https://${process.env.NEXT_PUBLIC_VERCEL_URL}` : 'http://localhost:9002');

  return {
    metadataBase: new URL(baseUrl),
    title: settings?.appName || 'Lealtad Pro',
    description: 'Tu centro de recompensas de lealtad',
    ...(icons ? { icons } : {}),
    manifest: '/manifest.webmanifest',
  };
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link href="https://fonts.googleapis.com/css2?family=Poppins:wght@400;600;700&display=swap" rel="stylesheet" />
        <link href="https://fonts.googleapis.com/css2?family=PT+Sans:wght@400;700&display=swap" rel="stylesheet" />
        <meta name="theme-color" content="#A020F0" />
      </head>
      <body className="font-body antialiased" suppressHydrationWarning>
        <ThemeProvider
          attribute="class"
          defaultTheme="ocean"
          enableSystem={false}
        >
          {children}
          <Toaster />
        </ThemeProvider>
      </body>
    </html>
  );
}
