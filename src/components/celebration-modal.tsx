"use client";

import { useEffect, useState } from "react";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Sparkles, Award } from "lucide-react";
import { cn } from "@/lib/utils";

interface CelebrationModalProps {
  isOpen: boolean;
  onClose: () => void;
  logoUrl?: string;
  businessName?: string;
  title: string;
  description: string;
}

export function CelebrationModal({
  isOpen,
  onClose,
  logoUrl,
  businessName,
  title,
  description,
}: CelebrationModalProps) {
  const [particles, setParticles] = useState<{ id: number; style: React.CSSProperties }[]>([]);

  useEffect(() => {
    if (isOpen) {
      // Generate random particles for a beautiful confetti shower
      const newParticles = Array.from({ length: 60 }).map((_, i) => {
        const left = Math.random() * 100; // random X position
        const delay = Math.random() * 2; // random delay
        const duration = 2 + Math.random() * 2; // random duration
        const size = 6 + Math.random() * 12; // random size
        const colors = ["#ff007f", "#7f00ff", "#ffae00", "#00f0ff", "#00ff66"];
        const background = colors[Math.floor(Math.random() * colors.length)];
        
        return {
          id: i,
          style: {
            left: `${left}%`,
            animationDelay: `${delay}s`,
            animationDuration: `${duration}s`,
            width: `${size}px`,
            height: `${size}px`,
            background: background,
            transform: `rotate(${Math.random() * 360}deg)`,
          },
        };
      });
      setParticles(newParticles);
    } else {
      setParticles([]);
    }
  }, [isOpen]);

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-md p-0 overflow-hidden border-none rounded-3xl bg-transparent shadow-2xl">
        <DialogTitle className="sr-only">{title}</DialogTitle>
        {/* Style block for the custom keyframes */}
        <style dangerouslySetInnerHTML={{ __html: `
          @keyframes confetti-fall {
            0% {
              transform: translateY(-20px) rotate(0deg);
              opacity: 1;
            }
            100% {
              transform: translateY(450px) rotate(720deg);
              opacity: 0;
            }
          }
          @keyframes pulse-ring {
            0% { transform: scale(0.9); opacity: 0.8; }
            50% { transform: scale(1.15); opacity: 0.4; }
            100% { transform: scale(1.3); opacity: 0; }
          }
          @keyframes rotate-glow {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }
          @keyframes smooth-float {
            0%, 100% { transform: translateY(0); }
            50% { transform: translateY(-8px); }
          }
          @keyframes scale-up-elastic {
            0% { transform: scale(0.3); opacity: 0; }
            70% { transform: scale(1.05); opacity: 0.9; }
            100% { transform: scale(1); opacity: 1; }
          }
          .confetti-particle {
            position: absolute;
            top: -20px;
            border-radius: 4px;
            animation: confetti-fall linear infinite;
          }
          .logo-celebration-animation {
            animation: scale-up-elastic 0.8s cubic-bezier(0.34, 1.56, 0.64, 1) forwards, smooth-float 4s ease-in-out infinite 0.8s;
          }
        `}} />

        {/* Outer wrapper with background overlay */}
        <div className="relative w-full overflow-hidden bg-gradient-to-br from-indigo-950 via-slate-900 to-violet-950 px-6 py-12 text-center text-white border border-white/10 rounded-3xl">
          {/* Confetti Particles Container */}
          <div className="absolute inset-0 pointer-events-none overflow-hidden z-10">
            {particles.map((p) => (
              <div key={p.id} className="confetti-particle" style={p.style} />
            ))}
          </div>

          {/* Rotating back glow effect */}
          <div className="absolute top-[20%] left-1/2 -translate-x-1/2 w-64 h-64 rounded-full bg-gradient-to-r from-primary via-yellow-400 to-pink-500 blur-3xl opacity-30 animate-[rotate-glow_10s_linear_infinite] pointer-events-none" />

          {/* Header Content */}
          <div className="relative z-20 flex flex-col items-center">
            {/* Animated Logo Container */}
            <div className="relative mb-6">
              {/* Outer pulsing decoration rings */}
              <div className="absolute inset-0 rounded-full border-4 border-yellow-400/50 animate-[pulse-ring_2s_infinite]" />
              <div className="absolute inset-0 rounded-full border-4 border-pink-500/30 animate-[pulse-ring_3s_infinite_0.5s]" />
              
              {/* Actual Avatar */}
              <Avatar className="h-28 w-28 border-4 border-white shadow-2xl relative z-10 logo-celebration-animation">
                <AvatarImage src={logoUrl} alt={businessName} className="object-cover bg-white" />
                <AvatarFallback className="bg-gradient-to-br from-primary to-violet-700 text-white text-3xl font-bold">
                  {businessName?.charAt(0) || "L"}
                </AvatarFallback>
              </Avatar>
            </div>


            {/* Title */}
            <h2 className="text-3xl font-extrabold font-headline leading-tight bg-gradient-to-r from-yellow-300 via-amber-200 to-white bg-clip-text text-transparent drop-shadow-md">
              {title}
            </h2>

            {/* Business name */}
            {businessName && (
              <p className="text-sm font-semibold tracking-wider text-pink-300/80 mt-1 uppercase">
                {businessName}
              </p>
            )}

            {/* Description */}
            <p className="mt-4 text-slate-200 text-sm md:text-base max-w-sm font-body leading-relaxed">
              {description}
            </p>

            {/* Action button */}
            <Button
              onClick={onClose}
              className="mt-8 px-8 py-3 rounded-full text-base font-bold bg-gradient-to-r from-yellow-400 via-amber-300 to-yellow-500 hover:from-yellow-300 hover:to-yellow-400 text-slate-950 border-none shadow-lg hover:shadow-xl hover:scale-[1.03] transition-all duration-300"
            >
              ¡Excelente!
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
