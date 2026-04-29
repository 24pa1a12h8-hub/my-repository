// Dashboard initialization
document.addEventListener('DOMContentLoaded', () => {
  auth.onAuthStateChanged(async (user) => {
    if (user) {
      await loadDashboard(user);
    }
  });
});
async function loadDashboard(user) {
  try {
    // Load user profile
    const profile = await getUserProfile(user.uid);
    if (profile) {
      // Update sidebar profile info
      const profileName = document.getElementById('sidebarName');
      const profileEmail = document.getElementById('sidebarEmail');
      const profilePhoto = document.getElementById('sidebarPhoto');
      if (profileName) profileName.textContent = profile.fullName || user.displayName || 'Student';
      if (profileEmail) profileEmail.textContent = profile.email || user.email;
      if (profilePhoto && profile.profilePhotoURL) {
        profilePhoto.src = profile.profilePhotoURL;
      }
    }
    // Load dashboard stats
    await loadDashboardStats(user.uid);
    // Load recent applications
    await loadRecentApplications(user.uid);
    // Load suitable opportunities
    await loadSuitableOpportunities(user.uid);
  } catch (error) {
    console.error('Error loading dashboard:', error);
  }
}
async function loadDashboardStats(uid) {
  try {
    // Get scholarship applications count
    const scholarshipApps = await db.collection('scholarshipApplications')
      .where('userId', '==', uid)
      .get();
    // Get internship applications count
    const internshipApps = await db.collection('internshipApplications')
      .where('userId', '==', uid)
      .get();
    // Get approved scholarships
    const approvedScholarships = await db.collection('scholarshipApplications')
      .where('userId', '==', uid)
      .where('status', '==', 'Approved')
      .get();
    // Get selected internships
    const selectedInternships = await db.collection('internshipApplications')
      .where('userId', '==', uid)
      .where('status', '==', 'Selected')
      .get();
    // Update stat cards
    updateStatCard('totalScholarships', scholarshipApps.size);
    updateStatCard('totalInternships', internshipApps.size);
    updateStatCard('approvedScholarships', approvedScholarships.size);
    updateStatCard('selectedInternships', selectedInternships.size);
  } catch (error) {
    console.error('Error loading stats:', error);
  }
}
function updateStatCard(id, value) {
  const el = document.getElementById(id);
  if (el) el.textContent = value;
}
async function loadRecentApplications(uid) {
  try {
    const container = document.getElementById('recentApplications');
    if (!container) return;
    // Get recent scholarship applications
    const scholarshipApps = await db.collection('scholarshipApplications')
      .where('userId', '==', uid)
      .orderBy('applicationDate', 'desc')
      .limit(3)
      .get();
    // Get recent internship applications
    const internshipApps = await db.collection('internshipApplications')
      .where('userId', '==', uid)
      .orderBy('applicationDate', 'desc')
      .limit(3)
      .get();
    let html = '';
    scholarshipApps.forEach((doc) => {
      const app = doc.data();
      html += createApplicationCard(app, 'scholarship');
    });
    internshipApps.forEach((doc) => {
      const app = doc.data();
      html += createApplicationCard(app, 'internship');
    });
    if (html === '') {
      html = '<p class="no-data">No applications yet. Start exploring opportunities!</p>';
    }
    container.innerHTML = html;
  } catch (error) {
    console.error('Error loading recent applications:', error);
  }
}
function createApplicationCard(app, type) {
  const statusClass = getStatusClass(app.status);
  const icon = type === 'scholarship' ? 'fa-graduation-cap' : 'fa-briefcase';
  return `
    <div class="application-card">
      <div class="app-icon">
        <i class="fas ${icon}"></i>
      </div>
      <div class="app-details">
        <h4>${app.programName || 'N/A'}</h4>
        <p class="app-type">${type === 'scholarship' ? 'Scholarship' : 'Internship'}</p>
        <p class="app-date">Applied: ${formatDate(app.applicationDate)}</p>
      </div>
      <div class="app-status">
        <span class="status-badge ${statusClass}">${app.status}</span>
      </div>
    </div>
  `;
}
function getStatusClass(status) {
  switch (status) {
    case 'Submitted':
    case 'Applied':
      return 'status-submitted';
    case 'Under Verification':
    case 'Under Review':
      return 'status-review';
    case 'Interview Scheduled':
      return 'status-interview';
    case 'Approved':
    case 'Selected':
      return 'status-approved';
    case 'Rejected':
      return 'status-rejected';
    default:
      return 'status-submitted';
  }
}
async function loadSuitableOpportunities(uid) {
  try {
    const container = document.getElementById('suitableOpportunities');
    if (!container) return;
    // Get available scholarships
    const scholarships = await db.collection('scholarships')
      .where('isActive', '==', true)
      .limit(4)
      .get();
    // Get available internships
    const internships = await db.collection('internships')
      .where('isActive', '==', true)
      .limit(4)
      .get();
    let html = '';
    scholarships.forEach((doc) => {
      const s = doc.data();
      html += `
        <div class="opportunity-card">
          <div class="opp-badge scholarship-badge">Scholarship</div>
          <h4>${s.name}</h4>
          <p class="opp-provider">${s.provider}</p>
          <p class="opp-deadline"><i class="fas fa-calendar"></i> Deadline: ${formatDate(s.deadline)}</p>
          <a href="scholarships.html" class="btn btn-sm btn-primary">View Details</a>
        </div>
      `;
    });
    internships.forEach((doc) => {
      const i = doc.data();
      html += `
        <div class="opportunity-card">
          <div class="opp-badge internship-badge">Internship</div>
          <h4>${i.role}</h4>
          <p class="opp-provider">${i.company}</p>
          <p class="opp-stipend"><i class="fas fa-rupee-sign"></i> ${i.stipend || 'Unpaid'}</p>
          <a href="internships.html" class="btn btn-sm btn-primary">View Details</a>
        </div>
      `;
    });
    if (html === '') {
      html = '<p class="no-data">No opportunities available at the moment. Check back later!</p>';
    }
    container.innerHTML = html;
  } catch (error) {
    console.error('Error loading opportunities:', error);
  }
}
// Toggle sidebar on mobile
function toggleSidebar() {
  const sidebar = document.querySelector('.sidebar');
  if (sidebar) {
    sidebar.classList.toggle('active');
  }
}