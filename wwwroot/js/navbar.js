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
const adminLink = document.getElementById("admin-link");

onAuthStateChanged(auth, async function (user) {
    if (user) {

        // Customer is logged in
        loginLink.style.display = "none";
        registerLink.style.display = "none";

        userLink.style.display = "block";
        logoutLink.style.display = "block";

        userName.textContent = "Hi, " + (user.displayName || user.email);
        adminLink.style.display = "none";

let tokenResult = await user.getIdTokenResult();
console.log(user.email);
console.log(tokenResult.claims.admin);

if (tokenResult.claims.admin === true) {
    adminLink.style.display = "block";
}
    } else {
        // Customer is not logged in
        loginLink.style.display = "block";
        registerLink.style.display = "block";

        userLink.style.display = "none";
        logoutLink.style.display = "none";
        adminLink.style.display = "none";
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
