// Import the functions you need from the SDKs you need
//import { initializeApp } from "firebase/app";
//import { getAnalytics } from "firebase/analytics";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyBxS0YKiO02pRWye2RQMPncOReNEbEIXkU",
  authDomain: "group-project-2d3b2.firebaseapp.com",
  projectId: "group-project-2d3b2",
  storageBucket: "group-project-2d3b2.firebasestorage.app",
  messagingSenderId: "792452026055",
  appId: "1:792452026055:web:944180e1fad8d8c23978e2",
  measurementId: "G-RLXCJYCJKV"
};

// Initialize Firebase
//const app = initializeApp(firebaseConfig);
//const analytics = getAnalytics(app);
firebase.initializeApp(firebaseConfig);
const auth=firebase.auth();
const db=firebase.firestore();