
"use client";

import { useState, useRef } from "react";
import QRCode from "react-qr-code";
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { getLoyaltyTier } from '@/lib/loyalty';
import { Star, Phone, Pencil, Footprints, Loader2, QrCode, Ticket, Download } from 'lucide-react';
import type { CustomerSession } from '@/app/cliente/dashboard/page';
import type { Client } from '@/services/clientService';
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
import { Button } from "@/components/ui/button";


interface LoyaltyCardProps {
  customerSession: CustomerSession;
  businessLogoUrl?: string;
  business?: Client;
  onSessionUpdate: (session: CustomerSession) => void;
}

export function LoyaltyCard({ customerSession, businessLogoUrl, business, onSessionUpdate }: LoyaltyCardProps) {
  const { id, fullName, phone, points = 0, visits = 0, card, avatarUrl } = customerSession;
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const [isHovering, setIsHovering] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [downloading, setDownloading] = useState(false);
  
  const isPointsMechanic = business?.visitCardSettings?.enabled !== true;
  const levelsEnabled = business?.levelsEnabled === true && business.levels && business.levels.length > 0;
  
  const currentCustomLevel = levelsEnabled
    ? [...business.levels!]
        .sort((a, b) => b.threshold - a.threshold)
        .find(lvl => (isPointsMechanic ? points : visits) >= lvl.threshold)
    : null;

  const currentTier = currentCustomLevel 
    ? { name: currentCustomLevel.name } 
    : getLoyaltyTier(points);

  const activeBg = currentCustomLevel
    ? currentCustomLevel.color
    : business?.cardColor || "linear-gradient(135deg, #3B82F6 0%, #1D4ED8 100%)";

  const handleDownloadCard = async () => {
    setDownloading(true);
    try {
      const canvas = document.createElement("canvas");
      canvas.width = 800;
      canvas.height = 500;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("Could not get canvas context");

      // 1. Draw rounded card background
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, canvas.width, canvas.height); // clear with white

      const cardX = 20;
      const cardY = 20;
      const cardWidth = 760;
      const cardHeight = 460;
      const cardRadius = 24;

      ctx.save();
      ctx.beginPath();
      ctx.moveTo(cardX + cardRadius, cardY);
      ctx.lineTo(cardX + cardWidth - cardRadius, cardY);
      ctx.quadraticCurveTo(cardX + cardWidth, cardY, cardX + cardWidth, cardY + cardRadius);
      ctx.lineTo(cardX + cardWidth, cardY + cardHeight - cardRadius);
      ctx.quadraticCurveTo(cardX + cardWidth, cardY + cardHeight, cardX + cardWidth - cardRadius, cardY + cardHeight);
      ctx.lineTo(cardX + cardRadius, cardY + cardHeight);
      ctx.quadraticCurveTo(cardX, cardY + cardHeight, cardX, cardY + cardHeight - cardRadius);
      ctx.lineTo(cardX, cardY + cardRadius);
      ctx.quadraticCurveTo(cardX, cardY, cardX + cardRadius, cardY);
      ctx.closePath();
      ctx.clip();

      // Background color/gradient
      const cardColor = activeBg;
      const gradientMatches = cardColor?.match(/#[0-9a-fA-F]{6}/g);
      if (gradientMatches && gradientMatches.length >= 2) {
        const grad = ctx.createLinearGradient(cardX, cardY, cardX + cardWidth, cardY + cardHeight);
        grad.addColorStop(0, gradientMatches[0]);
        grad.addColorStop(1, gradientMatches[1]);
        ctx.fillStyle = grad;
      } else if (cardColor?.startsWith("#")) {
        ctx.fillStyle = cardColor;
      } else {
        // Fallback to ocean theme primary/dark blue
        const grad = ctx.createLinearGradient(cardX, cardY, cardX + cardWidth, cardY + cardHeight);
        grad.addColorStop(0, "#3B82F6");
        grad.addColorStop(1, "#1D4ED8");
        ctx.fillStyle = grad;
      }
      ctx.fillRect(cardX, cardY, cardWidth, cardHeight);

      // Glossy highlight
      const glossGrad = ctx.createLinearGradient(cardX + cardWidth, cardY, cardX, cardY + cardHeight);
      glossGrad.addColorStop(0, "rgba(255, 255, 255, 0.15)");
      glossGrad.addColorStop(0.5, "rgba(255, 255, 255, 0)");
      ctx.fillStyle = glossGrad;
      ctx.fillRect(cardX, cardY, cardWidth, cardHeight);

      // Draw Business Name & Logo
      ctx.fillStyle = "#ffffff";
      ctx.textAlign = "left";
      ctx.textBaseline = "middle";

      // Draw Logo
      const logoSize = 80;
      const logoX = cardX + 40;
      const logoY = cardY + 55;
      
      try {
        const logoImg = new Image();
        logoImg.crossOrigin = "anonymous";
        await new Promise<void>((resolve) => {
          logoImg.onload = () => {
            ctx.save();
            ctx.beginPath();
            ctx.arc(logoX + logoSize / 2, logoY + logoSize / 2, logoSize / 2, 0, Math.PI * 2);
            ctx.closePath();
            ctx.clip();
            ctx.drawImage(logoImg, logoX, logoY, logoSize, logoSize);
            ctx.restore();
            resolve();
          };
          logoImg.onerror = () => {
            ctx.save();
            ctx.beginPath();
            ctx.arc(logoX + logoSize / 2, logoY + logoSize / 2, logoSize / 2, 0, Math.PI * 2);
            ctx.fillStyle = "rgba(255,255,255,0.2)";
            ctx.fill();
            ctx.restore();
            resolve();
          };
          logoImg.src = businessLogoUrl || 'https://placehold.co/200x200.png';
        });
      } catch (err) {
        console.error("Error drawing logo:", err);
      }

      // Draw Business Name
      ctx.font = "bold 32px sans-serif";
      ctx.fillText(business?.businessName || "Tarjeta de Lealtad", logoX + logoSize + 20, logoY + logoSize / 2);

      // Draw Card Code
      ctx.fillStyle = "rgba(255, 255, 255, 0.7)";
      ctx.font = "bold 14px sans-serif";
      ctx.fillText("CÓDIGO DE TARJETA", logoX, cardY + 250);

      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 48px monospace";
      ctx.fillText(card.code, logoX, cardY + 310);

      // Draw Card Subtext
      ctx.fillStyle = "rgba(255, 255, 255, 0.7)";
      ctx.font = "bold 14px sans-serif";
      ctx.fillText("PREMIUM MEMBER", logoX, cardY + 390);

      // Draw QR Code from SVG
      const qrContainer = document.querySelector('.qr-code-download-svg svg');
      if (qrContainer) {
        const svgString = new XMLSerializer().serializeToString(qrContainer);
        const svgBlob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
        const svgUrl = URL.createObjectURL(svgBlob);
        const qrImg = new Image();
        
        await new Promise<void>((resolve, reject) => {
          qrImg.onload = () => {
            const qrSize = 160;
            const qrX = cardX + cardWidth - qrSize - 50;
            const qrY = cardY + cardHeight / 2 - qrSize / 2;

            ctx.save();
            ctx.beginPath();
            ctx.roundRect ? ctx.roundRect(qrX - 15, qrY - 15, qrSize + 30, qrSize + 30, 16) : ctx.rect(qrX - 15, qrY - 15, qrSize + 30, qrSize + 30);
            ctx.fillStyle = "#ffffff";
            ctx.fill();
            ctx.restore();

            ctx.drawImage(qrImg, qrX, qrY, qrSize, qrSize);
            
            ctx.fillStyle = "rgba(255,255,255,0.7)";
            ctx.font = "bold 12px sans-serif";
            ctx.textAlign = "center";
            ctx.fillText("ESCANEA EN CAJA", qrX + qrSize / 2, qrY + qrSize + 35);
            
            URL.revokeObjectURL(svgUrl);
            resolve();
          };
          qrImg.onerror = () => {
            URL.revokeObjectURL(svgUrl);
            reject(new Error("Failed to load QR image"));
          };
          qrImg.src = svgUrl;
        });
      }

      ctx.restore();

      const dataUrl = canvas.toDataURL("image/jpeg", 0.95);
      const link = document.createElement("a");
      link.download = `tarjeta_lealtad_${business?.businessName || 'cliente'}.jpg`;
      link.href = dataUrl;
      link.click();
      
      toast({
        title: "¡Tarjeta Descargada!",
        description: "Tu tarjeta se ha guardado en tu dispositivo.",
      });
    } catch (error) {
      console.error("Error generating image:", error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "No se pudo generar la imagen de la tarjeta.",
      });
    } finally {
      setDownloading(false);
    }
  };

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
    <Card 
      className="w-full max-w-md mx-auto shadow-2xl rounded-2xl overflow-hidden border-none text-white relative"
      style={{ background: activeBg }}
    >
      <div className="absolute inset-0 bg-gradient-to-tr from-black/20 via-transparent to-white/10 pointer-events-none" />
      <div className="p-6 bg-white/10 backdrop-blur-sm relative z-10">
        <CardHeader className="flex flex-row items-center gap-4 p-0">
          <div 
            className="relative"
            onMouseEnter={() => setIsHovering(true)}
            onMouseLeave={() => setIsHovering(false)}
          >
            <Avatar className="h-20 w-20 border-2 border-white/40">
              <AvatarImage src={displayAvatar} alt={fullName} data-ai-hint="person avatar" />
              <AvatarFallback className="bg-white/20 text-white font-bold">{fullName.charAt(0)}</AvatarFallback>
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
            <div className="flex items-center gap-2">
                <CardTitle className="text-2xl font-headline text-white">{fullName}</CardTitle>
                 <Badge variant="secondary" className="font-bold border-none bg-white/20 text-white hover:bg-white/30 text-xs">
                    <Star className="w-3.5 h-3.5 mr-1.5 text-yellow-300 fill-yellow-300" />
                    {currentTier.name}
                </Badge>
            </div>
            <div className="space-y-1 mt-1">
                <p className="text-sm text-white/85 flex items-center gap-1.5"><Phone className="w-3 h-3 text-white/70"/>{phone}</p>
            </div>
          </div>
        </CardHeader>
      </div>
      <CardContent className="p-6 pt-5 space-y-5 bg-black/10 backdrop-blur-sm relative z-10">
        <div className="grid grid-cols-3 gap-2 text-center">
            <div>
                 <p className="text-xs text-white/70 font-body uppercase tracking-wider">Mi Código</p>
                 <p className="text-xl font-bold font-headline text-white tracking-widest flex items-center justify-center gap-1 mt-0.5">
                    <Ticket className="w-5 h-5 text-white/80" />
                    {card.code}
                </p>
            </div>
            <div>
                <p className="text-xs text-white/70 font-body uppercase tracking-wider">Puntos</p>
                <p className="text-xl font-bold font-headline text-white tracking-tighter flex items-center justify-center gap-1 mt-0.5">
                    <Star className="w-5 h-5 text-yellow-300 fill-yellow-300" />
                    {points.toLocaleString()}
                </p>
            </div>
             <div>
                <p className="text-xs text-white/70 font-body uppercase tracking-wider">Visitas</p>
                <p className="text-xl font-bold font-headline text-white tracking-tighter flex items-center justify-center gap-1 mt-0.5">
                    <Footprints className="w-5 h-5 text-white/90" />
                    {visits.toLocaleString()}
                </p>
            </div>
        </div>
        
        <Accordion type="single" collapsible className="w-full">
            <AccordionItem value="item-1" className="border-white/10">
                <AccordionTrigger className="hover:no-underline py-3">
                    <div className="flex items-center gap-2 text-white font-semibold">
                        <QrCode className="h-5 w-5 text-white/90"/>
                        Mostrar mi QR
                    </div>
                </AccordionTrigger>
                <AccordionContent className="pt-2">
                     <div className="qr-code-download-svg flex justify-center items-center p-4 bg-white rounded-xl shadow-inner mt-1 overflow-hidden">
                        <QRCode
                            value={card.code}
                            size={256}
                            style={{ height: "auto", maxWidth: "100%", width: "100%" }}
                            viewBox={`0 0 256 256`}
                        />
                    </div>
                    <p className="text-center mt-3 text-xs font-body text-white/75">
                        Muestra este código QR para acumular puntos y visitas.
                    </p>
                    <div className="mt-4 flex justify-center">
                        <Button 
                            onClick={handleDownloadCard} 
                            disabled={downloading}
                            className="w-full flex items-center justify-center gap-2 bg-white hover:bg-white/90 text-slate-900 border-none rounded-xl py-3 font-semibold shadow-md"
                        >
                            {downloading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}
                            Descargar mi Tarjeta
                        </Button>
                    </div>
                </AccordionContent>
            </AccordionItem>
        </Accordion>
      </CardContent>
    </Card>
  );
}
