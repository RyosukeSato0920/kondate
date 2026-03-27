export interface Ingredient {
  name: string;
  amount: string;
}

export interface NutritionInfo {
  energy: number;        // kcal
  protein: number;       // g
  fat: number;           // g
  carbohydrates: number; // g
  fiber: number;         // g
  vitaminA: number;      // μg RAE
  vitaminC: number;      // mg
  vitaminD: number;      // μg
  calcium: number;       // mg
  iron: number;          // mg
  sodium: number;        // mg
}

export type MealType = 'breakfast' | 'lunch' | 'dinner';

export interface Meal {
  type: MealType;
  name: string;
  description: string;
  cookingTime: string;
  servings: number;
  ingredients: Ingredient[];
  steps: string[];
  nutrition: NutritionInfo;
}

export interface DailyMealPlan {
  meals: Meal[];
  totalNutrition: NutritionInfo;
}

export interface MealRecord {
  date: string;           // YYYY-MM-DD
  meals: Meal[];
  totalNutrition: NutritionInfo;
  savedAt: string;        // ISO timestamp
}
