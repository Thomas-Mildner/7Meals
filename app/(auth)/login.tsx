import { useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TextInput,
    TouchableOpacity,
    KeyboardAvoidingView,
    Platform,
    ActivityIndicator,
    ScrollView
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth, formatAuthError } from '../../context/AuthContext';
import { LinearGradient } from 'expo-linear-gradient';
import * as WebBrowser from 'expo-web-browser';
import * as Google from 'expo-auth-session/providers/google';
import { GoogleAuthProvider } from 'firebase/auth';
import { useTheme } from '../../context/ThemeContext';
import OnboardingWizard from '../../components/OnboardingWizard';

if (Platform.OS !== 'web') {
    WebBrowser.maybeCompleteAuthSession();
}

const DEFAULT_WEB_GOOGLE_CLIENT_ID =
    '153120469629-eg71199k32r5vn5tf4m6nqqnc01dcoua.apps.googleusercontent.com';

interface NativeGoogleButtonProps {
    isLoading: boolean;
    setIsLoading: (loading: boolean) => void;
    onError: (msg: string) => void;
    onClearError: () => void;
    styles: any;
}

function NativeGoogleLoginButton({
    isLoading,
    setIsLoading,
    onError,
    onClearError,
    styles,
}: NativeGoogleButtonProps) {
    const { loginWithCredential } = useAuth();

    const [request, response, promptAsync] = Google.useIdTokenAuthRequest({
        clientId: process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID || DEFAULT_WEB_GOOGLE_CLIENT_ID,
        iosClientId: process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID,
        androidClientId: process.env.EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID,
    });

    useEffect(() => {
        if (!response) return;
        if (response.type === 'success') {
            const { id_token } = response.params;
            if (!id_token) {
                setIsLoading(false);
                onError('Google-Anmeldung hat kein ID-Token zurückgegeben.');
                return;
            }
            const credential = GoogleAuthProvider.credential(id_token);
            setIsLoading(true);
            loginWithCredential(credential)
                .catch((error: any) => {
                    console.error('Native Google login error:', error);
                    onError(formatAuthError(error));
                })
                .finally(() => setIsLoading(false));
        } else if (response.type === 'error') {
            setIsLoading(false);
            onError(response.error?.message || 'Google-Anmeldung fehlgeschlagen.');
        } else if (response.type === 'cancel' || response.type === 'dismiss') {
            setIsLoading(false);
        }
    }, [response]);

    const handlePress = async () => {
        onClearError();
        setIsLoading(true);
        try {
            await promptAsync();
        } catch (error: any) {
            console.error('Native Google prompt error:', error);
            onError(formatAuthError(error));
            setIsLoading(false);
        }
    };

    return (
        <TouchableOpacity
            style={styles.googleButton}
            onPress={handlePress}
            disabled={isLoading || !request}
        >
            <View style={styles.googleButtonContent}>
                <Ionicons name="logo-google" size={22} color="#DB4437" style={{ marginRight: 12 }} />
                <Text style={styles.googleButtonText}>Weiter mit Google</Text>
            </View>
        </TouchableOpacity>
    );
}

export default function LoginScreen() {
    const [mode, setMode] = useState<'login' | 'register'>('login');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [wizardVisible, setWizardVisible] = useState(false);
    const [localError, setLocalError] = useState<string | null>(null);

    const {
        loginWithEmail,
        registerWithEmail,
        loginAnonymously,
        loginWithGoogleWeb,
        authError,
        clearAuthError,
    } = useAuth();
    const { colors, theme, toggleTheme } = useTheme();

    const styles = getStyles(colors, theme);
    const activeError = localError || authError;

    const handleClearError = () => {
        setLocalError(null);
        clearAuthError();
    };

    const handleWebGoogleLogin = async () => {
        handleClearError();
        setIsLoading(true);
        try {
            await loginWithGoogleWeb();
        } catch (error: any) {
            console.error('Web Google login error:', error);
            setLocalError(formatAuthError(error));
        } finally {
            setIsLoading(false);
        }
    };

    const handleSubmit = async () => {
        handleClearError();
        if (!email.trim() || !password) {
            setLocalError('Bitte fülle E-Mail und Passwort aus.');
            return;
        }
        setIsLoading(true);
        try {
            if (mode === 'login') {
                await loginWithEmail(email.trim(), password);
            } else {
                await registerWithEmail(email.trim(), password);
            }
        } catch (error: any) {
            console.error('Email auth error:', error);
            setLocalError(formatAuthError(error));
        } finally {
            setIsLoading(false);
        }
    };

    const handleGuest = async () => {
        handleClearError();
        setIsLoading(true);
        try {
            await loginAnonymously();
        } catch (error: any) {
            console.error('Demo login error:', error);
            setLocalError('Anmeldung für Demo Zugang fehlgeschlagen.');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            style={styles.container}
        >
            <LinearGradient
                colors={theme === 'dark' ? ['#0F172A', '#16253B'] : ['#E6F4F1', '#F4F6F9']}
                style={styles.background}
            />

            <TouchableOpacity
                style={styles.themeToggleButton}
                onPress={toggleTheme}
                accessibilityLabel={theme === 'dark' ? 'Zum hellen Modus wechseln' : 'Zum dunklen Modus wechseln'}
            >
                <Ionicons
                    name={theme === 'dark' ? 'sunny-outline' : 'moon-outline'}
                    size={22}
                    color={colors.text}
                />
            </TouchableOpacity>

            <ScrollView
                contentContainerStyle={styles.contentContainer}
                keyboardShouldPersistTaps="handled"
                showsVerticalScrollIndicator={false}
            >
                <View style={styles.headerContainer}>
                    <View style={styles.iconContainer}>
                        <Ionicons name="restaurant" size={40} color={colors.primary} />
                    </View>
                    <Text style={styles.appName}>7MEALS</Text>
                    <Text style={styles.tagline}>Plane deine Woche, iss besser.</Text>

                    <TouchableOpacity
                        style={styles.wizardButton}
                        onPress={() => setWizardVisible(true)}
                    >
                        <Ionicons name="help-circle-outline" size={18} color={colors.primary} style={{ marginRight: 6 }} />
                        <Text style={[styles.wizardButtonText, { color: colors.primary }]}>Was ist 7Meals?</Text>
                    </TouchableOpacity>
                </View>

                <View style={styles.formContainer}>
                    <View style={styles.tabContainer}>
                        <TouchableOpacity
                            style={[styles.tab, mode === 'login' && styles.activeTab]}
                            onPress={() => {
                                handleClearError();
                                setMode('login');
                            }}
                        >
                            <Text style={[styles.tabText, mode === 'login' && styles.activeTabText]}>Anmelden</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                            style={[styles.tab, mode === 'register' && styles.activeTab]}
                            onPress={() => {
                                handleClearError();
                                setMode('register');
                            }}
                        >
                            <Text style={[styles.tabText, mode === 'register' && styles.activeTabText]}>Registrieren</Text>
                        </TouchableOpacity>
                    </View>

                    {activeError && (
                        <View style={styles.errorBanner}>
                            <Ionicons name="alert-circle" size={18} color={colors.danger} style={{ marginRight: 8, marginTop: 1 }} />
                            <Text style={styles.errorBannerText}>{activeError}</Text>
                            <TouchableOpacity onPress={handleClearError} hitSlop={8}>
                                <Ionicons name="close" size={16} color={colors.danger} />
                            </TouchableOpacity>
                        </View>
                    )}

                    <View style={styles.inputWrapper}>
                        <Ionicons name="mail-outline" size={20} color={colors.textMuted} style={styles.inputIcon} />
                        <TextInput
                            style={[styles.input, Platform.OS === 'web' && ({ outlineStyle: 'none' } as any)]}
                            placeholder="E-Mail"
                            placeholderTextColor={colors.textMuted}
                            value={email}
                            onChangeText={setEmail}
                            autoCapitalize="none"
                            keyboardType="email-address"
                        />
                    </View>

                    <View style={styles.inputWrapper}>
                        <Ionicons name="lock-closed-outline" size={20} color={colors.textMuted} style={styles.inputIcon} />
                        <TextInput
                            style={[styles.input, Platform.OS === 'web' && ({ outlineStyle: 'none' } as any)]}
                            placeholder="Passwort"
                            placeholderTextColor={colors.textMuted}
                            secureTextEntry
                            value={password}
                            onChangeText={setPassword}
                        />
                    </View>

                    <TouchableOpacity
                        style={styles.mainButton}
                        onPress={handleSubmit}
                        disabled={isLoading}
                    >
                        {isLoading ? (
                            <ActivityIndicator color={colors.onPrimary} />
                        ) : (
                            <Text style={styles.mainButtonText}>
                                {mode === 'login' ? 'Willkommen zurück' : 'Konto erstellen'}
                            </Text>
                        )}
                    </TouchableOpacity>

                    <TouchableOpacity onPress={handleGuest} disabled={isLoading} style={styles.guestButton}>
                        <Text style={styles.guestButtonText}>Demo Zugang</Text>
                    </TouchableOpacity>

                    <View style={styles.divider}>
                        <View style={styles.line} />
                        <Text style={styles.dividerText}>oder weiter mit</Text>
                        <View style={styles.line} />
                    </View>

                    {Platform.OS === 'web' ? (
                        <TouchableOpacity
                            style={styles.googleButton}
                            onPress={handleWebGoogleLogin}
                            disabled={isLoading}
                        >
                            <View style={styles.googleButtonContent}>
                                <Ionicons name="logo-google" size={22} color="#DB4437" style={{ marginRight: 12 }} />
                                <Text style={styles.googleButtonText}>Weiter mit Google</Text>
                            </View>
                        </TouchableOpacity>
                    ) : (
                        <NativeGoogleLoginButton
                            isLoading={isLoading}
                            setIsLoading={setIsLoading}
                            onError={setLocalError}
                            onClearError={handleClearError}
                            styles={styles}
                        />
                    )}
                </View>
            </ScrollView>
            <OnboardingWizard visible={wizardVisible} onClose={() => setWizardVisible(false)} />
        </KeyboardAvoidingView>
    );
}

const getStyles = (colors: any, theme: string) => StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.background,
    },
    background: {
        position: 'absolute',
        left: 0,
        right: 0,
        top: 0,
        bottom: 0,
    },
    themeToggleButton: {
        position: 'absolute',
        top: Platform.OS === 'ios' ? 54 : 20,
        right: 20,
        zIndex: 20,
        width: 42,
        height: 42,
        borderRadius: 21,
        backgroundColor: colors.card,
        borderWidth: 1,
        borderColor: colors.border,
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: theme === 'dark' ? 0.25 : 0.08,
        shadowRadius: 6,
        elevation: 3,
    },
    contentContainer: {
        flexGrow: 1,
        justifyContent: 'center',
        padding: 24,
        paddingTop: 64,
    },
    headerContainer: {
        alignItems: 'center',
        marginBottom: 32,
    },
    iconContainer: {
        width: 80,
        height: 80,
        borderRadius: 40,
        backgroundColor: colors.card,
        borderWidth: 1,
        borderColor: colors.border,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 16,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: theme === 'dark' ? 0.25 : 0.08,
        shadowRadius: 8,
        elevation: 3,
    },
    appName: {
        fontSize: 32,
        fontWeight: '800',
        color: colors.text,
        letterSpacing: 2,
    },
    tagline: {
        color: colors.textSecondary,
        fontSize: 16,
        marginTop: 8,
    },
    wizardButton: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: 16,
        paddingVertical: 8,
        paddingHorizontal: 16,
        backgroundColor: colors.card,
        borderWidth: 1,
        borderColor: colors.border,
        borderRadius: 20,
    },
    wizardButtonText: {
        fontSize: 14,
        fontWeight: '600',
    },
    formContainer: {
        backgroundColor: colors.card,
        borderRadius: 24,
        padding: 24,
        borderWidth: 1,
        borderColor: colors.border,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: theme === 'dark' ? 0.3 : 0.08,
        shadowRadius: 20,
        elevation: 4,
    },
    tabContainer: {
        flexDirection: 'row',
        marginBottom: 20,
        backgroundColor: colors.surfaceSecondary,
        borderRadius: 12,
        padding: 4,
        borderWidth: 1,
        borderColor: colors.border,
    },
    tab: {
        flex: 1,
        paddingVertical: 10,
        alignItems: 'center',
        borderRadius: 10,
    },
    activeTab: {
        backgroundColor: colors.primarySolid,
    },
    tabText: {
        color: colors.textMuted,
        fontWeight: '600',
    },
    activeTabText: {
        color: colors.onPrimary,
        fontWeight: 'bold',
    },
    errorBanner: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        backgroundColor: colors.danger + '18',
        borderWidth: 1,
        borderColor: colors.danger + '55',
        borderRadius: 12,
        padding: 12,
        marginBottom: 16,
    },
    errorBannerText: {
        flex: 1,
        color: colors.text,
        fontSize: 13,
        lineHeight: 18,
        marginRight: 8,
    },
    inputWrapper: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: colors.inputBackground,
        borderRadius: 12,
        marginBottom: 16,
        paddingHorizontal: 16,
        borderWidth: 1,
        borderColor: colors.border,
    },
    inputIcon: {
        marginRight: 12,
    },
    input: {
        flex: 1,
        color: colors.text,
        paddingVertical: 16,
        fontSize: 16,
    },
    mainButton: {
        backgroundColor: colors.primarySolid,
        borderRadius: 12,
        paddingVertical: 16,
        alignItems: 'center',
        marginTop: 8,
        shadowColor: colors.primarySolid,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.25,
        shadowRadius: 8,
    },
    mainButtonText: {
        color: colors.onPrimary,
        fontWeight: 'bold',
        fontSize: 16,
    },
    guestButton: {
        alignItems: 'center',
        marginTop: 16,
        paddingVertical: 4,
    },
    guestButtonText: {
        color: colors.textSecondary,
        fontSize: 14,
        fontWeight: '600',
        textDecorationLine: 'underline',
    },
    divider: {
        flexDirection: 'row',
        alignItems: 'center',
        marginVertical: 20,
    },
    line: {
        flex: 1,
        height: 1,
        backgroundColor: colors.border,
    },
    dividerText: {
        color: colors.textMuted,
        marginHorizontal: 16,
        fontSize: 12,
        fontWeight: '500',
    },
    googleButton: {
        backgroundColor: '#FFFFFF',
        borderRadius: 12,
        paddingVertical: 14,
        alignItems: 'center',
        borderWidth: 1,
        borderColor: colors.border,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.08,
        shadowRadius: 4,
        elevation: 2,
    },
    googleButtonContent: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
    },
    googleButtonText: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#1F2937',
    },
});
