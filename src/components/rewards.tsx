
import { user, rewards, personalizedRewards } from '@/lib/data';
import type { Reward } from '@/lib/data';
import type { CustomerSession } from '@/app/cliente/dashboard/page';

function RewardItem({ reward, points }: { reward: Reward; points: number }) {
  const canRedeem = points >= reward.points;

  return (
    <div className="flex items-center justify-between p-4 bg-card rounded-lg border hover:border-primary/50 transition-colors duration-300 hover:bg-card/90">
      <div className="flex items-center gap-4">
        <div className="bg-primary/10 p-3 rounded-lg">
          <reward.icon className="h-6 w-6 text-primary" />
        </div>
        <div>
          <p className="font-semibold font-headline">{reward.name}</p>
          <p className="text-sm text-muted-foreground font-body">{reward.description}</p>
        </div>
      </div>
      <div className="text-right flex-shrink-0 ml-4">
        <p className={`font-bold font-headline text-lg ${canRedeem ? 'text-primary' : 'text-muted-foreground'}`}>
          {reward.points.toLocaleString()}
        </p>
        <p className="text-xs text-muted-foreground font-body">puntos</p>
      </div>
    </div>
  );
}

export function Rewards({ customerSession }: { customerSession: CustomerSession }) {
  const { points } = customerSession;

  return (
    <div className="w-full space-y-10">
      <section>
        <h2 className="text-3xl font-bold mb-4 font-headline">Personalizado para ti</h2>
        <div className="grid gap-4 md:grid-cols-2">
          {personalizedRewards.map((reward) => (
            <RewardItem key={reward.id} reward={reward} points={points} />
          ))}
        </div>
      </section>
      
      <section>
        <h2 className="text-3xl font-bold mb-4 font-headline">Todas las Recompensas</h2>
        <div className="space-y-4">
          {rewards.map((reward) => (
            <RewardItem key={reward.id} reward={reward} points={points} />
          ))}
        </div>
      </section>
    </div>
  );
}
