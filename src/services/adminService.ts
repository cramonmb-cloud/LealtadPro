
import { db } from '@/lib/firebase';
import { collection, getDocs, getDoc, addDoc, updateDoc, deleteDoc, doc, query, where, limit } from "firebase/firestore";

// NOTE: In a production app, passwords should ALWAYS be hashed before storing.
// For this prototype, we're storing them as-is to enable login flows.

export interface Admin {
  id: string;
  name: string;
  user: string;
  password?: string;
}

export type NewAdmin = Omit<Admin, 'id'>;

const adminsCollectionRef = collection(db, "administrators");

/**
 * Checks if any admin exists. If not, creates a default admin.
 * This is to ensure there's always an initial way to log in.
 */
export const initializeDefaultAdmin = async (): Promise<void> => {
    const q = query(adminsCollectionRef, limit(1));
    const snapshot = await getDocs(q);
    if (snapshot.empty) {
        console.log("No administrators found. Creating default admin...");
        const defaultAdmin: NewAdmin = {
            name: "Cristobal",
            user: "Cristobal",
            password: "0120"
        };
        await addDoc(adminsCollectionRef, defaultAdmin);
        console.log("Default admin created.");
    }
};


// Get all admins (excluding password)
export const getAdmins = async (): Promise<Admin[]> => {
    const q = query(adminsCollectionRef);
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(doc => {
        const { password, ...data } = doc.data();
        return {
            id: doc.id,
            ...data
        } as Admin;
    });
};

// Add a new admin
export const addAdmin = async (adminData: NewAdmin): Promise<string> => {
    const docRef = await addDoc(adminsCollectionRef, adminData);
    return docRef.id;
};

// Update an admin
export const updateAdmin = async (id: string, updates: Partial<NewAdmin>): Promise<void> => {
    const adminDoc = doc(db, "administrators", id);
    if (updates.password === '' || updates.password === null || updates.password === undefined) {
      delete updates.password; // Don't save an empty password
    }
    await updateDoc(adminDoc, updates);
};

// Delete an admin
export const deleteAdmin = async (id: string): Promise<void> => {
    const adminDoc = doc(db, "administrators", id);
    await deleteDoc(adminDoc);
};

// Authenticate an admin by user and password
export const authenticateAdmin = async (user: string, passwordInput: string): Promise<Admin | null> => {
    const q = query(adminsCollectionRef, where("user", "==", user), limit(1));
    const querySnapshot = await getDocs(q);

    if (querySnapshot.empty) {
        return null; // User not found
    }

    const adminDoc = querySnapshot.docs[0];
    const adminData = adminDoc.data() as Admin;

    // Compare the provided password with the stored one
    if (adminData.password === passwordInput) {
        const { password, ...adminInfo } = adminData;
        return { id: adminDoc.id, ...adminInfo };
    }

    return null; // Password does not match
};
