
import { db } from '@/lib/firebase';
import { collection, addDoc, serverTimestamp, doc, getDoc, Timestamp, query, where, limit, getDocs, updateDoc, increment, orderBy, writeBatch } from "firebase/firestore";
import { findCardByCode, assignCardToCustomer, getCardsByBusiness, getCardById, type LoyaltyCard, unassignCard } from './loyaltyCardService';
import { getClient, type Client, getClients } from './clientService';
import type { Reward, RewardWithId } from './rewardService';


export interface Customer {
  id: string;
  fullName: string;
  phone: string;
  loyaltyCardId: string;
  loyaltyCardCode?: string; // Add card code for easier access
  points: number;
  visits: number; // New field for visits
  createdAt: Date;
  avatarUrl?: string; // Add avatar URL
}

export interface NewCustomerData {
    fullName: string;
    phone: string;
    cardId: string;
}

export interface PointTransaction {
    id: string;
    customerId: string;
    type: 'points' | 'visit' | 'redemption' | 'points_and_visit';
    pointsAdded?: number;
    visitsAdded?: number;
    pointsSpent?: number;
    visitsSpent?: number;
    rewardId?: string;
    rewardName?: string;
    timestamp: Date;
}

export type EnrichedTransaction = PointTransaction & { customerName: string; businessName?: string };

export type CustomerWithBusiness = {
    customer: Customer;
    card: LoyaltyCard;
    businessName: string;
    businessTheme: string;
};

export type BusinessMetrics = {
    totalMembers: number;
    newMembersThisMonth: number;
    rewardsRedeemed: number;
    pointsIssuedThisMonth: number;
    visitsLast24h: number;
}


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
        return { 
            id: docSnap.id, 
            ...data, 
            createdAt, 
            loyaltyCardCode: card?.code,
            points: data.points || 0,
            visits: data.visits || 0,
            avatarUrl: data.avatarUrl || '',
        } as Customer;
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
                    customer: { 
                        id: customerDoc.id, 
                        ...data, 
                        createdAt, 
                        loyaltyCardCode: card.code,
                        points: data.points || 0,
                        visits: data.visits || 0
                    } as Customer,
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
    const { fullName, phone, cardId } = customerData;
    
    const card = await getCardById(cardId);
    
    if (!card) {
        throw new Error("El ID de la tarjeta de fidelidad no es válido.");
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
        visits: 0, // Initialize visits
        avatarUrl: '', // Initialize avatar
        createdAt: serverTimestamp(),
    };
    
    const customerDocRef = await addDoc(customersCollectionRef, newCustomerDoc);

    await assignCardToCustomer(card.id, customerDocRef.id);
    
    const newCustomer = await getCustomer(customerDocRef.id);
    if (newCustomer) {
      if (typeof window !== 'undefined') {
        updateCustomerInSession({ ...newCustomer, card });
      }
    }

    return {
        customerId: customerDocRef.id,
        cardId: card.id,
    };
};

// Update a customer's details and optionally their loyalty card
export const updateCustomerDetailsAndCard = async (
    customerId: string,
    currentCardId: string,
    updates: { fullName: string; phone: string },
    newCardId?: string
) => {
    const batch = writeBatch(db);
    const customerRef = doc(db, 'customers', customerId);

    // Update basic details
    batch.update(customerRef, {
        fullName: updates.fullName,
        phone: updates.phone,
    });
    
    // If a new card is selected, handle the swap
    if (newCardId && newCardId !== currentCardId) {
        // 1. Assign new card to customer
        const newCardRef = doc(db, 'loyaltyCards', newCardId);
        batch.update(newCardRef, { status: 'Assigned', customerId: customerId });
        
        // 2. Unassign old card
        const oldCardRef = doc(db, 'loyaltyCards', currentCardId);
        batch.update(oldCardRef, { status: 'Unassigned', customerId: '' });

        // 3. Update customer's loyaltyCardId reference
        batch.update(customerRef, { loyaltyCardId: newCardId });
    }

    await batch.commit();
};


// Update a customer's avatar URL
export const updateCustomerAvatar = async (customerId: string, avatarUrl: string): Promise<Customer> => {
    if (!customerId) throw new Error("Customer ID is missing.");
    const customerRef = doc(db, "customers", customerId);
    await updateDoc(customerRef, { avatarUrl });
    const updatedCustomer = await getCustomer(customerId);
    if (!updatedCustomer) throw new Error("Failed to retrieve updated customer.");
    return updatedCustomer;
};

// Add points to a customer's balance and log the transaction
export const addPointsToCustomer = async (customerId: string, pointsToAdd: number): Promise<Customer> => {
    if (!customerId) throw new Error("Customer ID is missing.");
    const currentCustomer = await getCustomer(customerId);
    if (!currentCustomer) throw new Error("Customer not found.");
    if (pointsToAdd <= 0) return currentCustomer;

    const customerRef = doc(db, "customers", customerId);
    const transactionRef = doc(collection(db, "pointTransactions"));
    const batch = writeBatch(db);

    const transactionData = {
        customerId,
        pointsAdded: pointsToAdd,
        visitsAdded: 0,
        type: 'points' as const,
        timestamp: serverTimestamp(),
    };
    batch.set(transactionRef, transactionData);
    batch.update(customerRef, { points: increment(pointsToAdd) });
    
    await batch.commit();

    const updatedCustomer = await getCustomer(customerId);
    if (!updatedCustomer) throw new Error("Failed to retrieve updated customer.");
    return updatedCustomer;
};

// Add points and visits to a customer's balance simultaneously and log the transaction
export const addPointsAndVisitsToCustomer = async (
    customerId: string, 
    pointsToAdd: number, 
    visitsToAdd: number
): Promise<Customer> => {
    if (!customerId) throw new Error("Customer ID is missing.");
    const currentCustomer = await getCustomer(customerId);
    if (!currentCustomer) throw new Error("Customer not found.");
    if (pointsToAdd <= 0 && visitsToAdd <= 0) return currentCustomer;

    const customerRef = doc(db, "customers", customerId);
    const transactionRef = doc(collection(db, "pointTransactions"));
    const batch = writeBatch(db);

    const transactionData = {
        customerId,
        pointsAdded: pointsToAdd > 0 ? pointsToAdd : 0,
        visitsAdded: visitsToAdd > 0 ? visitsToAdd : 0,
        type: (pointsToAdd > 0 && visitsToAdd > 0) ? 'points_and_visit' as const : pointsToAdd > 0 ? 'points' as const : 'visit' as const,
        timestamp: serverTimestamp(),
    };
    batch.set(transactionRef, transactionData);

    const updates: any = {};
    if (pointsToAdd > 0) {
        updates.points = increment(pointsToAdd);
    }
    if (visitsToAdd > 0) {
        updates.visits = increment(visitsToAdd);
    }
    batch.update(customerRef, updates);
    
    await batch.commit();

    const updatedCustomer = await getCustomer(customerId);
    if (!updatedCustomer) throw new Error("Failed to retrieve updated customer.");
    return updatedCustomer;
};

// Add visits to a customer's count and log the transaction
export const addVisitToCustomer = async (customerId: string, visitsToAdd: number): Promise<Customer> => {
    if (!customerId) throw new Error("Customer ID is missing.");
    const currentCustomer = await getCustomer(customerId);
    if (!currentCustomer) throw new Error("Customer not found.");
    if (visitsToAdd <= 0) return currentCustomer;

    const customerRef = doc(db, "customers", customerId);
    const transactionRef = doc(collection(db, "pointTransactions"));
    const batch = writeBatch(db);

    const transactionData = {
        customerId,
        visitsAdded: visitsToAdd,
        pointsAdded: 0,
        type: 'visit' as const,
        timestamp: serverTimestamp(),
    };
    batch.set(transactionRef, transactionData);
    batch.update(customerRef, { visits: increment(visitsToAdd) });

    await batch.commit();

    const updatedCustomer = await getCustomer(customerId);
    if (!updatedCustomer) throw new Error("Failed to retrieve updated customer.");
    return updatedCustomer;
}

export const redeemRewardForCustomer = async (customerId: string, reward: RewardWithId): Promise<Customer> => {
    const customer = await getCustomer(customerId);
    if (!customer) throw new Error("Cliente no encontrado.");

    const isPoints = reward.mechanic === 'points';
    const currentValue = isPoints ? customer.points : customer.visits;
    const requiredValue = reward.value;

    if (currentValue < requiredValue) {
        throw new Error("No tienes suficientes puntos o visitas para canjear esta recompensa.");
    }

    const customerRef = doc(db, "customers", customerId);
    const transactionRef = doc(collection(db, "pointTransactions"));
    const batch = writeBatch(db);

    const transactionData = {
        customerId,
        customerName: customer.fullName,
        businessId: reward.businessId,
        type: 'redemption' as const,
        rewardId: reward.id,
        rewardName: reward.name,
        pointsSpent: isPoints ? requiredValue : 0,
        visitsSpent: !isPoints ? requiredValue : 0,
        timestamp: serverTimestamp(),
    };
    batch.set(transactionRef, transactionData);

    if (isPoints) {
        batch.update(customerRef, { points: increment(-requiredValue) });
    } else {
        batch.update(customerRef, { visits: increment(-requiredValue) });
    }

    await batch.commit();

    const updatedCustomer = await getCustomer(customerId);
    if (!updatedCustomer) throw new Error("No se pudo obtener el estado actualizado del cliente.");

    return updatedCustomer;
};

// Get all transactions for a specific customer
export const getPointTransactionsForCustomer = async (customerId: string): Promise<PointTransaction[]> => {
    const q = query(transactionsCollectionRef, 
        where("customerId", "==", customerId),
        orderBy("timestamp", "desc")
    );
    const querySnapshot = await getDocs(q);

    const transactions = querySnapshot.docs.map(doc => {
        const data = doc.data();
        // Ensure timestamp exists, otherwise fallback to now
        const timestamp = data.timestamp instanceof Timestamp ? data.timestamp.toDate() : new Date();
        return { id: doc.id, ...data, timestamp } as PointTransaction;
    });

    return transactions;
};

// Get all customers for a specific business that have been assigned a card
export const getAssignedCustomersByBusiness = async (businessId: string): Promise<Customer[]> => {
    const assignedCards = (await getCardsByBusiness(businessId)).filter(card => card.status === 'Assigned' && card.customerId);

    if (assignedCards.length === 0) return [];
    
    const customerIds = assignedCards.map(card => card.customerId as string).filter(id => id); // Filter out empty strings
    const cardCodeMap = new Map(assignedCards.map(card => [card.customerId, card.code]));

    if (customerIds.length === 0) return [];
    
    // Firestore 'in' query supports a maximum of 30 elements in the array.
    if (customerIds.length > 30) {
        console.warn("Querying for more than 30 customers, this may fail. Consider pagination for larger datasets.");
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
            points: data.points || 0,
            visits: data.visits || 0,
            loyaltyCardCode: cardCodeMap.get(doc.id) 
        } as Customer;
    });

    return customers.sort((a,b) => b.createdAt.getTime() - a.createdAt.getTime());
};

// Get all transactions for a specific list of customers
export const getTransactionsForCustomers = async (customerIds: string[]): Promise<PointTransaction[]> => {
    if (customerIds.length === 0) return [];

    // Chunk the customerIds array to handle Firestore's 'in' query limit of 30
    const chunks: string[][] = [];
    for (let i = 0; i < customerIds.length; i += 30) {
        chunks.push(customerIds.slice(i, i + 30));
    }

    const transactionPromises = chunks.map(chunk => {
        const q = query(transactionsCollectionRef, where("customerId", "in", chunk));
        return getDocs(q);
    });

    const querySnapshots = await Promise.all(transactionPromises);

    const transactions: PointTransaction[] = [];
    querySnapshots.forEach(snapshot => {
        snapshot.docs.forEach(doc => {
            const data = doc.data();
            transactions.push({
                id: doc.id,
                ...data,
                timestamp: data.timestamp instanceof Timestamp ? data.timestamp.toDate() : new Date(),
            } as PointTransaction);
        });
    });

    return transactions;
};


// Get recent transactions for a whole business, enriched with customer names
export const getRecentTransactionsForBusiness = async (businessId: string, transactionLimit: number = 10): Promise<EnrichedTransaction[]> => {
    const customers = await getAssignedCustomersByBusiness(businessId);
    if (customers.length === 0) return [];
    
    const customerIds = customers.map(c => c.id);
    const customerNameMap = new Map(customers.map(c => [c.id, c.fullName]));

    if (customerIds.length === 0) return [];
    
    // Firestore 'in' query supports a maximum of 30 elements in the array.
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
            customerName,
            pointsAdded: data.pointsAdded || 0,
            visitsAdded: data.visitsAdded || 0,
            pointsSpent: data.pointsSpent || 0,
            visitsSpent: data.visitsSpent || 0,
        } as EnrichedTransaction);
    });

    return transactions;
};

// Get redemption transactions for a whole business, enriched with customer names
export const getRedemptionTransactionsForBusiness = async (businessId: string, transactionLimit: number = 20): Promise<EnrichedTransaction[]> => {
    const customers = await getAssignedCustomersByBusiness(businessId);
    if (customers.length === 0) return [];

    const customerIds = customers.map(c => c.id);
    const customerNameMap = new Map(customers.map(c => [c.id, c.fullName]));

    const queryableCustomerIds = customerIds.slice(0, 30); // Handle 'in' query limit

    const q = query(
        transactionsCollectionRef,
        where("customerId", "in", queryableCustomerIds),
        where("type", "==", "redemption"),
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
            customerName,
        } as EnrichedTransaction);
    });

    return transactions;
};


// Get ALL customers and ALL transactions for global metrics
export const getAllCustomersAndTransactions = async (): Promise<{ customers: Customer[], transactions: PointTransaction[] }> => {
    const customersSnapshot = await getDocs(customersCollectionRef);
    const customers = customersSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Customer));
    
    const transactionsSnapshot = await getDocs(transactionsCollectionRef);
    const transactions = transactionsSnapshot.docs.map(doc => {
        const data = doc.data();
        const timestamp = data.timestamp instanceof Timestamp ? data.timestamp.toDate() : new Date();
        return { id: doc.id, ...data, timestamp } as PointTransaction;
    });

    return { customers, transactions };
}


// Helper function to update the customer data in localStorage session
export const updateCustomerInSession = (customerAndCard: Customer & { card: LoyaltyCard }) => {
    if (typeof window === 'undefined') return;
    const sessionData = localStorage.getItem('customer-session');
    if (sessionData) {
        const parsedSession = JSON.parse(sessionData);
        // We only update the customer part, keeping the card info
        const updatedSession = { ...parsedSession, ...customerAndCard };
        localStorage.setItem('customer-session', JSON.stringify(updatedSession));
    } else {
        // If there's no session, we create one. This is useful for first registration.
        localStorage.setItem('customer-session', JSON.stringify(customerAndCard));
    }
};

// Calculate and return key metrics for a specific business
export const getBusinessMetrics = async (businessId: string): Promise<BusinessMetrics> => {
    const customers = await getAssignedCustomersByBusiness(businessId);
    const customerIds = customers.map(c => c.id);
    const transactions = await getTransactionsForCustomers(customerIds);

    const now = new Date();
    const oneMonthAgo = new Date(now.getFullYear(), now.getMonth() - 1, now.getDate());
    const twentyFourHoursAgo = new Date(now.getTime() - (24 * 60 * 60 * 1000));

    const totalMembers = customers.length;

    const newMembersThisMonth = customers.filter(c => c.createdAt >= oneMonthAgo).length;

    const rewardsRedeemed = transactions.filter(t => t.type === 'redemption').length;

    const pointsIssuedThisMonth = transactions
        .filter(t => t.type === 'points' && t.timestamp >= oneMonthAgo)
        .reduce((sum, t) => sum + (t.pointsAdded || 0), 0);

    const visitsLast24h = transactions
        .filter(t => t.type === 'visit' && t.timestamp >= twentyFourHoursAgo)
        .reduce((sum, t) => sum + (t.visitsAdded || 0), 0);
    
    return {
        totalMembers,
        newMembersThisMonth,
        rewardsRedeemed,
        pointsIssuedThisMonth,
        visitsLast24h,
    };
};

export const getGlobalRecentTransactions = async (transactionLimit: number = 10): Promise<EnrichedTransaction[]> => {
    const [clients, { customers }] = await Promise.all([
        getClients(),
        getAllCustomersAndTransactions()
    ]);
    
    const customerMap = new Map(customers.map(c => [c.id, c]));
    const businessMap = new Map(clients.map(c => [c.id, c.businessName]));
    const customerToBusinessMap = new Map<string, string>(); // customerId -> businessId

    // This is inefficient but necessary without duplicating businessId in the customer document
    for (const customer of customers) {
        const card = await getCardById(customer.loyaltyCardId);
        if (card) {
            customerToBusinessMap.set(customer.id, card.businessId);
        }
    }
    
    const q = query(
        transactionsCollectionRef, 
        orderBy("timestamp", "desc"),
        limit(transactionLimit)
    );

    const querySnapshot = await getDocs(q);

    const transactions: EnrichedTransaction[] = [];
    querySnapshot.forEach(doc => {
        const data = doc.data();
        const customer = customerMap.get(data.customerId);
        const businessId = customerToBusinessMap.get(data.customerId);
        const businessName = businessId ? businessMap.get(businessId) : 'Negocio Desconocido';
        
        const timestamp = data.timestamp instanceof Timestamp ? data.timestamp.toDate() : new Date();
        
        transactions.push({
            id: doc.id,
            ...data,
            timestamp,
            customerName: customer?.fullName || 'Cliente Desconocido',
            businessName: businessName,
            pointsAdded: data.pointsAdded || 0,
            visitsAdded: data.visitsAdded || 0,
            pointsSpent: data.pointsSpent || 0,
            visitsSpent: data.visitsSpent || 0,
        } as EnrichedTransaction);
    });

    return transactions;
};
