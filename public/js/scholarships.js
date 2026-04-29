// Scholarships Module
let currentScholarshipId = null;
let scholarshipFormData = {};
document.addEventListener('DOMContentLoaded', () => {
  auth.onAuthStateChanged(async (user) => {
    if (user) {
      await loadScholarships();
      loadSidebarProfile(user);
    }
  });
});
async function loadSidebarProfile(user) {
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
async function loadScholarships() {
  try {
    const container = document.getElementById('scholarshipsList');
    if (!container) return;
    container.innerHTML = '<div class="loading-spinner"><i class="fas fa-spinner fa-spin"></i> Loading scholarships...</div>';
    const snapshot = await db.collection('scholarships')
      .where('isActive', '==', true)
      .orderBy('deadline', 'asc')
      .get();
    let html = '';
    if (snapshot.empty) {
      // Show sample scholarships
      html = getSampleScholarships();
    } else {
      snapshot.forEach((doc) => {
        const s = doc.data();
        html += createScholarshipCard(doc.id, s);
      });
    }
    container.innerHTML = html;
  } catch (error) {
    console.error('Error loading scholarships:', error);
    const container = document.getElementById('scholarshipsList');
    if (container) {
      container.innerHTML = getSampleScholarships();
    }
  }
}
function createScholarshipCard(id, scholarship) {
  return `
    <div class="card scholarship-card">
      <div class="card-header">
        <div class="card-badge">Scholarship</div>
        <h3>${scholarship.name}</h3>
        <p class="provider"><i class="fas fa-building"></i> ${scholarship.provider}</p>
      </div>
      <div class="card-body">
        <div class="card-info">
          <p><i class="fas fa-check-circle"></i> <strong>Eligibility:</strong> ${scholarship.eligibility || 'All students'}</p>
          <p><i class="fas fa-rupee-sign"></i> <strong>Amount:</strong> ${scholarship.amount || 'Variable'}</p>
          <p><i class="fas fa-calendar-alt"></i> <strong>Deadline:</strong> ${formatDate(scholarship.deadline)}</p>
        </div>
        <p class="card-description">${scholarship.description || ''}</p>
      </div>
      <div class="card-footer">
        <button class="btn btn-primary" onclick="openScholarshipApplication('${id}', '${scholarship.name}')">
          <i class="fas fa-paper-plane"></i> Apply Now
        </button>
      </div>
    </div>
  `;
}
function getSampleScholarships() {
  const samples = [
    {
      id: 'sample1',
      name: 'National Merit Scholarship',
      provider: 'Ministry of Education',
      eligibility: 'Students with 80%+ marks',
      amount: 'Rs. 50,000/year',
      deadline: 'March 31, 2026',
      description: 'A prestigious scholarship for meritorious students pursuing higher education across India.'
    },
    {
      id: 'sample2',
      name: 'STEM Excellence Award',
      provider: 'Tech Foundation India',
      eligibility: 'Engineering & Science students',
      amount: 'Rs. 75,000/year',
      deadline: 'April 15, 2026',
      description: 'Supporting exceptional students in STEM fields with financial assistance and mentorship.'
    },
    {
      id: 'sample3',
      name: 'Women in Technology Scholarship',
      provider: 'WIT Foundation',
      eligibility: 'Female students in CS/IT',
      amount: 'Rs. 1,00,000/year',
      deadline: 'May 1, 2026',
      description: 'Empowering women in technology through financial support and industry connections.'
    },
    {
      id: 'sample4',
      name: 'Rural Development Scholarship',
      provider: 'Gram Vikas Trust',
      eligibility: 'Students from rural areas',
      amount: 'Rs. 40,000/year',
      deadline: 'April 30, 2026',
      description: 'Providing educational opportunities to talented students from rural communities.'
    },
    {
      id: 'sample5',
      name: 'Post Graduate Research Fellowship',
      provider: 'Indian Research Council',
      eligibility: 'PG & PhD students',
      amount: 'Rs. 2,00,000/year',
      deadline: 'June 15, 2026',
      description: 'Fellowship for research scholars to advance their academic pursuits.'
    },
    {
      id: 'sample6',
      name: 'Sports Achievement Scholarship',
      provider: 'National Sports Foundation',
      eligibility: 'National/State level sportspersons',
      amount: 'Rs. 60,000/year',
      deadline: 'May 31, 2026',
      description: 'Recognizing and supporting student athletes who excel in sports and academics.'
    }
  ];
  return samples.map(s => `
    <div class="card scholarship-card">
      <div class="card-header">
        <div class="card-badge">Scholarship</div>
        <h3>${s.name}</h3>
        <p class="provider"><i class="fas fa-building"></i> ${s.provider}</p>
      </div>
      <div class="card-body">
        <div class="card-info">
          <p><i class="fas fa-check-circle"></i> <strong>Eligibility:</strong> ${s.eligibility}</p>
          <p><i class="fas fa-rupee-sign"></i> <strong>Amount:</strong> ${s.amount}</p>
          <p><i class="fas fa-calendar-alt"></i> <strong>Deadline:</strong> ${s.deadline}</p>
        </div>
        <p class="card-description">${s.description}</p>
      </div>
      <div class="card-footer">
        <button class="btn btn-primary" onclick="openScholarshipApplication('${s.id}', '${s.name}')">
          <i class="fas fa-paper-plane"></i> Apply Now
        </button>
      </div>
    </div>
  `).join('');
}
function openScholarshipApplication(scholarshipId, scholarshipName) {
  currentScholarshipId = scholarshipId;
  sessionStorage.setItem('currentScholarshipId', scholarshipId);
  sessionStorage.setItem('currentScholarshipName', scholarshipName);
  window.location.href = 'applicationForm.html?type=scholarship';
}
// Scholarship Application Form Logic
async function submitScholarshipApplication(event) {
  event.preventDefault();
  const user = getCurrentUser();
  if (!user) {
    showToast('Please login to apply', 'error');
    return;
  }
  try {
    showLoader();
    const formData = collectScholarshipFormData();
    // Upload documents
    const documents = {};
    const fileFields = ['studentPhoto', 'aadhaarCard', 'incomeCertificate', 'marksheet', 'bonafideCertificate', 'bankPassbook'];
    for (const field of fileFields) {
      const fileInput = document.getElementById(field);
      if (fileInput && fileInput.files[0]) {
        const url = await uploadFile(
          fileInput.files[0],
          `scholarships/${user.uid}/${currentScholarshipId}/${field}`
        );
        documents[field] = url;
      }
    }
    // Save application to Firestore
    const applicationData = {
      userId: user.uid,
      scholarshipId: sessionStorage.getItem('currentScholarshipId'),
      programName: sessionStorage.getItem('currentScholarshipName'),
      ...formData,
      documents: documents,
      status: 'Submitted',
      applicationDate: firebase.firestore.FieldValue.serverTimestamp(),
      lastUpdated: firebase.firestore.FieldValue.serverTimestamp()
    };
    await db.collection('scholarshipApplications').add(applicationData);
    showToast('Application submitted successfully!');
    window.location.href = 'applications.html';
  } catch (error) {
    console.error('Error submitting application:', error);
    showToast('Error submitting application. Please try again.', 'error');
  } finally {
    hideLoader();
  }
}
function collectScholarshipFormData() {
  return {
    personalDetails: {
      fullName: getFieldValue('appFullName'),
      dateOfBirth: getFieldValue('dateOfBirth'),
      gender: getFieldValue('gender'),
      phone: getFieldValue('appPhone'),
      email: getFieldValue('appEmail'),
      address: getFieldValue('appAddress')
    },
    educationDetails: {
      currentCourse: getFieldValue('currentCourse'),
      collegeName: getFieldValue('appCollegeName'),
      yearOfStudy: getFieldValue('yearOfStudy'),
      previousMarks: getFieldValue('previousMarks'),
      cgpa: getFieldValue('cgpa')
    },
    familyDetails: {
      fatherName: getFieldValue('fatherName'),
      motherName: getFieldValue('motherName'),
      occupation: getFieldValue('occupation'),
      annualIncome: getFieldValue('annualIncome'),
      familyMembers: getFieldValue('familyMembers')
    },
    additionalQuestions: {
      whyNeedScholarship: getFieldValue('whyNeedScholarship'),
      careerGoals: getFieldValue('careerGoals'),
      achievements: getFieldValue('achievements')
    }
  };
}
function getFieldValue(id) {
  const el = document.getElementById(id);
  return el ? el.value.trim() : '';
}
// Review page logic
function showReviewPage() {
  const formData = collectScholarshipFormData();
  sessionStorage.setItem('scholarshipFormData', JSON.stringify(formData));
  window.location.href = 'reviewPage.html?type=scholarship';
}