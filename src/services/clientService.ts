
import { db } from '@/lib/firebase';
import { collection, getDocs, getDoc, addDoc, updateDoc, deleteDoc, doc, query, where, limit } from "firebase/firestore";

// Define the Client type based on your data structure
export interface Client {
  id: string;
  ownerName: string;
  businessName: string;
  address: string;
  phone: string;
  user: string;
  status: 'active' | 'inactive';
  // Password is required for creation and authentication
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
// NOTE: In a production app, passwords should ALWAYS be hashed before storing.
// For this prototype, we're storing them as-is to enable the login flow.
export const addClient = async (clientData: Omit<Client, 'id'>) => {
    const docRef = await addDoc(clientsCollectionRef, clientData);
    return docRef.id;
};

// Update a client
export const updateClient = async (id: string, updates: Partial<Omit<Client, 'id'>>) => {
    const clientDoc = doc(db, "clients", id);
    // If password is being updated, it should also be hashed in a real app.
    if (updates.password === '' || updates.password === null || updates.password === undefined) {
      delete updates.password; // Don't save an empty password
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
};

// Authenticate a client by user and password
export const authenticateClient = async (user: string, password: string): Promise<Client | null> => {
    const q = query(
        clientsCollectionRef, 
        where("user", "==", user),
        where("password", "==", password),
        limit(1)
    );

    const querySnapshot = await getDocs(q);

    if (querySnapshot.empty) {
        return null; // No matching user/password combination
    }

    const clientDoc = querySnapshot.docs[0];
    return { id: clientDoc.id, ...clientDoc.data() } as Client;
};
