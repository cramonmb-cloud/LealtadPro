
import { db } from '@/lib/firebase';
import { collection, addDoc, query, where, getDocs, Timestamp, orderBy, limit, doc, updateDoc, writeBatch } from "firebase/firestore";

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
    // Generates a 6-digit code
    return Math.floor(100000 + Math.random() * 900000).toString();
}

// Get all cards for a specific business, ordered by most recent
export const getCardsByBusiness = async (businessId: string): Promise<LoyaltyCard[]> => {
    // A query with a `where` filter and an `orderBy` on a different field requires a composite index.
    // To avoid this requirement, we query first and then sort the results in the application.
    const q = query(
        loyaltyCardsCollectionRef, 
        where("businessId", "==", businessId)
    );
    
    const querySnapshot = await getDocs(q);
    
    const cards = querySnapshot.docs.map(doc => {
        const data = doc.data();
        // Ensure generatedAt exists and is a Timestamp before converting
        const generatedAt = data.generatedAt instanceof Timestamp ? data.generatedAt.toDate() : new Date();
        return {
            id: doc.id,
            ...data,
            generatedAt,
        } as LoyaltyCard
    });

    // Sort the cards by date in descending order (most recent first)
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
    return {
        id: cardDoc.id,
        ...data,
        generatedAt: (data.generatedAt as Timestamp).toDate(),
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
