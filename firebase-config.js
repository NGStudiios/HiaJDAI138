

import { initializeApp } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-app.js";
import { getAuth, GoogleAuthProvider, signInWithPopup, onAuthStateChanged, signOut, signInWithEmailAndPassword, createUserWithEmailAndPassword } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-auth.js";
import { getDatabase, ref, get, set, update, push, child, onValue, remove, query as dbQuery, orderByChild, equalTo } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-database.js";
import { getAnalytics } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-analytics.js";

// Your web app's Firebase configuration
const firebaseConfig = {
    apiKey: "AIzaSyCFhIwg-zDcneIo0Nc30jmhqbkNSTe0Og4",
    authDomain: "brio-fcccd.firebaseapp.com",
    databaseURL: "https://brio-fcccd-default-rtdb.firebaseio.com", // Added Database URL
    projectId: "brio-fcccd",
    storageBucket: "brio-fcccd.firebasestorage.app",
    messagingSenderId: "1064215464724",
    appId: "1:1064215464724:web:caef3afd02678af8ca5001",
    measurementId: "G-VKZ89JVE28"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getDatabase(app);
const analytics = getAnalytics(app);
const googleProvider = new GoogleAuthProvider();

export {
    auth,
    db,
    googleProvider,
    signInWithPopup,
    onAuthStateChanged,
    signOut,
    signInWithEmailAndPassword,
    createUserWithEmailAndPassword,
    ref,
    get,
    set,
    update,
    push,
    child,
    onValue,
    remove,
    dbQuery,
    orderByChild,
    equalTo
};

