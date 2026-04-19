const mongoose = require('mongoose');
const dotenv = require('dotenv');
const College = require('./models/College');
const Course = require('./models/Course');
const Seat = require('./models/Seat');

dotenv.config();

mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/ugcourse');

const uceCampuses = [
    { name: 'University College of Engineering, BIT Campus', code: '0004', loc: 'Tiruchirappalli', dist: 'Tiruchirappalli' },
    { name: 'University College of Engineering, Villupuram', code: '1013', loc: 'Villupuram', dist: 'Villupuram' },
    { name: 'University College of Engineering, Kancheepuram', code: '1014', loc: 'Kancheepuram', dist: 'Kancheepuram' },
    { name: 'University College of Engineering, Arni', code: '1015', loc: 'Arni', dist: 'Tiruvannamalai' },
    { name: 'University College of Engineering, Tindivanam', code: '1016', loc: 'Tindivanam', dist: 'Villupuram' },
    { name: 'University College of Engineering, Ariyalur', code: '3011', loc: 'Ariyalur', dist: 'Ariyalur' },
    { name: 'University College of Engineering, Panruti', code: '1017', loc: 'Panruti', dist: 'Cuddalore' },
    { name: 'University College of Engineering, Pattukkottai', code: '3012', loc: 'Pattukkottai', dist: 'Thanjavur' },
    { name: 'University College of Engineering, Ramanathapuram', code: '5012', loc: 'Ramanathapuram', dist: 'Ramanathapuram' },
    { name: 'University College of Engineering, Nagercoil', code: '9011', loc: 'Nagercoil', dist: 'Kanyakumari' },
    { name: 'University College of Engineering, Dindigul', code: '5013', loc: 'Dindigul', dist: 'Dindigul' },
    { name: 'University College of Engineering, Thoothukudi', code: '9012', loc: 'Thoothukudi', dist: 'Thoothukudi' }
];

const courses = [
    { id: 'CSE', name: 'Computer Science and Engineering' },
    { id: 'ECE', name: 'Electronics and Communication Engineering' },
    { id: 'EEE', name: 'Electrical and Electronics Engineering' },
    { id: 'IT', name: 'Information Technology' },
    { id: 'MECH', name: 'Mechanical Engineering' }
];

const seedUCE = async () => {
    try {
        console.log('Seeding UCE Campuses...');
        
        for (const u of uceCampuses) {
            // Create College
            const college = await College.create({
                collegeId: u.code,
                collegeName: u.name,
                shortName: u.name.split(',').pop().trim(),
                location: u.loc,
                district: u.dist,
                management: 'Government',
                type: 'Engineering',
                rankScore: 85 + Math.random() * 10,
                naacGrade: 'A+',
                affiliatedTo: 'Anna University',
                verification_status: 'verified',
                description: `Premier constituent college of Anna University located in ${u.loc}.`
            });

            // Create Courses
            for (const c of courses) {
                const newCourse = await Course.create({
                    courseId: `${u.code}-${c.id}`,
                    courseName: c.name,
                    collegeId: college._id,
                    cutoffMarks: 175 + Math.random() * 20,
                    cutoffBC: 170 + Math.random() * 20,
                    cutoffMBC: 165 + Math.random() * 20,
                    cutoffSC: 150 + Math.random() * 20,
                    cutoffST: 140 + Math.random() * 20,
                    intakeCapacity: 60
                });

                // Create Seat
                await Seat.create({
                    courseId: newCourse._id,
                    totalSeats: 60,
                    availableSeats: 60
                });
            }
        }

        console.log('UCE Campuses seeded successfully!');
        process.exit();
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
};

seedUCE();
