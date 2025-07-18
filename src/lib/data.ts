
import type { ComponentType } from 'react';
import { Gift, Coffee, Utensils, Percent } from 'lucide-react';

// This file is now deprecated for rewards, as they are fetched from the database.
// It can be used for other mock data if needed in the future.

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
