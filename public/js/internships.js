// Internships Module
let currentInternshipId = null;
document.addEventListener('DOMContentLoaded', () => {
  auth.onAuthStateChanged(async (user) => {
    if (user) {
      await loadInternships();
      loadSidebarProfileInternships(user);
    }
  });
});
async function loadSidebarProfileInternships(user) {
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
async function loadInternships() {
  try {
    const container = document.getElementById('internshipsList');
    if (!container) return;
    container.innerHTML = '<div class="loading-spinner"><i class="fas fa-spinner fa-spin"></i> Loading internships...</div>';
    const snapshot = await db.collection('internships')
      .where('isActive', '==', true)
      .get();
    let html = '';
    if (snapshot.empty) {
      html = getSampleInternships();
    } else {
      snapshot.forEach((doc) => {
        const i = doc.data();
        html += createInternshipCard(doc.id, i);
      });
    }
    container.innerHTML = html;
  } catch (error) {
    console.error('Error loading internships:', error);
    const container = document.getElementById('internshipsList');
    if (container) {
      container.innerHTML = getSampleInternships();
    }
  }
}
function createInternshipCard(id, internship) {
  return `
    <div class="card internship-card">
      <div class="card-header">
        <div class="card-badge internship-badge-color">Internship</div>
        <h3>${internship.role}</h3>
        <p class="provider"><i class="fas fa-building"></i> ${internship.company}</p>
      </div>
      <div class="card-body">
        <div class="card-info">
          <p><i class="fas fa-clock"></i> <strong>Duration:</strong> ${internship.duration || 'Flexible'}</p>
          <p><i class="fas fa-rupee-sign"></i> <strong>Stipend:</strong> ${internship.stipend || 'Unpaid'}</p>
          <p><i class="fas fa-map-marker-alt"></i> <strong>Location:</strong> ${internship.location || 'Remote'}</p>
        </div>
        <p class="card-description">${internship.description || ''}</p>
      </div>
      <div class="card-footer">
        <button class="btn btn-primary" onclick="openInternshipApplication('${id}', '${internship.role} at ${internship.company}')">
          <i class="fas fa-paper-plane"></i> Apply Now
        </button>
      </div>
    </div>
  `;
}
function getSampleInternships() {
  const samples = [
    {
      id: 'intern1',
      role: 'Frontend Developer Intern',
      company: 'TechCorp India',
      duration: '3 months',
      stipend: 'Rs. 15,000/month',
      location: 'Bangalore (Remote)',
      description: 'Work on modern web applications using React.js and build responsive user interfaces.'
    },
    {
      id: 'intern2',
      role: 'Data Science Intern',
      company: 'Analytics Hub',
      duration: '6 months',
      stipend: 'Rs. 20,000/month',
      location: 'Hyderabad',
      description: 'Analyze large datasets, build ML models, and create data visualizations for business insights.'
    },
    {
      id: 'intern3',
      role: 'Backend Developer Intern',
      company: 'CloudWave Solutions',
      duration: '4 months',
      stipend: 'Rs. 18,000/month',
      location: 'Pune (Hybrid)',
      description: 'Build scalable APIs and microservices using Node.js and cloud technologies.'
    },
    {
      id: 'intern4',
      role: 'UI/UX Design Intern',
      company: 'DesignFirst Studio',
      duration: '3 months',
      stipend: 'Rs. 12,000/month',
      location: 'Mumbai (Remote)',
      description: 'Create user-centered designs for mobile and web applications with modern design tools.'
    },
    {
      id: 'intern5',
      role: 'Machine Learning Intern',
      company: 'AI Research Labs',
      duration: '6 months',
      stipend: 'Rs. 25,000/month',
      location: 'Delhi',
      description: 'Research and implement cutting-edge ML algorithms for real-world applications.'
    },
    {
      id: 'intern6',
      role: 'Marketing Intern',
      company: 'GrowthMinds Digital',
      duration: '3 months',
      stipend: 'Rs. 10,000/month',
      location: 'Remote',
      description: 'Plan and execute digital marketing campaigns across social media and email platforms.'
    }
  ];
  return samples.map(i => `
    <div class="card internship-card">
      <div class="card-header">
        <div class="card-badge internship-badge-color">Internship</div>
        <h3>${i.role}</h3>
        <p class="provider"><i class="fas fa-building"></i> ${i.company}</p>
      </div>
      <div class="card-body">
        <div class="card-info">
          <p><i class="fas fa-clock"></i> <strong>Duration:</strong> ${i.duration}</p>
          <p><i class="fas fa-rupee-sign"></i> <strong>Stipend:</strong> ${i.stipend}</p>
          <p><i class="fas fa-map-marker-alt"></i> <strong>Location:</strong> ${i.location}</p>
        </div>
        <p class="card-description">${i.description}</p>
      </div>
      <div class="card-footer">
        <button class="btn btn-primary" onclick="openInternshipApplication('${i.id}', '${i.role} at ${i.company}')">
          <i class="fas fa-paper-plane"></i> Apply Now
        </button>
      </div>
    </div>
  `).join('');
}
function openInternshipApplication(internshipId, internshipName) {
  currentInternshipId = internshipId;
  sessionStorage.setItem('currentInternshipId', internshipId);
  sessionStorage.setItem('currentInternshipName', internshipName);
  window.location.href = 'applicationForm.html?type=internship';
}
// Internship Application Form Logic
async function submitInternshipApplication(event) {
  event.preventDefault();
  const user = getCurrentUser();
  if (!user) {
    showToast('Please login to apply', 'error');
    return;
  }
  try {
    showLoader();
    const formData = collectInternshipFormData();
    // Upload documents
    const documents = {};
    const internshipId = sessionStorage.getItem('currentInternshipId');
    const resumeInput = document.getElementById('internResume');
    if (resumeInput && resumeInput.files[0]) {
      documents.resume = await uploadFile(
        resumeInput.files[0],
        `internships/${user.uid}/${internshipId}/resume`
      );
    }
    const portfolioInput = document.getElementById('internPortfolio');
    if (portfolioInput && portfolioInput.files[0]) {
      documents.portfolio = await uploadFile(
        portfolioInput.files[0],
        `internships/${user.uid}/${internshipId}/portfolio`
      );
    }
    // Save application to Firestore
    const applicationData = {
      userId: user.uid,
      internshipId: internshipId,
      programName: sessionStorage.getItem('currentInternshipName'),
      ...formData,
      documents: documents,
      status: 'Applied',
      applicationDate: firebase.firestore.FieldValue.serverTimestamp(),
      lastUpdated: firebase.firestore.FieldValue.serverTimestamp()
    };
    await db.collection('internshipApplications').add(applicationData);
    showToast('Application submitted successfully!');
    window.location.href = 'applications.html';
  } catch (error) {
    console.error('Error submitting internship application:', error);
    showToast('Error submitting application. Please try again.', 'error');
  } finally {
    hideLoader();
  }
}
function collectInternshipFormData() {
  return {
    basicDetails: {
      fullName: getFieldValue('internFullName'),
      email: getFieldValue('internEmail'),
      phone: getFieldValue('internPhone')
    },
    education: {
      degree: getFieldValue('internDegree'),
      college: getFieldValue('internCollege'),
      skills: getFieldValue('internSkills')
    },
    internshipQuestions: {
      whyThisInternship: getFieldValue('whyInternship'),
      relevantSkills: getFieldValue('relevantSkills'),
      portfolioLink: getFieldValue('portfolioLink')
    }
  };
}
function getFieldValue(id) {
  const el = document.getElementById(id);
  return el ? el.value.trim() : '';
}
function showInternshipReview() {
  const formData = collectInternshipFormData();
  sessionStorage.setItem('internshipFormData', JSON.stringify(formData));
  window.location.href = 'reviewPage.html?type=internship';
}