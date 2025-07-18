
import Image from 'next/image';
import { Card, CardContent, CardHeader, CardTitle, CardFooter, CardDescription } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { getLoyaltyTier, getNextTier } from '@/lib/loyalty';
import { Star, Phone } from 'lucide-react';
import type { CustomerSession } from '@/app/cliente/dashboard/page';

export function LoyaltyCard({ customerSession }: { customerSession: CustomerSession }) {
  const { fullName, phone, points, card } = customerSession;
  
  const currentTier = getLoyaltyTier(points);
  const nextTier = getNextTier(points);

  const progress = nextTier
    ? ((points - currentTier.minPoints) / (nextTier.minPoints - currentTier.minPoints)) * 100
    : 100;

  return (
    <Card className="w-full max-w-md mx-auto shadow-2xl bg-card/80 backdrop-blur-sm border-primary/20 rounded-2xl overflow-hidden">
      <div className="p-6 bg-primary/5">
        <CardHeader className="flex flex-row items-center gap-4 p-0">
          <Avatar className="h-16 w-16 border-2 border-primary">
            <AvatarImage src={'https://placehold.co/100x100.png'} alt={fullName} data-ai-hint="person avatar" />
            <AvatarFallback>{fullName.charAt(0)}</AvatarFallback>
          </Avatar>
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
                <p className="text-sm text-muted-foreground font-body">Balance de Puntos</p>
                <p className="text-4xl font-bold font-headline text-primary tracking-tighter">
                    {points.toLocaleString()}
                </p>
            </div>
        </div>
        
        <div className="flex justify-center items-center p-4 bg-white rounded-xl shadow-inner my-6">
            <Image
                src="https://placehold.co/200x200.png"
                data-ai-hint="qr code"
                width={200}
                height={200}
                alt="Loyalty QR Code"
                className="rounded-md"
            />
        </div>

        <CardDescription className="text-center mt-2 text-xs font-body">
            Muestra este código QR para acumular puntos. Tu código: <span className="font-mono">{card.code}</span>
        </CardDescription>
      </CardContent>
      {nextTier && (
        <CardFooter className="flex flex-col gap-2 p-6 pt-0 bg-primary/5">
          <div className="w-full">
            <p className="text-xs text-muted-foreground mb-2 text-center font-body">
              A {nextTier.minPoints - points} puntos de ser{' '}
              <span className="font-bold text-foreground font-headline">{nextTier.name}</span>
            </p>
            <Progress value={progress} className="h-2 bg-primary/20" />
          </div>
        </CardFooter>
      )}
    </Card>
  );
}
