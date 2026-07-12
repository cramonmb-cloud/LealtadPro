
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
  // Client banner fields
  clientBannerType: 'none' | 'text' | 'image';
  clientBannerText: string;
  clientBannerImageUrl: string;
  clientBannerLinkUrl: string;
  // Business banner fields
  businessBannerType: 'none' | 'text' | 'image';
  businessBannerText: string;
  businessBannerImageUrl: string;
  businessBannerLinkUrl: string;
  // PWA fields
  pwaIcon192Url?: string;
  pwaIcon512Url?: string;
  imgbbApiKey?: string;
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
            clientBannerType: data.clientBannerType || 'none',
            clientBannerText: data.clientBannerText || '',
            clientBannerImageUrl: data.clientBannerImageUrl || '',
            clientBannerLinkUrl: data.clientBannerLinkUrl || '',
            businessBannerType: data.businessBannerType || 'none',
            businessBannerText: data.businessBannerText || '',
            businessBannerImageUrl: data.businessBannerImageUrl || '',
            businessBannerLinkUrl: data.businessBannerLinkUrl || '',
            pwaIcon192Url: data.pwaIcon192Url || '',
            pwaIcon512Url: data.pwaIcon512Url || '',
            imgbbApiKey: data.imgbbApiKey || '',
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
            clientBannerType: 'none',
            clientBannerText: '',
            clientBannerImageUrl: '',
            clientBannerLinkUrl: '',
            businessBannerType: 'none',
            businessBannerText: '',
            businessBannerImageUrl: '',
            businessBannerLinkUrl: '',
            pwaIcon192Url: '',
            pwaIcon512Url: '',
            imgbbApiKey: '',
        };
    }
};

// Save or update the general settings
export const saveGeneralSettings = async (settings: Partial<GeneralSettings>): Promise<void> => {
    // setDoc with merge: true will create the document if it doesn't exist,
    // or update it if it does.
    await setDoc(settingsDocRef, settings, { merge: true });
};
