const express = require('express');
const router = express.Router();
const { registerStudent, loginUser, getProfile } = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');

router.post('/register', registerStudent);
router.post('/login', loginUser);
router.get('/profile', protect, getProfile);

module.exports = router;
