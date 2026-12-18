import { auth } from "./firebase.js";
import { onAuthStateChanged } from "https://www.gstatic.com/firebasejs/12.6.0/firebase-auth.js";

const adminPage = document.getElementById("admin-orders");
const message = document.getElementById("admin-message");

onAuthStateChanged(auth, async function (user) {

    if (!user) {
        window.location.href = "/Account/Login";
        return;
    }

    try {

        let token = await user.getIdToken();

        let response = await fetch("/admin-orders", {
            headers: {
                "Authorization": "Bearer " + token
            }
        });

        if (response.ok) {

            let orders = await response.json();

            displayOrders(orders);

            adminPage.style.display = "block";
            message.textContent = "";

        } else {
            message.textContent = "Unable to access orders.";
        }

    } catch (error) {
        message.textContent = "Unable to load orders.";
    }
});

function displayOrders(orders) {

    let table = document.getElementById("orders-table");

    table.innerHTML = "";

    for (let order of orders) {

        let row = table.insertRow();

        row.insertCell().textContent = order.fullName;
        row.insertCell().textContent = new Date(order.orderDate).toLocaleDateString();
        row.insertCell().textContent = "$" + order.totalAmount.toFixed(2);
        row.insertCell().textContent = order.paymentStatus;
        row.insertCell().textContent = order.status;

        let actions = row.insertCell();

        let details = document.createElement("a");
        details.textContent = "Details";
        details.href = "/Admin/OrderDetails/" + order.orderId;
        details.className = "btn btn-primary btn-sm";

        actions.appendChild(details);
    }
}