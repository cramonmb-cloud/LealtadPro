
import { db } from '@/lib/firebase';
import { doc, getDoc, setDoc } from "firebase/firestore";

// Define the type for our general settings
export interface GeneralSettings {
  appName: string;
  appLogoUrl: string;
  copyright: string;
  facebookUrl: string;
  twitterUrl: string;
  instagramUrl: string;
}

// There will only be one settings document, so we can use a fixed ID.
const SETTINGS_DOC_ID = "general";
const settingsDocRef = doc(db, "settings", SETTINGS_DOC_ID);

// Get the general settings
export const getGeneralSettings = async (): Promise<GeneralSettings> => {
    const docSnap = await getDoc(settingsDocRef);

    if (docSnap.exists()) {
        return docSnap.data() as GeneralSettings;
    } else {
        // Return default/empty settings if the document doesn't exist yet
        return {
            appName: 'Fidelidad App',
            appLogoUrl: '',
            copyright: `© ${new Date().getFullYear()} Fidelidad App. All rights reserved.`,
            facebookUrl: '',
            twitterUrl: '',
            instagramUrl: ''
        };
    }
};

// Save or update the general settings
export const saveGeneralSettings = async (settings: GeneralSettings): Promise<void> => {
    // setDoc with merge: true will create the document if it doesn't exist,
    // or update it if it does.
    await setDoc(settingsDocRef, settings, { merge: true });
};
