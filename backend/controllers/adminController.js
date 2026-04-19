const Course = require('../models/Course');
const College = require('../models/College');
const Fees = require('../models/Fees');
const Application = require('../models/Application');
const Seat = require('../models/Seat');
const Student = require('../models/Student');
const { sendVerificationApprovedEmail, sendVerificationRejectedEmail } = require('../utils/sendEmail');

// ─── COLLEGES ────────────────────────────────────────────────

// GET /api/admin/colleges  (also used by College Admission Team)
const getColleges = async (req, res, next) => {
    try {
        const { district, management, search } = req.query;
        const filter = {};
        if (district) filter.district = new RegExp(district, 'i');
        if (management) filter.management = management;
        if (search) filter.collegeName = new RegExp(search, 'i');
        const colleges = await College.find(filter).sort({ rankScore: -1, collegeName: 1 });
        res.json(colleges);
    } catch (err) { next(err); }
};

// POST /api/admin/college
const addCollege = async (req, res, next) => {
    try {
        const college = await College.create(req.body);
        res.status(201).json(college);
    } catch (err) { next(err); }
};

// PUT /api/admin/college/:id   — "Update College Information"
const updateCollege = async (req, res, next) => {
    try {
        const college = await College.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
        if (!college) { res.status(404); return next(new Error('College not found')); }
        res.json(college);
    } catch (err) { next(err); }
};

// DELETE /api/admin/college/:id
const deleteCollege = async (req, res, next) => {
    try {
        await College.findByIdAndDelete(req.params.id);
        res.json({ message: 'College deleted' });
    } catch (err) { next(err); }
};

// PUT /api/admin/college/:id/approve  — Admin approves college certificates
const approveCollege = async (req, res, next) => {
    try {
        const college = await College.findByIdAndUpdate(
            req.params.id,
            { verification_status: 'verified', approvedBy: req.user._id, approvedAt: new Date() },
            { new: true }
        );
        if (!college) { res.status(404); return next(new Error('College not found')); }
        res.json({ message: 'College verified successfully', college });
    } catch (err) { next(err); }
};

// PUT /api/admin/college/:id/reject  — Admin rejects college certificates
const rejectCollege = async (req, res, next) => {
    try {
        const { reason } = req.body;
        const college = await College.findByIdAndUpdate(
            req.params.id,
            { verification_status: 'rejected', rejection_reason: reason || 'Information mismatched' },
            { new: true }
        );
        if (!college) { res.status(404); return next(new Error('College not found')); }
        res.json({ message: 'College verification rejected', college });
    } catch (err) { next(err); }
};

// POST /api/admin/college/upload-certificates — College upload certificates
const uploadCollegeCertificates = async (req, res, next) => {
    try {
        const { id } = req.params;
        const college = await College.findById(id);
        if (!college) { res.status(404); return next(new Error('College not found')); }

        if (req.files) {
            if (req.files.affiliation) college.affiliation_certificate_url = `/uploads/${req.files.affiliation[0].filename}`;
            if (req.files.naac) college.naac_certificate_url = `/uploads/${req.files.naac[0].filename}`;
            if (req.files.nba) college.nba_certificate_url = `/uploads/${req.files.nba[0].filename}`;
            
            college.verification_status = 'pending';
            await college.save();
            res.json({ message: 'Certificates uploaded. Pending verification.', college });
        } else {
            res.status(400); return next(new Error('No files uploaded'));
        }
    } catch (err) { next(err); }
};

// ─── COURSES ─────────────────────────────────────────────────

const getCourses = async (req, res, next) => {
    try {
        const { collegeId } = req.query;
        const filter = collegeId ? { collegeId } : {};
        const courses = await Course.find(filter).populate('collegeId', 'collegeName location district').sort({ courseName: 1 });
        res.json(courses);
    } catch (err) { next(err); }
};

const addCourse = async (req, res, next) => {
    try {
        const course = await Course.create(req.body);
        await Seat.create({ courseId: course._id, totalSeats: course.intakeCapacity, availableSeats: course.intakeCapacity });
        res.status(201).json(course);
    } catch (err) { next(err); }
};

const updateCourse = async (req, res, next) => {
    try {
        const course = await Course.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
        res.json(course);
    } catch (err) { next(err); }
};

const deleteCourse = async (req, res, next) => {
    try {
        await Course.findByIdAndDelete(req.params.id);
        await Seat.findOneAndDelete({ courseId: req.params.id });
        res.json({ message: 'Course deleted' });
    } catch (err) { next(err); }
};

// PUT /api/admin/cutoff/:id  — "Manage Cut-off and Fees"
const updateCutoff = async (req, res, next) => {
    try {
        const { cutoffMarks, cutoffBC, cutoffMBC, cutoffSC, cutoffST } = req.body;
        const update = {};
        if (cutoffMarks !== undefined) update.cutoffMarks = cutoffMarks;
        if (cutoffBC !== undefined) update.cutoffBC = cutoffBC;
        if (cutoffMBC !== undefined) update.cutoffMBC = cutoffMBC;
        if (cutoffSC !== undefined) update.cutoffSC = cutoffSC;
        if (cutoffST !== undefined) update.cutoffST = cutoffST;
        const course = await Course.findByIdAndUpdate(req.params.id, update, { new: true });
        res.json(course);
    } catch (err) { next(err); }
};

// ─── FEES ────────────────────────────────────────────────────

const getFees = async (req, res, next) => {
    try {
        const fees = await Fees.find()
            .populate('courseId', 'courseName')
            .populate('collegeId', 'collegeName location');
        res.json(fees);
    } catch (err) { next(err); }
};

const addFees = async (req, res, next) => {
    try {
        const fees = await Fees.create(req.body);
        res.status(201).json(fees);
    } catch (err) { next(err); }
};

const updateFees = async (req, res, next) => {
    try {
        const fees = await Fees.findByIdAndUpdate(req.params.id, req.body, { new: true });
        res.json(fees);
    } catch (err) { next(err); }
};

const deleteFees = async (req, res, next) => {
    try {
        await Fees.findByIdAndDelete(req.params.id);
        res.json({ message: 'Fees record deleted' });
    } catch (err) { next(err); }
};

// ─── SEATS ───────────────────────────────────────────────────

const getSeats = async (req, res, next) => {
    try {
        const seats = await Seat.find().populate({
            path: 'courseId',
            populate: { path: 'collegeId', select: 'collegeName district management' },
            select: 'courseName intakeCapacity'
        });
        res.json(seats);
    } catch (err) { next(err); }
};

const updateSeat = async (req, res, next) => {
    try {
        const seat = await Seat.findByIdAndUpdate(req.params.id, req.body, { new: true });
        res.json(seat);
    } catch (err) { next(err); }
};

// ─── APPLICATIONS  ───────────────────────────────────────────

// GET /api/admin/applications  — view + filter
const getApplications = async (req, res, next) => {
    try {
        const { status, collegeId } = req.query;
        const filter = {};
        if (status) filter.status = status;
        if (collegeId) filter.collegeId = collegeId;

        const apps = await Application.find(filter)
            .populate('studentId', 'name email community cutoff marks studentId')
            .populate('courseId', 'courseName cutoffMarks')
            .populate('collegeId', 'collegeName location district management')
            .sort({ createdAt: -1 });
        res.json(apps);
    } catch (err) { next(err); }
};

// PUT /api/admin/application/:id/status  — "Approve Student Data"
const updateApplicationStatus = async (req, res, next) => {
    try {
        const { status, remarks } = req.body;
        const app = await Application.findById(req.params.id);
        if (!app) { res.status(404); return next(new Error('Application not found')); }

        app.status = status;
        if (remarks) app.remarks = remarks;
        await app.save();

        if (status === 'approved') {
            const seat = await Seat.findOne({ courseId: app.courseId });
            if (seat && seat.availableSeats > 0) {
                seat.availableSeats -= 1;
                await seat.save();
            }
        }
        res.json(app);
    } catch (err) { next(err); }
};

// ─── STUDENTS  ───────────────────────────────────────────────

// GET /api/admin/students  — "Approve Student Data" view
const getStudents = async (req, res, next) => {
    try {
        const { profileComplete, community } = req.query;
        const filter = {};
        if (profileComplete !== undefined) filter.profileComplete = profileComplete === 'true';
        if (community) filter.community = community;
        const students = await Student.find(filter)
            .select('-password')
            .sort({ createdAt: -1 });
        res.json(students);
    } catch (err) { next(err); }
};

// PUT /api/admin/student/:id/approve  — Admin approves student docs
const approveStudent = async (req, res, next) => {
    try {
        const student = await Student.findByIdAndUpdate(
            req.params.id,
            { verification_status: 'verified', rejection_reason: '' },
            { new: true }
        ).select('-password');
        if (!student) { res.status(404); return next(new Error('Student not found')); }

        // Send approval email to the student
        sendVerificationApprovedEmail(student.name, student.email);

        res.json({ message: 'Student verified successfully', student });
    } catch (err) { next(err); }
};

// PUT /api/admin/student/:id/reject  — Admin rejects student docs
const rejectStudent = async (req, res, next) => {
    try {
        const { reason } = req.body;
        const student = await Student.findByIdAndUpdate(
            req.params.id,
            { verification_status: 'rejected', rejection_reason: reason || 'Documents mismatch' },
            { new: true }
        ).select('-password');
        if (!student) { res.status(404); return next(new Error('Student not found')); }

        // Send rejection email to the student with reason
        sendVerificationRejectedEmail(student.name, student.email, reason || 'Documents mismatch');

        res.json({ message: 'Student verification rejected', student });
    } catch (err) { next(err); }
};

// ─── REPORTS ─────────────────────────────────────────────────

const getReports = async (req, res, next) => {
    try {
        const [totalApplications, approvedAdmissions, pendingApplications, rejectedApplications,
            totalStudents, totalColleges, totalCourses, pendingStudentVerifications] = await Promise.all([
            Application.countDocuments(),
            Application.countDocuments({ status: 'approved' }),
            Application.countDocuments({ status: 'pending' }),
            Application.countDocuments({ status: 'rejected' }),
            Student.countDocuments(),
            College.countDocuments(),
            Course.countDocuments(),
            Student.countDocuments({ verification_status: 'pending' })
        ]);

        const appsByCollege = await Application.aggregate([
            { $group: { _id: '$collegeId', count: { $sum: 1 } } },
            { $lookup: { from: 'colleges', localField: '_id', foreignField: '_id', as: 'college' } },
            { $unwind: '$college' },
            { $project: { collegeName: '$college.collegeName', count: 1 } },
            { $sort: { count: -1 } },
            { $limit: 10 }
        ]);

        const collegesByDistrict = await College.aggregate([
            { $group: { _id: '$district', count: { $sum: 1 } } },
            { $sort: { count: -1 } },
            { $limit: 10 }
        ]);

        const managementBreakdown = await College.aggregate([
            { $group: { _id: '$management', count: { $sum: 1 } } },
            { $project: { name: '$_id', value: '$count', _id: 0 } }
        ]);

        const avgFeeByManagement = await Fees.aggregate([
            { $lookup: { from: 'colleges', localField: 'collegeId', foreignField: '_id', as: 'college' } },
            { $unwind: '$college' },
            { $group: { _id: '$college.management', avgFee: { $avg: '$totalFees' } } },
            { $project: { name: '$_id', value: { $round: ['$avgFee', 0] }, _id: 0 } }
        ]);

        const statusBreakdown = [
            { name: 'Pending', value: pendingApplications, color: '#f59e0b' },
            { name: 'Approved', value: approvedAdmissions, color: '#10b981' },
            { name: 'Rejected', value: rejectedApplications, color: '#ef4444' }
        ];

        res.json({
            totalApplications, approvedAdmissions, pendingApplications, rejectedApplications,
            totalStudents, totalColleges, totalCourses, pendingStudentVerifications,
            appsByCollege, collegesByDistrict, statusBreakdown,
            managementBreakdown, avgFeeByManagement
        });
    } catch (err) { next(err); }
};

module.exports = {
    getColleges, addCollege, updateCollege, deleteCollege, approveCollege, rejectCollege, uploadCollegeCertificates,
    getCourses, addCourse, updateCourse, deleteCourse, updateCutoff,
    getFees, addFees, updateFees, deleteFees,
    getSeats, updateSeat,
    getApplications, updateApplicationStatus,
    getStudents, approveStudent, rejectStudent,
    getReports,
};
