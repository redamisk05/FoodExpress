import { auth } from "./firebase.js";
import { getProfile, saveProfile } from "./profileService.js";

import { onAuthStateChanged, updateProfile } from
    "https://www.gstatic.com/firebasejs/12.6.0/firebase-auth.js";

const message = document.getElementById("profile-message");

const form = document.getElementById("profile-form");

const saveButton = form.querySelector("button");
onAuthStateChanged(auth, async function (user) {

    if (user) {

        document.getElementById("full-name").value =
            user.displayName || "";

        document.getElementById("email").value =
            user.email || "";

        try {

            let snapshot = await getProfile(user.uid);

            if (snapshot.exists()) {

                let profile = snapshot.val();

                document.getElementById("full-name").value = profile.fullName || "";
                document.getElementById("phone").value = profile.phone || "";
                document.getElementById("address").value = profile.address || "";
                document.getElementById("city").value = profile.city || "";
                document.getElementById("postal-code").value = profile.postalCode || "";
            }
            saveButton.disabled = false;

        } catch (error) {

            message.textContent = "Unable to load profile.";
        }

    } else {

        window.location.href = "/Account/Login";
    }
});
form.addEventListener("submit", async function (event) {

    event.preventDefault();

    let user = auth.currentUser;

    if (!user || saveButton.disabled) {
        return;
    }

    let profile = {
        fullName: document.getElementById("full-name").value.trim(),
        phone: document.getElementById("phone").value.trim(),
        address: document.getElementById("address").value.trim(),
        city: document.getElementById("city").value.trim(),
        postalCode: document.getElementById("postal-code").value.trim()
    };

    if (profile.fullName === "") {
        message.textContent = "Please enter your name.";
        return;
    }

    saveButton.disabled = true;

    try {

        await saveProfile(user.uid, profile);
        await updateProfile(user, {
            displayName: profile.fullName
        });
        document.getElementById("user-name").textContent =
    "Hi, " + profile.fullName;

        message.textContent = "Profile updated successfully!";
        message.style.color = "green";

    } catch (error) {

        message.textContent = "Unable to update profile.";
        message.style.color = "red";
    }

    saveButton.disabled = false;
});