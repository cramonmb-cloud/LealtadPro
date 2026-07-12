
import { db } from '@/lib/firebase';
import { collection, addDoc, query, where, getDocs, Timestamp, limit, doc, updateDoc, writeBatch, deleteDoc, getDoc, orderBy } from "firebase/firestore";

export interface LoyaltyCard {
  id: string;
  code: string;
  businessId: string;
  generatedAt: Date;
  status: 'Unassigned' | 'Assigned';
  customerId?: string; // Link to the customer document
  generatedBy?: 'business' | 'client';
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
        // Safely convert timestamp to Date, providing a fallback for older documents
        const generatedAt = data.generatedAt instanceof Timestamp ? data.generatedAt.toDate() : new Date();
        return {
            id: doc.id,
            ...data,
            generatedAt,
        } as LoyaltyCard
    });

    // Sort in-memory to avoid needing a composite index
    return cards.sort((a, b) => b.generatedAt.getTime() - a.generatedAt.getTime());
};

// Get all unassigned cards for a specific business
export const getUnassignedCardsByBusiness = async (businessId: string): Promise<LoyaltyCard[]> => {
    const q = query(
        loyaltyCardsCollectionRef, 
        where("businessId", "==", businessId),
        where("status", "==", "Unassigned")
    );
    const querySnapshot = await getDocs(q);

    const cards = querySnapshot.docs.map(doc => {
        const data = doc.data();
        return {
            id: doc.id,
            ...data,
            generatedAt: data.generatedAt.toDate(),
        } as LoyaltyCard;
    });

    // Sort in-memory to avoid needing a composite index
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
    
    // Safely handle the generatedAt field.
    const generatedAt = data.generatedAt instanceof Timestamp
        ? data.generatedAt.toDate()
        : new Date(); // Fallback for safety, though all new cards should have it.

    return {
        id: cardDoc.id,
        ...data,
        generatedAt,
    } as LoyaltyCard;
}

// Find a card by its unique code and business ID
export const findCardByCodeAndBusiness = async (code: string, businessId: string): Promise<LoyaltyCard | null> => {
    const q = query(
        loyaltyCardsCollectionRef, 
        where("code", "==", code), 
        where("businessId", "==", businessId), 
        limit(1)
    );
    const querySnapshot = await getDocs(q);

    if (querySnapshot.empty) {
        return null;
    }

    const cardDoc = querySnapshot.docs[0];
    const data = cardDoc.data();
    const generatedAt = data.generatedAt instanceof Timestamp ? data.generatedAt.toDate() : new Date();

    return {
        id: cardDoc.id,
        ...data,
        generatedAt,
    } as LoyaltyCard;
};


// Get a single card by its ID
export const getCardById = async (id: string): Promise<LoyaltyCard | null> => {
    const docRef = doc(db, "loyaltyCards", id);
    const docSnap = await getDoc(docRef);

    if (docSnap.exists()) {
        const data = docSnap.data();
        const generatedAt = data.generatedAt instanceof Timestamp ? data.generatedAt.toDate() : new Date();
        return { id: docSnap.id, ...data, generatedAt } as LoyaltyCard;
    } else {
        return null;
    }
};


// Assign a card to a customer
export const assignCardToCustomer = async (cardId: string, customerId: string) => {
    const cardRef = doc(db, "loyaltyCards", cardId);
    await updateDoc(cardRef, {
        status: 'Assigned',
        customerId: customerId
    });
};

// Unassign a card from a customer
export const unassignCard = async (cardId: string) => {
    const cardRef = doc(db, "loyaltyCards", cardId);
    await updateDoc(cardRef, {
        status: 'Unassigned',
        customerId: '' // Remove customerId reference
    });
};


// Add a single new card
export const addCard = async (businessId: string, generatedBy: 'business' | 'client' = 'business'): Promise<LoyaltyCard> => {
    const newCardData = {
        code: generateRandomCode(),
        businessId,
        generatedAt: Timestamp.now(),
        status: 'Unassigned' as const,
        generatedBy,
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
    const generationTime = Timestamp.now();

    for (let i = 0; i < count; i++) {
        const docRef = doc(collection(db, "loyaltyCards"));
        const newCardData = {
            code: generateRandomCode(),
            businessId,
            generatedAt: generationTime,
            status: 'Unassigned' as const,
            generatedBy: 'business' as const,
        };
        batch.set(docRef, newCardData);
        addedCards.push({
            id: docRef.id,
            ...newCardData,
            generatedAt: generationTime.toDate(),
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

// Clean up expired unassigned client-generated cards
export const cleanExpiredClientCards = async (
    businessId: string, 
    expirationValue?: number, 
    expirationUnit?: 'hours' | 'days'
) => {
    if (!expirationValue || expirationValue <= 0 || !expirationUnit) return;
    const cards = await getCardsByBusiness(businessId);
    const now = new Date();
    
    const expiredCards = cards.filter(card => {
        if (card.status === 'Unassigned' && card.generatedBy === 'client') {
            const generatedAt = new Date(card.generatedAt);
            const diffMs = now.getTime() - generatedAt.getTime();
            const diffHours = diffMs / (1000 * 60 * 60);
            const limitHours = expirationUnit === 'days' ? expirationValue * 24 : expirationValue;
            return diffHours >= limitHours;
        }
        return false;
    });

    if (expiredCards.length > 0) {
        const batch = writeBatch(db);
        expiredCards.forEach(card => {
            const cardRef = doc(db, "loyaltyCards", card.id);
            batch.delete(cardRef);
        });
        await batch.commit();
        console.log(`Cleaned up ${expiredCards.length} expired client cards.`);
    }
};
