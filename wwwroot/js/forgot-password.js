
import { auth } from "./firebase.js";

import {
    sendPasswordResetEmail
} from "https://www.gstatic.com/firebasejs/12.6.0/firebase-auth.js";

const form = document.getElementById("forgot-password-form");
const message = document.getElementById("reset-message");
const button = document.getElementById("reset-button");

form.addEventListener("submit", async function(event) {
    event.preventDefault();

    const email = document.getElementById("email").value.trim();

    message.textContent = "";
    button.disabled = true;
    button.textContent = "Sending...";

    try {
        await sendPasswordResetEmail(auth, email);

        message.style.color = "green";
        message.textContent =
            "If an account exists, a password reset link will be sent to your email.";

    } catch (error) {
        console.error("Reset error:", error.code);

        if (error.code === "auth/user-not-found") {
            message.style.color = "green";
            message.textContent =
                "If an account exists, a password reset link will be sent to your email.";
        } else {
            message.style.color = "red";
            message.textContent =
                "Unable to send reset link. Please try again.";
        }

    } finally {
        button.disabled = false;
        button.textContent = "Send Reset Link";
    }
});
