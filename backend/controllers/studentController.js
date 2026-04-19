const Student = require('../models/Student');
const Course = require('../models/Course');
const College = require('../models/College');
const Application = require('../models/Application');
const Fees = require('../models/Fees');
const Seat = require('../models/Seat');
const { sendRecommendationEmail, sendDocumentSubmittedEmail, sendApplicationEmail } = require('../utils/sendEmail');

// ──────────────────────────────────────────────────────────────
// Helper: pick the correct cutoff field based on community
// ──────────────────────────────────────────────────────────────
const communityCutoffField = (community) => {
    const map = {
        'OC': 'cutoffMarks',
        'BC': 'cutoffBC',
        'MBC': 'cutoffMBC',
        'SC': 'cutoffSC',
        'ST': 'cutoffST',
    };
    return map[community] || 'cutoffMarks';
};

// @desc    Update student profile details
// @route   POST /api/student/details
const updateDetails = async (req, res, next) => {
    try {
        const { marks, cutoff, community, preferredCourses, preferredLocation, preferredManagement } = req.body;
        const student = await Student.findById(req.user._id);
        if (!student) { res.status(404); return next(new Error('Student not found')); }

        student.marks = marks !== undefined ? marks : student.marks;
        student.cutoff = cutoff !== undefined ? cutoff : student.cutoff;
        student.community = community || student.community;
        if (preferredCourses) student.preferredCourses = preferredCourses;
        student.preferredLocation = preferredLocation || student.preferredLocation;
        if (preferredManagement) student.preferredManagement = preferredManagement;
        student.profileComplete = true;

        const updated = await student.save();
        res.json(updated);
    } catch (error) { next(error); }
};

// @desc    Get eligible colleges & courses (community-aware)
// @route   GET /api/student/eligible
const getEligible = async (req, res, next) => {
    try {
        const student = await Student.findById(req.user._id);
        if (!student.profileComplete) {
            res.status(400); return next(new Error('Please complete your profile first'));
        }

        const cutoffField = communityCutoffField(student.community);
        // Build dynamic filter: student cutoff >= course's community cutoff
        const filter = { [cutoffField]: { $lte: student.cutoff } };

        const eligibleCourses = await Course.find(filter)
            .populate('collegeId')
            .sort({ [cutoffField]: -1 })
            .limit(100);

        res.json(eligibleCourses);
    } catch (error) { next(error); }
};

// @desc    Get SMART recommendations based on student profile
// @route   GET /api/student/recommendations
const getRecommendations = async (req, res, next) => {
    try {
        const student = await Student.findById(req.user._id);
        if (!student.profileComplete) {
            res.status(400); return next(new Error('Please complete your profile first'));
        }

        const cutoffField = communityCutoffField(student.community);

        // Fetch all courses where community cutoff <= student's cutoff AND college is verified
        const courses = await Course.find({ [cutoffField]: { $lte: student.cutoff } })
            .populate({
                path: 'collegeId',
                match: { verification_status: 'verified', affiliatedTo: 'Anna University' }
            });
            
        // Filter out cases where the college didn't match the populate filter
        const validCourses = courses.filter(c => c.collegeId !== null);

        // ── SMART SCORING ENGINE ──────────────────────────────────
        let scoredCourses = validCourses.map(course => {
            const college = course.collegeId;
            if (!college) return null;

            let score = 0;
            let scoreBreakdown = {};

            // 1. Cutoff gap bonus (tighter = better fit)
            const communityCourseCutoff = course[cutoffField] || course.cutoffMarks;
            const gap = student.cutoff - communityCourseCutoff;
            const cutoffBonus = gap <= 3 ? 30 : gap <= 6 ? 25 : gap <= 10 ? 20 : gap <= 15 ? 15 : gap <= 20 ? 10 : 5;
            score += cutoffBonus;
            scoreBreakdown.cutoffMatch = cutoffBonus;

            // 2. College rank score (0-100 normalized to 0-25)
            const rankBonus = Math.round((college.rankScore || 0) * 0.25);
            score += rankBonus;
            scoreBreakdown.collegeRank = rankBonus;

            // 3. Preferred course match — preferredCourses is now an array of department name strings
            const courseBonus = (student.preferredCourses?.length > 0 &&
                student.preferredCourses.some(pref =>
                    course.courseName?.toLowerCase().includes(pref.toLowerCase())
                )) ? 20 : 0;
            score += courseBonus;
            scoreBreakdown.courseMatch = courseBonus;

            // 4. Preferred location match
            const locationBonus = (student.preferredLocation &&
                (college.location?.toLowerCase().includes(student.preferredLocation.toLowerCase()) ||
                 college.district?.toLowerCase().includes(student.preferredLocation.toLowerCase())))
                ? 15 : 0;
            score += locationBonus;
            scoreBreakdown.locationMatch = locationBonus;

            // 5. Management preference bonus
            const mgmtBonus = (student.preferredManagement && college.management === student.preferredManagement) ? 10 : 0;
            score += mgmtBonus;
            scoreBreakdown.managementMatch = mgmtBonus;

            // 6. NAAC Grade bonus
            const naacMap = { 'A++': 8, 'A+': 6, 'A': 5, 'B++': 3, 'B+': 2, 'B': 1 };
            const naacBonus = naacMap[college.naacGrade] || 0;
            score += naacBonus;
            scoreBreakdown.naacGrade = naacBonus;

            // 7. Placement rate bonus (0-5 scale)
            const placementBonus = Math.round((college.placementRate || 0) / 20);
            score += placementBonus;
            scoreBreakdown.placement = placementBonus;

            // 8. NBA accreditation
            const nbaBonus = college.nbaAccredited ? 4 : 0;
            score += nbaBonus;
            scoreBreakdown.nba = nbaBonus;

            // Match percent (max possible score ~117)
            const matchPercent = Math.min(100, Math.round((score / 117) * 100));

            // Risk category
            let riskLevel = gap <= 3 ? 'Reach' : gap <= 8 ? 'On-track' : 'Safe';

            return {
                course: {
                    _id: course._id,
                    courseName: course.courseName,
                    cutoffMarks: course.cutoffMarks,
                    cutoffCommunity: communityCourseCutoff,
                    intakeCapacity: course.intakeCapacity,
                    collegeId: {
                        _id: college._id,
                        collegeName: college.collegeName,
                        shortName: college.shortName,
                        location: college.location,
                        district: college.district,
                        management: college.management,
                        naacGrade: college.naacGrade,
                        rankScore: college.rankScore,
                        placementRate: college.placementRate,
                        annualFees: college.annualFees,
                        hostelAvailable: college.hostelAvailable,
                        nbaAccredited: college.nbaAccredited,
                        establishedYear: college.establishedYear,
                        website: college.website,
                        description: college.description,
                        facilities: college.facilities,
                    }
                },
                score,
                matchPercent,
                gap,
                riskLevel,
                scoreBreakdown,
                community: student.community
            };
        }).filter(Boolean);

        // Sort: by score desc. Among equal scores, prefer lower gap (more challenging)
        scoredCourses.sort((a, b) => {
            if (b.score !== a.score) return b.score - a.score;
            return a.gap - b.gap;
        });

        // Deduplicate: prefer the best course per college
        const seenColleges = new Set();
        const deduped = [];
        for (const item of scoredCourses) {
            const cid = item.course.collegeId?._id?.toString();
            if (cid && !seenColleges.has(cid)) {
                seenColleges.add(cid);
                deduped.push(item);
            }
            if (deduped.length >= 60) break;
        }

        // Send recommendation email asynchronously (don't block response)
        if (deduped.length > 0) {
            sendRecommendationEmail(student.name, student.email, deduped);
        }

        res.json(deduped);
    } catch (error) { next(error); }
};

// @desc    Apply to a course
// @route   POST /api/student/apply
const applyCourse = async (req, res, next) => {
    try {
        const { courseId, collegeId } = req.body;
        const existing = await Application.findOne({ studentId: req.user._id, courseId });
        if (existing) { res.status(400); return next(new Error('Already applied to this course')); }

        const seat = await Seat.findOne({ courseId });
        if (seat && seat.availableSeats <= 0) {
            res.status(400); return next(new Error('No seats available for this course'));
        }

        const application = await Application.create({
            applicationId: `APP-${Date.now()}`,
            studentId: req.user._id,
            courseId,
            collegeId
        });

        // Send application confirmation email
        const student = await Student.findById(req.user._id);
        const course = await Course.findById(courseId);
        const college = await College.findById(collegeId);
        if (student && course && college) {
            sendApplicationEmail(
                student.name,
                student.email,
                college.collegeName,
                course.courseName,
                application.applicationId
            );
        }

        res.status(201).json(application);
    } catch (error) { next(error); }
};

// @desc    Get my applications
// @route   GET /api/student/applications
const myApplications = async (req, res, next) => {
    try {
        const apps = await Application.find({ studentId: req.user._id })
            .populate('courseId', 'courseName cutoffMarks intakeCapacity')
            .populate('collegeId', 'collegeName location management type naacGrade rankScore')
            .sort({ createdAt: -1 });
        res.json(apps);
    } catch (error) { next(error); }
};

// @desc    Get college details
// @route   GET /api/student/college/:id
const getCollegeDetails = async (req, res, next) => {
    try {
        const college = await College.findById(req.params.id);
        if (!college) { res.status(404); return next(new Error('College not found')); }
        const courses = await Course.find({ collegeId: req.params.id });
        const seat = await Seat.find({ courseId: { $in: courses.map(c => c._id) } });
        const fees = await Fees.findOne({ collegeId: req.params.id });
        res.json({ college, courses, seat, fees });
    } catch (error) { next(error); }
};

// @desc    Get fees for a course/college
// @route   GET /api/student/fees
const getFees = async (req, res, next) => {
    try {
        const { collegeId, courseId } = req.query;
        const filter = {};
        if (collegeId) filter.collegeId = collegeId;
        if (courseId) filter.courseId = courseId;
        const fees = await Fees.find(filter)
            .populate('collegeId', 'collegeName')
            .populate('courseId', 'courseName');
        res.json(fees);
    } catch (error) { next(error); }
};

// @desc    Compare selected colleges
// @route   POST /api/student/compare
const compareColleges = async (req, res, next) => {
    try {
        const { collegeIds } = req.body;
        if (!collegeIds || collegeIds.length < 2) {
            res.status(400); return next(new Error('Provide at least 2 college IDs to compare'));
        }
        const colleges = await College.find({ _id: { $in: collegeIds } });
        const data = await Promise.all(colleges.map(async (college) => {
            const courses = await Course.find({ collegeId: college._id });
            const fees = await Fees.findOne({ collegeId: college._id });
            const totalApps = await Application.countDocuments({ collegeId: college._id });
            return { college, courses, fees, totalApps };
        }));
        res.json(data);
    } catch (error) { next(error); }
};

// @desc    Get all colleges (with filters)
// @route   GET /api/student/colleges
const getAllColleges = async (req, res, next) => {
    try {
        const { district, management, naacGrade, search } = req.query;
        const filter = { 
            verification_status: 'verified',
            affiliatedTo: 'Anna University' 
        };
        if (district) filter.district = new RegExp(district, 'i');
        if (management) filter.management = management;
        if (naacGrade) filter.naacGrade = naacGrade;
        if (search) filter.collegeName = new RegExp(search, 'i');
        const colleges = await College.find(filter).sort({ rankScore: -1 });
        res.json(colleges);
    } catch (error) { next(error); }
};

// @desc    Upload student documents
// @route   POST /api/student/upload-documents
const uploadDocuments = async (req, res, next) => {
    try {
        const student = await Student.findById(req.user._id);
        if (!student) { res.status(404); return next(new Error('Student not found')); }

        if (req.files) {
            if (req.files.marksheet) {
                student.marksheet_url = `/uploads/${req.files.marksheet[0].filename}`;
            }
            if (req.files.community_certificate) {
                student.community_certificate_url = `/uploads/${req.files.community_certificate[0].filename}`;
            }
            
            student.verification_status = 'pending_verification';
            await student.save();

            // Send document submission notification email
            sendDocumentSubmittedEmail(student.name, student.email);

            res.json({ message: 'Documents uploaded successfully', student });
        } else {
            res.status(400); return next(new Error('No files uploaded'));
        }
    } catch (error) { next(error); }
};

// @desc    Get verification status
// @route   GET /api/student/verification-status
const getVerificationStatus = async (req, res, next) => {
    try {
        const student = await Student.findById(req.user._id).select('-password');
        res.json(student);
    } catch (error) { next(error); }
};

module.exports = {
    updateDetails,
    getEligible,
    getRecommendations,
    applyCourse,
    myApplications,
    getCollegeDetails,
    getFees,
    compareColleges,
    getAllColleges,
    uploadDocuments,    // New
    getVerificationStatus // New
};
