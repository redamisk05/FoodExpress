import { auth } from "./firebase.js";

import { onAuthStateChanged } from
    "https://www.gstatic.com/firebasejs/12.6.0/firebase-auth.js";

const ordersList = document.getElementById("orders-list");
const message = document.getElementById("orders-message");

function displayOrders(orders) {

    ordersList.innerHTML = "";

    if (orders.length === 0) {
        message.textContent = "You have no orders yet.";
        return;
    }

    message.textContent = "";

    orders.forEach(function (order) {

        let card = document.createElement("div");
        card.className = "order-card";

        let title = document.createElement("h5");
        title.textContent = "Order #" + order.orderId.substring(0, 8);

        let date = document.createElement("p");
        date.textContent = "Date: " + new Date(order.orderDate).toLocaleDateString();

        let status = document.createElement("p");
        status.textContent = "Status: " + order.status;

        let payment = document.createElement("p");
        payment.textContent = "Payment: " + order.paymentStatus;

        let total = document.createElement("p");
        total.textContent = "Total: $" + order.totalAmount.toFixed(2);

        let details = document.createElement("a");

        details.textContent = "View Details";

        details.href = "/Orders/Details/" + order.orderId;

        details.className = "order-details-btn";

        card.appendChild(title);  
        card.appendChild(date);
        card.appendChild(status);
        card.appendChild(payment);
        card.appendChild(total);
        card.appendChild(details);

        if (order.paymentStatus === "Pending") {

    let payButton = document.createElement("a");

    payButton.textContent = "Pay Now";

    payButton.href = "/payment?orderId=" + order.orderId;

    payButton.className = "order-details-btn";

    card.appendChild(payButton);
}

        ordersList.appendChild(card);
    });
}

async function getOrders(user) {

    let token = await user.getIdToken();

    let response = await fetch("/my-orders", {
        headers: {
            "Authorization": "Bearer " + token
        }
    });

    if (!response.ok) {
        message.textContent = "Unable to load orders.";
        return;
    }

    let orders = await response.json();

    displayOrders(orders);
}

onAuthStateChanged(auth, async function (user) {

    if (user) {

        try {
            await getOrders(user);
        }
        catch (error) {
            message.textContent = "Unable to load orders.";
        }

    } else {

        window.location.href = "/Account/Login";
    }
});