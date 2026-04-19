const express = require('express');
const router = express.Router();
const {
    updateDetails, getEligible, getRecommendations,
    applyCourse, myApplications, getCollegeDetails,
    getFees, compareColleges, getAllColleges,
    uploadDocuments, getVerificationStatus
} = require('../controllers/studentController');
const { protect, isVerified } = require('../middleware/authMiddleware');
const upload = require('../utils/upload');

router.post('/details', protect, updateDetails);
router.get('/verification-status', protect, getVerificationStatus);
router.post('/upload-documents', protect, upload.fields([
    { name: 'marksheet', maxCount: 1 },
    { name: 'community_certificate', maxCount: 1 }
]), uploadDocuments);

// Strict access endpoints (require verification)
router.get('/eligible', protect, isVerified, getEligible);
router.get('/recommendations', protect, isVerified, getRecommendations);
router.post('/apply', protect, isVerified, applyCourse);
router.get('/applications', protect, myApplications);
router.get('/college/:id', protect, isVerified, getCollegeDetails);
router.get('/fees', protect, isVerified, getFees);
router.post('/compare', protect, isVerified, compareColleges);
router.get('/colleges', protect, isVerified, getAllColleges);

module.exports = router;
