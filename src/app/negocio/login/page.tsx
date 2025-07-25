
"use client";

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Building, Loader2, Download } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { authenticateClient } from '@/services/clientService';
import type { GeneralSettings } from '@/services/settingsService';
import { getGeneralSettings } from '@/services/settingsService';
import { cn } from '@/lib/utils';
import { usePwaInstall } from '@/hooks/use-pwa-install';

function PublicityBanner({ settings }: { settings: GeneralSettings }) {
  const bannerType = settings.businessBannerType;
  const bannerText = settings.businessBannerText;
  const bannerImageUrl = settings.businessBannerImageUrl;
  const bannerLinkUrl = settings.businessBannerLinkUrl;

  if (bannerType === 'none' || (!bannerText && !bannerImageUrl)) {
    return null;
  }

  const Wrapper = bannerLinkUrl ? 'a' : 'div';
  const wrapperProps = bannerLinkUrl
    ? { href: bannerLinkUrl, target: '_blank', rel: 'noopener noreferrer' }
    : {};

  return (
    <div className="w-full max-w-sm mt-8">
      <Wrapper {...wrapperProps} className="block group">
        <Card className={cn(
          "transition-all duration-300",
          bannerLinkUrl && "hover:shadow-xl hover:border-primary/50"
        )}>
          {bannerType === 'image' && bannerImageUrl ? (
            <img src={bannerImageUrl} alt="Publicidad" className="w-full h-auto rounded-lg object-cover" />
          ) : bannerType === 'text' && bannerText ? (
            <CardContent className="p-4">
              <div dangerouslySetInnerHTML={{ __html: bannerText }} />
            </CardContent>
          ) : null}
        </Card>
      </Wrapper>
    </div>
  );
}


export default function NegocioLogin() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const { canInstall, install } = usePwaInstall();

  const [settings, setSettings] = useState<GeneralSettings | null>(null);

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const fetchedSettings = await getGeneralSettings();
        setSettings(fetchedSettings);
      } catch (error) {
        console.error("Failed to fetch app settings for business login page", error);
      }
    };
    fetchSettings();
  }, []);

  const handleLogin = async () => {
    setError('');
    setLoading(true);

    if (!username || !password) {
      setError('Por favor, ingresa tu usuario y contraseña.');
      setLoading(false);
      return;
    }

    try {
      const client = await authenticateClient(username, password);
      if (client) {
        // Store client session in localStorage
        localStorage.setItem('business-session', JSON.stringify(client));
        router.push('/negocio/dashboard');
      } else {
        setError('Usuario o contraseña incorrectos.');
      }
    } catch (err) {
      console.error("Login error:", err);
      setError('Ocurrió un error al intentar iniciar sesión.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-background p-4 relative">
       {canInstall && (
        <div className="absolute top-4 right-4">
          <Button variant="outline" onClick={install}>
            <Download className="mr-2 h-4 w-4" />
            Instalar App
          </Button>
        </div>
      )}
      <div className="flex items-center gap-3 mb-8">
        <Building className="h-10 w-10 text-primary" />
        <h1 className="text-4xl font-bold font-headline text-primary">
          Panel de Negocio
        </h1>
      </div>
      <Card className="w-full max-w-sm">
        <CardHeader>
          <CardTitle className="text-2xl font-headline">Inicio de Sesión</CardTitle>
          <CardDescription>
            Ingresa con las credenciales que te proporcionó el administrador.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4">
          {error && (
             <Alert variant="destructive">
               <AlertTitle>Error de Acceso</AlertTitle>
               <AlertDescription>
                 {error}
               </AlertDescription>
             </Alert>
          )}
          <div className="grid gap-2">
            <Label htmlFor="username">Usuario</Label>
            <Input
              id="username"
              type="text"
              placeholder="Ej: cafe_sol"
              required
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              disabled={loading}
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="password">Contraseña</Label>
            <Input
              id="password"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && !loading && handleLogin()}
              disabled={loading}
            />
          </div>
        </CardContent>
        <CardFooter>
          <Button className="w-full" onClick={handleLogin} disabled={loading}>
            {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Ingresar
          </Button>
        </CardFooter>
      </Card>
      
      {settings && <PublicityBanner settings={settings} />}

    </div>
  );
}
