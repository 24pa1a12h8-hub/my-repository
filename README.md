# Student Opportunity Portal
A full-stack web application for students to discover and apply for scholarships and internships. Built with HTML, CSS, JavaScript, Node.js/Express.js, and Firebase.
## Features
- **User Authentication** - Sign up, login, password reset with Firebase Auth
- **Dashboard** - Overview of applications, stats, and recommended opportunities
- **Scholarships** - Browse and apply for scholarships with multi-step application form
- **Internships** - Browse and apply for internships with streamlined application process
- **Application Tracking** - Track application status with progress indicators
- **Profile Management** - Edit profile, upload resume and photo
- **Help Center** - FAQ, contact support, email support
- **Admin Panel** - Add scholarships/internships, manage application statuses
## Tech Stack
- **Frontend:** HTML5, CSS3, JavaScript (Vanilla)
- **Backend:** Node.js with Express.js
- **Database:** Firebase Firestore
- **Authentication:** Firebase Authentication
- **File Storage:** Firebase Storage
## Project Structure
```
student-opportunity-portal/
├── frontend/
│   ├── index.html          # Landing page
│   ├── login.html          # Login page
│   ├── signup.html         # Sign up page
│   ├── dashboard.html      # Main dashboard
│   ├── profile.html        # User profile
│   ├── scholarships.html   # Scholarships listing
│   ├── internships.html    # Internships listing
│   ├── applicationForm.html # Application form (scholarship/internship)
│   ├── reviewPage.html     # Review before submission
│   ├── applications.html   # My applications tracking
│   ├── help.html           # Help center
│   ├── admin.html          # Admin panel
│   ├── css/
│   │   └── style.css       # All styles
│   └── js/
│       ├── firebase.js     # Firebase configuration & helpers
│       ├── auth.js         # Authentication logic
│       ├── dashboard.js    # Dashboard functionality
│       ├── scholarships.js # Scholarships module
│       ├── internships.js  # Internships module
│       ├── applications.js # Applications tracking
│       └── profile.js      # Profile management
├── backend/
│   ├── server.js           # Express server
│   └── routes/
│       ├── auth.js         # Auth API routes
│       ├── applications.js # Applications API routes
│       └── admin.js        # Admin API routes
├── package.json
├── .env.example
└── .gitignore
```
## Setup
### Prerequisites
- Node.js (v16+)
- Firebase project with Firestore, Authentication, and Storage enabled
### Installation
1. Clone the repository
2. Install dependencies:
   ```bash
   npm install
   ```
3. Create a `.env` file based on `.env.example` and add your Firebase credentials
4. Update `frontend/js/firebase.js` with your Firebase project configuration
5. Start the server:
   ```bash
   npm start
   ```
6. Open `http://localhost:3000` in your browser
## Firebase Setup
1. Create a new Firebase project at [Firebase Console](https://console.firebase.google.com)
2. Enable **Authentication** (Email/Password provider)
3. Enable **Cloud Firestore** database
4. Enable **Storage** for file uploads
5. Copy your Firebase config and update `frontend/js/firebase.js`
## Database Schema
### Users Collection
```
users/{userId}
  - fullName: string
  - email: string
  - phone: string
  - educationLevel: string
  - collegeName: string
  - address: string
  - skills: string
  - resumeURL: string
  - profilePhotoURL: string
  - createdAt: timestamp
  - updatedAt: timestamp
```
### Scholarships Collection
```
scholarships/{scholarshipId}
  - name: string
  - provider: string
  - eligibility: string
  - amount: string
  - deadline: date
  - description: string
  - isActive: boolean
  - createdAt: timestamp
```
### Internships Collection
```
internships/{internshipId}
  - company: string
  - role: string
  - duration: string
  - stipend: string
  - location: string
  - description: string
  - isActive: boolean
  - createdAt: timestamp
```
### Scholarship Applications
```
scholarshipApplications/{applicationId}
  - userId: string
  - scholarshipId: string
  - programName: string
  - personalDetails: { fullName, dateOfBirth, gender, phone, email, address }
  - educationDetails: { currentCourse, collegeName, yearOfStudy, previousMarks, cgpa }
  - familyDetails: { fatherName, motherName, occupation, annualIncome, familyMembers }
  - additionalQuestions: { whyNeedScholarship, careerGoals, achievements }
  - documents: { studentPhoto, aadhaarCard, incomeCertificate, marksheet, bonafideCertificate, bankPassbook }
  - status: "Submitted" | "Under Verification" | "Approved" | "Rejected"
  - applicationDate: timestamp
  - lastUpdated: timestamp
```
### Internship Applications
```
internshipApplications/{applicationId}
  - userId: string
  - internshipId: string
  - programName: string
  - basicDetails: { fullName, email, phone }
  - education: { degree, college, skills }
  - internshipQuestions: { whyThisInternship, relevantSkills, portfolioLink }
  - documents: { resume, portfolio }
  - status: "Applied" | "Under Review" | "Interview Scheduled" | "Selected" | "Rejected"
  - applicationDate: timestamp
  - lastUpdated: timestamp
```