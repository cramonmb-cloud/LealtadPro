
import { db } from '@/lib/firebase';
import { collection, addDoc, serverTimestamp, doc, getDoc, Timestamp, query, where, limit, getDocs, updateDoc, increment, orderBy } from "firebase/firestore";
import { findCardByCode, assignCardToCustomer, getCardsByBusiness, getCardById, type LoyaltyCard } from './loyaltyCardService';
import { getClient, type Client } from './clientService';


export interface Customer {
  id: string;
  fullName: string;
  phone: string;
  loyaltyCardId: string;
  loyaltyCardCode?: string; // Add card code for easier access
  points: number;
  createdAt: Date;
}

export interface NewCustomerData {
    fullName: string;
    phone: string;
    cardCode: string;
}

export interface PointTransaction {
    id: string;
    customerId: string;
    pointsAdded: number;
    timestamp: Date;
}

export type EnrichedTransaction = PointTransaction & { customerName: string };

export type CustomerWithBusiness = {
    customer: Customer;
    card: LoyaltyCard;
    businessName: string;
    businessTheme: string;
};


const customersCollectionRef = collection(db, "customers");
const transactionsCollectionRef = collection(db, "pointTransactions");

// Get a single customer by ID
export const getCustomer = async (id: string): Promise<Customer | null> => {
    const docRef = doc(db, "customers", id);
    const docSnap = await getDoc(docRef);

    if (docSnap.exists()) {
        const data = docSnap.data();
        const createdAt = data.createdAt instanceof Timestamp ? data.createdAt.toDate() : new Date();
        const card = await getCardById(data.loyaltyCardId);
        return { id: docSnap.id, ...data, createdAt, loyaltyCardCode: card?.code } as Customer;
    } else {
        console.log("No such customer document!");
        return null;
    }
};

// Find all customer profiles (memberships) by their phone number
export const findCustomersByPhone = async (phone: string): Promise<CustomerWithBusiness[]> => {
    const q = query(customersCollectionRef, where("phone", "==", phone));
    const querySnapshot = await getDocs(q);

    if (querySnapshot.empty) {
        return [];
    }

    const profiles: CustomerWithBusiness[] = [];

    for (const customerDoc of querySnapshot.docs) {
        const data = customerDoc.data();
        const createdAt = data.createdAt instanceof Timestamp ? data.createdAt.toDate() : new Date();
        
        const card = await getCardById(data.loyaltyCardId);
        if (card) {
            const business = await getClient(card.businessId);
            if (business) {
                profiles.push({
                    customer: { id: customerDoc.id, ...data, createdAt, loyaltyCardCode: card.code } as Customer,
                    card: card,
                    businessName: business.businessName,
                    businessTheme: business.theme || 'ocean',
                });
            }
        }
    }
    return profiles;
};


export const createCustomerAndAssignCard = async (customerData: NewCustomerData) => {
    const { fullName, phone, cardCode } = customerData;
    
    // Check if a customer with this phone number already exists for this business
    const card = await findCardByCode(cardCode);
    if (!card) {
        throw new Error("El código de la tarjeta de fidelidad no es válido.");
    }
    if (card.status !== 'Unassigned') {
        throw new Error("Esta tarjeta de fidelidad ya ha sido registrada.");
    }

    const existingProfiles = await findCustomersByPhone(phone);
    const alreadyMember = existingProfiles.some(p => p.card.businessId === card.businessId);

    if (alreadyMember) {
        throw new Error("Ya tienes un perfil de lealtad con este negocio usando este número de teléfono.");
    }

    const newCustomerDoc = {
        fullName,
        phone,
        loyaltyCardId: card.id,
        points: 0,
        createdAt: serverTimestamp(),
    };
    
    const customerDocRef = await addDoc(customersCollectionRef, newCustomerDoc);

    await assignCardToCustomer(card.id, customerDocRef.id);
    
    // Simulate logging in the new customer by storing their session
    const newCustomer = await getCustomer(customerDocRef.id);
    if (newCustomer) {
      const customerSession = { ...newCustomer, card };
      localStorage.setItem('customer-session', JSON.stringify(customerSession));
    }


    return {
        customerId: customerDocRef.id,
        cardId: card.id,
    };
};

// Add points to a customer's balance and log the transaction
export const addPointsToCustomer = async (customerId: string, pointsToAdd: number): Promise<number> => {
    if (!customerId) {
      throw new Error("Customer ID is missing. Cannot add points.");
    }

    const customerRef = doc(db, "customers", customerId);

    // Log the transaction
    const transactionData = {
        customerId,
        pointsAdded: pointsToAdd,
        timestamp: serverTimestamp(),
    };
    await addDoc(transactionsCollectionRef, transactionData);

    // Atomically increment the points
    await updateDoc(customerRef, {
        points: increment(pointsToAdd)
    });

    const updatedDoc = await getDoc(customerRef);
    if (updatedDoc.exists()) {
        return updatedDoc.data().points;
    } else {
        throw new Error("Customer not found after update.");
    }
};

// Get all transactions for a specific customer
export const getPointTransactionsForCustomer = async (customerId: string): Promise<PointTransaction[]> => {
    // We remove the orderBy clause to avoid needing a composite index.
    // We will sort the results in memory instead.
    const q = query(transactionsCollectionRef, where("customerId", "==", customerId));
    const querySnapshot = await getDocs(q);

    const transactions = querySnapshot.docs.map(doc => {
        const data = doc.data();
        const timestamp = data.timestamp instanceof Timestamp ? data.timestamp.toDate() : new Date();
        return { id: doc.id, ...data, timestamp } as PointTransaction;
    });

    // Sort in-memory by timestamp, descending
    return transactions.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());
};

// Get all customers for a specific business that have been assigned a card
export const getAssignedCustomersByBusiness = async (businessId: string): Promise<Customer[]> => {
    const assignedCards = (await getCardsByBusiness(businessId)).filter(card => card.status === 'Assigned' && card.customerId);

    if (assignedCards.length === 0) {
        return [];
    }

    const customerIds = assignedCards.map(card => card.customerId as string);
    const cardCodeMap = new Map(assignedCards.map(card => [card.customerId, card.code]));


    if (customerIds.length === 0) {
        return [];
    }
    
    // Firestore 'in' query is limited to 30 elements.
    if (customerIds.length > 30) {
        console.warn("Querying for more than 30 customers, this may fail. Consider pagination for larger customer bases.");
    }
    const q = query(customersCollectionRef, where("__name__", "in", customerIds));
    const querySnapshot = await getDocs(q);

    const customers = querySnapshot.docs.map(doc => {
        const data = doc.data();
        const createdAt = data.createdAt instanceof Timestamp ? data.createdAt.toDate() : new Date();
        return { 
            id: doc.id, 
            ...data, 
            createdAt, 
            loyaltyCardCode: cardCodeMap.get(doc.id) 
        } as Customer;
    });

    return customers.sort((a,b) => b.createdAt.getTime() - a.createdAt.getTime());
};

// Get recent transactions for a whole business, enriched with customer names
export const getRecentTransactionsForBusiness = async (businessId: string, transactionLimit: number = 10): Promise<EnrichedTransaction[]> => {
    const customers = await getAssignedCustomersByBusiness(businessId);
    if (customers.length === 0) {
        return [];
    }
    
    const customerIds = customers.map(c => c.id);
    const customerNameMap = new Map(customers.map(c => [c.id, c.fullName]));

    if (customerIds.length === 0) {
        return [];
    }
    
    // Firestore 'in' query is limited to 30 customer IDs.
    const queryableCustomerIds = customerIds.slice(0, 30);

    const q = query(
        transactionsCollectionRef, 
        where("customerId", "in", queryableCustomerIds),
        orderBy("timestamp", "desc"),
        limit(transactionLimit)
    );
    const querySnapshot = await getDocs(q);

    const transactions: EnrichedTransaction[] = [];
    querySnapshot.forEach(doc => {
        const data = doc.data();
        const customerName = customerNameMap.get(data.customerId) || 'Cliente Desconocido';
        const timestamp = data.timestamp instanceof Timestamp ? data.timestamp.toDate() : new Date();
        
        transactions.push({
            id: doc.id,
            ...data,
            timestamp,
            customerName
        } as EnrichedTransaction);
    });

    return transactions;
};
