import { auth } from "./firebase.js";
import { onAuthStateChanged } from "https://www.gstatic.com/firebasejs/12.6.0/firebase-auth.js";
import { getMeal, deleteMeal } from "./mealService.js";

const adminPage = document.getElementById("admin-delete-meal");
const message = document.getElementById("admin-message");

let mealId = window.location.pathname.split("/")[3];

onAuthStateChanged(auth, async function (user) {

    if (!user) {
        window.location.href = "/Account/Login";
        return;
    }

    try {
        let token = await user.getIdToken();

        let response = await fetch("/admin-check", {
            headers: {
                "Authorization": "Bearer " + token
            }
        });

        if (response.ok) {
            await loadMeal();
        } else {
            message.textContent = "Access denied.";
        }

    } catch (error) {
        message.textContent = "Unable to load meal.";
    }
});

async function loadMeal() {

    let meal = await getMeal(mealId);

    if (meal == null) {
        window.location.href = "/Admin/Meals";
        return;
    }

    document.getElementById("meal-name").textContent = meal.name;
    document.getElementById("meal-description").textContent = meal.description;
    document.getElementById("meal-category").textContent = meal.category;
    document.getElementById("meal-price").textContent = "$" + meal.price.toFixed(2);

    let image = document.getElementById("meal-image");

    if (meal.image.startsWith("https://")) {
        image.src = meal.image;
    } else {
        image.src = "/images/" + meal.image;
    }

    adminPage.style.display = "block";
}
document.getElementById("delete-button").addEventListener("click", async function () {

    try {

        await deleteMeal(mealId);

        alert("Meal deleted successfully!");

        window.location.href = "/Admin/Meals";

    } catch (error) {
        console.error(error);
        alert("Unable to delete meal.");
    }
});