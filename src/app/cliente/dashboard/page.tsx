
"use client";

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Header } from '@/components/header';
import { Footer } from '@/components/footer';
import { LoyaltyCard } from '@/components/loyalty-card';
import { Rewards } from '@/components/rewards';
import { Loader2, RefreshCw } from 'lucide-react';
import type { Customer } from '@/services/customerService';
import { getCustomer, findCustomersByPhone } from '@/services/customerService';
import type { LoyaltyCard as LoyaltyCardType } from '@/services/loyaltyCardService';
import { useTheme } from '@/hooks/use-theme';
import { TransactionHistory } from '@/components/transaction-history';
import { Separator } from '@/components/ui/separator';
import { getClient, type Client } from '@/services/clientService';
import { VisitasRecompensaCard } from '@/components/cliente/visitas-recompensa-card';
import { Button } from '@/components/ui/button';
import Link from 'next/link';

export type CustomerSession = Customer & { card: LoyaltyCardType };

export default function DashboardPage() {
  const [session, setSession] = useState<CustomerSession | null>(null);
  const [business, setBusiness] = useState<Client | null>(null);
  const [loading, setLoading] = useState(true);
  const [hasMultipleProfiles, setHasMultipleProfiles] = useState(false);
  const router = useRouter();
  const { setTheme } = useTheme();

  useEffect(() => {
    const sessionData = localStorage.getItem('customer-session');
    if (!sessionData) {
      router.push('/');
      return;
    }
    
    const parsedSession: CustomerSession = JSON.parse(sessionData);

    const fetchAllData = async () => {
      try {
        // Fetch the latest customer data to ensure points/visits are up to date
        const freshCustomer = await getCustomer(parsedSession.id);
        if (!freshCustomer) {
            // If customer not found, session is invalid
            localStorage.removeItem('customer-session');
            router.push('/');
            return;
        }

        // Create the updated session object
        const updatedSession = { ...freshCustomer, card: parsedSession.card };
        setSession(updatedSession);
        // Save the fresh data back to localStorage
        localStorage.setItem('customer-session', JSON.stringify(updatedSession));

        if (parsedSession.card.businessId) {
          const businessData = await getClient(parsedSession.card.businessId);
          if (businessData) {
            setTheme(businessData.theme || 'ocean');
            setBusiness(businessData);
          } else {
            setTheme('ocean'); // Fallback to default theme
          }
        }
        
        // Check for multiple profiles
        const profiles = await findCustomersByPhone(freshCustomer.phone);
        if (profiles.length > 1) {
          setHasMultipleProfiles(true);
        }


      } catch (error) {
        console.error("Failed to fetch fresh customer data.", error);
        // Fallback to existing session data on error
        setSession(parsedSession); 
      } finally {
        setLoading(false);
      }
    };

    fetchAllData();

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

  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      <Header businessName={business.businessName} logoUrl={business.logoUrl} />
      <main className="flex-grow container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 lg:gap-12 items-start">
          <div className="lg:col-span-1 flex flex-col items-center gap-8 lg:sticky lg:top-8">
            <LoyaltyCard customerSession={session} businessLogoUrl={business.logoUrl} onSessionUpdate={handleSessionUpdate} />
             <VisitasRecompensaCard
                customerSession={session}
                business={business}
                onSessionUpdate={handleSessionUpdate}
              />
          </div>
          <div className="lg:col-span-2 space-y-12">
            <Rewards customerSession={session} onSessionUpdate={handleSessionUpdate} />
            <TransactionHistory customerId={session.id} />
          </div>
        </div>
      </main>

      {hasMultipleProfiles && (
        <div className="fixed bottom-0 left-0 right-0 p-4 flex justify-center z-10">
          <Button asChild size="lg" className="shadow-2xl animate-in slide-in-from-bottom-5 duration-500">
            <Link href="/cliente/seleccionar-negocio">
              <RefreshCw className="mr-2 h-5 w-5" />
              Seleccionar Otro Negocio
            </Link>
          </Button>
        </div>
      )}

      <Footer />
    </div>
  );
}
