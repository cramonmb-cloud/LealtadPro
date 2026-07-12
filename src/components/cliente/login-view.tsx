
"use client"
import { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Award, Loader2, Download } from 'lucide-react';
import { findCardByCode } from '@/services/loyaltyCardService';
import { findCustomersByPhone, getCustomer } from '@/services/customerService';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { getGeneralSettings, type GeneralSettings } from '@/services/settingsService';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { cn } from '@/lib/utils';
import { usePwaInstall } from '@/hooks/use-pwa-install';

export function PublicityBanner({ settings }: { settings: GeneralSettings }) {
  const bannerType = settings.clientBannerType;
  const bannerText = settings.clientBannerText;
  const bannerImageUrl = settings.clientBannerImageUrl;
  const bannerLinkUrl = settings.clientBannerLinkUrl;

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

export default function LoginView() {
  const [loginValue, setLoginValue] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const router = useRouter();
  const searchParams = useSearchParams();

  const [settings, setSettings] = useState<GeneralSettings | null>(null);
  const [settingsLoading, setSettingsLoading] = useState(true);
  const { canInstall, install } = usePwaInstall();

  useEffect(() => {
    // Check for existing session on mount
    const sessionData = localStorage.getItem('customer-session');
    if (sessionData) {
      router.push('/cliente/dashboard');
      return; // Skip the rest of the logic if already logged in
    }

    const fetchSettings = async () => {
      try {
        const fetchedSettings = await getGeneralSettings();
        setSettings(fetchedSettings);
      } catch (error) {
        console.error("Failed to fetch app settings for login page", error);
      } finally {
        setSettingsLoading(false);
      }
    };
    fetchSettings();
  }, [router]);

  const handleLogin = async (valueToSearch?: string) => {
    const value = valueToSearch || loginValue.trim();
    if (!value) {
      setError('Por favor, ingresa un código o celular.');
      return;
    }
    setLoading(true);
    setError('');

    try {
      const customers = await findCustomersByPhone(value);

      if (customers.length > 1) {
        await router.push(`/cliente/seleccionar-negocio?phone=${value}`);
        return;

      } else if (customers.length === 1) {
        const { customer, card } = customers[0];
        const customerSession = { ...customer, card };
        localStorage.setItem('customer-session', JSON.stringify(customerSession));
        await router.push('/cliente/dashboard');
        return;
      }

      const card = await findCardByCode(value);
      
      if (card) {
        if (card.status === 'Unassigned') {
          await router.push(`/cliente/registro?code=${card.code}`);
        } else if (card.status === 'Assigned' && card.customerId) {
           const assignedCustomer = await getCustomer(card.customerId);
            if (assignedCustomer) {
                const customerSession = { ...assignedCustomer, card };
                localStorage.setItem('customer-session', JSON.stringify(customerSession));
                await router.push('/cliente/dashboard');
                return;
            } else {
                 setError('No se pudo encontrar al cliente asociado a esta tarjeta. Por favor, inicie sesión con su celular.');
            }
        } else {
           setError('El estado de esta tarjeta no es válido o no está asociada a un cliente.');
        }
      } else {
        setError('El código de tarjeta o celular no es válido.');
      }
    } catch (err) {
      console.error("Login error:", err);
      const message = err instanceof Error ? err.message : 'Ocurrió un error al intentar iniciar sesión. Por favor, intenta de nuevo.';
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const phoneFromParams = searchParams.get('phone');
    if (phoneFromParams) {
      setLoginValue(phoneFromParams);
      // Automatically trigger login if phone is in params
      handleLogin(phoneFromParams);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-background text-foreground p-4 relative">
      {canInstall && (
        <div className="absolute top-4 right-4">
          <Button variant="outline" onClick={install}>
            <Download className="mr-2 h-4 w-4" />
            Instalar App
          </Button>
        </div>
      )}

      <div className="flex items-center gap-3 mb-8">
         {settings?.appLogoUrl ? (
          <Avatar className="h-10 w-10">
            <AvatarImage src={settings.appLogoUrl} alt="App Logo" />
            <AvatarFallback>
                <Award className="h-8 w-8 text-primary" />
            </AvatarFallback>
         </Avatar>
         ) : <Award className="h-10 w-10 text-primary" /> }
        <h1 className="text-4xl font-bold font-headline text-primary">
          {settings?.appName || 'Lealtad Pro'}
        </h1>
      </div>
      <Card className="w-full max-w-sm shadow-2xl">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl font-headline">Acceso Cliente</CardTitle>
          <CardDescription>
            Ingresa tu código de tarjeta o número de celular para continuar.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 text-center">
           {error && (
             <Alert variant="destructive">
               <AlertTitle>Error de Acceso</AlertTitle>
               <AlertDescription>
                 {error}
               </AlertDescription>
             </Alert>
          )}
          <div className="grid gap-2">
            <Label htmlFor="customer-id">Código o Celular</Label>
            <Input 
              id="customer-id" 
              type="tel" 
              placeholder="123456" 
              required 
              value={loginValue}
              onChange={(e) => setLoginValue(e.target.value.replace(/\D/g, ''))}
              onKeyPress={(e) => e.key === 'Enter' && !loading && handleLogin()}
              disabled={loading}
              suppressHydrationWarning={true}
              className="h-14 text-3xl text-center font-mono tracking-widest"
            />
          </div>
        </CardContent>
        <CardFooter>
          <Button className="w-full" onClick={() => handleLogin()} disabled={!loginValue || loading}>
            {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Ingresar
          </Button>
        </CardFooter>
      </Card>
      
      {settings && <PublicityBanner settings={settings} />}
      
    </div>
  );
}
