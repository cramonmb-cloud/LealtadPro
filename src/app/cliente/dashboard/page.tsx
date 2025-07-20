
"use client";

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Header } from '@/components/header';
import { Footer } from '@/components/footer';
import { LoyaltyCard } from '@/components/loyalty-card';
import { Rewards } from '@/components/rewards';
import { Loader2 } from 'lucide-react';
import type { Customer } from '@/services/customerService';
import { getCustomer } from '@/services/customerService';
import type { LoyaltyCard as LoyaltyCardType } from '@/services/loyaltyCardService';
import { useTheme } from '@/hooks/use-theme';
import { TransactionHistory } from '@/components/transaction-history';
import { Separator } from '@/components/ui/separator';
import { getClient } from '@/services/clientService';
import { VisitasRecompensaCard } from '@/components/cliente/visitas-recompensa-card';

export type CustomerSession = Customer & { card: LoyaltyCardType };

export default function DashboardPage() {
  const [session, setSession] = useState<CustomerSession | null>(null);
  const [businessName, setBusinessName] = useState('Fidelidad App');
  const [businessLogo, setBusinessLogo] = useState<string | undefined>(undefined);
  const [loading, setLoading] = useState(true);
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
          const business = await getClient(parsedSession.card.businessId);
          if (business) {
            setTheme(business.theme || 'ocean');
            setBusinessName(business.businessName);
            setBusinessLogo(business.logoUrl);
          } else {
            setTheme('ocean'); // Fallback to default theme
          }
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

  if (loading || !session) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin mr-2" />
        Cargando...
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      <Header businessName={businessName} logoUrl={businessLogo} />
      <main className="flex-grow container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 lg:gap-12 items-start">
          <div className="lg:col-span-1 flex flex-col items-center gap-8 lg:sticky lg:top-8">
            <LoyaltyCard customerSession={session} businessLogoUrl={businessLogo} onSessionUpdate={handleSessionUpdate} />
             <VisitasRecompensaCard
                totalVisits={session.visits}
                targetVisits={10}
                businessName={businessName}
              />
          </div>
          <div className="lg:col-span-2 space-y-12">
            <Rewards customerSession={session} onSessionUpdate={handleSessionUpdate} />
            <Separator />
            <TransactionHistory customerId={session.id} />
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
