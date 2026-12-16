import { auth } from "./firebase.js";
import { onAuthStateChanged } from "https://www.gstatic.com/firebasejs/12.6.0/firebase-auth.js";
import { uploadImage } from "./imageService.js";
import { database, ref, push } from "./firebase.js";

const adminForm = document.getElementById("admin-meal-form");
const message = document.getElementById("admin-message");

onAuthStateChanged(auth, async function (user) {

    if (!user) {
        window.location.href = "/Account/Login";
        return;
    }

    try {
        let token = await user.getIdToken();

        let response = await fetch("/admin-check", {
            headers: {
                "Authorization": "Bearer " + token
            }
        });

        if (response.ok) {
            adminForm.style.display = "block";
            message.textContent = "";
        } else {
            message.textContent = "Access denied.";
        }

    } catch (error) {
        message.textContent = "Unable to verify access.";
    }
});
const imageInput = document.getElementById("meal-image");
const imagePreview = document.getElementById("image-preview");

imageInput.addEventListener("change", function () {

    imagePreview.style.display = "none";

    let file = imageInput.files[0];

    if (!file) {
        return;
    }

    if (file.size > 2 * 1024 * 1024) {
        alert("Image must be smaller than 2 MB.");
        imageInput.value = "";
        return;
    }

    if (file.type != "image/png" &&
        file.type != "image/jpeg" &&
        file.type != "image/webp") {

        alert("Invalid image format.");
        imageInput.value = "";
        return;
    }

    let reader = new FileReader();

    reader.onload = function () {
        imagePreview.src = reader.result;
        imagePreview.style.display = "block";
    };

    reader.readAsDataURL(file);
});
adminForm.addEventListener("submit", async function (event) {

    event.preventDefault();

    let file = imageInput.files[0];

    if (!file) {
        alert("Please select an image.");
        return;
    }

    try {

        let imageUrl = await uploadImage(file);

        let meal = {
            name: document.getElementById("meal-name").value.trim(),
            description: document.getElementById("meal-description").value.trim(),
            price: Number(document.getElementById("meal-price").value),
            category: document.getElementById("meal-category").value,
            image: imageUrl
        };

        await push(ref(database, "meals"), meal);

        alert("Meal added successfully!");

        window.location.href = "/Admin/Meals";

    } catch (error) {
        console.error(error);
        alert("Unable to save meal.");
    }
});