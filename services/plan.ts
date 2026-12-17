import { collection, doc, setDoc, getDoc } from 'firebase/firestore';
import { db } from '../config/firebaseConfig';

const PLANS_COLLECTION = 'plans';

const getDb = () => {
    if (!db) throw new Error('Firebase Firestore ist nicht konfiguriert.');
    return db;
};

export const savePlan = async (userId: string, planData: any): Promise<void> => {
    try {
        const planRef = doc(getDb(), PLANS_COLLECTION, userId);
        await setDoc(planRef, {
            ...planData,
            updatedAt: new Date().toISOString()
        }, { merge: true });
    } catch (error) {
        console.error("Error saving plan: ", error);
        throw error;
    }
};

export const getPlan = async (userId: string): Promise<any> => {
    try {
        const planRef = doc(getDb(), PLANS_COLLECTION, userId);
        const docSnap = await getDoc(planRef);
        if (docSnap.exists()) {
            return docSnap.data();
        } else {
            return null;
        }
    } catch (error) {
        console.error("Error getting plan: ", error);
        throw error;
    }
};
