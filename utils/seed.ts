import { addMeal } from '../services/meals';
import { Meal, MealType } from '../types';

interface DemoMeal {
    name: string;
    category: string;
    mealTypes: MealType[];
    description: string;
    ingredients: string[];
    duration: number;
    difficulty: 'easy' | 'medium' | 'hard';
    isFavorite?: boolean;
}

export const DEMO_MEALS: DemoMeal[] = [
    {
        name: 'Käsespätzle',
        category: 'veg',
        mealTypes: ['main'],
        description: 'Cremige Allgäuer Käsespätzle mit knusprigen Röstzwiebeln.',
        ingredients: ['500g Spätzle', '200g Bergkäse', '100g Emmentaler', '2 Zwiebeln', '30g Butter', 'Schnittlauch'],
        duration: 30,
        difficulty: 'easy',
        isFavorite: true,
    },
    {
        name: 'Schnitzel mit Pommes',
        category: 'meat',
        mealTypes: ['main'],
        description: 'Goldbraun gebratenes Schweineschnitzel mit knusprigen Pommes und Zitrone.',
        ingredients: ['4 Schweineschnitzel', '2 Eier', '150g Paniermehl', '600g Pommes frites', '1 Zitrone'],
        duration: 30,
        difficulty: 'medium',
    },
    {
        name: 'Lachs mit Spinat',
        category: 'fish',
        mealTypes: ['main'],
        description: 'Gebratenes Lachsfilet auf cremigem Blattspinat mit Zitronennote.',
        ingredients: ['2 Lachsfilets', '300g Blattspinat', '150ml Sahne', '1 Knoblauchzehe', '1 Zitrone', 'Olivenöl'],
        duration: 30,
        difficulty: 'easy',
        isFavorite: true,
    },
    {
        name: 'Gemüsecurry',
        category: 'veg',
        mealTypes: ['main'],
        description: 'Aromatisches Kokos-Curry mit buntem Saisongemüse und Basmatireis.',
        ingredients: ['200g Basmatireis', '400ml Kokosmilch', '1 Paprika', '1 Zucchini', '200g Brokkoli', '2 EL Currypaste'],
        duration: 30,
        difficulty: 'easy',
    },
    {
        name: 'Rindergulasch',
        category: 'meat',
        mealTypes: ['main'],
        description: 'Zart geschmortes Rindergulasch mit Paprika und Zwiebeln.',
        ingredients: ['600g Rindergulasch', '3 Zwiebeln', '2 rote Paprika', '2 EL Tomatenmark', '500ml Rinderbrühe', 'Paprikapulver'],
        duration: 60,
        difficulty: 'hard',
    },
    {
        name: 'Forelle Müllerin',
        category: 'fish',
        mealTypes: ['main'],
        description: 'Klassisch in Butter gebratene Forelle mit Petersilienkartoffeln.',
        ingredients: ['2 Forellen', '50g Butter', '3 EL Mehl', '500g Kartoffeln', '1 Zitrone', 'Petersilie'],
        duration: 45,
        difficulty: 'medium',
    },
    {
        name: 'Kartoffelsuppe',
        category: 'veg',
        mealTypes: ['main'],
        description: 'Wärmende hausgemachte Kartoffelsuppe mit Suppengemüse und Majoran.',
        ingredients: ['800g Kartoffeln', '2 Karotten', '1 Stange Lauch', '1L Gemüsebrühe', '100ml Sahne', 'Majoran'],
        duration: 45,
        difficulty: 'easy',
    },
    {
        name: 'Currywurst',
        category: 'meat',
        mealTypes: ['main'],
        description: 'Gebratene Bratwurst mit würziger Tomaten-Currysauce und Brötchen.',
        ingredients: ['4 Bratwürste', '400g passierte Tomaten', '2 EL Currypulver', '1 Zwiebel', '2 Brötchen'],
        duration: 15,
        difficulty: 'easy',
    },
    {
        name: 'Brotzeitplatte',
        category: 'brotzeit',
        mealTypes: ['main'],
        description: 'Herzhafte bayerische Brotzeit mit frischem Bauernbrot, Käse und Radieschen.',
        ingredients: ['1 Bauernbrot', '150g Bergkäse', '100g Obatzda', '1 Bund Radieschen', 'Gewürzgurken', 'Butter'],
        duration: 15,
        difficulty: 'easy',
    },
    {
        name: 'Wurstsalat',
        category: 'meat',
        mealTypes: ['main'],
        description: 'Erfrischender schwäbischer Wurstsalat mit Zwiebelringen und Essig-Öl-Dressing.',
        ingredients: ['300g Regensburger Wurst', '150g Emmentaler', '2 Zwiebeln', '4 Gewürzgurken', 'Essig & Öl', 'Bauernbrot'],
        duration: 15,
        difficulty: 'easy',
    },
    {
        name: 'Thunfischsalat',
        category: 'fish',
        mealTypes: ['main'],
        description: 'Knackiger gemischter Salat mit Thunfisch, Ei, Oliven und Mais.',
        ingredients: ['1 Dose Thunfisch', '150g Blattsalat', '2 Eier', '100g Kirschtomaten', '100g Mais', 'Olivenöl'],
        duration: 15,
        difficulty: 'easy',
    },
    {
        name: 'Spaghetti Carbonara',
        category: 'meat',
        mealTypes: ['main'],
        description: 'Original italienische Carbonara mit Guanciale, Ei und Pecorino.',
        ingredients: ['400g Spaghetti', '150g Speckwürfel', '3 Eier', '100g Parmesan', 'Schwarzer Pfeffer'],
        duration: 30,
        difficulty: 'medium',
        isFavorite: true,
    },
    {
        name: 'Linseneintopf',
        category: 'veg',
        mealTypes: ['main'],
        description: 'Herzhafter Linseneintopf mit Wurzelgemüse und einem Schuss Balsamico.',
        ingredients: ['250g Tellerlinsen', '300g Kartoffeln', '2 Karotten', '1L Gemüsebrühe', '1 Bund Suppengrün', 'Balsamico'],
        duration: 45,
        difficulty: 'easy',
    },
    {
        name: 'Gebackener Camembert',
        category: 'veg',
        mealTypes: ['main'],
        description: 'Knusprig panierter Camembert mit Preiselbeeren und gemischtem Salat.',
        ingredients: ['2 Camembert', '1 Ei', '100g Paniermehl', 'Preiselbeeren', '100g Feldsalat'],
        duration: 15,
        difficulty: 'easy',
    },
    // Breakfast demo meals
    {
        name: 'Haferflocken mit Beeren',
        category: 'veg',
        mealTypes: ['breakfast'],
        description: 'Cremiges Porridge mit frischen Beeren, Honig und Chiasamen.',
        ingredients: ['80g Haferflocken', '250ml Hafermilch', '100g Beerenmix', '1 TL Honig', '1 EL Chiasamen'],
        duration: 15,
        difficulty: 'easy',
        isFavorite: true,
    },
    {
        name: 'Rührei mit Schnittlauch & Brot',
        category: 'veg',
        mealTypes: ['breakfast'],
        description: 'Fluffiges Rührei mit frischem Schnittlauch auf geröstetem Vollkornbrot.',
        ingredients: ['3 Eier', '2 Scheiben Vollkornbrot', '10g Butter', 'Schnittlauch', 'Salz & Pfeffer'],
        duration: 15,
        difficulty: 'easy',
    },
    {
        name: 'Pancakes mit Früchten',
        category: 'veg',
        mealTypes: ['breakfast'],
        description: 'Lockere Buttermilch-Pancakes mit Banane, Blaubeeren und Ahornsirup.',
        ingredients: ['150g Mehl', '200ml Milch', '1 Ei', '1 Banane', '100g Blaubeeren', 'Ahornsirup'],
        duration: 30,
        difficulty: 'medium',
    },
    {
        name: 'Bacon & Eggs',
        category: 'meat',
        mealTypes: ['breakfast'],
        description: 'Klassisches herzhaftes Frühstück mit krossem Speck und Spiegelei.',
        ingredients: ['2 Eier', '100g Bacon', '2 Scheiben Toast', 'Cherrytomaten'],
        duration: 15,
        difficulty: 'easy',
    },
];

export const createDemoMeals = (userId: string): Meal[] => {
    const now = new Date().toISOString();
    return DEMO_MEALS.map((meal, index) => ({
        id: `demo-meal-${index + 1}`,
        name: meal.name,
        categories: [meal.category],
        mealTypes: meal.mealTypes,
        userId,
        ownerEmail: '',
        isShared: false,
        description: meal.description,
        isFavorite: Boolean(meal.isFavorite),
        createdAt: now,
        ingredients: meal.ingredients,
        duration: meal.duration,
        difficulty: meal.difficulty,
        imageUrl: null,
    }));
};

export const seedDatabase = async (userId: string) => {
    try {
        const promises = DEMO_MEALS.map(meal =>
            addMeal(
                meal.name,
                [meal.category],
                userId,
                '',
                false,
                meal.description,
                meal.ingredients,
                meal.duration,
                meal.difficulty,
                null,
                meal.mealTypes
            )
        );
        await Promise.all(promises);
        console.log('Demo meals added successfully');
        return true;
    } catch (error) {
        console.error('Error seeding database:', error);
        return false;
    }
};
