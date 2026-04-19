const Student = require('../models/Student');
const Admin = require('../models/Admin');
const generateToken = require('../utils/generateToken');
const { sendWelcomeEmail, sendLoginNotification } = require('../utils/sendEmail');

// @desc    Register a new student
// @route   POST /api/auth/register
// @access  Public
const registerStudent = async (req, res, next) => {
    try {
        const { studentId, name, email, password } = req.body;

        const studentExists = await Student.findOne({ email });
        if (studentExists) {
            res.status(400);
            return next(new Error('Student already exists'));
        }

        const student = await Student.create({
            studentId,
            name,
            email,
            password
        });

        if (student) {
            // Send welcome email asynchronously (don't block response)
            sendWelcomeEmail(student.name, student.email);

            res.status(201).json({
                _id: student._id,
                studentId: student.studentId,
                name: student.name,
                email: student.email,
                role: 'student',
                token: generateToken(student._id, 'student')
            });
        } else {
            res.status(400);
            return next(new Error('Invalid student data'));
        }
    } catch (error) {
        next(error);
    }
};

// @desc    Auth user & get token (supports student and admin)
// @route   POST /api/auth/login
// @access  Public
const loginUser = async (req, res, next) => {
    try {
        const { email, password, role } = req.body; // role can be passed to choose logic, or we guess

        let user;
        let finalRole = role || 'student';

        if (finalRole === 'admin') {
            user = await Admin.findOne({ email });
        } else {
            user = await Student.findOne({ email });
            finalRole = 'student';
        }

        if (user && (await user.matchPassword(password))) {
            const tokenRole = finalRole === 'admin' ? user.role : 'student';

            // Send login notification email asynchronously
            sendLoginNotification(user.name, user.email);

            res.json({
                _id: user._id,
                id: finalRole === 'admin'? user.adminId : user.studentId,
                name: user.name,
                email: user.email,
                role: tokenRole,
                token: generateToken(user._id, tokenRole)
            });
        } else {
            res.status(401);
            return next(new Error('Invalid email or password'));
        }
    } catch (error) {
        next(error);
    }
};

// @desc    Get user profile
// @route   GET /api/auth/profile
// @access  Private
const getProfile = async (req, res, next) => {
    try {
        const student = await Student.findById(req.user._id).select('-password');
        if (student) {
            res.json(student);
        } else {
            const admin = await Admin.findById(req.user._id).select('-password');
            if (admin) res.json(admin);
            else { res.status(404); next(new Error('User not found')); }
        }
    } catch (error) { next(error); }
};

module.exports = {
    registerStudent,
    loginUser,
    getProfile
};
