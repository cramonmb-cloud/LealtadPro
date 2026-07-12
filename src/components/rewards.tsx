
"use client";

import { useEffect, useState } from "react";
import type { CustomerSession } from '@/app/cliente/dashboard/page';
import type { Reward } from '@/services/rewardService';
import { getRewardsByBusiness } from '@/services/rewardService';
import { useToast } from "@/hooks/use-toast";
import { Gift, Coffee, Utensils, Percent, Star, Footprints, Loader2, CheckCircle, Award, Sparkles } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { redeemRewardForCustomer, updateCustomerInSession } from "@/services/customerService";
import { CelebrationModal } from "@/components/celebration-modal";

const iconMap: { [key: string]: React.ElementType } = {
    Gift: Gift,
    Coffee: Coffee,
    Utensils: Utensils,
    Percent: Percent,
};

function RewardItem({ reward, customer, businessLogoUrl, onRedeem }: { reward: Reward; customer: CustomerSession, businessLogoUrl?: string, onRedeem: (reward: Reward) => void }) {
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
        "group relative flex flex-col items-center justify-between gap-4 rounded-xl border p-6 text-center transition-all duration-300",
        canRedeem 
          ? "cursor-pointer bg-primary/5 border-primary/20 shadow-lg hover:border-primary/60 hover:shadow-xl" 
          : "bg-card opacity-70"
      )}
      onClick={() => canRedeem && onRedeem(reward)}
      aria-disabled={!canRedeem}
    >
      {canRedeem && (
        <div className="absolute top-3 right-3 p-1 bg-green-500 text-white rounded-full">
            <CheckCircle className="h-4 w-4" />
        </div>
      )}
       <div className="relative">
         <svg className="h-24 w-24" viewBox="0 0 36 36">
            <path
              className="text-primary/10"
              d="M18 2.0845
                a 15.9155 15.9155 0 0 1 0 31.831
                a 15.9155 15.9155 0 0 1 0 -31.831"
              fill="none"
              stroke="currentColor"
              strokeWidth="3"
            />
            <path
              className={cn("transition-all duration-500", canRedeem ? 'text-green-500' : 'text-primary')}
              d="M18 2.0845
                a 15.9155 15.9155 0 0 1 0 31.831
                a 15.9155 15.9155 0 0 1 0 -31.831"
              fill="none"
              stroke="currentColor"
              strokeWidth="3"
              strokeDasharray={`${progress}, 100`}
            />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
            {reward.icon === 'Logo' ? (
                businessLogoUrl ? (
                    <img src={businessLogoUrl} alt="Logo" className="h-10 w-10 object-contain rounded-full border bg-white" />
                ) : (
                    <Award className="h-10 w-10 text-primary" />
                )
            ) : Icon ? (
                <Icon className="h-12 w-12 text-primary" />
            ) : (
                <Gift className="h-12 w-12 text-primary" />
            )}
        </div>
      </div>
     
      <div className="flex flex-col flex-grow justify-center">
        <p className="font-bold text-lg leading-tight font-headline">{reward.name}</p>
        <p className="text-sm text-muted-foreground mt-1 font-body">{reward.description}</p>
      </div>
      
      <div className="flex-shrink-0">
          <div className="flex items-baseline gap-1.5 justify-center">
              <p className={`text-3xl font-bold font-headline tracking-tighter ${canRedeem ? 'text-primary' : 'text-muted-foreground'}`}>
                  {targetValue.toLocaleString()}
              </p>
              {isPoints ? <Star className="h-5 w-5 text-yellow-500" /> : <Footprints className="h-5 w-5 text-primary/80" />}
          </div>
          <p className="text-sm text-muted-foreground font-body -mt-1">{isPoints ? 'puntos' : 'visitas'}</p>
      </div>

       <div className="w-full text-center">
           {canRedeem ? (
              <span className="font-bold text-green-600 flex items-center gap-1 justify-center text-sm">
                ¡Listo para canjear!
              </span>
            ) : (
               <span className="font-medium text-muted-foreground text-sm">{currentValue.toLocaleString()} / {targetValue.toLocaleString()}</span>
            )}
       </div>

    </WrapperComponent>
  );
}

export function Rewards({ customerSession, businessLogoUrl, onSessionUpdate }: { customerSession: CustomerSession, businessLogoUrl?: string, onSessionUpdate: (session: CustomerSession) => void }) {
  const [rewards, setRewards] = useState<Reward[]>([]);
  const [loading, setLoading] = useState(true);
  const [redeeming, setRedeeming] = useState(false);
  const { toast } = useToast();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedReward, setSelectedReward] = useState<Reward | null>(null);
  const [showCelebration, setShowCelebration] = useState(false);
  const [celebrationDetails, setCelebrationDetails] = useState({ title: '', message: '' });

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
      
      const rewardName = selectedReward.name;
      setIsModalOpen(false);
      setSelectedReward(null);

      // Trigger custom premium celebration animation
      setCelebrationDetails({
          title: "¡Recompensa Canjeada!",
          message: `Has canjeado con éxito "${rewardName}". ¡Disfruta de tu premio!`
      });
      setShowCelebration(true);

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
            <h2 className="text-3xl font-bold mb-4 font-headline flex items-center justify-center gap-2">
                <Sparkles className="h-8 w-8 text-primary" />
                Recompensas
            </h2>
            <p className="text-muted-foreground">Este negocio aún no ha configurado ninguna recompensa. ¡Vuelve pronto!</p>
        </div>
     );
  }

  const SelectedRewardIcon = selectedReward ? iconMap[selectedReward.icon] : null;

  return (
    <div className="w-full space-y-10">
      <section>
        <h2 className="text-3xl font-bold mb-6 font-headline flex items-center gap-3">
             <Sparkles className="h-8 w-8 text-primary" />
             Recompensas
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {rewards.map((reward) => (
             <RewardItem key={reward.id} reward={reward} customer={customerSession} businessLogoUrl={businessLogoUrl} onRedeem={handleRedeemClick} />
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

      <CelebrationModal
        isOpen={showCelebration}
        onClose={() => setShowCelebration(false)}
        logoUrl={businessLogoUrl}
        businessName={customerSession.fullName}
        title={celebrationDetails.title}
        description={celebrationDetails.message}
      />
    </div>
  );
}

    