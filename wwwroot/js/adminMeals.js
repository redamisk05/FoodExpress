import { auth } from "./firebase.js";
import { onAuthStateChanged } from "https://www.gstatic.com/firebasejs/12.6.0/firebase-auth.js";
import { getMeals } from "./mealService.js";


const adminMeals = document.getElementById("admin-meals");
const message = document.getElementById("admin-message");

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
            adminMeals.style.display = "block";
            message.textContent = "";
            await displayMeals();
        } else {
            message.textContent = "Access denied.";
        }

    } catch (error) {
        message.textContent = "Unable to verify access.";
    }
});
async function displayMeals() {

    let meals = await getMeals();

    let table = document.getElementById("meals-table");

    table.innerHTML = "";

    if (meals == null) {
        return;
    }

    for (let id in meals) {

        let meal = meals[id];

        let row = table.insertRow();

        let image = document.createElement("img");
        if (meal.image.startsWith("https://")) {
    image.src = meal.image;
} else {
    image.src = "/images/" + meal.image;
}
        image.width = 80;

        row.insertCell().appendChild(image);
        row.insertCell().textContent = meal.name;
        row.insertCell().textContent = meal.category;
        row.insertCell().textContent = "$" + meal.price.toFixed(2);

        let actions = row.insertCell();

        let edit = document.createElement("a");
        edit.textContent = "Edit";
        edit.href = "/Admin/EditMeal/" + id;
        edit.className = "btn btn-warning btn-sm me-2";

        let remove = document.createElement("a");
        remove.textContent = "Delete";
        remove.href = "/Admin/DeleteMeal/" + id;
        remove.className = "btn btn-danger btn-sm";

        actions.appendChild(edit);
        actions.appendChild(remove);
    }
}