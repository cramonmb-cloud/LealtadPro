
import { db } from '@/lib/firebase';
import { doc, getDoc, setDoc } from "firebase/firestore";

// Define the type for our footer settings
export interface FooterSettings {
  copyright: string;
  facebookUrl: string;
  twitterUrl: string;
  instagramUrl: string;
}

// There will only be one settings document, so we can use a fixed ID.
const SETTINGS_DOC_ID = "footer";
const settingsDocRef = doc(db, "settings", SETTINGS_DOC_ID);

// Get the footer settings
export const getFooterSettings = async (): Promise<FooterSettings> => {
    const docSnap = await getDoc(settingsDocRef);

    if (docSnap.exists()) {
        return docSnap.data() as FooterSettings;
    } else {
        // Return default/empty settings if the document doesn't exist yet
        return {
            copyright: `© ${new Date().getFullYear()} Fidelidad App. All rights reserved.`,
            facebookUrl: '',
            twitterUrl: '',
            instagramUrl: ''
        };
    }
};

// Save or update the footer settings
export const saveFooterSettings = async (settings: FooterSettings): Promise<void> => {
    // setDoc with merge: true will create the document if it doesn't exist,
    // or update it if it does.
    await setDoc(settingsDocRef, settings, { merge: true });
};
