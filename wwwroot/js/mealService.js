import { ref, get, push, update, remove } from "https://www.gstatic.com/firebasejs/12.6.0/firebase-database.js";
import { database } from "./firebase.js";

// Read all meals
export async function getMeals() {
    const mealsRef = ref(database, "meals");
    const snapshot = await get(mealsRef);
    return snapshot.val();
}

// Read one meal
export async function getMeal(id) {
    const mealRef = ref(database, "meals/" + id);
    const snapshot = await get(mealRef);
    return snapshot.val();
}
// Create a meal
export function createMeal(meal) {
    const mealsRef = ref(database, "meals");
    return push(mealsRef, meal);
}

// Update a meal
export function updateMeal(id, meal) {
    const mealRef = ref(database, "meals/" + id);
    return update(mealRef, meal);
}

// Delete a meal
export function deleteMeal(id) {
    const mealRef = ref(database, "meals/" + id);
    return remove(mealRef);
}