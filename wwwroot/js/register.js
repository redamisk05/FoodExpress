console.log("Register JavaScript loaded!");

import { auth } from "./firebase.js";

import {
    createUserWithEmailAndPassword,
    updateProfile,
    signOut
} from "https://www.gstatic.com/firebasejs/12.6.0/firebase-auth.js";

const form = document.getElementById("register-form");
const message = document.getElementById("register-message");
const button = document.getElementById("register-button");

form.addEventListener("submit", async function(event) {
    event.preventDefault();

    const fullName = document.getElementById("full-name").value.trim();
    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;
    const confirmPassword = document.getElementById("confirm-password").value;

    message.textContent = "";

    if (!fullName) {
        message.textContent = "Please enter your full name.";
        return;
    }

    if (password !== confirmPassword) {
        message.textContent = "Passwords do not match.";
        return;
    }

    if (password.length < 6) {
        message.textContent = "Password must contain at least 6 characters.";
        return;
    }

    button.disabled = true;
    button.textContent = "Registering...";

    try {
        const result = await createUserWithEmailAndPassword(
            auth,
            email,
            password
        );

        await updateProfile(result.user, {
            displayName: fullName
        });

        // Registration signs the user in automatically.
        // Sign out so they can use our Login page next.
        await signOut(auth);

        message.textContent = "Account created successfully! Redirecting...";

        setTimeout(() => {
            window.location.href = "/Account/Login";
        }, 1500);

    } catch (error) {
        console.error("Registration error:", error.code);

        if (error.code === "auth/email-already-in-use") {
            message.textContent = "This email is already registered.";
        } else if (error.code === "auth/invalid-email") {
            message.textContent = "Please enter a valid email address.";
        } else if (error.code === "auth/weak-password") {
            message.textContent = "Please choose a stronger password.";
        } else {
            message.textContent = "Registration failed. Please try again.";
        }
    } finally {
        button.disabled = false;
        button.textContent = "Register";
    }
});
