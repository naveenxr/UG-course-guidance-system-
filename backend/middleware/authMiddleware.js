const jwt = require('jsonwebtoken');
const Student = require('../models/Student');
const Admin = require('../models/Admin');

const protect = async (req, res, next) => {
    let token;

    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
        try {
            token = req.headers.authorization.split(' ')[1];
            const decoded = jwt.verify(token, process.env.JWT_SECRET);

            if (decoded.role === 'student') {
                req.user = await Student.findById(decoded.id).select('-password');
                req.role = 'student';
            } else {
                req.user = await Admin.findById(decoded.id).select('-password');
                req.role = decoded.role;
            }

            return next(); // ← return to prevent fallthrough to the !token block
        } catch (error) {
            console.error('Token verification failed:', error.message);
            res.status(401);
            return next(new Error('Not authorized, token failed'));
        }
    }

    // No token present
    res.status(401);
    return next(new Error('Not authorized, no token'));
};

const adminOnly = (req, res, next) => {
    if (req.user && ['system_admin', 'admission_team'].includes(req.role)) {
        return next();
    }
    res.status(403);
    return next(new Error('Not authorized as an admin'));
};

const systemAdminOnly = (req, res, next) => {
    if (req.user && req.role === 'system_admin') {
        return next();
    }
    res.status(403);
    return next(new Error('System admin access required'));
};

const isVerified = (req, res, next) => {
    if (req.role === 'student') {
        if (req.user && req.user.verification_status === 'verified') {
            return next();
        }
        res.status(403);
        return next(new Error('Access Denied: Your profile is not yet verified by an administrator. Please upload your documents and wait for approval.'));
    }
    // Admins are always "verified" for accessing student/college data
    next();
};

module.exports = { protect, adminOnly, systemAdminOnly, isVerified };
