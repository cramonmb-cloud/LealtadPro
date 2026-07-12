
"use client";

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Header } from '@/components/header';
import { Footer } from '@/components/footer';
import { LoyaltyCard } from '@/components/loyalty-card';
import { Rewards } from '@/components/rewards';
import { Loader2, RefreshCw, Home, Phone } from 'lucide-react';
import type { Customer } from '@/services/customerService';
import { getCustomer } from '@/services/customerService';
import type { LoyaltyCard as LoyaltyCardType } from '@/services/loyaltyCardService';
import { useTheme } from '@/hooks/use-theme';
import { TransactionHistory } from '@/components/transaction-history';
import { getClient, type Client } from '@/services/clientService';
import { VisitasRecompensaCard } from '@/components/cliente/visitas-recompensa-card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { getGeneralSettings, type GeneralSettings } from '@/services/settingsService';
import { PublicityBanner } from '@/components/cliente/login-view';
import { db } from '@/lib/firebase';
import { doc, onSnapshot } from 'firebase/firestore';

export type CustomerSession = Customer & { card: LoyaltyCardType };

export default function DashboardPage() {
  const [session, setSession] = useState<CustomerSession | null>(null);
  const [business, setBusiness] = useState<Client | null>(null);
  const [loading, setLoading] = useState(true);
  const [isBusinessInfoModalOpen, setIsBusinessInfoModalOpen] = useState(false);
  const [settings, setSettings] = useState<GeneralSettings | null>(null);
  const router = useRouter();
  const { setTheme } = useTheme();

  useEffect(() => {
    const sessionData = localStorage.getItem('customer-session');
    if (!sessionData) {
      router.push('/');
      return;
    }
    
    const parsedSession: CustomerSession = JSON.parse(sessionData);
    let unsubscribeCustomer: (() => void) | undefined;

    const fetchAllData = async () => {
      try {
        const appSettings = await getGeneralSettings();
        if (appSettings) {
          setSettings(appSettings);
        }

        if (parsedSession.card?.businessId) {
          const businessData = await getClient(parsedSession.card.businessId);
          if (businessData) {
            setTheme(businessData.theme || 'ocean');
            setBusiness(businessData);
          } else {
            console.error("Business not found for ID:", parsedSession.card.businessId);
            localStorage.removeItem('customer-session');
            router.push('/');
            return;
          }
        } else {
          console.error("No businessId in card session data");
          localStorage.removeItem('customer-session');
          router.push('/');
          return;
        }

        // Initialize real-time updates for the customer document
        const customerRef = doc(db, "customers", parsedSession.id);
        unsubscribeCustomer = onSnapshot(customerRef, (docSnap) => {
          if (docSnap.exists()) {
            const data = docSnap.data();
            const createdAt = data.createdAt?.toDate ? data.createdAt.toDate() : new Date();
            const updatedSession = {
              id: docSnap.id,
              ...data,
              createdAt,
              loyaltyCardCode: parsedSession.card?.code,
              points: data.points || 0,
              visits: data.visits || 0,
              avatarUrl: data.avatarUrl || '',
              card: parsedSession.card
            } as CustomerSession;

            setSession(updatedSession);
            localStorage.setItem('customer-session', JSON.stringify(updatedSession));
            setLoading(false);
          } else {
            console.error("Customer document not found in real-time listener");
            localStorage.removeItem('customer-session');
            router.push('/');
          }
        }, (error) => {
          console.error("Real-time listener error:", error);
          setSession(parsedSession);
          setLoading(false);
        });
        
      } catch (error) {
        console.error("Failed to initialize dashboard real-time sync.", error);
        setSession(parsedSession); 
        setLoading(false);
      }
    };

    fetchAllData();

    return () => {
      if (unsubscribeCustomer) {
        unsubscribeCustomer();
      }
    };
  }, [router, setTheme]);

  const handleSessionUpdate = (updatedSession: CustomerSession) => {
    setSession(updatedSession);
  };

  if (loading || !session || !business) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin mr-2" />
        Cargando...
      </div>
    );
  }
  
  const isVisitCardEnabled = business.visitCardSettings?.enabled === true;

  return (
    <>
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      <Header 
        businessName={business.businessName} 
        logoUrl={business.logoUrl}
        onBusinessNameClick={() => setIsBusinessInfoModalOpen(true)}
        logoutRedirectPath={`/${business.user}`}
      />
      <main className="flex-grow container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 lg:gap-12 items-start">
          <div className="lg:col-span-1 flex flex-col items-center gap-8 lg:sticky lg:top-8">
            <LoyaltyCard customerSession={session} businessLogoUrl={business.logoUrl} business={business} onSessionUpdate={handleSessionUpdate} />
             {isVisitCardEnabled && (
                <VisitasRecompensaCard
                    customerSession={session}
                    business={business}
                    onSessionUpdate={handleSessionUpdate}
                />
             )}
             {settings && <PublicityBanner settings={settings} />}
          </div>
          <div className="lg:col-span-2 space-y-12">
            <Rewards customerSession={session} businessLogoUrl={business.logoUrl} onSessionUpdate={handleSessionUpdate} />
            <TransactionHistory customerId={session.id} />
          </div>
        </div>
      </main>
      <Footer />
    </div>

    <Dialog open={isBusinessInfoModalOpen} onOpenChange={setIsBusinessInfoModalOpen}>
        <DialogContent className="max-w-md">
            <DialogHeader className="items-center text-center">
                <Avatar className="h-32 w-32 mb-4 border-2">
                    <AvatarImage src={business.logoUrl} alt={business.businessName} />
                    <AvatarFallback>{business.businessName.charAt(0)}</AvatarFallback>
                </Avatar>
                <DialogTitle className="text-2xl font-bold font-headline">{business.businessName}</DialogTitle>
                <DialogDescription>Información de Contacto</DialogDescription>
            </DialogHeader>
            <div className="py-4 space-y-6">
                <div className="flex items-start gap-4">
                    <Home className="h-5 w-5 mt-1 text-primary"/>
                    <div>
                        <p className="font-semibold">Domicilio</p>
                        <p className="text-muted-foreground">{business.address}</p>
                    </div>
                </div>
                 <div className="flex items-start gap-4">
                    <Phone className="h-5 w-5 mt-1 text-primary"/>
                    <div>
                        <p className="font-semibold">Teléfono</p>
                        <a href={`tel:${business.phone}`} className={cn(
                            "text-xl font-bold font-headline text-primary tracking-widest hover:underline",
                            "transition-colors hover:text-primary/80"
                        )}>
                            {business.phone}
                        </a>
                    </div>
                </div>
            </div>
            <div className="flex justify-end">
                <Button variant="outline" onClick={() => setIsBusinessInfoModalOpen(false)}>Cerrar</Button>
            </div>
        </DialogContent>
    </Dialog>
    </>
  );
}
