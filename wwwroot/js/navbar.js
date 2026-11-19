import { auth } from "./firebase.js";

import {
    onAuthStateChanged,
    signOut
} from "https://www.gstatic.com/firebasejs/12.6.0/firebase-auth.js";

const loginLink = document.getElementById("login-link");
const registerLink = document.getElementById("register-link");
const userLink = document.getElementById("user-link");
const userName = document.getElementById("user-name");
const logoutLink = document.getElementById("logout-link");
const logoutButton = document.getElementById("logout-button");

onAuthStateChanged(auth, function (user) {
    if (user) {
        // Customer is logged in
        loginLink.style.display = "none";
        registerLink.style.display = "none";

        userLink.style.display = "block";
        logoutLink.style.display = "block";

        userName.textContent = "Hi, " + (user.displayName || user.email);
    } else {
        // Customer is not logged in
        loginLink.style.display = "block";
        registerLink.style.display = "block";

        userLink.style.display = "none";
        logoutLink.style.display = "none";
    }
});

logoutButton.addEventListener("click", async function () {
    try {
        await signOut(auth);
        window.location.href = "/Account/Login";
    } catch (error) {
        console.error("Logout error:", error);
        alert("Unable to log out. Please try again.");
    }
});
