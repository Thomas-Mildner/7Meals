import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Platform } from 'react-native';
import { useTheme } from '../../context/ThemeContext';

export default function TabLayout() {
    const { colors } = useTheme();

    return (
        <Tabs
            screenOptions={{
                tabBarActiveTintColor: colors.tabBarActive,
                tabBarInactiveTintColor: colors.tabBarInactive,
                tabBarLabelStyle: {
                    fontSize: 12,
                    fontWeight: '600',
                },
                tabBarStyle: {
                    position: 'absolute',
                    backgroundColor: colors.tabBarBg,
                    borderTopWidth: 1,
                    borderTopColor: colors.tabBarBorder,
                    elevation: 0,
                    height: 64,
                    paddingBottom: 6,
                    paddingTop: 4,
                    maxWidth: 800,
                    width: '100%',
                    alignSelf: 'center',
                    ...(Platform.OS === 'web' ? ({ backdropFilter: 'blur(12px)' } as any) : {}),
                },
                headerShown: false,
            }}
        >
            <Tabs.Screen
                name="meals"
                options={{
                    title: 'Gerichte',
                    tabBarIcon: ({ color, size }) => <Ionicons name="restaurant" size={size} color={typeof color === 'string' ? color : undefined} />,
                }}
            />
            <Tabs.Screen
                name="plan"
                options={{
                    title: 'Wochenplan',
                    tabBarIcon: ({ color, size }) => <Ionicons name="calendar" size={size} color={typeof color === 'string' ? color : undefined} />,
                }}
            />
            <Tabs.Screen
                name="shopping"
                options={{
                    title: 'Einkauf',
                    tabBarIcon: ({ color, size }) => <Ionicons name="cart" size={size} color={typeof color === 'string' ? color : undefined} />,
                }}
            />
        </Tabs>
    );
}
