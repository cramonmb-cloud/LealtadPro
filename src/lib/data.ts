import type { ComponentType } from 'react';
import { Gift, Coffee, Utensils, Percent } from 'lucide-react';

export type Reward = {
  id: string;
  name: string;
  description: string;
  points: number;
  icon: ComponentType<{ className?: string }>;
};

export type User = {
  name: string;
  points: number;
  memberId: string;
  avatarUrl: string;
};

// Mock data
export const user: User = {
  name: 'Alex Doe',
  points: 4280,
  memberId: 'FID-123456789',
  avatarUrl: 'https://placehold.co/100x100.png',
};

export const rewards: Reward[] = [
  { id: '1', name: 'Free Coffee', description: 'Get any coffee on the house.', points: 500, icon: Coffee },
  { id: '2', name: '15% Off Purchase', description: 'Enjoy 15% off your next purchase.', points: 1500, icon: Percent },
  { id: '3', name: 'Free Lunch Combo', description: 'A free lunch combo of your choice.', points: 2500, icon: Utensils },
  { id: '4', name: 'Mystery Box', description: 'A special surprise gift just for you.', points: 5000, icon: Gift },
];

export const personalizedRewards: Reward[] = [
  rewards[0],
  rewards[1],
];
