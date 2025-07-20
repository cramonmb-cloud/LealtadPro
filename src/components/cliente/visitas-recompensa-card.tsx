
"use client";

import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { Star } from "lucide-react";

interface VisitasRecompensaCardProps {
  totalVisits: number;
  targetVisits: number;
  businessName: string;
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
  totalVisits,
  targetVisits,
  businessName,
}: VisitasRecompensaCardProps) {

  const items = Array.from({ length: targetVisits }, (_, i) => i + 1);
  const rewardItemIndex = targetVisits - 1;

  return (
    <Card className="w-full max-w-md mx-auto shadow-lg bg-card/80 backdrop-blur-sm border-primary/20 rounded-2xl overflow-hidden animate-in fade-in slide-in-from-bottom-4 duration-500">
      <CardContent className="p-6">
        <div className="text-center">
            <h3 className="text-xl font-bold font-headline text-primary">TARJETA DE LEALTAD</h3>
            <p className="text-sm text-muted-foreground">Gracias por ser de nuestros clientes más leales</p>
        </div>
        
        <div className="grid grid-cols-5 gap-4 my-6">
            {items.map((item, index) => (
                <div 
                    key={index} 
                    className={cn(
                        "flex items-center justify-center aspect-square rounded-full border-2 border-dashed",
                        item <= totalVisits ? "border-primary bg-primary/10" : "border-muted-foreground/30",
                        index === rewardItemIndex && "bg-yellow-400 border-yellow-500"
                    )}
                >
                    {index === rewardItemIndex ? (
                        <Star className={cn("h-6 w-6 transition-all duration-500", item <= totalVisits ? "text-white fill-white" : "text-yellow-600")} />
                    ) : (
                        <WaterDropIcon filled={item <= totalVisits} />
                    )}
                </div>
            ))}
        </div>

        <div className="text-center">
            <p className="font-semibold">
                ¡Realiza {targetVisits - 1} pedidos y el pedido #{targetVisits} será completamente GRATIS!
            </p>
            <p className="text-sm font-bold text-muted-foreground mt-1">{businessName}</p>
        </div>
      </CardContent>
    </Card>
  );
}
