// ================= SIGN UP =================

async function signUp(event) {

  event.preventDefault();

  const fullName = document.getElementById("fullName").value.trim();
  const email = document.getElementById("email").value.trim();
  const password = document.getElementById("password").value;
  const confirmPassword = document.getElementById("confirmPassword").value;
  const phone = document.getElementById("phone").value.trim();
  const educationLevel = document.getElementById("educationLevel").value;
  const collegeName = document.getElementById("collegeName").value.trim();

  if (!fullName || !email || !password || !confirmPassword || !phone || !educationLevel || !collegeName) {
    alert("Please fill all fields");
    return;
  }

  if (password !== confirmPassword) {
    alert("Passwords do not match");
    return;
  }

  if (password.length < 6) {
    alert("Password must be at least 6 characters");
    return;
  }

  try {

    const userCredential = await auth.createUserWithEmailAndPassword(email, password);
    const user = userCredential.user;

    await user.updateProfile({
      displayName: fullName
    });

    await db.collection("users").doc(user.uid).set({
      fullName: fullName,
      email: email,
      phone: phone,
      educationLevel: educationLevel,
      collegeName: collegeName,
      createdAt: firebase.firestore.FieldValue.serverTimestamp()
    });

    alert("Account created successfully");

    window.location.href = "dashboard.html";

  } catch (error) {

    console.error(error);
    alert(error.message);

  }

}



// ================= LOGIN =================

async function login(event) {

  event.preventDefault();

  const email = document.getElementById("loginEmail").value.trim();
  const password = document.getElementById("loginPassword").value;

  if (!email || !password) {
    alert("Enter email and password");
    return;
  }

  try {

    await auth.signInWithEmailAndPassword(email, password);

    alert("Login successful");

    window.location.href = "dashboard.html";

  } catch (error) {

    console.error(error);
    alert(error.message);

  }

}



// ================= LOGOUT =================

function logout() {

  auth.signOut()
    .then(function () {

      alert("Logged out successfully");

      window.location.href = "login.html";

    })
    .catch(function (error) {

      console.error(error);

    });

}



// ================= RESET PASSWORD =================

function resetPassword() {

  const email = document.getElementById("loginEmail").value.trim();

  if (!email) {
    alert("Enter your email first");
    return;
  }

  auth.sendPasswordResetEmail(email)
    .then(function () {

      alert("Password reset email sent");

    })
    .catch(function (error) {

      console.error(error);
      alert(error.message);

    });

}



// ================= AUTH GUARD =================

auth.onAuthStateChanged(function (user) {

  const page = window.location.pathname;

  if (!user && page.includes("dashboard.html")) {
    window.location.href = "login.html";
  }

});



/* ======================================
   ADDED FUNCTION (REQUIRED FOR PROFILE)
   DO NOT REMOVE
======================================*/

async function getUserProfile(uid) {

  try {

    const doc = await db.collection("users").doc(uid).get();

    if (doc.exists) {
      return doc.data();
    } else {
      return null;
    }

  } catch (error) {

    console.error("Error fetching user profile:", error);
    return null;

  }

}