
"use client";

import { useEffect, useState } from "react";
import type { CustomerSession } from '@/app/cliente/dashboard/page';
import type { Reward } from '@/services/rewardService';
import { getRewardsByBusiness } from '@/services/rewardService';
import { useToast } from "@/hooks/use-toast";
import { Gift, Coffee, Utensils, Percent, Star, Footprints, Loader2 } from 'lucide-react';

const iconMap: { [key: string]: React.ElementType } = {
    Gift: Gift,
    Coffee: Coffee,
    Utensils: Utensils,
    Percent: Percent,
};


function RewardItem({ reward, customer }: { reward: Reward; customer: CustomerSession }) {
  const canRedeem = reward.mechanic === 'points'
    ? customer.points >= reward.value
    : customer.visits >= reward.value;
  
  const Icon = iconMap[reward.icon];

  return (
    <div className={`flex items-center justify-between p-4 bg-card rounded-lg border hover:border-primary/50 transition-colors duration-300 hover:bg-card/90 ${!canRedeem && 'opacity-60'}`}>
      <div className="flex items-center gap-4">
        <div className="bg-primary/10 p-3 rounded-lg">
          {Icon ? <Icon className="h-6 w-6 text-primary" /> : <Gift className="h-6 w-6 text-primary" />}
        </div>
        <div>
          <p className="font-semibold font-headline">{reward.name}</p>
          <p className="text-sm text-muted-foreground font-body">{reward.description}</p>
        </div>
      </div>
      <div className="text-right flex-shrink-0 ml-4">
        <div className="flex items-center gap-1.5 justify-end">
            {reward.mechanic === 'points' ? <Star className="h-4 w-4 text-yellow-500" /> : <Footprints className="h-4 w-4 text-primary/80" />}
            <p className={`font-bold font-headline text-lg ${canRedeem ? 'text-primary' : 'text-muted-foreground'}`}>
                {reward.value.toLocaleString()}
            </p>
        </div>
        <p className="text-xs text-muted-foreground font-body">{reward.mechanic === 'points' ? 'puntos' : 'visitas'}</p>
      </div>
    </div>
  );
}

export function Rewards({ customerSession }: { customerSession: CustomerSession }) {
  const [rewards, setRewards] = useState<Reward[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
      if (!customerSession.card.businessId) return;
      
      const fetchRewards = async () => {
          setLoading(true);
          try {
              const fetchedRewards = await getRewardsByBusiness(customerSession.card.businessId);
              setRewards(fetchedRewards);
          } catch (error) {
              toast({ variant: 'destructive', title: 'Error', description: 'No se pudieron cargar las recompensas.' });
          } finally {
              setLoading(false);
          }
      };

      fetchRewards();
  }, [customerSession.card.businessId, toast]);

  if (loading) {
    return (
        <div className="w-full space-y-10 flex flex-col items-center">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
            <p className="text-muted-foreground">Cargando recompensas...</p>
        </div>
    );
  }
  
  if (rewards.length === 0) {
     return (
        <div className="w-full space-y-10 text-center">
            <h2 className="text-3xl font-bold mb-4 font-headline">Recompensas Disponibles</h2>
            <p className="text-muted-foreground">Este negocio aún no ha configurado ninguna recompensa. ¡Vuelve pronto!</p>
        </div>
     );
  }

  return (
    <div className="w-full space-y-10">
      <section>
        <h2 className="text-3xl font-bold mb-4 font-headline">Recompensas Disponibles</h2>
        <div className="space-y-4">
          {rewards.map((reward) => (
            <RewardItem key={reward.id} reward={reward} customer={customerSession} />
          ))}
        </div>
      </section>
    </div>
  );
}
