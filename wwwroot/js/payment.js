
import { auth } from "./firebase.js";

import { onAuthStateChanged } from
    "https://www.gstatic.com/firebasejs/12.6.0/firebase-auth.js";

const form = document.getElementById("payment-form");
const message = document.getElementById("message");
const button = document.getElementById("submit");

let elements;
let orderId;
let currentUser;

button.disabled = true;

// Clear checkout session
function clearCheckout() {

    if (localStorage.getItem("cart") ===
        sessionStorage.getItem("checkoutCart")) {

        localStorage.removeItem("cart");
    }

    sessionStorage.removeItem("checkoutId");
    sessionStorage.removeItem("checkoutCart");
    sessionStorage.removeItem("deliveryInformation");
    sessionStorage.removeItem("checkoutUser");
}

// Verify payment
async function verifyPayment(orderId) {

    button.disabled = true;

    let token = await currentUser.getIdToken();

    let response = await fetch("/verify-payment", {
        method: "POST",

        headers: {
            "Content-Type": "application/json",
            "Authorization": "Bearer " + token
        },

        body: JSON.stringify({
            orderId: orderId
        })
    });

    if (response.ok) {

        message.textContent = "Payment successful! Order confirmed.";
        message.style.color = "green";

        clearCheckout();

    } else {

        message.textContent = "Order verification failed. Please refresh the page.";
        message.style.color = "red";
    }
}

// Prepare payment
onAuthStateChanged(auth, async function (user) {

    currentUser = user;

    button.disabled = true;

    if (!user) {
        window.location.href = "/Account/Login";
        return;
    }

    if (!sessionStorage.getItem("checkoutId")) {
        window.location.href = "/Checkout";
        return;
    }

    if (sessionStorage.getItem("checkoutUser") !== user.uid) {

        message.textContent = "Invalid checkout session.";
        message.style.color = "red";
        return;
    }

    try {

        let cart = JSON.parse(
            sessionStorage.getItem("checkoutCart")
        ) || [];

        let deliveryInformation = JSON.parse(
            sessionStorage.getItem("deliveryInformation")
        );

        let checkoutId = sessionStorage.getItem("checkoutId");

        if (!deliveryInformation || cart.length === 0) {

            message.textContent = "Incomplete checkout session.";
            message.style.color = "red";
            return;
        }

        let token = await user.getIdToken();

        let items = cart.map(function (meal) {

            return {
                id: String(meal.id),
                quantity: meal.quantity
            };
        });

        let response = await fetch("/create-checkout", {
            method: "POST",

            headers: {
                "Content-Type": "application/json",
                "Authorization": "Bearer " + token
            },

            body: JSON.stringify({
                checkoutId: checkoutId,
                items: items,
                deliveryInformation: deliveryInformation
            })
        });

        let data = await response.json();

        if (!response.ok) {

            message.textContent = data.error;
            message.style.color = "red";
            return;
        }

        document.getElementById("payment-total").textContent =
            (data.amount / 100).toFixed(2);

        orderId = data.orderId;

        if (data.paymentReceived === true) {

            await verifyPayment(orderId);
            return;
        }

        elements = stripe.elements({

            clientSecret: data.clientSecret,

            locale: "en",

            appearance: {
                theme: "stripe",

                variables: {
                    colorPrimary: "#800020",
                    colorBackground: "#FFFFFF",
                    colorText: "#333333",
                    colorDanger: "#DC3545",
                    borderRadius: "8px",
                    fontFamily: "Arial, sans-serif"
                }
            }
        });

        elements.create("payment").mount("#payment-element");

        button.disabled = false;

    } catch (error) {

        message.textContent = "Please refresh the page to check your payment.";
        message.style.color = "red";
        button.disabled = true;
    }
});

// Submit payment
form.addEventListener("submit", async function (event) {

    event.preventDefault();

    if (button.disabled || !elements || !currentUser || !orderId) {
        return;
    }

    if (sessionStorage.getItem("checkoutUser") !== currentUser.uid) {
        return;
    }

    button.disabled = true;

    try {

        const { error, paymentIntent } = await stripe.confirmPayment({

            elements: elements,

            redirect: "if_required",

            confirmParams: {
                return_url: window.location.origin + "/payment"
            }
        });

        if (error) {

            message.textContent = error.message;
            message.style.color = "red";

            if (error.type === "validation_error" ||
                error.type === "card_error") {

                button.disabled = false;
            }

        } else if (paymentIntent &&
                   paymentIntent.status === "succeeded") {

            await verifyPayment(orderId);

        } else {

            message.textContent = "Payment awaiting confirmation. Please refresh the page.";
        }

    } catch (error) {

        message.textContent = "Please refresh the page to check your payment.";
        message.style.color = "red";
        button.disabled = true;
    }
});
