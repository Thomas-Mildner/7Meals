import React, { useMemo, useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity } from 'react-native';
import { useMealPlan } from '../../hooks/useMealPlan';
import { useMeals } from '../../hooks/useMeals';
import { useTheme } from '../../context/ThemeContext';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import ProfileModal from '../../components/ProfileModal';

export default function ShoppingScreen() {
    const { plan, startDate } = useMealPlan();
    const { meals } = useMeals();
    const { colors, theme } = useTheme();
    const styles = getStyles(colors, theme);

    // Track checked items
    const [checkedItems, setCheckedItems] = useState<{ [key: string]: boolean }>({});
    const [profileModalVisible, setProfileModalVisible] = useState(false);
    const [isInfoExpanded, setIsInfoExpanded] = useState(false);

    // Generate shopping list from plan using live meal data for ingredients
    const shoppingList = useMemo(() => {
        if (!plan || plan.length === 0) return [];
        
        const ingredientsMap = new Map<string, { name: string, count: number, mealNames: Set<string> }>();

        plan.forEach((item: any) => {
            if (!item) return;
            const mealsToProcess: any[] = [];

            if ('breakfast' in item || 'dinner' in item) {
                if (item.breakfast && !item.breakfast.id?.startsWith('placeholder-')) {
                    mealsToProcess.push(item.breakfast);
                }
                if (item.dinner && !item.dinner.id?.startsWith('brotzeit-') && !item.dinner.id?.startsWith('placeholder-')) {
                    mealsToProcess.push(item.dinner);
                }
            } else {
                mealsToProcess.push(item);
            }

            mealsToProcess.forEach(planMeal => {
                const liveMeal = meals.find(m => m.id === planMeal.id) || planMeal;
                if (liveMeal.ingredients && liveMeal.ingredients.length > 0) {
                    liveMeal.ingredients.forEach((ing: string) => {
                        const normalized = ing.trim().toLowerCase();
                        if (ingredientsMap.has(normalized)) {
                            const existing = ingredientsMap.get(normalized)!;
                            existing.count += 1;
                            existing.mealNames.add(liveMeal.name);
                        } else {
                            const mealSet = new Set<string>();
                            mealSet.add(liveMeal.name);
                            ingredientsMap.set(normalized, { name: ing.trim(), count: 1, mealNames: mealSet });
                        }
                    });
                }
            });
        });

        // Convert map to sorted array
        return Array.from(ingredientsMap.values()).map(item => ({
            ...item,
            mealNames: Array.from(item.mealNames)
        })).sort((a, b) => a.name.localeCompare(b.name));
    }, [plan, meals]);

    // Load checked items for the current plan week
    useEffect(() => {
        const loadCheckedState = async () => {
            if (!startDate) return;
            try {
                const stored = await AsyncStorage.getItem(`shopping_${startDate}`);
                if (stored) {
                    setCheckedItems(JSON.parse(stored));
                } else {
                    setCheckedItems({});
                }
            } catch (e) {
                console.error("Failed to load shopping list state", e);
            }
        };
        loadCheckedState();
    }, [startDate]);

    const toggleItem = async (itemName: string) => {
        if (!startDate) return;
        const newChecked = { ...checkedItems, [itemName]: !checkedItems[itemName] };
        setCheckedItems(newChecked);
        try {
            await AsyncStorage.setItem(`shopping_${startDate}`, JSON.stringify(newChecked));
        } catch (e) {
            console.error("Failed to save shopping list state", e);
        }
    };

    const clearChecked = async () => {
        if (!startDate) return;
        setCheckedItems({});
        try {
            await AsyncStorage.removeItem(`shopping_${startDate}`);
        } catch (e) {
            console.error(e);
        }
    };



    const renderItem = ({ item }: { item: { name: string, count: number, mealNames: string[] } }) => {
        const isChecked = checkedItems[item.name] || false;
        return (
            <TouchableOpacity 
                style={[styles.itemContainer, isChecked && styles.itemCheckedContainer]} 
                onPress={() => toggleItem(item.name)}
                activeOpacity={0.7}
            >
                <View style={[styles.checkbox, isChecked && { backgroundColor: colors.primarySolid, borderColor: colors.primarySolid }]}>
                    {isChecked && <Ionicons name="checkmark" size={16} color={colors.onPrimary} />}
                </View>
                <View style={styles.itemTextContainer}>
                    <View style={styles.itemTextRow}>
                        <Text style={[styles.itemText, isChecked && styles.itemTextChecked]}>
                            {item.name}
                        </Text>
                        {item.count > 1 && (
                            <View style={styles.badge}>
                                <Text style={styles.badgeText}>{item.count}x</Text>
                            </View>
                        )}
                    </View>
                    <View style={styles.mealChipsContainer}>
                        {item.mealNames.map((mealName, index) => (
                            <View key={index} style={styles.mealChip}>
                                <Text style={styles.mealChipText}>{mealName}</Text>
                            </View>
                        ))}
                    </View>
                </View>
            </TouchableOpacity>
        );
    };

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <Text style={styles.title}>Einkaufsliste</Text>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 15 }}>
                    {Object.values(checkedItems).some(v => v) && (
                        <TouchableOpacity onPress={clearChecked} style={styles.clearButton}>
                            <Text style={styles.clearButtonText}>Zurücksetzen</Text>
                        </TouchableOpacity>
                    )}
                    <TouchableOpacity
                        style={[{ backgroundColor: colors.surfaceSecondary, borderWidth: 1, borderColor: colors.border, width: 38, height: 38, borderRadius: 19, justifyContent: 'center', alignItems: 'center' } as any]}
                        onPress={() => setProfileModalVisible(true)}
                    >
                        <Ionicons name="person-outline" size={20} color={colors.text} />
                    </TouchableOpacity>
                </View>
            </View>

            <FlatList
                data={shoppingList}
                keyExtractor={(item) => item.name}
                ListHeaderComponent={() => (
                    <View style={styles.infoBoxContainer}>
                        <TouchableOpacity 
                            style={styles.infoBoxHeader} 
                            onPress={() => setIsInfoExpanded(!isInfoExpanded)}
                            activeOpacity={0.7}
                        >
                            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                                <Ionicons name="information-circle-outline" size={20} color={colors.primary} />
                                <Text style={styles.infoBoxTitle}>Wie funktioniert die Liste?</Text>
                            </View>
                            <Ionicons name={isInfoExpanded ? "chevron-up" : "chevron-down"} size={20} color={colors.text} />
                        </TouchableOpacity>
                        {isInfoExpanded && (
                            <View style={styles.infoBoxContent}>
                                <Text style={styles.infoBoxText}>
                                    Diese Einkaufsliste wird völlig automatisch aus den Zutaten deiner Gerichte generiert, die du für die aktuelle Woche in den Wochenplan eingetragen hast. 
                                </Text>
                                <Text style={[styles.infoBoxText, { marginTop: 8 }]}>
                                    Wenn du ein Gericht isst oder austauschst, aktualisiert sich die Liste automatisch!
                                </Text>
                            </View>
                        )}
                    </View>
                )}
                ListEmptyComponent={() => (
                    <View style={[styles.emptyContainer, { marginTop: 40 }]}>
                        <Ionicons name="cart-outline" size={80} color={colors.primary} style={{ opacity: 0.7, marginBottom: 20 }} />
                        <Text style={styles.emptyTitle}>Einkaufsliste ist leer</Text>
                        <Text style={styles.emptyText}>
                            Füge Gerichte mit Zutaten zu deinem Wochenplan hinzu, um hier automatisch eine Einkaufsliste zu sehen.
                        </Text>
                    </View>
                )}
                renderItem={renderItem}
                contentContainerStyle={styles.listContent}
                showsVerticalScrollIndicator={false}
            />

            <ProfileModal 
                visible={profileModalVisible} 
                onClose={() => setProfileModalVisible(false)} 
            />
        </View>
    );
}

const getStyles = (colors: any, theme: string) => StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.background,
        paddingTop: 60,
    },
    infoBoxContainer: {
        backgroundColor: colors.card,
        borderRadius: 16,
        borderWidth: 1,
        borderColor: colors.border,
        marginBottom: 20,
        overflow: 'hidden',
    },
    infoBoxHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 16,
    },
    infoBoxTitle: {
        fontSize: 16,
        fontWeight: '600',
        color: colors.text,
    },
    infoBoxContent: {
        paddingHorizontal: 16,
        paddingBottom: 16,
    },
    infoBoxText: {
        color: colors.textSecondary,
        fontSize: 14,
        lineHeight: 20,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 24,
        marginBottom: 20,
    },
    title: {
        fontSize: 34,
        fontWeight: '800',
        color: colors.text,
        letterSpacing: -1,
    },
    clearButton: {
        paddingHorizontal: 12,
        paddingVertical: 6,
        backgroundColor: colors.danger + '1A',
        borderRadius: 12,
    },
    clearButtonText: {
        color: colors.danger,
        fontWeight: '600',
        fontSize: 14,
    },
    listContent: {
        paddingHorizontal: 20,
        paddingBottom: 100,
    },
    itemContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: colors.card,
        borderWidth: 1,
        borderColor: colors.border,
        padding: 16,
        borderRadius: 12,
        marginBottom: 10,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: theme === 'dark' ? 0.2 : 0.05,
        shadowRadius: 3,
    },
    itemCheckedContainer: {
        opacity: 0.65,
    },
    checkbox: {
        width: 24,
        height: 24,
        borderRadius: 6,
        borderWidth: 2,
        borderColor: colors.textMuted,
        marginRight: 16,
        justifyContent: 'center',
        alignItems: 'center',
    },
    itemTextContainer: {
        flex: 1,
        justifyContent: 'center',
    },
    itemTextRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: 6,
    },
    itemText: {
        fontSize: 16,
        color: colors.text,
        fontWeight: '600',
    },
    itemTextChecked: {
        textDecorationLine: 'line-through',
        color: colors.textMuted,
    },
    badge: {
        backgroundColor: colors.primary + '20',
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 8,
    },
    badgeText: {
        color: colors.primary,
        fontSize: 12,
        fontWeight: 'bold',
    },
    mealChipsContainer: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 6,
    },
    mealChip: {
        backgroundColor: colors.surfaceSecondary,
        paddingHorizontal: 8,
        paddingVertical: 3,
        borderRadius: 6,
    },
    mealChipText: {
        fontSize: 11,
        color: colors.textSecondary,
        fontWeight: '500',
    },
    emptyContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: 40,
        backgroundColor: colors.background,
    },
    emptyTitle: {
        fontSize: 22,
        fontWeight: 'bold',
        color: colors.text,
        marginBottom: 10,
        textAlign: 'center',
    },
    emptyText: {
        fontSize: 16,
        color: colors.textMuted,
        textAlign: 'center',
        lineHeight: 24,
    },
});
