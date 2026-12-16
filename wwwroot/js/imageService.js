import { storage } from "./firebase.js";

import {
    ref,
    uploadBytes,
    getDownloadURL
} from "https://www.gstatic.com/firebasejs/12.6.0/firebase-storage.js";

export async function uploadImage(file) {

    let imageName = crypto.randomUUID() + "-" + file.name;

    let imageRef = ref(storage, "meals/" + imageName);

    await uploadBytes(imageRef, file);

    return await getDownloadURL(imageRef);
}