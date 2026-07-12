"use client";

import { use, useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Award, Loader2, Phone, CreditCard, ArrowRight, UserPlus } from 'lucide-react';
import { useToast } from "@/hooks/use-toast";
import { useTheme } from "@/hooks/use-theme";
import { getClientByUser, type Client } from '@/services/clientService';
import { findCardByCode, addCard, type LoyaltyCard } from '@/services/loyaltyCardService';
import { findCustomersByPhone, getCustomer, createCustomerAndAssignCard } from '@/services/customerService';
import QRCode from "react-qr-code";
import { getGeneralSettings, type GeneralSettings } from '@/services/settingsService';
import { cn } from '@/lib/utils';

function PublicityBanner({ settings }: { settings: GeneralSettings }) {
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

export default function BusinessLandingPage({ params }: { params: Promise<{ businessSlug: string }> }) {
  const { businessSlug } = use(params);
  const router = useRouter();
  const { toast } = useToast();
  const { setTheme } = useTheme();

  const [business, setBusiness] = useState<Client | null>(null);
  const [loadingBusiness, setLoadingBusiness] = useState(true);
  const [inputValue, setInputValue] = useState('');
  const [checkingInput, setCheckingInput] = useState(false);
  const [error, setError] = useState('');

  // Flow control states
  const [viewState, setViewState] = useState<'login' | 'animation' | 'register'>('login');
  
  // Registration specific states
  const [targetCard, setTargetCard] = useState<LoyaltyCard | null>(null);
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [registering, setRegistering] = useState(false);

  // Card generation state
  const [generatedCode, setGeneratedCode] = useState<string | null>(null);

  // App settings for Publicity Banner
  const [settings, setSettings] = useState<GeneralSettings | null>(null);

  useEffect(() => {
    const fetchBusiness = async () => {
      try {
        const found = await getClientByUser(businessSlug);
        if (found) {
          setBusiness(found);
          if (found.theme) {
            setTheme(found.theme);
          }
        }
      } catch (err) {
        console.error("Error fetching business:", err);
      } finally {
        setLoadingBusiness(false);
      }
    };
    
    const fetchSettings = async () => {
      try {
        const fetchedSettings = await getGeneralSettings();
        setSettings(fetchedSettings);
      } catch (err) {
        console.error("Error fetching app settings for business slug landing page", err);
      }
    };

    fetchBusiness();
    fetchSettings();
  }, [businessSlug, setTheme]);

  const handleCheckInput = async () => {
    setError('');
    const value = inputValue.trim();
    if (!value) {
      setError('Por favor, ingresa tu número de celular o código de tarjeta.');
      return;
    }

    setCheckingInput(true);
    try {
      // 1. Try to check if it's a card code (exactly 6 digits)
      const isDigitsOnly = /^\d+$/.test(value);
      if (isDigitsOnly && value.length === 6) {
        const card = await findCardByCode(value);
        if (card) {
          if (card.businessId !== business?.id) {
            setError('Esta tarjeta no pertenece a este negocio.');
            setCheckingInput(false);
            return;
          }

          if (card.status === 'Unassigned') {
            // Card is unassigned, proceed to registration form
            setTargetCard(card);
            setViewState('register');
            toast({
              title: "Tarjeta Válida",
              description: "Por favor, completa tus datos para registrarte.",
            });
          } else if (card.status === 'Assigned' && card.customerId) {
            const customer = await getCustomer(card.customerId);
            if (customer) {
              const sessionData = { ...customer, card };
              localStorage.setItem('customer-session', JSON.stringify(sessionData));
              toast({ title: "¡Bienvenido de vuelta!", description: `Ingresando como ${customer.fullName}` });
              router.push('/cliente/dashboard');
            } else {
              setError('No se pudo encontrar el perfil de cliente asociado a esta tarjeta.');
            }
          }
          setCheckingInput(false);
          return;
        }
      }

      // 2. Try to search by phone number
      const customers = await findCustomersByPhone(value);
      const businessCustomer = customers.find(c => c.card.businessId === business?.id);

      if (businessCustomer) {
        const sessionData = { ...businessCustomer.customer, card: businessCustomer.card };
        localStorage.setItem('customer-session', JSON.stringify(sessionData));
        toast({ title: "¡Bienvenido de vuelta!", description: `Ingresando como ${businessCustomer.customer.fullName}` });
        router.push('/cliente/dashboard');
      } else {
        // Phone number is not registered for this business
        setError(`El número celular o código no está registrado en ${business?.businessName || 'este negocio'}. Puedes generar una nueva tarjeta para comenzar.`);
      }
    } catch (err) {
      console.error(err);
      setError('Ocurrió un error al procesar el ingreso. Intenta de nuevo.');
    } finally {
      setCheckingInput(false);
    }
  };

  const handleGenerateCard = async () => {
    if (!business) return;
    setCheckingInput(true);
    setError('');
    try {
      const newCard = await addCard(business.id, 'client');
      setGeneratedCode(newCard.code);
      setTargetCard(newCard);
      setInputValue(newCard.code);
      setViewState('animation');
      toast({
        title: "¡Tarjeta Generada!",
        description: `Código generado: ${newCard.code}`,
      });
    } catch (err) {
      console.error("Error generating card:", err);
      setError('No se pudo generar la tarjeta de fidelidad.');
    } finally {
      setCheckingInput(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!targetCard) return;

    setRegistering(true);
    setError('');

    try {
      await createCustomerAndAssignCard({
        fullName,
        phone,
        cardId: targetCard.id,
      });

      toast({
        title: "¡Registro Completado!",
        description: "Tu cuenta ha sido creada exitosamente.",
      });

      router.push('/cliente/dashboard');
    } catch (err) {
      console.error(err);
      setError(err instanceof Error ? err.message : 'Error al registrar el cliente.');
    } finally {
      setRegistering(false);
    }
  };

  if (loadingBusiness) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-background text-foreground">
        <Loader2 className="h-8 w-8 animate-spin" />
        <p className="mt-4">Cargando negocio...</p>
      </div>
    );
  }

  if (!business) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-background text-foreground p-4">
        <Card className="w-full max-w-sm text-center">
          <CardHeader>
            <CardTitle className="text-2xl font-bold">Negocio No Encontrado</CardTitle>
            <CardDescription>
              La dirección que ingresaste no corresponde a ningún negocio activo.
            </CardDescription>
          </CardHeader>
          <CardFooter className="flex justify-center">
            <Button onClick={() => router.push('/')}>Ir a la Página Principal</Button>
          </CardFooter>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-background text-foreground p-4">
      <div className="flex flex-col items-center text-center gap-3 mb-8">
        <Avatar className="h-24 w-24 border shadow-md">
          <AvatarImage src={business.logoUrl} alt={business.businessName} />
          <AvatarFallback className="bg-primary/10">
            <Award className="h-12 w-12 text-primary" />
          </AvatarFallback>
        </Avatar>
        <h1 className="text-4xl font-bold font-headline text-primary">
          {business.businessName}
        </h1>
        <p className="text-muted-foreground text-sm max-w-xs">
          {business.address || '¡Regístrate y acumula visitas/puntos en tus compras!'}
        </p>
      </div>

      {viewState === 'login' ? (
        <Card className="w-full max-w-md shadow-2xl">
          <CardHeader className="text-center">
            <CardTitle className="text-2xl font-headline">Tarjeta de Lealtad o Celular</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-4">
            {error && (
              <Alert variant="destructive">
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}
            <div className="grid gap-2">
              <Input
                id="input-value"
                type="tel"
                placeholder="Ej. celular o tarjeta de 6 dígitos"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && !checkingInput && handleCheckInput()}
                disabled={checkingInput}
                className="h-12 text-xl text-center"
              />
            </div>

            <Button 
              className="w-full h-12 text-base mt-2" 
              onClick={handleCheckInput} 
              disabled={!inputValue || checkingInput}
            >
              {checkingInput && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Continuar <ArrowRight className="ml-2 h-4 w-4" />
            </Button>

            <div className="relative my-4">
              <div className="absolute inset-0 flex items-center">
                <span className="w-full border-t" />
              </div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-card px-2 text-muted-foreground">¿Eres nuevo?</span>
              </div>
            </div>

            <Button 
              variant="outline" 
              className="w-full h-12 text-base" 
              onClick={handleGenerateCard} 
              disabled={checkingInput}
            >
              <UserPlus className="mr-2 h-4 w-4" /> Generar Nueva Tarjeta
            </Button>
          </CardContent>
        </Card>
      ) : viewState === 'animation' ? (
        <div className="w-full max-w-md flex flex-col items-center gap-8 animate-in zoom-in-95 duration-500">
          <style>{`
            @keyframes float {
              0%, 100% { transform: translateY(0px) rotate(-1deg); }
              50% { transform: translateY(-15px) rotate(1deg); }
            }
            .animate-float {
              animation: float 4s ease-in-out infinite;
            }
          `}</style>
          
          <div 
            className="w-full aspect-[1.586/1] rounded-2xl relative p-6 text-white overflow-hidden shadow-2xl border border-white/20 animate-float flex flex-col justify-between"
            style={{ 
              background: business.cardColor || undefined,
              backgroundColor: !business.cardColor ? 'var(--primary)' : undefined
            }}
          >
            {/* Holographic reflection effect overlay */}
            <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/10 to-transparent pointer-events-none" />
            
            {/* Glossy top highlight */}
            <div className="absolute -top-1/2 -left-1/2 w-full h-full bg-white/5 rounded-full blur-2xl transform rotate-45 pointer-events-none" />

            <div className="w-full flex items-center justify-between gap-4 h-full">
              {/* Left Column: Logo, Name, Code */}
              <div className="flex flex-col justify-between h-full py-1">
                <div>
                  <Avatar className="h-16 w-16 border-2 border-white/30 bg-white/10 shadow-lg">
                    <AvatarImage src={business.logoUrl} alt={business.businessName} />
                    <AvatarFallback className="text-white"><Award className="h-8 w-8" /></AvatarFallback>
                  </Avatar>
                  <h3 className="font-bold text-xl mt-2 tracking-wide font-headline line-clamp-1 drop-shadow-sm">
                    {business.businessName}
                  </h3>
                </div>
                <div>
                  <span className="text-[10px] uppercase tracking-widest text-white/70 block mb-0.5">Código de Tarjeta</span>
                  <span className="font-mono text-3xl font-extrabold tracking-[0.1em] drop-shadow-md">
                    {targetCard?.code}
                  </span>
                </div>
              </div>

              {/* Right Column: QR Code */}
              <div className="flex flex-col items-center justify-center h-full">
                <div className="bg-white p-2.5 rounded-2xl shadow-xl flex items-center justify-center border border-white/20 shrink-0">
                  <QRCode 
                    value={targetCard?.code || ''} 
                    size={90}
                    style={{ height: "auto", maxWidth: "100%", width: "90px" }}
                  />
                </div>
                <span className="text-[9px] uppercase tracking-widest text-white/60 mt-2 font-medium">Escanea en Caja</span>
              </div>
            </div>
          </div>

          <div className="w-full flex flex-col gap-4 text-center">
            <h2 className="text-2xl font-bold font-headline">¡Tu Tarjeta está Lista!</h2>
            <p className="text-muted-foreground text-sm max-w-xs mx-auto">
              Hemos creado tu tarjeta digital con el código <span className="font-bold font-mono text-foreground">{targetCard?.code}</span>. Completa tu registro para guardarla.
            </p>
            <Button className="w-full h-12 text-base mt-2" onClick={() => setViewState('register')}>
              Registrar Mis Datos <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </div>
        </div>
      ) : (
        <Card className="w-full max-w-md shadow-2xl animate-in fade-in">
          <CardHeader>
            <CardTitle className="text-2xl font-headline">Crear tu Perfil</CardTitle>
          </CardHeader>
          <form onSubmit={handleRegister}>
            <CardContent className="grid gap-4">
              {error && (
                <Alert variant="destructive">
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}

              {generatedCode && (
                <Alert className="bg-primary/5 border-primary/20">
                  <AlertDescription>
                    Se ha generado la tarjeta: <strong className="text-lg font-mono tracking-wider ml-1 text-primary">{generatedCode}</strong>.
                  </AlertDescription>
                </Alert>
              )}

              <div className="grid gap-2">
                <Label htmlFor="fullName">Nombre Completo</Label>
                <Input
                  id="fullName"
                  placeholder="Tu nombre y apellido"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  required
                  disabled={registering}
                />
              </div>

              <div className="grid gap-2">
                <Label htmlFor="phone">Número de Celular</Label>
                <Input
                  id="phone"
                  type="tel"
                  placeholder="Tu número telefónico"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  required
                  disabled={registering}
                />
              </div>
            </CardContent>
            <CardFooter className="flex flex-col gap-2">
              <Button type="submit" className="w-full h-12 text-base" disabled={registering}>
                {registering && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Registrar Tarjeta
              </Button>
              <Button 
                type="button" 
                variant="ghost" 
                className="w-full" 
                onClick={() => {
                  setViewState('login');
                  setGeneratedCode(null);
                  setTargetCard(null);
                  setInputValue('');
                }}
                disabled={registering}
              >
                Volver
              </Button>
            </CardFooter>
          </form>
        </Card>
      )}

      {viewState === 'login' && settings && <PublicityBanner settings={settings} />}
    </div>
  );
}
