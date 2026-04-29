const express = require('express');
const router = express.Router();
// Scholarship applications
router.post('/scholarship', async (req, res) => {
  try {
    const applicationData = req.body;
    if (!applicationData.scholarshipId || !applicationData.userId) {
      return res.status(400).json({ error: 'Scholarship ID and User ID are required' });
    }
    res.json({
      success: true,
      message: 'Scholarship application submitted successfully',
      data: {
        ...applicationData,
        status: 'Submitted',
        applicationDate: new Date().toISOString(),
        lastUpdated: new Date().toISOString()
      }
    });
  } catch (error) {
    console.error('Scholarship application error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});
// Internship applications
router.post('/internship', async (req, res) => {
  try {
    const applicationData = req.body;
    if (!applicationData.internshipId || !applicationData.userId) {
      return res.status(400).json({ error: 'Internship ID and User ID are required' });
    }
    res.json({
      success: true,
      message: 'Internship application submitted successfully',
      data: {
        ...applicationData,
        status: 'Applied',
        applicationDate: new Date().toISOString(),
        lastUpdated: new Date().toISOString()
      }
    });
  } catch (error) {
    console.error('Internship application error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});
// Get user applications
router.get('/user/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    // Applications are fetched from Firebase Firestore on the client side
    res.json({
      success: true,
      message: 'Applications retrieved',
      data: { userId }
    });
  } catch (error) {
    console.error('Get applications error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});
// Update application status
router.put('/:applicationId/status', async (req, res) => {
  try {
    const { applicationId } = req.params;
    const { status } = req.body;
    if (!status) {
      return res.status(400).json({ error: 'Status is required' });
    }
    res.json({
      success: true,
      message: 'Application status updated',
      data: {
        applicationId,
        status,
        lastUpdated: new Date().toISOString()
      }
    });
  } catch (error) {
    console.error('Update status error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});
module.exports = router;