import { auth } from "./firebase.js";
import { getMeals } from "./mealService.js";

import { onAuthStateChanged } from "https://www.gstatic.com/firebasejs/12.6.0/firebase-auth.js";

const dashboard = document.getElementById("admin-dashboard");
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
            dashboard.style.display = "block";
            message.textContent = "";
            let meals = await getMeals();

            let totalMeals = 0;

            if (meals != null) {
                totalMeals = Object.keys(meals).length;
            }

            document.getElementById("total-meals").textContent = totalMeals;
            let statisticsResponse = await fetch("/admin-statistics", {
                headers: {
                    "Authorization": "Bearer " + token
                }
            });

            if (statisticsResponse.ok) {
                let statistics = await statisticsResponse.json();

                document.getElementById("total-customers").textContent = statistics.totalCustomers;

                document.getElementById("total-orders").textContent = statistics.totalOrders;

                document.getElementById("total-revenue").textContent = "$" + statistics.totalRevenue.toFixed(2);
            } else {
                message.textContent = "Unable to load statistics.";
            }
        } else {
            message.textContent = "Access denied.";
        }

    } catch (error) {
        message.textContent = "Unable to verify access.";
    }
});