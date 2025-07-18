
import { db } from '@/lib/firebase';
import { collection, addDoc, serverTimestamp, doc, getDoc, Timestamp, query, where, limit, getDocs, updateDoc, increment } from "firebase/firestore";
import { findCardByCode, assignCardToCustomer } from './loyaltyCardService';

export interface Customer {
  id: string;
  fullName: string;
  phone: string;
  loyaltyCardId: string;
  points: number;
  createdAt: Date;
}

export interface NewCustomerData {
    fullName: string;
    phone: string;
    cardCode: string;
}

const customersCollectionRef = collection(db, "customers");

// Get a single customer by ID
export const getCustomer = async (id: string): Promise<Customer | null> => {
    const docRef = doc(db, "customers", id);
    const docSnap = await getDoc(docRef);

    if (docSnap.exists()) {
        const data = docSnap.data();
        // Convert timestamp to Date
        const createdAt = data.createdAt instanceof Timestamp ? data.createdAt.toDate() : new Date();
        return { id: docSnap.id, ...data, createdAt } as Customer;
    } else {
        console.log("No such customer document!");
        return null;
    }
};

// Find a customer by their phone number
export const findCustomerByPhone = async (phone: string): Promise<Customer | null> => {
    const q = query(customersCollectionRef, where("phone", "==", phone), limit(1));
    const querySnapshot = await getDocs(q);

    if (querySnapshot.empty) {
        return null;
    }
    
    const customerDoc = querySnapshot.docs[0];
    const data = customerDoc.data();
    const createdAt = data.createdAt instanceof Timestamp ? data.createdAt.toDate() : new Date();

    return { id: customerDoc.id, ...data, createdAt } as Customer;
};


export const createCustomerAndAssignCard = async (customerData: NewCustomerData) => {
    const { fullName, phone, cardCode } = customerData;

    // 1. Find the loyalty card by its code
    const card = await findCardByCode(cardCode);
    if (!card) {
        throw new Error("El código de la tarjeta de fidelidad no es válido.");
    }
    if (card.status !== 'Unassigned') {
        throw new Error("Esta tarjeta de fidelidad ya ha sido registrada.");
    }

    // 2. Create the new customer document
    const newCustomerDoc = {
        fullName,
        phone,
        loyaltyCardId: card.id,
        points: 0, // Initial points
        createdAt: serverTimestamp(),
    };
    
    const customerDocRef = await addDoc(customersCollectionRef, newCustomerDoc);

    // 3. Update the loyalty card to link it to the new customer and change its status
    await assignCardToCustomer(card.id, customerDocRef.id);

    // 4. Return the newly created customer's ID and card ID
    return {
        customerId: customerDocRef.id,
        cardId: card.id,
    };
};

// Add points to a customer's balance
export const addPointsToCustomer = async (customerId: string, pointsToAdd: number): Promise<number> => {
    const customerRef = doc(db, "customers", customerId);

    // Atomically increment the points
    await updateDoc(customerRef, {
        points: increment(pointsToAdd)
    });

    // Get the updated document to return the new total
    const updatedDoc = await getDoc(customerRef);
    if (updatedDoc.exists()) {
        return updatedDoc.data().points;
    } else {
        throw new Error("Customer not found after update.");
    }
};
