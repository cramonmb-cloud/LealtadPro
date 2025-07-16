import Image from 'next/image';
import { Card, CardContent, CardHeader, CardTitle, CardFooter, CardDescription } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { user } from '@/lib/data';
import { getLoyaltyTier, getNextTier } from '@/lib/loyalty';
import { Star } from 'lucide-react';

export function LoyaltyCard() {
  const currentTier = getLoyaltyTier(user.points);
  const nextTier = getNextTier(user.points);

  const progress = nextTier
    ? ((user.points - currentTier.minPoints) / (nextTier.minPoints - currentTier.minPoints)) * 100
    : 100;

  return (
    <Card className="w-full max-w-md mx-auto shadow-2xl bg-card/80 backdrop-blur-sm border-primary/20 rounded-2xl overflow-hidden">
      <div className="p-6 bg-primary/5">
        <CardHeader className="flex flex-row items-center gap-4 p-0">
          <Avatar className="h-16 w-16 border-2 border-primary">
            <AvatarImage src={user.avatarUrl} alt={user.name} data-ai-hint="person avatar" />
            <AvatarFallback>{user.name.charAt(0)}</AvatarFallback>
          </Avatar>
          <div>
            <CardTitle className="text-2xl font-headline text-foreground">{user.name}</CardTitle>
            <div className="flex items-center gap-2 mt-1">
              <Badge variant="secondary" className="font-bold border-transparent">
                  <Star className="w-3 h-3 mr-1.5 text-primary" />
                  {currentTier.name} Tier
              </Badge>
            </div>
          </div>
        </CardHeader>
      </div>
      <CardContent className="p-6 pt-4">
        <div className="text-center my-4">
          <p className="text-sm text-muted-foreground font-body">Your Points Balance</p>
          <p className="text-6xl font-bold font-headline text-primary tracking-tighter">
            {user.points.toLocaleString()}
          </p>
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
            Show this QR code at checkout to earn points.
        </CardDescription>
      </CardContent>
      {nextTier && (
        <CardFooter className="flex flex-col gap-2 p-6 pt-0 bg-primary/5">
          <div className="w-full">
            <p className="text-xs text-muted-foreground mb-2 text-center font-body">
              {nextTier.minPoints - user.points} points away from{' '}
              <span className="font-bold text-foreground font-headline">{nextTier.name}</span>
            </p>
            <Progress value={progress} className="h-2 bg-primary/20" />
          </div>
        </CardFooter>
      )}
    </Card>
  );
}
