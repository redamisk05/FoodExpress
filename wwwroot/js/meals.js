import { getMeals } from "./mealService.js";

async function loadMeals() {
    const meals = await getMeals();
    const menuList = document.getElementById("firebase-meals");

    if (!menuList) return;

    menuList.innerHTML = "";

    if (!meals) {
        menuList.textContent = "No meals available.";
        return;
    }

    Object.entries(meals).forEach(([id, meal]) => {
        const card = document.createElement("div");
        card.className = "menu-card";
        card.dataset.category = meal.category;

        const link = document.createElement("a");
        link.href = "/Meals/Details/" + encodeURIComponent(id);

        const image = document.createElement("img");
        if (meal.image.startsWith("https://")) {
    image.src = meal.image;
} else {
    image.src = "/images/" + encodeURIComponent(meal.image);
}
        image.alt = meal.name;
        link.appendChild(image);

        const name = document.createElement("h3");
        name.textContent = meal.name;

        const description = document.createElement("p");
        description.textContent = meal.description;

        const price = document.createElement("h4");
        price.textContent = "$" + Number(meal.price).toFixed(2);

        const button = document.createElement("button");
        button.type = "button";
        button.textContent = "Add to Cart";

        button.addEventListener("click", () => {
            const cart = JSON.parse(localStorage.getItem("cart")) || [];
            const mealId = id;

const existingMeal = cart.find(item => String(item.id) === mealId);

            if (existingMeal) {
                existingMeal.quantity += 1;
            } else {
                cart.push({
                    id: mealId,
                    name: meal.name,
                    price: Number(meal.price),
                    image: meal.image,
                    quantity: 1
                });
            }

            localStorage.setItem("cart", JSON.stringify(cart));
            alert(meal.name + " added to cart!");
        });

        card.append(link, name, description, price, button);
        menuList.appendChild(card);
    });
}

loadMeals();
