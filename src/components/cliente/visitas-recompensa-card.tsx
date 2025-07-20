
"use client";

import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import { Star, Loader2, Sparkles, Award } from "lucide-react";
import type { CustomerSession } from "@/app/cliente/dashboard/page";
import type { Client } from "@/services/clientService";
import type { RewardWithId } from "@/services/rewardService";
import { useToast } from "@/hooks/use-toast";
import { redeemRewardForCustomer, updateCustomerInSession } from "@/services/customerService";

interface VisitasRecompensaCardProps {
  customerSession: CustomerSession;
  business: Client;
  onSessionUpdate: (session: CustomerSession) => void;
}

const WaterDropIcon = ({ filled }: { filled: boolean }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={cn(
        "transition-all duration-500",
        filled ? "fill-primary text-primary-foreground" : "text-primary/30"
    )}
  >
    <path d="M12 22a7 7 0 0 0 7-7c0-2-1-3.9-3-5.5s-3.5-4-4-6.5c-.5 2.5-2 4.9-4 6.5C6 11.1 5 13 5 15a7 7 0 0 0 7 7z" />
  </svg>
);


export function VisitasRecompensaCard({
  customerSession,
  business,
  onSessionUpdate,
}: VisitasRecompensaCardProps) {
  const { toast } = useToast();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [redeeming, setRedeeming] = useState(false);

  const { visits: totalVisits } = customerSession;
  const { visitCardSettings } = business;

  const targetVisits = visitCardSettings?.targetVisits || 10;
  const title = visitCardSettings?.title || 'TARJETA DE LEALTAD';
  const description = visitCardSettings?.description || `¡Realiza ${targetVisits-1} compras y la #${targetVisits} será GRATIS!`;
  
  const items = Array.from({ length: targetVisits }, (_, i) => i + 1);
  const rewardItemIndex = targetVisits - 1;
  const canRedeem = totalVisits >= targetVisits;

  const visitReward: RewardWithId = {
    id: 'visit-reward',
    businessId: business.id,
    name: `Recompensa por ${targetVisits} Visitas`,
    description: `Recompensa por completar la tarjeta de lealtad.`,
    mechanic: 'visits',
    value: targetVisits,
    icon: 'Gift',
  };

  const handleRedeemClick = () => {
    if (!canRedeem || redeeming) return;
    setIsModalOpen(true);
  };

  const handleRedeemConfirm = async () => {
    setRedeeming(true);
    try {
      const updatedCustomer = await redeemRewardForCustomer(customerSession.id, visitReward);
      const updatedSession = { ...customerSession, ...updatedCustomer };
      onSessionUpdate(updatedSession);
      updateCustomerInSession(updatedSession); // Update localStorage
      
      toast({
          title: "¡Recompensa Canjeada!",
          description: `Has canjeado tu recompensa por visitas.`,
      });
      setIsModalOpen(false);

    } catch (error) {
       const message = error instanceof Error ? error.message : "Ocurrió un error inesperado.";
       toast({ variant: 'destructive', title: 'Error al canjear', description: message });
    } finally {
       setRedeeming(false);
    }
  };

  return (
    <>
    <Card className="w-full max-w-md mx-auto shadow-lg bg-card/80 backdrop-blur-sm border-primary/20 rounded-2xl overflow-hidden animate-in fade-in slide-in-from-bottom-4 duration-500">
      <CardContent className="p-6">
        <div className="text-center">
            <h3 className="text-xl font-bold font-headline text-primary">{title}</h3>
            <p className="text-sm text-muted-foreground">{description}</p>
        </div>
        
        <div className="grid grid-cols-5 gap-4 my-6">
            {items.map((item, index) => (
                <div 
                    key={index} 
                    className={cn(
                        "flex items-center justify-center aspect-square rounded-full border-2 border-dashed",
                        item <= totalVisits && "border-primary bg-primary/10",
                        index !== rewardItemIndex && item > totalVisits && "border-muted-foreground/30",
                        index === rewardItemIndex && canRedeem && "bg-yellow-400 border-yellow-500 animate-pulse cursor-pointer",
                        index === rewardItemIndex && !canRedeem && "bg-muted border-muted-foreground/30"
                    )}
                    onClick={index === rewardItemIndex ? handleRedeemClick : undefined}
                >
                    {index === rewardItemIndex ? (
                        <Star className={cn("h-6 w-6 transition-all duration-500", canRedeem ? "text-white fill-white" : "text-muted-foreground")} />
                    ) : (
                        <WaterDropIcon filled={item <= totalVisits} />
                    )}
                </div>
            ))}
        </div>

        <div className="text-center">
            <p className="text-sm font-bold text-muted-foreground mt-1">{business.businessName}</p>
        </div>
      </CardContent>
    </Card>

    <Dialog open={isModalOpen} onOpenChange={(isOpen) => !redeeming && setIsModalOpen(isOpen)}>
        <DialogContent className="max-w-sm text-center">
          <DialogHeader className="flex flex-col items-center">
            <div className="p-4 bg-yellow-100 rounded-full mb-4 border-4 border-yellow-200">
                <Award className="h-10 w-10 text-yellow-500" />
            </div>
            <DialogTitle className="text-2xl font-bold font-headline">¡Felicidades!</DialogTitle>
            <DialogDescription className="text-base">
              Completaste tu tarjeta de lealtad.
              <strong className="block text-lg text-foreground mt-1">{description}</strong>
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
    </>
  );
}
