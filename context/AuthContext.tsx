import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { Platform } from 'react-native';
import {
    onAuthStateChanged,
    signInAnonymously,
    signInWithEmailAndPassword,
    createUserWithEmailAndPassword,
    signOut,
    signInWithCredential,
    signInWithPopup,
    signInWithRedirect,
    getRedirectResult,
    GoogleAuthProvider,
    User as FirebaseUser
} from 'firebase/auth';
import { auth, isFirebaseConfigured } from '../config/firebaseConfig';
import { useRouter, useSegments } from 'expo-router';
import { AuthContextType } from '../types';

const AuthContext = createContext<AuthContextType>({} as AuthContextType);

export const useAuth = () => useContext(AuthContext);

export const formatAuthError = (error: any): string => {
    const code = error?.code || '';
    switch (code) {
        case 'auth/unauthorized-domain':
            return 'Diese Domain ist in Firebase nicht für Google-Login freigegeben (auth/unauthorized-domain). Bitte füge sie in der Firebase Console unter Authentication → Settings → Authorized domains hinzu.';
        case 'auth/popup-blocked':
            return 'Das Anmelde-Popup wurde vom Browser blockiert. Bitte erlaube Popups für diese Seite.';
        case 'auth/operation-not-allowed':
            return 'Diese Anmeldemethode ist in Firebase nicht aktiviert.';
        case 'auth/network-request-failed':
            return 'Netzwerkfehler. Bitte prüfe deine Internetverbindung.';
        case 'auth/invalid-credential':
        case 'auth/user-not-found':
        case 'auth/wrong-password':
            return 'E-Mail oder Passwort ist ungültig.';
        case 'auth/invalid-email':
            return 'Bitte gib eine gültige E-Mail-Adresse ein.';
        case 'auth/email-already-in-use':
            return 'Diese E-Mail-Adresse wird bereits verwendet.';
        case 'auth/weak-password':
            return 'Das Passwort muss mindestens 6 Zeichen lang sein.';
        case 'auth/too-many-requests':
            return 'Zu viele Fehlversuche. Bitte warte einen Moment.';
        case 'auth/account-exists-with-different-credential':
            return 'Für diese E-Mail existiert bereits ein Konto mit einer anderen Anmeldemethode.';
        default:
            return error?.message || 'Anmeldung fehlgeschlagen. Bitte versuche es erneut.';
    }
};

const createLocalDemoUser = (): FirebaseUser =>
    ({
        uid: 'demo-local',
        isAnonymous: true,
        email: null,
        displayName: 'Demo-Nutzer',
    } as unknown as FirebaseUser);

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
    const [user, setUser] = useState<FirebaseUser | null>(null);
    const [loading, setLoading] = useState(true);
    const [authError, setAuthError] = useState<string | null>(null);
    const router = useRouter();
    const segments = useSegments();

    const googleProvider = useMemo(() => {
        const provider = new GoogleAuthProvider();
        provider.setCustomParameters({ prompt: 'select_account' });
        return provider;
    }, []);

    useEffect(() => {
        if (!isFirebaseConfigured || !auth) {
            setLoading(false);
            return;
        }

        const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
            setUser(currentUser);
            setLoading(false);
        });

        if (Platform.OS === 'web') {
            getRedirectResult(auth).catch((err) => {
                console.error('Google redirect login error:', err);
                setAuthError(formatAuthError(err));
            });
        }

        return unsubscribe;
    }, []);

    useEffect(() => {
        if (loading) return;

        const inAuthGroup = segments[0] === '(auth)';
        const isPublicRoute = segments[0] === 'datenschutz' || segments[0] === 'impressum';

        if (!user && !inAuthGroup && !isPublicRoute) {
            router.replace('/(auth)/login');
        } else if (user && inAuthGroup) {
            router.replace('/(tabs)/meals');
        }
    }, [user, loading, segments]);

    const clearAuthError = () => setAuthError(null);

    const ensureFirebaseAuth = () => {
        if (!isFirebaseConfigured || !auth) {
            throw new Error('Firebase ist nicht konfiguriert. Bitte prüfe die EXPO_PUBLIC_FIREBASE_* Umgebungsvariablen.');
        }
        return auth;
    };

    const loginAnonymously = async () => {
        clearAuthError();
        if (isFirebaseConfigured && auth) {
            try {
                await signInAnonymously(auth);
                return;
            } catch (err) {
                console.warn('Firebase anonymous sign-in failed, falling back to local demo session:', err);
            }
        }
        setUser(createLocalDemoUser());
    };

    const loginWithEmail = (email: string, password: string) => {
        clearAuthError();
        return signInWithEmailAndPassword(ensureFirebaseAuth(), email, password);
    };

    const registerWithEmail = (email: string, password: string) => {
        clearAuthError();
        return createUserWithEmailAndPassword(ensureFirebaseAuth(), email, password);
    };

    const loginWithCredential = (credential: any) => {
        clearAuthError();
        return signInWithCredential(ensureFirebaseAuth(), credential);
    };

    const loginWithGoogleWeb = async () => {
        if (Platform.OS !== 'web') return;
        clearAuthError();
        const firebaseAuth = ensureFirebaseAuth();
        try {
            await signInWithPopup(firebaseAuth, googleProvider);
        } catch (error: any) {
            const code = error?.code || '';
            if (
                code === 'auth/popup-blocked' ||
                code === 'auth/operation-not-supported-in-this-environment' ||
                code === 'auth/cancelled-popup-request'
            ) {
                await signInWithRedirect(firebaseAuth, googleProvider);
                return;
            }
            if (code === 'auth/popup-closed-by-user') {
                return;
            }
            throw error;
        }
    };

    const logout = async () => {
        clearAuthError();
        if (user?.uid === 'demo-local' || !isFirebaseConfigured || !auth) {
            setUser(null);
            return;
        }
        await signOut(auth);
        setUser(null);
    };

    return (
        <AuthContext.Provider
            value={{
                user,
                loading,
                authError,
                clearAuthError,
                loginAnonymously,
                loginWithEmail,
                registerWithEmail,
                loginWithCredential,
                loginWithGoogleWeb,
                googleProvider,
                logout,
            }}
        >
            {children}
        </AuthContext.Provider>
    );
};
