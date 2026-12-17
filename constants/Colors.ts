export interface ThemeColors {
    background: string;
    card: string;
    surfaceSecondary: string;
    inputBackground: string;
    border: string;
    text: string;
    textSecondary: string;
    textMuted: string;
    primary: string;
    primarySolid: string;
    onPrimary: string;
    secondary: string;
    onSecondary: string;
    accent: string;
    danger: string;
    dangerSolid: string;
    success: string;
    successSolid: string;
    meat: string;
    fish: string;
    veg: string;
    brotzeit: string;
    chipSelectedText: string;
    tabBarBg: string;
    tabBarBorder: string;
    tabBarActive: string;
    tabBarInactive: string;
}

export const DarkScheme: ThemeColors = {
    background: '#0F172A',
    card: '#1E293B',
    surfaceSecondary: '#283548',
    inputBackground: '#131C2E',
    border: '#334155',
    text: '#F8FAFC',
    textSecondary: '#CBD5E1',
    textMuted: '#94A3B8',
    primary: '#2DD4BF',
    primarySolid: '#0F766E',
    onPrimary: '#FFFFFF',
    secondary: '#FBBF24',
    onSecondary: '#0F172A',
    accent: '#F87171',
    danger: '#F87171',
    dangerSolid: '#DC2626',
    success: '#34D399',
    successSolid: '#15803D',
    meat: '#F87171',
    fish: '#60A5FA',
    veg: '#34D399',
    brotzeit: '#FBBF24',
    chipSelectedText: '#0F172A',
    tabBarBg: 'rgba(15, 23, 42, 0.95)',
    tabBarBorder: '#334155',
    tabBarActive: '#2DD4BF',
    tabBarInactive: '#94A3B8',
};

export const LightScheme: ThemeColors = {
    background: '#F4F6F9',
    card: '#FFFFFF',
    surfaceSecondary: '#EDF1F5',
    inputBackground: '#FFFFFF',
    border: '#D8E0EA',
    text: '#0F172A',
    textSecondary: '#334155',
    textMuted: '#526071',
    primary: '#0F766E',
    primarySolid: '#0F766E',
    onPrimary: '#FFFFFF',
    secondary: '#B45309',
    onSecondary: '#FFFFFF',
    accent: '#DC2626',
    danger: '#DC2626',
    dangerSolid: '#DC2626',
    success: '#15803D',
    successSolid: '#15803D',
    meat: '#C83E2B',
    fish: '#0369A1',
    veg: '#047857',
    brotzeit: '#92400E',
    chipSelectedText: '#FFFFFF',
    tabBarBg: 'rgba(255, 255, 255, 0.96)',
    tabBarBorder: '#D8E0EA',
    tabBarActive: '#0F766E',
    tabBarInactive: '#526071',
};

// Default export for backward compatibility during refactor
export const Colors = DarkScheme;
