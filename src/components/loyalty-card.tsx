
"use client";

import { useState, useRef } from "react";
import QRCode from "react-qr-code";
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { getLoyaltyTier } from '@/lib/loyalty';
import { Star, Phone, Pencil, Footprints, Loader2, QrCode, Ticket } from 'lucide-react';
import type { CustomerSession } from '@/app/cliente/dashboard/page';
import { cn } from "@/lib/utils";
import { uploadProfilePicture } from "@/services/storageService";
import { updateCustomerAvatar, updateCustomerInSession } from "@/services/customerService";
import { useToast } from "@/hooks/use-toast";
import imageCompression from 'browser-image-compression';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";


interface LoyaltyCardProps {
  customerSession: CustomerSession;
  businessLogoUrl?: string;
  onSessionUpdate: (session: CustomerSession) => void;
}

export function LoyaltyCard({ customerSession, businessLogoUrl, onSessionUpdate }: LoyaltyCardProps) {
  const { id, fullName, phone, points = 0, visits = 0, card, avatarUrl } = customerSession;
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const [isHovering, setIsHovering] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  
  const currentTier = getLoyaltyTier(points);

  const handleEditClick = () => {
    if (isUploading) return;
    fileInputRef.current?.click();
  };

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setIsUploading(true);
      try {
        
        const options = {
          maxSizeMB: 1,
          maxWidthOrHeight: 1024,
          useWebWorker: true,
        };

        const compressedFile = await imageCompression(file, options);

        const downloadUrl = await uploadProfilePicture(id, compressedFile);
        const updatedCustomer = await updateCustomerAvatar(id, downloadUrl);
        const updatedSession = { ...customerSession, ...updatedCustomer };
        
        onSessionUpdate(updatedSession);
        updateCustomerInSession(updatedSession);
        
        toast({ title: "Foto de perfil actualizada", description: "Tu nueva foto ya está visible." });

      } catch (error) {
        console.error("Error uploading profile picture:", error);
        toast({ variant: "destructive", title: "Error", description: "No se pudo subir tu foto de perfil." });
      } finally {
        setIsUploading(false);
      }
    }
  };

  const displayAvatar = avatarUrl || businessLogoUrl || 'https://placehold.co/100x100.png';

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
              <AvatarImage src={displayAvatar} alt={fullName} data-ai-hint="person avatar" />
              <AvatarFallback>{fullName.charAt(0)}</AvatarFallback>
            </Avatar>
            <button
              onClick={handleEditClick}
              className={cn(
                "absolute inset-0 flex items-center justify-center bg-black/50 rounded-full text-white transition-opacity duration-300",
                (isHovering || isUploading) ? "opacity-100" : "opacity-0",
                isUploading ? "cursor-not-allowed" : "cursor-pointer"
              )}
              aria-label="Edit profile picture"
              disabled={isUploading}
            >
              {isUploading ? (
                <Loader2 className="w-6 h-6 animate-spin" />
              ) : (
                <Pencil className="w-6 h-6" />
              )}
            </button>
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileChange}
              className="hidden"
              accept="image/png, image/jpeg, image/gif"
              disabled={isUploading}
            />
          </div>
          <div>
            <CardTitle className="text-2xl font-headline text-foreground">{fullName}</CardTitle>
            <div className="space-y-1 mt-1">
                <p className="text-sm text-muted-foreground flex items-center gap-1.5"><Phone className="w-3 h-3"/>{phone}</p>
            </div>
          </div>
        </CardHeader>
      </div>
      <CardContent className="p-6 pt-4 space-y-4">
        <div className="flex justify-between items-center">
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

        <div className="text-center">
            <p className="text-sm text-muted-foreground font-body">Mi Código</p>
            <div className="flex items-center justify-center gap-2">
                <Ticket className="w-5 h-5 text-primary/80" />
                <p className="text-2xl font-bold font-headline text-primary tracking-widest">{card.code}</p>
            </div>
        </div>
        
        <Accordion type="single" collapsible className="w-full">
            <AccordionItem value="item-1">
                <AccordionTrigger>
                    <div className="flex items-center gap-2 text-primary font-semibold">
                        <QrCode className="h-5 w-5"/>
                        Mostrar mi QR
                    </div>
                </AccordionTrigger>
                <AccordionContent>
                     <div className="flex justify-center items-center p-4 bg-white rounded-xl shadow-inner mt-2 overflow-hidden">
                        <QRCode
                            value={card.code}
                            size={256}
                            style={{ height: "auto", maxWidth: "100%", width: "100%" }}
                            viewBox={`0 0 256 256`}
                        />
                    </div>
                    <p className="text-center mt-2 text-xs font-body text-muted-foreground">
                        Muestra este código QR para acumular puntos y visitas.
                    </p>
                </AccordionContent>
            </AccordionItem>
        </Accordion>

      </CardContent>
    </Card>
  );
}
