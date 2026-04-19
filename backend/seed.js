const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Admin = require('./models/Admin');
const College = require('./models/College');
const Course = require('./models/Course');
const Seat = require('./models/Seat');

dotenv.config();

mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/ugcourse', {
    useNewUrlParser: true,
    useUnifiedTopology: true,
});

const importData = async () => {
    try {
        await Admin.deleteMany();
        await College.deleteMany();
        await Course.deleteMany();
        await Seat.deleteMany();

        // Create Admin
        const admin = await Admin.create({
            adminId: 'A001',
            name: 'System Admin',
            email: 'admin@system.com',
            password: 'password',
            role: 'system_admin'
        });

        // Create Colleges
        const colleges = await College.insertMany([
            { collegeId: 'C001', collegeName: 'Anna University, CEG', location: 'Chennai', management: 'Government', rankScore: 100 },
            { collegeId: 'C002', collegeName: 'PSG College of Technology', location: 'Coimbatore', management: 'Private', rankScore: 90 },
            { collegeId: 'C003', collegeName: 'Madras Institute of Technology', location: 'Chennai', management: 'Government', rankScore: 95 }
        ]);

        // Create Courses
        const courses = await Course.insertMany([
            { courseId: 'CS01', courseName: 'Computer Science and Engineering', collegeId: colleges[0]._id, cutoffMarks: 198, intakeCapacity: 120 },
            { courseId: 'ECE01', courseName: 'Electronics and Communication', collegeId: colleges[0]._id, cutoffMarks: 196, intakeCapacity: 100 },
            { courseId: 'CS02', courseName: 'Computer Science and Engineering', collegeId: colleges[1]._id, cutoffMarks: 195, intakeCapacity: 120 },
            { courseId: 'CS03', courseName: 'Computer Science and Engineering', collegeId: colleges[2]._id, cutoffMarks: 197, intakeCapacity: 60 }
        ]);

        // Create seats
        await Seat.insertMany(courses.map(c => ({
            courseId: c._id,
            totalSeats: c.intakeCapacity,
            availableSeats: c.intakeCapacity
        })));

        console.log('Data Imported successfully');
        process.exit();
    } catch (error) {
        console.error(`${error}`);
        process.exit(1);
    }
};

importData();
