
"use client";

import { useState, useEffect, useRef } from "react";
import QRCode from "react-qr-code";
import { Card, CardContent, CardHeader, CardTitle, CardFooter, CardDescription } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { getLoyaltyTier } from '@/lib/loyalty';
import { Star, Phone, Pencil, Footprints } from 'lucide-react';
import type { CustomerSession } from '@/app/cliente/dashboard/page';
import { cn } from "@/lib/utils";

export function LoyaltyCard({ customerSession }: { customerSession: CustomerSession }) {
  const { id, fullName, phone, points = 0, visits = 0, card } = customerSession;
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [avatarSrc, setAvatarSrc] = useState('https://placehold.co/100x100.png');
  const [isHovering, setIsHovering] = useState(false);

  useEffect(() => {
    const savedAvatar = localStorage.getItem(`avatar-${id}`);
    if (savedAvatar) {
      setAvatarSrc(savedAvatar);
    }
  }, [id]);
  
  const currentTier = getLoyaltyTier(points);

  const handleEditClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = reader.result as string;
        localStorage.setItem(`avatar-${id}`, base64String);
        setAvatarSrc(base64String);
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <Card className="w-full max-w-md mx-auto shadow-2xl bg-card/80 backdrop-blur-sm border-primary/20 rounded-2xl overflow-hidden">
      <div className="p-6 bg-primary/5">
        <CardHeader className="flex flex-row items-center gap-4 p-0">
          <div 
            className="relative"
            onMouseEnter={() => setIsHovering(true)}
            onMouseLeave={() => setIsHovering(false)}
          >
            <Avatar className="h-20 w-20 border-2 border-primary">
              <AvatarImage src={avatarSrc} alt={fullName} data-ai-hint="person avatar" />
              <AvatarFallback>{fullName.charAt(0)}</AvatarFallback>
            </Avatar>
            <button
              onClick={handleEditClick}
              className={cn(
                "absolute inset-0 flex items-center justify-center bg-black/50 rounded-full text-white transition-opacity duration-300",
                isHovering ? "opacity-100" : "opacity-0"
              )}
              aria-label="Edit profile picture"
            >
              <Pencil className="w-6 h-6" />
            </button>
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileChange}
              className="hidden"
              accept="image/png, image/jpeg, image/gif"
            />
          </div>
          <div>
            <CardTitle className="text-2xl font-headline text-foreground">{fullName}</CardTitle>
            <p className="text-sm text-muted-foreground flex items-center gap-1.5"><Phone className="w-3 h-3"/>{phone}</p>
          </div>
        </CardHeader>
      </div>
      <CardContent className="p-6 pt-4">
        <div className="flex justify-between items-center my-4">
            <div className='text-left'>
                 <p className="text-sm text-muted-foreground font-body">Nivel Actual</p>
                 <Badge variant="secondary" className="font-bold border-transparent text-base mt-1">
                    <Star className="w-3.5 h-3.5 mr-1.5 text-primary" />
                    {currentTier.name}
                </Badge>
            </div>
             <div className='text-right'>
                <p className="text-sm text-muted-foreground font-body">Balance</p>
                <div className="flex items-center justify-end gap-4 mt-1">
                    <div className="flex items-center gap-1.5">
                       <Star className="w-5 h-5 text-yellow-500" />
                       <p className="text-2xl font-bold font-headline text-primary tracking-tighter">{points.toLocaleString()}</p>
                    </div>
                    <div className="flex items-center gap-1.5">
                       <Footprints className="w-5 h-5 text-primary/80" />
                       <p className="text-2xl font-bold font-headline text-primary tracking-tighter">{visits.toLocaleString()}</p>
                    </div>
                </div>
            </div>
        </div>
        
        <div className="flex justify-center items-center p-4 bg-white rounded-xl shadow-inner my-6 overflow-hidden">
             <QRCode
                value={card.code}
                size={256}
                style={{ height: "auto", maxWidth: "100%", width: "100%" }}
                viewBox={`0 0 256 256`}
             />
        </div>

        <CardDescription className="text-center mt-2 text-xs font-body">
            Muestra este código QR para acumular puntos y visitas. Tu código: <span className="font-mono">{card.code}</span>
        </CardDescription>
      </CardContent>
    </Card>
  );
}
