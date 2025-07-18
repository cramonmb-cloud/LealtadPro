
"use client";

import { useEffect, useState } from "react";
import type { CustomerSession } from '@/app/cliente/dashboard/page';
import type { Reward } from '@/services/rewardService';
import { getRewardsByBusiness } from '@/services/rewardService';
import { useToast } from "@/hooks/use-toast";
import { Gift, Coffee, Utensils, Percent, Star, Footprints, Loader2, CheckCircle2, Award, Sparkles } from 'lucide-react';
import { Progress } from "@/components/ui/progress";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { redeemRewardForCustomer, updateCustomerInSession } from "@/services/customerService";


const iconMap: { [key: string]: React.ElementType } = {
    Gift: Gift,
    Coffee: Coffee,
    Utensils: Utensils,
    Percent: Percent,
};


function RewardItem({ reward, customer, onRedeem }: { reward: Reward; customer: CustomerSession, onRedeem: (reward: Reward) => void }) {
  const isPoints = reward.mechanic === 'points';
  const currentValue = isPoints ? (customer.points || 0) : (customer.visits || 0);
  const targetValue = reward.value;
  const canRedeem = currentValue >= targetValue;
  const progress = targetValue > 0 ? Math.min((currentValue / targetValue) * 100, 100) : 0;
  
  const Icon = iconMap[reward.icon];

  const WrapperComponent = canRedeem ? 'button' : 'div';

  return (
    <WrapperComponent 
      className={cn(
        "flex flex-col gap-4 p-4 bg-card rounded-lg border text-left",
        canRedeem 
          ? "hover:border-primary/50 transition-all duration-300 hover:bg-card/90 cursor-pointer shadow-sm" 
          : "opacity-70"
      )}
      onClick={() => canRedeem && onRedeem(reward)}
      aria-disabled={!canRedeem}
    >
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
    </WrapperComponent>
  );
}

export function Rewards({ customerSession, onSessionUpdate }: { customerSession: CustomerSession, onSessionUpdate: (session: CustomerSession) => void }) {
  const [rewards, setRewards] = useState<Reward[]>([]);
  const [loading, setLoading] = useState(true);
  const [redeeming, setRedeeming] = useState(false);
  const { toast } = useToast();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedReward, setSelectedReward] = useState<Reward | null>(null);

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

  const handleRedeemClick = (reward: Reward) => {
    setSelectedReward(reward);
    setIsModalOpen(true);
  };
  
  const handleRedeemConfirm = async () => {
    if (!selectedReward) return;

    setRedeeming(true);
    try {
      const updatedCustomer = await redeemRewardForCustomer(customerSession.id, selectedReward);
      
      const updatedSession = { ...customerSession, ...updatedCustomer };
      onSessionUpdate(updatedSession);
      updateCustomerInSession(updatedSession); // Update localStorage
      
      toast({
          title: "¡Recompensa Canjeada!",
          description: `Has canjeado "${selectedReward?.name}".`,
      });
      setIsModalOpen(false);
      setSelectedReward(null);

    } catch (error) {
       const message = error instanceof Error ? error.message : "Ocurrió un error inesperado.";
       toast({ variant: 'destructive', title: 'Error al canjear', description: message });
    } finally {
       setRedeeming(false);
    }
  }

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

  const SelectedRewardIcon = selectedReward ? iconMap[selectedReward.icon] : null;

  return (
    <div className="w-full space-y-10">
      <section>
        <h2 className="text-3xl font-bold mb-4 font-headline">Recompensas Disponibles</h2>
        <div className="space-y-4">
          {rewards.map((reward) => (
            <RewardItem key={reward.id} reward={reward} customer={customerSession} onRedeem={handleRedeemClick} />
          ))}
        </div>
      </section>

      <Dialog open={isModalOpen} onOpenChange={(isOpen) => !redeeming && setIsModalOpen(isOpen)}>
        <DialogContent className="max-w-sm text-center">
          <DialogHeader className="flex flex-col items-center">
            <div className="p-4 bg-yellow-100 rounded-full mb-4 border-4 border-yellow-200">
               {SelectedRewardIcon ? (
                  <SelectedRewardIcon className="h-10 w-10 text-yellow-500" />
               ) : (
                  <Award className="h-10 w-10 text-yellow-500" />
               )}
            </div>
            <DialogTitle className="text-2xl font-bold font-headline">¡Felicidades!</DialogTitle>
            <DialogDescription className="text-base">
              Desbloqueaste la recompensa:
              <strong className="block text-lg text-foreground mt-1">{selectedReward?.name}</strong>
            </DialogDescription>
          </DialogHeader>
          
          <div className="my-6">
            <p className="text-lg font-medium">
              Muestra esta pantalla en el mostrador para validar tu premio.
            </p>
          </div>

          <DialogFooter className="flex-col gap-2">
            <Button size="lg" className="w-full" onClick={handleRedeemConfirm} disabled={redeeming}>
              {redeeming ? (
                <>
                  <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                  Canjeando...
                </>
              ) : (
                <>
                  <Sparkles className="mr-2 h-5 w-5" />
                  Canjear Ahora
                </>
              )}
            </Button>
            <p className="text-xs text-muted-foreground px-4">
              No presiones 'Canjear Ahora' hasta que el personal del negocio te lo indique.
            </p>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
