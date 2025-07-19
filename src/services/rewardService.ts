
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
export type RewardIcon = 'Gift' | 'Coffee' | 'Utensils' | 'Percent';

export interface Reward {
  id: string;
  businessId: string;
  name: string;
  description: string;
  mechanic: RewardMechanic;
  value: number; // Number of points or visits required
  icon: RewardIcon;
}

const rewardsCollectionRef = collection(db, 'rewards');

// Get all rewards for a specific business
export const getRewardsByBusiness = async (businessId: string): Promise<Reward[]> => {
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
    } as Reward;
  });
};

// Get a single reward by ID
export const getReward = async (id: string): Promise<Reward | null> => {
  const docRef = doc(db, 'rewards', id);
  const docSnap = await getDoc(docRef);
  if (docSnap.exists()) {
    return { id: docSnap.id, ...docSnap.data() } as Reward;
  }
  return null;
};

// Add a new reward
export const addReward = async (rewardData: Omit<Reward, 'id'>): Promise<Reward> => {
  const docRef = await addDoc(rewardsCollectionRef, rewardData);
  return { id: docRef.id, ...rewardData };
};

// Update a reward
export const updateReward = async (id: string, updates: Partial<Omit<Reward, 'id' | 'businessId'>>): Promise<Reward> => {
  const rewardDoc = doc(db, 'rewards', id);
  await updateDoc(rewardDoc, updates);
  const updatedDoc = await getDoc(rewardDoc);
  return { id: updatedDoc.id, ...(updatedDoc.data() as Omit<Reward, 'id'>) };
};

// Delete a reward
export const deleteReward = async (id: string): Promise<void> => {
  const rewardDoc = doc(db, 'rewards', id);
  await deleteDoc(rewardDoc);
};
