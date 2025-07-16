
import { db } from '@/lib/firebase';
import { collection, addDoc, query, where, getDocs, Timestamp, limit, doc, updateDoc, writeBatch, deleteDoc } from "firebase/firestore";

export interface LoyaltyCard {
  id: string;
  code: string;
  businessId: string;
  generatedAt: Date;
  status: 'Unassigned' | 'Assigned';
  customerId?: string; // Link to the customer document
}

const loyaltyCardsCollectionRef = collection(db, "loyaltyCards");

function generateRandomCode(): string {
    return Math.floor(100000 + Math.random() * 900000).toString();
}

// Get all cards for a specific business
export const getCardsByBusiness = async (businessId: string): Promise<LoyaltyCard[]> => {
    const q = query(loyaltyCardsCollectionRef, where("businessId", "==", businessId));
    const querySnapshot = await getDocs(q);
    
    const cards = querySnapshot.docs.map(doc => {
        const data = doc.data();
        const generatedAt = data.generatedAt instanceof Timestamp ? data.generatedAt.toDate() : new Date();
        return {
            id: doc.id,
            ...data,
            generatedAt,
        } as LoyaltyCard
    });

    // Sort in-memory after fetching
    return cards.sort((a, b) => b.generatedAt.getTime() - a.generatedAt.getTime());
};

// Find a card by its unique code
export const findCardByCode = async (code: string): Promise<LoyaltyCard | null> => {
    const q = query(loyaltyCardsCollectionRef, where("code", "==", code), limit(1));
    const querySnapshot = await getDocs(q);
    
    if (querySnapshot.empty) {
        return null;
    }
    
    const cardDoc = querySnapshot.docs[0];
    const data = cardDoc.data();
    
    // Safely handle the generatedAt field
    let generatedAt;
    if (data.generatedAt && data.generatedAt instanceof Timestamp) {
        generatedAt = data.generatedAt.toDate();
    } else {
        // Fallback for any old data that might not have this field
        generatedAt = new Date();
    }

    return {
        id: cardDoc.id,
        ...data,
        generatedAt,
    } as LoyaltyCard;
}

// Assign a card to a customer
export const assignCardToCustomer = async (cardId: string, customerId: string) => {
    const cardRef = doc(db, "loyaltyCards", cardId);
    await updateDoc(cardRef, {
        status: 'Assigned',
        customerId: customerId
    });
};

// Add a single new card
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
    const batch = writeBatch(db);
    const addedCards: LoyaltyCard[] = [];

    for (let i = 0; i < count; i++) {
        const docRef = doc(loyaltyCardsCollectionRef); // Create a new document reference with an auto-generated ID
        const newCardData = {
            code: generateRandomCode(),
            businessId,
            generatedAt: Timestamp.now(),
            status: 'Unassigned' as const,
        };
        batch.set(docRef, newCardData);
        addedCards.push({
            id: docRef.id,
            ...newCardData,
            generatedAt: newCardData.generatedAt.toDate(),
        });
    }

    await batch.commit();
    return addedCards;
};

// Delete a loyalty card
export const deleteCard = async (id: string) => {
    const cardDoc = doc(db, "loyaltyCards", id);
    await deleteDoc(cardDoc);
};
