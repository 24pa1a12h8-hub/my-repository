// Profile Module
document.addEventListener('DOMContentLoaded', () => {
  auth.onAuthStateChanged(async (user) => {
    if (user) {
      await loadProfile(user);
      await loadProfileApplications(user.uid);
    }
  });
});
async function loadProfile(user) {
  try {
    const profile = await getUserProfile(user.uid);
    if (profile) {
      // Sidebar info
      const nameEl = document.getElementById('sidebarName');
      const emailEl = document.getElementById('sidebarEmail');
      const photoEl = document.getElementById('sidebarPhoto');
      if (nameEl) nameEl.textContent = profile.fullName || user.displayName || 'Student';
      if (emailEl) emailEl.textContent = profile.email || user.email;
      if (photoEl && profile.profilePhotoURL) photoEl.src = profile.profilePhotoURL;
      // Profile form fields
      setFieldValue('profileName', profile.fullName);
      setFieldValue('profileEmail', profile.email);
      setFieldValue('profilePhone', profile.phone);
      setFieldValue('profileAddress', profile.address);
      setFieldValue('profileEducation', profile.educationLevel);
      setFieldValue('profileCollege', profile.collegeName);
      setFieldValue('profileSkills', profile.skills);
      // Profile photo
      const profilePhotoDisplay = document.getElementById('profilePhotoDisplay');
      if (profilePhotoDisplay && profile.profilePhotoURL) {
        profilePhotoDisplay.src = profile.profilePhotoURL;
      }
    }
  } catch (error) {
    console.error('Error loading profile:', error);
  }
}
function setFieldValue(id, value) {
  const el = document.getElementById(id);
  if (el) el.value = value || '';
}
async function updateProfile(event) {
  event.preventDefault();
  const user = getCurrentUser();
  if (!user) {
    showToast('Please login first', 'error');
    return;
  }
  try {
    showLoader();
    const profileData = {
      fullName: document.getElementById('profileName').value.trim(),
      email: document.getElementById('profileEmail').value.trim(),
      phone: document.getElementById('profilePhone').value.trim(),
      address: document.getElementById('profileAddress').value.trim(),
      educationLevel: document.getElementById('profileEducation').value,
      collegeName: document.getElementById('profileCollege').value.trim(),
      skills: document.getElementById('profileSkills').value.trim(),
      updatedAt: firebase.firestore.FieldValue.serverTimestamp()
    };
    // Handle profile photo upload
    const photoInput = document.getElementById('profilePhoto');
    if (photoInput && photoInput.files[0]) {
      const photoURL = await uploadFile(
        photoInput.files[0],
        `profiles/${user.uid}/photo`
      );
      if (photoURL) {
        profileData.profilePhotoURL = photoURL;
        const photoDisplay = document.getElementById('profilePhotoDisplay');
        if (photoDisplay) photoDisplay.src = photoURL;
      }
    }
    // Handle resume upload
    const resumeInput = document.getElementById('profileResume');
    if (resumeInput && resumeInput.files[0]) {
      const resumeURL = await uploadFile(
        resumeInput.files[0],
        `profiles/${user.uid}/resume`
      );
      if (resumeURL) {
        profileData.resumeURL = resumeURL;
      }
    }
    await updateUserProfile(user.uid, profileData);
    showToast('Profile updated successfully!');
    // Update sidebar
    const nameEl = document.getElementById('sidebarName');
    if (nameEl) nameEl.textContent = profileData.fullName;
  } catch (error) {
    console.error('Error updating profile:', error);
    showToast('Error updating profile', 'error');
  } finally {
    hideLoader();
  }
}
async function loadProfileApplications(uid) {
  try {
    // Applied Scholarships
    const appliedScholarships = await db.collection('scholarshipApplications')
      .where('userId', '==', uid)
      .get();
    const appliedSchContainer = document.getElementById('appliedScholarships');
    if (appliedSchContainer) {
      appliedSchContainer.textContent = appliedScholarships.size;
    }
    // Awarded Scholarships
    const awardedScholarships = await db.collection('scholarshipApplications')
      .where('userId', '==', uid)
      .where('status', '==', 'Approved')
      .get();
    const awardedSchContainer = document.getElementById('awardedScholarships');
    if (awardedSchContainer) {
      awardedSchContainer.textContent = awardedScholarships.size;
    }
    // Applied Internships
    const appliedInternships = await db.collection('internshipApplications')
      .where('userId', '==', uid)
      .get();
    const appliedIntContainer = document.getElementById('appliedInternships');
    if (appliedIntContainer) {
      appliedIntContainer.textContent = appliedInternships.size;
    }
    // Awarded Internships (Selected)
    const awardedInternships = await db.collection('internshipApplications')
      .where('userId', '==', uid)
      .where('status', '==', 'Selected')
      .get();
    const awardedIntContainer = document.getElementById('awardedInternships');
    if (awardedIntContainer) {
      awardedIntContainer.textContent = awardedInternships.size;
    }
    // Suitable counts (total available)
    const suitableScholarships = await db.collection('scholarships')
      .where('isActive', '==', true)
      .get();
    const suitableSchContainer = document.getElementById('suitableScholarships');
    if (suitableSchContainer) {
      suitableSchContainer.textContent = suitableScholarships.size;
    }
    const suitableInternships = await db.collection('internships')
      .where('isActive', '==', true)
      .get();
    const suitableIntContainer = document.getElementById('suitableInternships');
    if (suitableIntContainer) {
      suitableIntContainer.textContent = suitableInternships.size;
    }
  } catch (error) {
    console.error('Error loading profile applications:', error);
  }
}
// Preview profile photo
function previewPhoto(event) {
  const file = event.target.files[0];
  if (file) {
    const reader = new FileReader();
    reader.onload = (e) => {
      const photoDisplay = document.getElementById('profilePhotoDisplay');
      if (photoDisplay) photoDisplay.src = e.target.result;
    };
    reader.readAsDataURL(file);
  }
}