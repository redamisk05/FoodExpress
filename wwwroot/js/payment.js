import { auth } from "./firebase.js";

import { onAuthStateChanged } from
    "https://www.gstatic.com/firebasejs/12.6.0/firebase-auth.js";

const form = document.getElementById("payment-form");
const message = document.getElementById("message");
const button = document.getElementById("submit");

let elements;
let orderId;
let currentUser;

onAuthStateChanged(auth, async function (user) {
    currentUser = user;

    if (!user) {
        window.location.href = "/Account/Login";
        return;
    }

    let cart = JSON.parse(localStorage.getItem("cart")) || [];
    let deliveryInformation = JSON.parse(
        sessionStorage.getItem("deliveryInformation")
    );
    let checkoutId = sessionStorage.getItem("checkoutId");

    if (!checkoutId) {
        window.location.href = "/Checkout";
        return;
    }

    if (!deliveryInformation) {
        window.location.href = "/Checkout";
        return;
    }

    if (cart.length === 0) {
        window.location.href = "/Cart";
        return;
    }

    try {

        let token = await user.getIdToken();

        let items = cart.map(function (meal) {
            return {
                id: Number(meal.id),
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
        message.textContent = error.message;
        message.style.color = "red";
    }
});

form.addEventListener("submit", async function (event) {

    event.preventDefault();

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
            button.disabled = false;
        }
        else if (paymentIntent && paymentIntent.status === "succeeded") {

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
            }
            else {
                message.textContent =
                    "Payment received, but order verification failed.";
                message.style.color = "red";
            }
        }
        else {
            message.textContent = "Payment awaiting confirmation.";
        }

    } catch (error) {
        message.textContent = error.message;
        message.style.color = "red";
        button.disabled = false;
    }
});