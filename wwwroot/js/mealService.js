import { ref, get } from "https://www.gstatic.com/firebasejs/12.6.0/firebase-database.js";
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