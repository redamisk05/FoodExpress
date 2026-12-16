import { database } from "./firebase.js";

import { ref, get, set } from
    "https://www.gstatic.com/firebasejs/12.6.0/firebase-database.js";

export function getProfile(uid) {

    const profileRef = ref(database, "profiles/" + uid);

    return get(profileRef);
}

export function saveProfile(uid, profile) {

    const profileRef = ref(database, "profiles/" + uid);

    return set(profileRef, profile);
}