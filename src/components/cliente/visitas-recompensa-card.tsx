
"use client";

import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import { Star, Loader2, Sparkles, Award, Droplet, Coffee, Heart } from "lucide-react";
import type { CustomerSession } from "@/app/cliente/dashboard/page";
import type { Client, StampIcon } from "@/services/clientService";
import type { RewardWithId } from "@/services/rewardService";
import { useToast } from "@/hooks/use-toast";
import { redeemRewardForCustomer, updateCustomerInSession } from "@/services/customerService";
import { CelebrationModal } from "@/components/celebration-modal";
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar";

interface VisitasRecompensaCardProps {
  customerSession: CustomerSession;
  business: Client;
  onSessionUpdate: (session: CustomerSession) => void;
}

const StampIconComponent = ({ icon, businessLogoUrl, filled }: { icon: StampIcon, businessLogoUrl?: string, filled: boolean }) => {
    const iconClass = cn(
        "transition-all duration-500",
        filled ? "text-primary fill-primary" : "text-primary/30"
    );

    if (icon === 'logo') {
        return (
            <Avatar className={cn("h-6 w-6 transition-opacity duration-500", !filled && "opacity-30")}>
                <AvatarImage src={businessLogoUrl} alt="Logo" />
                <AvatarFallback>?</AvatarFallback>
            </Avatar>
        )
    }

    switch(icon) {
        case 'coffee':
            return <Coffee className={iconClass} />;
        case 'heart':
            return <Heart className={iconClass} />;
        case 'water-drop':
        default:
            return <Droplet className={iconClass} />;
    }
}


export function VisitasRecompensaCard({
  customerSession,
  business,
  onSessionUpdate,
}: VisitasRecompensaCardProps) {
  const { toast } = useToast();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [redeeming, setRedeeming] = useState(false);
  const [showCelebration, setShowCelebration] = useState(false);

  const { visits: totalVisits, fullName } = customerSession;
  const { visitCardSettings } = business;
  
  const replacePlaceholders = (text: string) => {
    return text.replace(/{cliente}/g, fullName);
  }

  const targetVisits = visitCardSettings?.targetVisits || 10;
  const title = replacePlaceholders(visitCardSettings?.title || 'TARJETA DE LEALTAD');
  const description = replacePlaceholders(visitCardSettings?.description || `¡Realiza ${targetVisits-1} compras y la #${targetVisits} será GRATIS!`);
  const stampIcon = visitCardSettings?.stampIcon || 'water-drop';
  const redemptionTitle = replacePlaceholders(visitCardSettings?.redemptionTitle || '¡Felicidades!');
  const redemptionDescription = replacePlaceholders(visitCardSettings?.redemptionDescription || description);
  const redemptionInstructions = replacePlaceholders(visitCardSettings?.redemptionInstructions || 'Muestra esta pantalla en el mostrador para validar tu premio.');

  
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
      
      setIsModalOpen(false);
      setShowCelebration(true);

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
                        <StampIconComponent icon={stampIcon} businessLogoUrl={business.logoUrl} filled={item <= totalVisits} />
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
            <DialogTitle className="text-2xl font-bold font-headline">{redemptionTitle}</DialogTitle>
            <DialogDescription className="text-base">
              {redemptionDescription}
            </DialogDescription>
          </DialogHeader>
          
          <div className="my-6">
            <p className="text-lg font-medium">
              {redemptionInstructions}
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
        logoUrl={business.logoUrl}
        businessName={fullName}
        title={redemptionTitle}
        description={redemptionDescription}
      />
    </>
  );
}
