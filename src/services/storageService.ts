import { storage } from '@/lib/firebase';
import { ref, uploadBytes, getDownloadURL, deleteObject } from "firebase/storage";
import { getGeneralSettings } from '@/services/settingsService';

/**
 * Uploads an image to ImgBB using the configured API Key.
 * Returns null if no API Key is configured or if the upload fails.
 */
const uploadImageToImgBB = async (file: File | Blob): Promise<string | null> => {
    try {
        const settings = await getGeneralSettings();
        if (settings.imgbbApiKey) {
            const formData = new FormData();
            formData.append('image', file);
            
            const response = await fetch(`https://api.imgbb.com/1/upload?key=${settings.imgbbApiKey}`, {
                method: 'POST',
                body: formData
            });
            
            if (!response.ok) {
                console.error('Failed to upload image to ImgBB:', response.statusText);
                return null;
            }
            
            const result = await response.json();
            if (result.success && result.data && result.data.url) {
                return result.data.url;
            } else {
                console.error('Failed to upload image to ImgBB:', result.error?.message);
            }
        }
    } catch (error) {
        console.error("Error uploading to ImgBB, falling back to Firebase Storage:", error);
    }
    return null;
};

/**
 * Uploads the main application logo.
 * @param file The file (Blob) to upload.
 * @returns The public download URL of the uploaded image.
 */
export const uploadAppLogo = async (file: File | Blob): Promise<string> => {
    if (!file) throw new Error("File is required for upload.");

    const imgbbUrl = await uploadImageToImgBB(file);
    if (imgbbUrl) return imgbbUrl;

    // Use a fixed name for the app logo to ensure it's always overwritten.
    const storageRef = ref(storage, 'app_assets/main_logo');

    const snapshot = await uploadBytes(storageRef, file);
    const downloadUrl = await getDownloadURL(snapshot.ref);
    return downloadUrl;
};

/**
 * Deletes the main application logo from Firebase Storage.
 */
export const deleteAppLogo = async (): Promise<void> => {
    const storageRef = ref(storage, 'app_assets/main_logo');
    try {
        await deleteObject(storageRef);
    } catch (error: any) {
        // It's okay if the file doesn't exist, we can ignore that error.
        if (error.code !== 'storage/object-not-found') {
            throw error; // Re-throw other errors
        }
    }
};

/**
 * Uploads the client login page banner image.
 * @param file The file (Blob) to upload.
 * @returns The public download URL of the uploaded image.
 */
export const uploadClientLoginBanner = async (file: File | Blob): Promise<string> => {
    if (!file) throw new Error("File is required for banner upload.");

    const imgbbUrl = await uploadImageToImgBB(file);
    if (imgbbUrl) return imgbbUrl;

    const storageRef = ref(storage, 'app_assets/client_login_banner');
    const snapshot = await uploadBytes(storageRef, file);
    return await getDownloadURL(snapshot.ref);
};

/**
 * Deletes the client login page banner image from Firebase Storage.
 */
export const deleteClientLoginBanner = async (): Promise<void> => {
    const storageRef = ref(storage, 'app_assets/client_login_banner');
    try {
        await deleteObject(storageRef);
    } catch (error: any) {
        if (error.code !== 'storage/object-not-found') {
            throw error;
        }
    }
};

/**
 * Uploads the business login page banner image.
 * @param file The file (Blob) to upload.
 * @returns The public download URL of the uploaded image.
 */
export const uploadBusinessLoginBanner = async (file: File | Blob): Promise<string> => {
    if (!file) throw new Error("File is required for banner upload.");

    const imgbbUrl = await uploadImageToImgBB(file);
    if (imgbbUrl) return imgbbUrl;

    const storageRef = ref(storage, 'app_assets/business_login_banner');
    const snapshot = await uploadBytes(storageRef, file);
    return await getDownloadURL(snapshot.ref);
};

/**
 * Deletes the business login page banner image from Firebase Storage.
 */
export const deleteBusinessLoginBanner = async (): Promise<void> => {
    const storageRef = ref(storage, 'app_assets/business_login_banner');
    try {
        await deleteObject(storageRef);
    } catch (error: any) {
        if (error.code !== 'storage/object-not-found') {
            throw error;
        }
    }
};


/**
 * Uploads a profile picture for a customer to Firebase Storage.
 * @param customerId The ID of the customer.
 * @param file The file to upload.
 * @returns The public download URL of the uploaded image.
 */
export const uploadProfilePicture = async (customerId: string, file: File | Blob): Promise<string> => {
    if (!customerId) throw new Error("Customer ID is required to upload a profile picture.");
    if (!file) throw new Error("File is required for upload.");

    const imgbbUrl = await uploadImageToImgBB(file);
    if (imgbbUrl) return imgbbUrl;

    // Create a storage reference
    const storageRef = ref(storage, `profile_pictures/${customerId}`);

    // 'file' comes from the Blob or File API
    const snapshot = await uploadBytes(storageRef, file);
    console.log('Uploaded a blob or file!', snapshot);

    // Get the download URL
    const downloadUrl = await getDownloadURL(snapshot.ref);

    return downloadUrl;
};

/**
 * Uploads a business logo to Firebase Storage.
 * @param businessId The ID of the business.
 * @param file The file (Blob) to upload.
 * @returns The public download URL of the uploaded image.
 */
export const uploadBusinessLogo = async (businessId: string, file: File | Blob): Promise<string> => {
    if (!businessId) throw new Error("Business ID is required to upload a logo.");
    if (!file) throw new Error("File is required for upload.");

    const imgbbUrl = await uploadImageToImgBB(file);
    if (imgbbUrl) return imgbbUrl;

    // Create a storage reference
    const storageRef = ref(storage, `business_logos/${businessId}`);

    const snapshot = await uploadBytes(storageRef, file);
    
    const downloadUrl = await getDownloadURL(snapshot.ref);

    return downloadUrl;
};

/**
 * Uploads a PWA icon to a fixed path in Firebase Storage.
 * @param size The size of the icon (e.g., 192 or 512).
 * @param file The file (Blob) to upload.
 * @returns The public download URL of the uploaded image.
 */
export const uploadPwaIcon = async (size: 192 | 512, file: File | Blob): Promise<string> => {
    if (!file) throw new Error("File is required for PWA icon upload.");

    const imgbbUrl = await uploadImageToImgBB(file);
    if (imgbbUrl) return imgbbUrl;

    const storageRef = ref(storage, `app_assets/pwa_icon_${size}x${size}`);
    const snapshot = await uploadBytes(storageRef, file);
    return await getDownloadURL(snapshot.ref);
};

/**
 * Deletes a PWA icon from Firebase Storage.
 * @param size The size of the icon to delete.
 */
export const deletePwaIcon = async (size: 192 | 512): Promise<void> => {
    const storageRef = ref(storage, `app_assets/pwa_icon_${size}x${size}`);
    try {
        await deleteObject(storageRef);
    } catch (error: any) {
        if (error.code !== 'storage/object-not-found') {
            throw error;
        }
    }
};
