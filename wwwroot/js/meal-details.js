import { database, ref, onValue } from "./firebase.js";

let quantity = 1;
let currentMeal = null;

const mealId = window.location.pathname.split("/").filter(Boolean).pop();

const mealRef = ref(database, "meals/" + mealId);

onValue(mealRef, (snapshot) => {
    const meal = snapshot.val();

    if (!meal) {
        document.getElementById("meal-name").textContent = "Meal not found";
        document.getElementById("add-to-cart-btn").disabled = true;
        currentMeal = null;
        return;
    }

    currentMeal = meal;

    document.getElementById("meal-image").src = "/images/" + encodeURIComponent(meal.image);
    document.getElementById("meal-image").alt = meal.name;

    document.getElementById("meal-name").textContent = meal.name;

    document.getElementById("meal-price").textContent =
        "$" + Number(meal.price).toFixed(2);

    document.getElementById("meal-description").textContent =
        meal.description;

    document.getElementById("add-to-cart-btn").disabled = false;

}, (error) => {
    console.error("Error loading meal:", error);
    document.getElementById("meal-name").textContent = "Unable to load meal";
    document.getElementById("add-to-cart-btn").disabled = true;
    currentMeal = null;
});

window.changeQuantity = function(number) {
    quantity += number;

    if (quantity < 1) {
        quantity = 1;
    }

    document.getElementById("quantity").textContent = quantity;
};

window.addToCart = function() {
    if (!currentMeal) return;

    const cart = JSON.parse(localStorage.getItem("cart")) || [];
    const id = Number(mealId);

    const existingMeal = cart.find(item => Number(item.id) === id);

    if (existingMeal) {
        existingMeal.quantity += quantity;
    } else {
        cart.push({
            id: id,
            name: currentMeal.name,
            price: Number(currentMeal.price),
            image: currentMeal.image,
            quantity: quantity
        });
    }

    localStorage.setItem("cart", JSON.stringify(cart));

    alert(currentMeal.name + " added to cart!");
};
