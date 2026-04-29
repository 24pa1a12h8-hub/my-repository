/* ===============================
   My Applications Module
================================*/
document.addEventListener('DOMContentLoaded', () => {
  auth.onAuthStateChanged(async (user) => {
    console.log("Auth state changed:", user);

    if (user) {
      loadSidebarProfileApps(user);
      await loadMyApplications(user.uid);
    }
  });
});

async function loadSidebarProfileApps(user) {
  const profile = await getUserProfile(user.uid);

  if (profile) {

    const nameEl = document.getElementById('sidebarName');
    const emailEl = document.getElementById('sidebarEmail');
    const photoEl = document.getElementById('sidebarPhoto');

    if (nameEl) nameEl.textContent = profile.fullName || user.displayName || 'Student';
    if (emailEl) emailEl.textContent = profile.email || user.email;
    if (photoEl && profile.profilePhotoURL) photoEl.src = profile.profilePhotoURL;

  }
}

async function loadMyApplications(uid) {

  console.log("Loading applications for user:", uid);

  await loadScholarshipApplications(uid);
  await loadInternshipApplications(uid);

}

function switchTab(tab) {

  document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));

  document.querySelector(`[data-tab="${tab}"]`).classList.add('active');

  document.querySelectorAll('.tab-content').forEach(content => content.classList.remove('active'));

  document.getElementById(`${tab}Tab`).classList.add('active');

}

 /* ===============================
   SCHOLARSHIP APPLICATIONS
================================*/

async function loadScholarshipApplications(uid) {

  try {

    const container = document.getElementById('scholarshipApplicationsList');

    if (!container) return;

    container.innerHTML = '<div class="loading-spinner"><i class="fas fa-spinner fa-spin"></i> Loading...</div>';

    console.log("Fetching scholarship applications...");

    const snapshot = await db.collection('scholarshipApplications')
      .where('userId', '==', uid)
      .orderBy('applicationDate', 'desc')
      .get();

    console.log("Scholarship snapshot:", snapshot.size);

    if (snapshot.empty) {

      container.innerHTML = "<p>No scholarship applications found.</p>";
      return;

    }

    let html = '';

    snapshot.forEach((doc) => {

      const app = doc.data();
      console.log("Scholarship record:", app);

      html += createApplicationRowDiv(doc.id, app, 'scholarship');

    });

    container.innerHTML = `
      <div class="applications-table">
        <div class="table-header">
          <div class="th">Program</div>
          <div class="th">Applied Date</div>
          <div class="th">Status</div>
          <div class="th">Last Updated</div>
          <div class="th">Action</div>
        </div>
        ${html}
      </div>
    `;

  } catch (error) {

    console.error('Error loading scholarship applications:', error);

    const container = document.getElementById('scholarshipApplicationsList');

    if (container) {

      container.innerHTML = "<p>Error loading applications.</p>";

    }

  }

}

/* ===============================
   INTERNSHIP APPLICATIONS
================================*/

async function loadInternshipApplications(uid) {

  try {

    const container = document.getElementById('internshipApplicationsList');

    if (!container) return;

    container.innerHTML = '<div class="loading-spinner"><i class="fas fa-spinner fa-spin"></i> Loading...</div>';

    console.log("Fetching internship applications...");

    const snapshot = await db.collection('internshipApplications')
      .where('userId', '==', uid)
      .orderBy('applicationDate', 'desc')
      .get();

    console.log("Internship snapshot:", snapshot.size);

    if (snapshot.empty) {

      container.innerHTML = "<p>No internship applications found.</p>";
      return;

    }

    let html = '';

    snapshot.forEach((doc) => {

      const app = doc.data();
      console.log("Internship record:", app);

      html += createApplicationRowDiv(doc.id, app, 'internship');

    });

    container.innerHTML = `
      <div class="applications-table">
        <div class="table-header">
          <div class="th">Program</div>
          <div class="th">Applied Date</div>
          <div class="th">Status</div>
          <div class="th">Last Updated</div>
          <div class="th">Action</div>
        </div>
        ${html}
      </div>
    `;

  } catch (error) {

    console.error('Error loading internship applications:', error);

    const container = document.getElementById('internshipApplicationsList');

    if (container) {

      container.innerHTML = "<p>Error loading applications.</p>";

    }

  }

}

/* ==================================================
   SUBMIT APPLICATION FUNCTIONS
==================================================*/

async function submitScholarshipApplication(event) {

  if (typeof event !== "undefined" && event.preventDefault) {
    event.preventDefault();
  }

  console.log("Submit scholarship clicked");

  try {

    const user = auth.currentUser;
    console.log("Current user:", user);

    if (!user) {
      alert("Please login first");
      return;
    }

    const data = {

      userId: user.uid,
      programName: sessionStorage.getItem("currentScholarshipName") || "Scholarship",

      fullName: document.getElementById("appFullName")?.value || "",
      email: document.getElementById("appEmail")?.value || "",
      phone: document.getElementById("appPhone")?.value || "",

      course: document.getElementById("currentCourse")?.value || "",
      college: document.getElementById("appCollegeName")?.value || "",
      cgpa: document.getElementById("cgpa")?.value || "",

      whyNeed: document.getElementById("whyNeedScholarship")?.value || "",
      careerGoals: document.getElementById("careerGoals")?.value || "",

      status: "Submitted",

      applicationDate: firebase.firestore.FieldValue.serverTimestamp(),
      lastUpdated: firebase.firestore.FieldValue.serverTimestamp()

    };

    console.log("Sending data to Firebase:", data);

    await db.collection("scholarshipApplications").add(data);

    console.log("Scholarship successfully saved");

    alert("Scholarship Application Submitted Successfully");

    window.location.href = "applications.html";

  } catch (error) {

    console.error("Submission error:", error);
    alert("Error submitting application");

  }

}

async function submitInternshipApplication(event) {

  if (typeof event !== "undefined" && event.preventDefault) {
    event.preventDefault();
  }

  console.log("Submit internship clicked");

  try {

    const user = auth.currentUser;
    console.log("Current user:", user);

    if (!user) {
      alert("Please login first");
      return;
    }

    const data = {

      userId: user.uid,

      programName: sessionStorage.getItem("currentInternshipName") || "Internship",

      name: document.getElementById("internFullName")?.value || "",
      email: document.getElementById("internEmail")?.value || "",
      phone: document.getElementById("internPhone")?.value || "",

      degree: document.getElementById("internDegree")?.value || "",
      college: document.getElementById("internCollege")?.value || "",
      skills: document.getElementById("internSkills")?.value || "",

      motivation: document.getElementById("whyInternship")?.value || "",

      status: "Applied",

      applicationDate: firebase.firestore.FieldValue.serverTimestamp(),

      lastUpdated: firebase.firestore.FieldValue.serverTimestamp()

    };

    console.log("Sending internship data:", data);

    await db.collection("internshipApplications").add(data);

    console.log("Internship successfully saved");

    alert("Internship Application Submitted Successfully");

    window.location.href = "applications.html";

  } catch (error) {

    console.error("Internship submission error:", error);
    alert("Error submitting application");

  }

}

function saveScholarshipDraft() {

  console.log("Draft saved (temporary)");
  alert("Draft saved locally (not submitted)");

}

function saveInternshipDraft() {

  console.log("Internship draft saved (temporary)");
  alert("Draft saved locally (not submitted)");

}

function createApplicationRow(id, data, type) {

  const appliedDate = data.applicationDate
    ? data.applicationDate.toDate().toLocaleDateString()
    : "N/A";

  const lastUpdated = data.lastUpdated
    ? data.lastUpdated.toDate().toLocaleDateString()
    : "N/A";

  return `
    <tr>
        <td>${data.programName || "Program"}</td>
        <td>${appliedDate}</td>
        <td>${data.status || "Applied"}</td>
        <td>${lastUpdated}</td>
        <td>
            <button class="view-btn">View</button>
        </td>
    </tr>
  `;
}

function createApplicationRowDiv(id, data, type) {

  const appliedDate = data.applicationDate
    ? data.applicationDate.toDate().toLocaleDateString()
    : "N/A";

  const lastUpdated = data.lastUpdated
    ? data.lastUpdated.toDate().toLocaleDateString()
    : "N/A";

  return `
    <div class="table-row">
        <div class="td">${data.programName || "Program"}</div>
        <div class="td">${appliedDate}</div>
        <div class="td">${data.status || "Applied"}</div>
        <div class="td">${lastUpdated}</div>
        <div class="td">
            <button class="view-btn">View</button>
        </div>
    </div>
  `;
}