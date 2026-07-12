
import { db } from '@/lib/firebase';
import {
  collection,
  addDoc,
  getDocs,
  getDoc,
  updateDoc,
  deleteDoc,
  doc,
  query,
  where,
  Timestamp,
} from 'firebase/firestore';

export type RewardMechanic = 'points' | 'visits';
export type RewardIcon = 'Gift' | 'Coffee' | 'Utensils' | 'Percent' | 'Logo';

export interface Reward {
  businessId: string;
  name: string;
  description: string;
  mechanic: RewardMechanic;
  value: number; // Number of points or visits required
  icon: RewardIcon;
}

export type RewardWithId = Reward & { id: string };

const rewardsCollectionRef = collection(db, 'rewards');

// Get all rewards for a specific business
export const getRewardsByBusiness = async (businessId: string): Promise<RewardWithId[]> => {
  const q = query(rewardsCollectionRef, where('businessId', '==', businessId));
  const querySnapshot = await getDocs(q);
  // Correctly map the document data to the Reward interface
  return querySnapshot.docs.map(doc => {
    const data = doc.data();
    return {
      id: doc.id,
      businessId: data.businessId,
      name: data.name,
      description: data.description,
      mechanic: data.mechanic,
      value: data.value,
      icon: data.icon,
    } as RewardWithId;
  });
};

// Get a single reward by ID
export const getReward = async (id: string): Promise<RewardWithId | null> => {
  const docRef = doc(db, 'rewards', id);
  const docSnap = await getDoc(docRef);
  if (docSnap.exists()) {
    return { id: docSnap.id, ...docSnap.data() } as RewardWithId;
  }
  return null;
};

// Add a new reward
export const addReward = async (rewardData: Reward): Promise<RewardWithId> => {
  const docRef = await addDoc(rewardsCollectionRef, rewardData);
  return { id: docRef.id, ...rewardData };
};

// Update a reward
export const updateReward = async (id: string, updates: Partial<Omit<Reward, 'businessId'>>): Promise<RewardWithId> => {
  const rewardDoc = doc(db, 'rewards', id);
  await updateDoc(rewardDoc, updates);
  const updatedDoc = await getDoc(rewardDoc);
  return { id: updatedDoc.id, ...(updatedDoc.data() as Reward) };
};

// Delete a reward
export const deleteReward = async (id: string): Promise<void> => {
  const rewardDoc = doc(db, 'rewards', id);
  await deleteDoc(rewardDoc);
};
