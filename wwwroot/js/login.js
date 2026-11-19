console.log("Login JavaScript loaded!");
import { auth } from "./firebase.js";

import {
    signInWithEmailAndPassword
} from "https://www.gstatic.com/firebasejs/12.6.0/firebase-auth.js";

const form = document.getElementById("login-form");
const message = document.getElementById("login-message");
const button = document.getElementById("login-button");

form.addEventListener("submit", async function (event) {
    event.preventDefault();

    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;

    message.textContent = "";
    button.disabled = true;
    button.textContent = "Logging in...";

    try {
        await signInWithEmailAndPassword(auth, email, password);

        message.textContent = "Login successful!";

        window.location.href = "/";
    } catch (error) {
        console.error("Login error:", error.code);
        message.textContent = "Login failed. Please check your email and password.";
    } finally {
        button.disabled = false;
        button.textContent = "Login";
    }
});
