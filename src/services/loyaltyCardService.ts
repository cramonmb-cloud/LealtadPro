
import { db } from '@/lib/firebase';
import { collection, addDoc, query, where, getDocs, Timestamp, orderBy, limit } from "firebase/firestore";

export interface LoyaltyCard {
  id: string;
  code: string;
  businessId: string;
  generatedAt: Date;
  status: 'Unassigned' | 'Assigned';
}

const loyaltyCardsCollectionRef = collection(db, "loyaltyCards");

function generateRandomCode(): string {
    // Generates a 6-digit code
    return Math.floor(100000 + Math.random() * 900000).toString();
}

// Get all cards for a specific business, ordered by most recent
export const getCardsByBusiness = async (businessId: string): Promise<LoyaltyCard[]> => {
    const q = query(
        loyaltyCardsCollectionRef, 
        where("businessId", "==", businessId),
        orderBy("generatedAt", "desc")
    );
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(doc => {
        const data = doc.data();
        return {
            id: doc.id,
            ...data,
            generatedAt: (data.generatedAt as Timestamp).toDate(),
        } as LoyaltyCard
    });
};

// Find a card by its unique code
export const findCardByCode = async (code: string): Promise<LoyaltyCard | null> => {
    const q = query(loyaltyCardsCollectionRef, where("code", "==", code), limit(1));
    const querySnapshot = await getDocs(q);
    
    if (querySnapshot.empty) {
        return null;
    }
    
    const doc = querySnapshot.docs[0];
    const data = doc.data();
    return {
        id: doc.id,
        ...data,
        generatedAt: (data.generatedAt as Timestamp).toDate(),
    } as LoyaltyCard;
}

// Add a new card
export const addCard = async (businessId: string): Promise<LoyaltyCard> => {
    const newCardData = {
        code: generateRandomCode(),
        businessId,
        generatedAt: Timestamp.now(),
        status: 'Unassigned' as const,
    };
    
    const docRef = await addDoc(loyaltyCardsCollectionRef, newCardData);
    
    return {
        id: docRef.id,
        ...newCardData,
        generatedAt: newCardData.generatedAt.toDate()
    };
};

// Add a batch of new cards
export const addCardsBatch = async (businessId: string, count: number): Promise<LoyaltyCard[]> => {
    const newCards: Omit<LoyaltyCard, 'id'>[] = [];
    for (let i = 0; i < count; i++) {
        newCards.push({
            code: generateRandomCode(),
            businessId,
            generatedAt: new Date(), // Will be converted to Timestamp
            status: 'Unassigned',
        });
    }
    
    // Firestore batch write would be more efficient for very large numbers,
    // but for this scale, individual adds are fine and simpler.
    const addedCards: LoyaltyCard[] = [];
    for (const cardData of newCards) {
        const docRef = await addDoc(loyaltyCardsCollectionRef, {
            ...cardData,
            generatedAt: Timestamp.fromDate(cardData.generatedAt)
        });
        addedCards.push({ id: docRef.id, ...cardData });
    }

    return addedCards;
};
