

import { initializeApp } from "https://www.gstatic.com/firebasejs/12.6.0/firebase-app.js";

import {
    getAuth
} from "https://www.gstatic.com/firebasejs/12.6.0/firebase-auth.js";

import {
    getDatabase,
    ref,
    onValue,
    set,
    push,
    update,
    remove
} from "https://www.gstatic.com/firebasejs/12.6.0/firebase-database.js";
import { getStorage } from "https://www.gstatic.com/firebasejs/12.6.0/firebase-storage.js";
const firebaseConfig = {
  apiKey: "AIzaSyClqpCuV2fZF-0NGdDOKYcU6eiVKRuD8xI",
  authDomain: "foodexpress-4abcd.firebaseapp.com",
  databaseURL: "https://foodexpress-4abcd-default-rtdb.firebaseio.com",
  projectId: "foodexpress-4abcd",
  storageBucket: "foodexpress-4abcd.firebasestorage.app",
  messagingSenderId: "1049322781832",
  appId: "1:1049322781832:web:14c6a2fe575a885c90b33d"
};

const app = initializeApp(firebaseConfig);

const auth = getAuth(app);

const database = getDatabase(app);

const storage = getStorage(app);

export { database, ref, onValue, auth, set, push, update, remove, storage };