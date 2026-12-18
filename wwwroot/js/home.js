import { getMeals } from "./mealService.js";

async function displayPopularMeals() {

    let meals = await getMeals();
    let mealList = document.getElementById("popular-meals");

    if (meals == null) {
        mealList.textContent = "No meals available.";
        return;
    }

    let count = 0;

    for (let id in meals) {

        if (count == 3) {
            break;
        }

        let meal = meals[id];
        let imageUrl = meal.image;

        if (!imageUrl.startsWith("https://")) {
            imageUrl = "/images/" + imageUrl;
        }

        let card = document.createElement("div");
        card.className = "meal-card";

        let image = document.createElement("img");
        image.src = imageUrl;
        image.alt = meal.name;

        let name = document.createElement("h3");
        name.textContent = meal.name;

        let price = document.createElement("p");
        price.textContent = "$" + meal.price.toFixed(2);

        let link = document.createElement("a");
        link.href = "/Meals";
        link.className = "order-btn";
        link.textContent = "View Menu";

        card.append(image, name, price, link);
        mealList.appendChild(card);

        count++;
    }
}

displayPopularMeals();