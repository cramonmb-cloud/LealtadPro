import { Header } from '@/components/header';
import { Footer } from '@/components/footer';
import { LoyaltyCard } from '@/components/loyalty-card';
import { Rewards } from '@/components/rewards';

export default function DashboardPage() {
  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      <Header />
      <main className="flex-grow container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 lg:gap-12 items-start">
          <div className="lg:col-span-1 flex justify-center lg:sticky lg:top-8">
            <LoyaltyCard />
          </div>
          <div className="lg:col-span-2">
            <Rewards />
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
