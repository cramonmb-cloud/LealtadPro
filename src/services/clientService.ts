
import { db } from '@/lib/firebase';
import { collection, getDocs, getDoc, addDoc, updateDoc, deleteDoc, doc, query } from "firebase/firestore";

// Define the Client type based on your data structure
export interface Client {
  id: string;
  ownerName: string;
  businessName: string;
  address: string;
  phone: string;
  user: string;
  status: 'active' | 'inactive';
  // Optional password field for creation, but shouldn't be stored directly
  password?: string;
}

const clientsCollectionRef = collection(db, "clients");

// Get all clients
export const getClients = async (): Promise<Client[]> => {
    const q = query(clientsCollectionRef);
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
    } as Client));
};

// Get a single client by ID
export const getClient = async (id: string): Promise<Client | null> => {
    const docRef = doc(db, "clients", id);
    const docSnap = await getDoc(docRef);

    if (docSnap.exists()) {
        return { id: docSnap.id, ...docSnap.data() } as Client;
    } else {
        console.log("No such document!");
        return null;
    }
};

// Add a new client
// Note: In a real app, handle password securely (e.g., using Firebase Auth)
export const addClient = async (clientData: Omit<Client, 'id'>) => {
    // We should not store the password in Firestore.
    // This is where you would integrate with Firebase Auth to create a user.
    // For this example, we'll just remove it before saving.
    const { password, ...dataToStore } = clientData;
    
    const docRef = await addDoc(clientsCollectionRef, dataToStore);
    return docRef.id;
};

// Update a client
export const updateClient = async (id: string, updates: Partial<Omit<Client, 'id'>>) => {
    const clientDoc = doc(db, "clients", id);
    // Again, handle password update via Firebase Auth if it's provided
    if (updates.password) {
      console.warn("Password update should be handled via Firebase Auth. Ignoring password field for Firestore update.");
      delete updates.password;
    }
    await updateDoc(clientDoc, updates);
};

// Update client status
export const updateClientStatus = async (id: string, status: 'active' | 'inactive') => {
    const clientDoc = doc(db, "clients", id);
    await updateDoc(clientDoc, { status });
};


// Delete a client
export const deleteClient = async (id: string) => {
    const clientDoc = doc(db, "clients", id);
    await deleteDoc(clientDoc);
    // You should also delete the corresponding user from Firebase Auth here.
};
