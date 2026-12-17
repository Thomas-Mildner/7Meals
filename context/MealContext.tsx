import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
    getMeals,
    addMeal as addMealService,
    deleteMeal as deleteMealService,
    toggleMealFavorite,
    updateLastEatenDate,
    toggleMealShared,
    getSharedMealsByEmail,
    importMeal as importMealService,
    updateMeal as updateMealService
} from '../services/meals';
import { uploadMealImage } from '../services/storage';
import { createDemoMeals } from '../utils/seed';
import { useAuth } from './AuthContext';
import { MealContextType, Meal, MealType } from '../types';

const MealContext = createContext<MealContextType>({} as MealContextType);

export const useMealContext = () => useContext(MealContext);

export const MealProvider = ({ children }: { children: React.ReactNode }) => {
    const { user } = useAuth();
    const [meals, setMeals] = useState<Meal[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<any>(null);

    const isDemoUser = Boolean(user?.isAnonymous);

    const fetchMeals = useCallback(async () => {
        if (!user) {
            setMeals([]);
            return;
        }
        if (user.isAnonymous) {
            setMeals(createDemoMeals(user.uid));
            setLoading(false);
            return;
        }
        setLoading(true);
        try {
            const data = await getMeals(user.uid);
            setMeals(data);
        } catch (err) {
            setError(err);
        } finally {
            setLoading(false);
        }
    }, [user]);

    useEffect(() => {
        fetchMeals();
    }, [fetchMeals]);

    const addMeal = async (
        name: string,
        categories: string[],
        description = '',
        isShared = false,
        ingredients: string[] = [],
        duration?: number,
        difficulty?: 'easy' | 'medium' | 'hard',
        imageUrl?: string | null,
        mealTypes: MealType[] = ['main']
    ) => {
        if (!user) return;

        // Check for duplicates (case-insensitive)
        const normalizedName = name.trim().toLowerCase();
        const exists = meals.some(m => m.name.trim().toLowerCase() === normalizedName);

        if (exists) {
            throw new Error("DUPLICATE_MEAL");
        }

        if (isDemoUser) {
            const demoMeal: Meal = {
                id: `demo-custom-${Date.now()}`,
                name: name.trim(),
                categories,
                mealTypes: mealTypes.length > 0 ? mealTypes : ['main'],
                userId: user.uid,
                ownerEmail: '',
                isShared: false,
                description,
                isFavorite: false,
                createdAt: new Date().toISOString(),
                ingredients,
                duration,
                difficulty,
                imageUrl: imageUrl || null,
            };
            setMeals(prev => [demoMeal, ...prev]);
            return;
        }

        setLoading(true);

        try {
            const ownerEmail = user.email || '';
            const isLocalImage = imageUrl && !imageUrl.startsWith('http://') && !imageUrl.startsWith('https://');
            const initialImageUrl = isLocalImage ? null : imageUrl;

            const newMeal = await addMealService(name, categories, user.uid, ownerEmail, isShared, description, ingredients, duration, difficulty, initialImageUrl, mealTypes);

            if (isLocalImage && imageUrl) {
                try {
                    const downloadUrl = await uploadMealImage(newMeal.id, imageUrl);
                    await updateMealService(newMeal.id, { imageUrl: downloadUrl });
                } catch (imgErr) {
                    console.error("Error uploading meal image on addMeal:", imgErr);
                }
            }

            await fetchMeals();
        } catch (err) {
            setError(err);
            throw err;
        } finally {
            setLoading(false);
        }
    };

    const removeMeal = async (id: string) => {
        if (isDemoUser) {
            setMeals(prev => prev.filter(m => m.id !== id));
            return;
        }
        setLoading(true);
        try {
            await deleteMealService(id);
            await fetchMeals();
        } catch (err) {
            setError(err);
            throw err;
        } finally {
            setLoading(false);
        }
    };

    const toggleFavorite = async (id: string, isFavorite: boolean) => {
        setMeals(prev => prev.map(m => m.id === id ? { ...m, isFavorite } : m));
        if (isDemoUser) return;
        try {
            await toggleMealFavorite(id, isFavorite);
        } catch (err) {
            setError(err);
            setMeals(prev => prev.map(m => m.id === id ? { ...m, isFavorite: !isFavorite } : m));
        }
    };

    const markAsEaten = async (id: string) => {
        const today = new Date().toISOString();
        setMeals(prev => prev.map(m => m.id === id ? { ...m, lastEaten: today } : m));
        if (isDemoUser) return;
        try {
            await updateLastEatenDate(id, today);
        } catch (err) {
            setError(err);
            fetchMeals();
        }
    };

    const toggleShared = async (id: string, isShared: boolean) => {
        setMeals(prev => prev.map(m => m.id === id ? { ...m, isShared } : m));
        if (isDemoUser) return;
        try {
            const ownerEmail = user?.email || '';
            await toggleMealShared(id, isShared, ownerEmail);
        } catch (err) {
            setError(err);
            setMeals(prev => prev.map(m => m.id === id ? { ...m, isShared: !isShared } : m));
        }
    };

    const editMeal = async (id: string, updates: Partial<Meal>) => {
        if (!user) return;

        if (updates.name) {
            const normalizedName = updates.name.trim().toLowerCase();
            const exists = meals.some(m => m.id !== id && m.name.trim().toLowerCase() === normalizedName);
            if (exists) {
                throw new Error("DUPLICATE_MEAL");
            }
        }

        setMeals(prev => prev.map(m => m.id === id ? { ...m, ...updates } : m));
        if (isDemoUser) return;
        try {
            await updateMealService(id, updates);
        } catch (err) {
            setError(err);
            await fetchMeals();
            throw err;
        }
    };

    const searchFriendMeals = async (email: string) => {
        try {
            return await getSharedMealsByEmail(email);
        } catch (err) {
            setError(err);
            throw err;
        }
    };

    const importFriendMeal = async (meal: Partial<Meal>) => {
        if (!user) return;

        const normalizedName = (meal.name || '').trim().toLowerCase();
        const exists = meals.some(m => m.name.trim().toLowerCase() === normalizedName);
        if (exists) {
            throw new Error("DUPLICATE_MEAL");
        }

        if (isDemoUser) {
            const imported: Meal = {
                id: `demo-import-${Date.now()}`,
                name: meal.name || '',
                categories: meal.categories || [],
                mealTypes: (meal.mealTypes && meal.mealTypes.length > 0) ? meal.mealTypes : ['main'],
                userId: user.uid,
                ownerEmail: '',
                isShared: false,
                description: meal.description || '',
                isFavorite: false,
                createdAt: new Date().toISOString(),
                ingredients: meal.ingredients || [],
                duration: meal.duration,
                difficulty: meal.difficulty,
                imageUrl: null,
            };
            setMeals(prev => [imported, ...prev]);
            return;
        }

        setLoading(true);
        try {
            const ownerEmail = user.email || '';
            await importMealService(meal, user.uid, ownerEmail);
            await fetchMeals();
        } catch (err) {
            setError(err);
            throw err;
        } finally {
            setLoading(false);
        }
    };

    return (
        <MealContext.Provider
            value={{
                meals,
                loading,
                error,
                addMeal,
                removeMeal,
                toggleFavorite,
                markAsEaten,
                toggleShared,
                editMeal,
                searchFriendMeals,
                importFriendMeal,
                refreshMeals: fetchMeals
            }}
        >
            {children}
        </MealContext.Provider>
    );
};
