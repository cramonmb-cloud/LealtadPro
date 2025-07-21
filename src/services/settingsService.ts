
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
  bannerType: 'none' | 'text' | 'image';
  bannerText: string;
  bannerImageUrl: string;
  bannerLinkUrl: string;
}

// There will only be one settings document, so we can use a fixed ID.
const SETTINGS_DOC_ID = "general";
const settingsDocRef = doc(db, "settings", SETTINGS_DOC_ID);

// Get the general settings
export const getGeneralSettings = async (): Promise<GeneralSettings> => {
    const docSnap = await getDoc(settingsDocRef);

    if (docSnap.exists()) {
        const data = docSnap.data();
        // Return existing data and provide defaults for new fields if they don't exist
        return {
            appName: data.appName || 'Lealtad Pro',
            appLogoUrl: data.appLogoUrl || '',
            copyright: data.copyright || `© ${new Date().getFullYear()} Lealtad Pro. All rights reserved.`,
            facebookUrl: data.facebookUrl || '',
            twitterUrl: data.twitterUrl || '',
            instagramUrl: data.instagramUrl || '',
            bannerType: data.bannerType || 'none',
            bannerText: data.bannerText || '',
            bannerImageUrl: data.bannerImageUrl || '',
            bannerLinkUrl: data.bannerLinkUrl || ''
        };
    } else {
        // Return default/empty settings if the document doesn't exist yet
        return {
            appName: 'Lealtad Pro',
            appLogoUrl: '',
            copyright: `© ${new Date().getFullYear()} Lealtad Pro. All rights reserved.`,
            facebookUrl: '',
            twitterUrl: '',
            instagramUrl: '',
            bannerType: 'none',
            bannerText: '',
            bannerImageUrl: '',
            bannerLinkUrl: ''
        };
    }
};

// Save or update the general settings
export const saveGeneralSettings = async (settings: Partial<GeneralSettings>): Promise<void> => {
    // setDoc with merge: true will create the document if it doesn't exist,
    // or update it if it does.
    await setDoc(settingsDocRef, settings, { merge: true });
};

    