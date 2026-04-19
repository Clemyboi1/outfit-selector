// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyDKDXxetQzmL0knsq2X_SZ6yH-rJSklU9w",
  authDomain: "clothes-thing.firebaseapp.com",
  projectId: "clothes-thing",
  storageBucket: "clothes-thing.firebasestorage.app",
  messagingSenderId: "683373352858",
  appId: "1:683373352858:web:c4fd628b14bb4693ba8c23",
  measurementId: "G-3TXE02NPQ5"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);

// ===============================
// 🔥 FIREBASE CONFIG
// ===============================
const firebaseConfig = {
  apiKey: "YOUR_FIREBASE_API_KEY",
  authDomain: "YOUR_FIREBASE_AUTH_DOMAIN",
  projectId: "YOUR_FIREBASE_PROJECT_ID",
  storageBucket: "YOUR_FIREBASE_STORAGE_BUCKET",
  messagingSenderId: "YOUR_FIREBASE_SENDER_ID",
  appId: "YOUR_FIREBASE_APP_ID"
};

firebase.initializeApp(firebaseConfig);

const auth = firebase.auth();
const db = firebase.firestore();


// ===============================
// 🔐 AUTH FUNCTIONS
// ===============================
function signUp() {
  const email = document.getElementById("email").value;
  const password = document.getElementById("password").value;

  auth.createUserWithEmailAndPassword(email, password)
    .then(() => { window.location.href = "add.html"; })
    .catch(error => alert(error.message));
}

function login() {
  const email = document.getElementById("email").value;
  const password = document.getElementById("password").value;

  auth.signInWithEmailAndPassword(email, password)
    .then(() => { window.location.href = "add.html"; })
    .catch(error => alert(error.message));
}


// ===============================
// 👗 ADD ITEM (BASE64 IMAGE)
// ===============================
async function addItem() {
  const user = auth.currentUser;
  if (!user) { alert("You must be logged in."); return; }

  const refCode = document.getElementById("refCode").value;
  const name = document.getElementById("name").value;
  const description = document.getElementById("description").value;
  const file = document.getElementById("image").files[0];

  if (!file) { alert("Please upload an image."); return; }

  const reader = new FileReader();
  reader.onload = async function(event) {
    const base64Image = event.target.result;

    try {
      await db.collection("clothing").add({
        userId: user.uid,
        refCode,
        name,
        description,
        imageBase64: base64Image
      });
      alert("Item added successfully!");
    } catch (error) { alert(error.message); }
  };

  reader.readAsDataURL(file);
}


// ===============================
// 🔎 SEARCH ITEM
// ===============================
async function searchItem() {
  const user = auth.currentUser;
  if (!user) { alert("You must be logged in."); return; }

  const searchValue = document.getElementById("search").value;
  const snapshot = await db.collection("clothing")
    .where("userId", "==", user.uid)
    .where("refCode", "==", searchValue)
    .get();

  const container = document.getElementById("items");
  container.innerHTML = "";

  snapshot.forEach(doc => {
    const item = doc.data();
    container.innerHTML += `
      <div>
        <h3>${item.name} (${item.refCode})</h3>
        <img src="${item.imageBase64}" width="200">
        <p>${item.description}</p>
      </div>
    `;
  });
}


// ===============================
// 🤖 AI OUTFIT GENERATOR
// ===============================
async function generateOutfit() {
  const user = auth.currentUser;
  if (!user) { alert("You must be logged in."); return; }

  const mood = document.getElementById("moodInput").value;
  const snapshot = await db.collection("clothing")
    .where("userId", "==", user.uid)
    .get();

  let clothingList = "";
  snapshot.forEach(doc => {
    const item = doc.data();
    clothingList += `${item.refCode} - ${item.description}\n`;
  });

  try {
    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": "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"
      },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        messages: [
          { role: "system", content: "You are a fashion stylist AI." },
          { role: "user", content: `Clothes:\n${clothingList}\n\nUser mood: ${mood}\n\nReturn reference codes and styling advice.` }
        ]
      })
    });

    const data = await response.json();
    document.getElementById("result").innerText = data.choices[0].message.content;

  } catch (error) { alert(error.message); }
}
