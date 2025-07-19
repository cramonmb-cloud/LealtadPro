
import { storage } from '@/lib/firebase';
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";

/**
 * Uploads a profile picture for a customer to Firebase Storage.
 * @param customerId The ID of the customer.
 * @param file The file to upload.
 * @returns The public download URL of the uploaded image.
 */
export const uploadProfilePicture = async (customerId: string, file: File): Promise<string> => {
    if (!customerId) throw new Error("Customer ID is required to upload a profile picture.");
    if (!file) throw new Error("File is required for upload.");

    // Create a storage reference
    const storageRef = ref(storage, `profile_pictures/${customerId}`);

    // 'file' comes from the Blob or File API
    const snapshot = await uploadBytes(storageRef, file);
    console.log('Uploaded a blob or file!', snapshot);

    // Get the download URL
    const downloadUrl = await getDownloadURL(snapshot.ref);

    return downloadUrl;
};
