import { auth } from "./firebase.js";
import { onAuthStateChanged } from "https://www.gstatic.com/firebasejs/12.6.0/firebase-auth.js";

const adminPage = document.getElementById("admin-customers");
const message = document.getElementById("admin-message");

onAuthStateChanged(auth, async function (user) {

    if (!user) {
        window.location.href = "/Account/Login";
        return;
    }

    try {

        let token = await user.getIdToken();

        let response = await fetch("/admin-customers", {
            headers: {
                "Authorization": "Bearer " + token
            }
        });

        if (response.ok) {

            let customers = await response.json();

            displayCustomers(customers);

            adminPage.style.display = "block";
            message.textContent = "";

        } else {
            message.textContent = "Unable to access customers.";
        }

    } catch (error) {
        message.textContent = "Unable to load customers.";
    }
});

function displayCustomers(customers) {

    let table = document.getElementById("customers-table");

    table.innerHTML = "";

    for (let customer of customers) {

        let row = table.insertRow();

        row.insertCell().textContent = customer.name || "Not provided";
        row.insertCell().textContent = customer.email;
        row.insertCell().textContent = customer.status;
    }
}