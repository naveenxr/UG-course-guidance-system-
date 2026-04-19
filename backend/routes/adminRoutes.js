const express = require('express');
const router = express.Router();
const upload = require('../utils/upload');
const {
    getColleges, addCollege, updateCollege, deleteCollege, approveCollege, rejectCollege, uploadCollegeCertificates,
    getCourses, addCourse, updateCourse, deleteCourse, updateCutoff,
    getFees, addFees, updateFees, deleteFees,
    getSeats, updateSeat,
    getApplications, updateApplicationStatus,
    getStudents, approveStudent, rejectStudent,
    getReports
} = require('../controllers/adminController');
const { protect, adminOnly } = require('../middleware/authMiddleware');

router.use(protect, adminOnly);

// Colleges
router.get('/colleges', getColleges);
router.post('/college', addCollege);
router.put('/college/:id', updateCollege);
router.delete('/college/:id', deleteCollege);
router.put('/college/:id/approve', approveCollege);
router.put('/college/:id/reject', rejectCollege);
router.post('/college/:id/upload-certificates', upload.fields([
    { name: 'affiliation', maxCount: 1 },
    { name: 'naac', maxCount: 1 },
    { name: 'nba', maxCount: 1 }
]), uploadCollegeCertificates);

// Courses
router.get('/courses', getCourses);
router.post('/course', addCourse);
router.put('/course/:id', updateCourse);
router.delete('/course/:id', deleteCourse);
router.put('/cutoff/:id', updateCutoff);

// Fees
router.get('/fees', getFees);
router.post('/fees', addFees);
router.put('/fees/:id', updateFees);
router.delete('/fees/:id', deleteFees);

// Seats
router.get('/seats', getSeats);
router.put('/seat/:id', updateSeat);

// Applications
router.get('/applications', getApplications);
router.put('/application/:id/status', updateApplicationStatus);

// Students
router.get('/students', getStudents);
router.put('/student/:id/approve', approveStudent);
router.put('/student/:id/reject', rejectStudent);

// Reports
router.get('/reports', getReports);

module.exports = router;
