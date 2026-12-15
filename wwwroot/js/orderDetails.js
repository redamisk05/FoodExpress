import { auth } from "./firebase.js";

import { onAuthStateChanged } from
    "https://www.gstatic.com/firebasejs/12.6.0/firebase-auth.js";



const id = window.location.pathname.split("/").pop();

const message = document.getElementById("order-message");

function displayOrder(order) {

    let information = document.getElementById("order-information");
    let items = document.getElementById("order-items");
    let delivery = document.getElementById("delivery-information");

    information.textContent =
        "Order #" + order.orderId.substring(0, 8) +
        "\nDate: " + new Date(order.orderDate).toLocaleDateString() +
        "\nStatus: " + order.status +
        "\nPayment: " + order.paymentStatus +
        "\nTotal: $" + order.totalAmount.toFixed(2);

    items.innerHTML = "";

    order.items.forEach(function (item) {

        let row = document.createElement("p");

        row.textContent = item.mealName +
            " x " + item.quantity +
            " - $" + item.subtotal.toFixed(2);

        items.appendChild(row);
    });

    delivery.textContent =
        "Name: " + order.fullName +
        "\nEmail: " + order.email +
        "\nPhone: " + order.phone +
        "\nAddress: " + order.address +
        "\nCity: " + order.city +
        "\nPostal Code: " + order.postalCode;

    information.style.whiteSpace = "pre-line";
    delivery.style.whiteSpace = "pre-line";
}

async function getOrder(user) {

    let token = await user.getIdToken();

    let response = await fetch("/order-details/" + id, {
        headers: {
            "Authorization": "Bearer " + token
        }
    });

    if (!response.ok) {
        message.textContent = "Order not found.";
        return;
    }

    let order = await response.json();

    displayOrder(order);
}

onAuthStateChanged(auth, async function (user) {

    if (user) {
        try {
            await getOrder(user);
        }
        catch (error) {
            message.textContent = "Unable to load order.";
        }
    } else {
        window.location.href = "/Account/Login";
    }
});