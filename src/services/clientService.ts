
import { db } from '@/lib/firebase';
import { collection, getDocs, getDoc, addDoc, updateDoc, deleteDoc, doc, query, where, limit } from "firebase/firestore";

export type StampIcon = 'water-drop' | 'coffee' | 'heart' | 'logo';

export interface VisitCardSettings {
  enabled: boolean;
  title: string;
  description: string;
  targetVisits: number;
  stampIcon: StampIcon;
  redemptionTitle: string;
  redemptionDescription: string;
  redemptionInstructions: string;
}

export interface CustomerLevel {
  name: string;      // Nombre (ej. Bronce, Plata, Oro)
  threshold: number; // Límite de puntos/visitas para alcanzarlo
  color: string;     // Color o gradiente CSS (hex/gradient)
}

// Define the Client type based on your data structure
export interface Client {
  id: string;
  ownerName: string;
  businessName: string;
  address: string;
  phone: string;
  user: string;
  status: 'active' | 'inactive';
  theme?: string; // Add theme preference for the business
  logoUrl?: string; // Add logo URL for the business
  cardColor?: string; // Add card background color/gradient preference
  cardExpirationValue?: number; // Expiration duration value (e.g. 3)
  cardExpirationUnit?: 'hours' | 'days'; // Expiration unit ('hours' or 'days')
  cardGenerationLimit: number; // Max number of cards the business can generate
  // Password is required for creation and authentication
  password?: string;
  visitCardSettings?: VisitCardSettings;
  levelsEnabled?: boolean;
  levels?: CustomerLevel[];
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
    // Set a default theme and handle optional logoUrl
    const dataToSave = {
        ...clientData,
        theme: clientData.theme || 'ocean',
        logoUrl: clientData.logoUrl || '',
        cardGenerationLimit: clientData.cardGenerationLimit || 100,
        visitCardSettings: clientData.visitCardSettings || {
            enabled: true,
            title: 'TARJETA DE LEALTAD',
            description: '¡Realiza 9 compras y la #10 será GRATIS!',
            targetVisits: 10,
            stampIcon: 'logo',
            redemptionTitle: '¡Felicidades!',
            redemptionDescription: 'Completaste tu tarjeta de lealtad.',
            redemptionInstructions: 'Muestra esta pantalla en el mostrador para validar tu premio.'
        }
    };
    const docRef = await addDoc(clientsCollectionRef, dataToSave);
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

// Update only the client's theme
export const updateClientTheme = async (id: string, theme: string) => {
    const clientDoc = doc(db, "clients", id);
    await updateDoc(clientDoc, { theme });
};

// Update only the visit card settings
export const updateVisitCardSettings = async (id: string, visitCardSettings: VisitCardSettings) => {
    const clientDoc = doc(db, "clients", id);
    await updateDoc(clientDoc, { visitCardSettings });
}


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
    // Firestore requires a composite index for queries with multiple 'where' clauses on different fields.
    // To avoid this, we query by username first, then verify the password in the application.
    const q = query(
        clientsCollectionRef, 
        where("user", "==", user),
        limit(1)
    );

    const querySnapshot = await getDocs(q);

    if (querySnapshot.empty) {
        return null; // User not found
    }

    const clientDoc = querySnapshot.docs[0];
    const clientData = clientDoc.data() as Omit<Client, 'id'>;

    // Now, compare the password
    if (clientData.password === password) {
        return { id: clientDoc.id, ...clientData } as Client;
    }

    return null; // Password does not match
};

// Get a single client by username (case-insensitive or exact user slug)
export const getClientByUser = async (user: string): Promise<Client | null> => {
    // We search by exact match of 'user' username (or user field)
    const q = query(clientsCollectionRef, where("user", "==", user), limit(1));
    const querySnapshot = await getDocs(q);

    if (querySnapshot.empty) {
        // Fallback: search by businessName matching slugified name
        const allClients = await getClients();
        const found = allClients.find(c => c.user.toLowerCase() === user.toLowerCase() || c.businessName.toLowerCase().replace(/\s+/g, '-') === user.toLowerCase());
        return found || null;
    }

    const clientDoc = querySnapshot.docs[0];
    return { id: clientDoc.id, ...clientDoc.data() } as Client;
};

