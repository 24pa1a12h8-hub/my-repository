const express = require('express');
const router = express.Router();
// Add scholarship
router.post('/scholarships', async (req, res) => {
  try {
    const scholarshipData = req.body;
    if (!scholarshipData.name || !scholarshipData.provider) {
      return res.status(400).json({ error: 'Scholarship name and provider are required' });
    }
    res.json({
      success: true,
      message: 'Scholarship added successfully',
      data: {
        ...scholarshipData,
        createdAt: new Date().toISOString()
      }
    });
  } catch (error) {
    console.error('Add scholarship error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});
// Add internship
router.post('/internships', async (req, res) => {
  try {
    const internshipData = req.body;
    if (!internshipData.company || !internshipData.role) {
      return res.status(400).json({ error: 'Company name and role are required' });
    }
    res.json({
      success: true,
      message: 'Internship added successfully',
      data: {
        ...internshipData,
        createdAt: new Date().toISOString()
      }
    });
  } catch (error) {
    console.error('Add internship error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});
// Update application status (admin)
router.put('/applications/:applicationId', async (req, res) => {
  try {
    const { applicationId } = req.params;
    const { status, type } = req.body;
    if (!status || !type) {
      return res.status(400).json({ error: 'Status and type are required' });
    }
    res.json({
      success: true,
      message: 'Application status updated by admin',
      data: {
        applicationId,
        status,
        type,
        updatedAt: new Date().toISOString()
      }
    });
  } catch (error) {
    console.error('Admin update error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});
module.exports = router;