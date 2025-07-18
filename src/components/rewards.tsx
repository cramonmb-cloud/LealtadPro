
"use client";

import { useEffect, useState } from "react";
import type { CustomerSession } from '@/app/cliente/dashboard/page';
import type { Reward } from '@/services/rewardService';
import { getRewardsByBusiness } from '@/services/rewardService';
import { useToast } from "@/hooks/use-toast";
import { Gift, Coffee, Utensils, Percent, Star, Footprints, Loader2, CheckCircle2 } from 'lucide-react';
import { Progress } from "@/components/ui/progress";

const iconMap: { [key: string]: React.ElementType } = {
    Gift: Gift,
    Coffee: Coffee,
    Utensils: Utensils,
    Percent: Percent,
};


function RewardItem({ reward, customer }: { reward: Reward; customer: CustomerSession }) {
  const isPoints = reward.mechanic === 'points';
  const currentValue = isPoints ? (customer.points || 0) : (customer.visits || 0);
  const targetValue = reward.value;
  const canRedeem = currentValue >= targetValue;
  const progress = targetValue > 0 ? Math.min((currentValue / targetValue) * 100, 100) : 0;
  
  const Icon = iconMap[reward.icon];

  return (
    <div className={`flex flex-col gap-4 p-4 bg-card rounded-lg border hover:border-primary/50 transition-colors duration-300 hover:bg-card/90 ${!canRedeem && 'opacity-70'}`}>
      <div className="flex items-center justify-between">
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
              {isPoints ? <Star className="h-4 w-4 text-yellow-500" /> : <Footprints className="h-4 w-4 text-primary/80" />}
              <p className={`font-bold font-headline text-lg ${canRedeem ? 'text-primary' : 'text-muted-foreground'}`}>
                  {targetValue.toLocaleString()}
              </p>
          </div>
          <p className="text-xs text-muted-foreground font-body">{isPoints ? 'puntos' : 'visitas'}</p>
        </div>
      </div>
      <div>
         <div className="flex justify-between text-xs text-muted-foreground mb-1.5">
           <span>Progreso</span>
           <span>
            {canRedeem ? (
              <span className="font-bold text-green-600 flex items-center gap-1">
                ¡Listo para canjear! <CheckCircle2 className="h-4 w-4" />
              </span>
            ) : (
               <span className="font-medium">{currentValue.toLocaleString()} / {targetValue.toLocaleString()}</span>
            )}
           </span>
         </div>
         <Progress value={progress} className={`h-2 ${canRedeem ? '[&>div]:bg-green-500' : ''}`} />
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
