
import { auth } from "./firebase.js";
import { getProfile } from "./profileService.js";

import {
    onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/12.6.0/firebase-auth.js";

const cart = JSON.parse(localStorage.getItem("cart")) || [];

const items = document.getElementById("checkout-items");
const totalElement = document.getElementById("checkout-total");
const message = document.getElementById("checkout-message");

const form = document.getElementById("checkout-form");
const paymentButton = document.getElementById("payment-button");

let total = 0;

// Display shopping cart
function displayCheckout() {

    items.innerHTML = "";

    if (cart.length === 0) {
        window.location.href = "/Cart";
        return;
    }

    total = 0;

    cart.forEach(function (meal) {

        let mealTotal = meal.price * meal.quantity;

        total += mealTotal;

        let row = document.createElement("div");
        row.className = "checkout-order-item";

        let name = document.createElement("span");
        name.textContent = meal.name + " x " + meal.quantity;

        let price = document.createElement("span");
        price.textContent = "$" + mealTotal.toFixed(2);

        row.appendChild(name);
        row.appendChild(price);

        items.appendChild(row);
    });

    totalElement.textContent = total.toFixed(2);
}

// Check if customer is logged in
onAuthStateChanged(auth, async function (user) {

    if (user) {

        document.getElementById("full-name").value =
            user.displayName || "";

        document.getElementById("email").value =
            user.email || "";

        document.getElementById("email").readOnly = true;
try {
    let snapshot = await getProfile(user.uid);

    if (snapshot.exists()) {
        let profile = snapshot.val();

        document.getElementById("full-name").value = profile.fullName || user.displayName || "";
        document.getElementById("phone").value = profile.phone || "";
        document.getElementById("address").value = profile.address || "";
        document.getElementById("city").value = profile.city || "";
        document.getElementById("postal-code").value = profile.postalCode || "";
    }
} catch (error) {
    console.error("Unable to load profile:", error);
}
        message.textContent = "";

        paymentButton.disabled = cart.length === 0;

    } else {

        paymentButton.disabled = true;

        alert("Please log in before placing an order.");

        window.location.href = "/Account/Login";
    }
});

// Proceed to Stripe payment
form.addEventListener("submit", function (event) {

    event.preventDefault();

    if (!auth.currentUser || cart.length === 0) {
        return;
    }

    let deliveryInformation = {

        fullName: document.getElementById("full-name").value.trim(),

        email: auth.currentUser.email,

        phone: document.getElementById("phone").value.trim(),

        address: document.getElementById("address").value.trim(),

        city: document.getElementById("city").value.trim(),

        postalCode: document.getElementById("postal-code").value.trim()
    };

    if (!sessionStorage.getItem("checkoutId")) {

        sessionStorage.setItem("checkoutId", crypto.randomUUID());

        sessionStorage.setItem(
            "deliveryInformation",
            JSON.stringify(deliveryInformation)
        );

        sessionStorage.setItem(
            "checkoutCart",
            JSON.stringify(cart)
        );

        sessionStorage.setItem(
            "checkoutUser",
            auth.currentUser.uid
        );

    } else {

        if (sessionStorage.getItem("checkoutUser") !== auth.currentUser.uid) {
            message.textContent = "Invalid checkout session.";
            return;
        }

        if (sessionStorage.getItem("checkoutCart") !== JSON.stringify(cart) ||
            sessionStorage.getItem("deliveryInformation") !== JSON.stringify(deliveryInformation)) {

            alert("You have an unfinished checkout. Please review your previous order.");

            window.location.href = "/payment";
            return;
        }
    }

    window.location.href = "/payment";
});

displayCheckout();
