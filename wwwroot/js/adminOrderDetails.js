import { auth } from "./firebase.js";
import { onAuthStateChanged } from "https://www.gstatic.com/firebasejs/12.6.0/firebase-auth.js";

const adminPage = document.getElementById("admin-order-details");
const message = document.getElementById("admin-message");

let orderId = window.location.pathname.split("/")[3];

onAuthStateChanged(auth, async function (user) {

    if (!user) {
        window.location.href = "/Account/Login";
        return;
    }

    try {

        let token = await user.getIdToken();

        let response = await fetch("/admin-order-details/" + orderId, {
            headers: {
                "Authorization": "Bearer " + token
            }
        });

        if (response.ok) {

            let order = await response.json();

            displayOrder(order);

            adminPage.style.display = "block";
            message.textContent = "";

        } else {
            message.textContent = "Unable to access order.";
        }

    } catch (error) {
        message.textContent = "Unable to load order.";
    }
});

function displayOrder(order) {

    document.getElementById("customer-name").textContent = order.fullName;
    document.getElementById("customer-email").textContent = order.email;
    document.getElementById("customer-phone").textContent = order.phone;
    document.getElementById("customer-address").textContent = order.address;
    document.getElementById("customer-city").textContent = order.city;
    document.getElementById("customer-postal-code").textContent = order.postalCode;

    document.getElementById("order-total").textContent = order.totalAmount.toFixed(2);
    document.getElementById("payment-status").textContent = order.paymentStatus;
    document.getElementById("order-status").textContent = order.status;
    let statusManagement = document.getElementById("status-management");
    let newStatus = document.getElementById("new-status");

    statusManagement.style.display = "none";

    if (order.paymentStatus == "Paid") {

        if (order.status == "Confirmed") {

            newStatus.innerHTML = '<option value="Preparing">Preparing</option>';

            statusManagement.style.display = "block";

        } else if (order.status == "Preparing") {

            newStatus.innerHTML = '<option value="Delivered">Delivered</option>';

            statusManagement.style.display = "block";
        }
    }

    let table = document.getElementById("order-items");

    table.innerHTML = "";

    for (let item of order.items) {

        let row = table.insertRow();

        row.insertCell().textContent = item.mealName;
        row.insertCell().textContent = "$" + item.price.toFixed(2);
        row.insertCell().textContent = item.quantity;
        row.insertCell().textContent = "$" + item.subtotal.toFixed(2);
    }
    }
    document.getElementById("update-status-button").addEventListener("click", async function () {

    let status = document.getElementById("new-status").value;

    try {

        let token = await auth.currentUser.getIdToken();

        let response = await fetch("/admin-order-status/" + orderId, {
            method: "POST",
            headers: {
                "Authorization": "Bearer " + token,
                "Content-Type": "application/json"
            },
            body: JSON.stringify(status)
        });

        if (response.ok) {

            alert("Status updated successfully!");

            window.location.reload();

        } else {
            alert("Unable to update status.");
        }

    } catch (error) {
        console.error(error);
        alert("Unable to update status.");
    }
});
