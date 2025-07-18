
"use client";

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Header } from '@/components/header';
import { Footer } from '@/components/footer';
import { LoyaltyCard } from '@/components/loyalty-card';
import { Rewards } from '@/components/rewards';
import { Loader2 } from 'lucide-react';
import type { Customer } from '@/services/customerService';
import type { LoyaltyCard as LoyaltyCardType } from '@/services/loyaltyCardService';
import { useTheme } from '@/hooks/use-theme';
import { TransactionHistory } from '@/components/transaction-history';
import { Separator } from '@/components/ui/separator';

export type CustomerSession = Customer & { card: LoyaltyCardType; theme?: string };

export default function DashboardPage() {
  const [session, setSession] = useState<CustomerSession | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const { setTheme } = useTheme();

  useEffect(() => {
    const sessionData = localStorage.getItem('customer-session');
    if (sessionData) {
      const parsedSession: CustomerSession = JSON.parse(sessionData);
      
      // Apply the theme saved in the session immediately on load
      if (parsedSession.theme) {
        setTheme(parsedSession.theme);
      }
      setSession(parsedSession);

    } else {
      // If no session, redirect to login
      router.push('/');
    }
    setLoading(false);
  }, [router, setTheme]);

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
      <Header />
      <main className="flex-grow container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 lg:gap-12 items-start">
          <div className="lg:col-span-1 flex justify-center lg:sticky lg:top-8">
            <LoyaltyCard customerSession={session} />
          </div>
          <div className="lg:col-span-2 space-y-12">
            <Rewards customerSession={session} />
            <Separator />
            <TransactionHistory customerId={session.id} />
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
