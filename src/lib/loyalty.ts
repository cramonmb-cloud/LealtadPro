export type LoyaltyTier = {
  name: 'Bronze' | 'Silver' | 'Gold' | 'Platinum';
  minPoints: number;
};

export const loyaltyTiers: LoyaltyTier[] = [
  { name: 'Bronze', minPoints: 0 },
  { name: 'Silver', minPoints: 2000 },
  { name: 'Gold', minPoints: 4000 },
  { name: 'Platinum', minPoints: 7500 },
];

export const getLoyaltyTier = (points: number): LoyaltyTier => {
  // A backwards loop is more efficient for this logic
  for (let i = loyaltyTiers.length - 1; i >= 0; i--) {
    if (points >= loyaltyTiers[i].minPoints) {
      return loyaltyTiers[i];
    }
  }
  return loyaltyTiers[0];
};

export const getNextTier = (points: number): LoyaltyTier | null => {
    const currentTier = getLoyaltyTier(points);
    const currentTierIndex = loyaltyTiers.findIndex(t => t.name === currentTier.name);
    if (currentTierIndex < loyaltyTiers.length - 1) {
        return loyaltyTiers[currentTierIndex + 1];
    }
    return null;
}
