import { user, rewards, personalizedRewards } from '@/lib/data';
import type { Reward } from '@/lib/data';

function RewardItem({ reward }: { reward: Reward }) {
  const canRedeem = user.points >= reward.points;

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
        <p className="text-xs text-muted-foreground font-body">points</p>
      </div>
    </div>
  );
}

export function Rewards() {
  return (
    <div className="w-full space-y-10">
      <section>
        <h2 className="text-3xl font-bold mb-4 font-headline">Personalized For You</h2>
        <div className="grid gap-4 md:grid-cols-2">
          {personalizedRewards.map((reward) => (
            <RewardItem key={reward.id} reward={reward} />
          ))}
        </div>
      </section>
      
      <section>
        <h2 className="text-3xl font-bold mb-4 font-headline">All Rewards</h2>
        <div className="space-y-4">
          {rewards.map((reward) => (
            <RewardItem key={reward.id} reward={reward} />
          ))}
        </div>
      </section>
    </div>
  );
}
