const mongoose = require('mongoose');
const dotenv = require('dotenv');
const College = require('./models/College');
const Course = require('./models/Course');
const Fees = require('./models/Fees');

dotenv.config();

mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/ugcourse');

const seedAllFees = async () => {
    try {
        console.log('Clearing old fee records...');
        await Fees.deleteMany({});

        const colleges = await College.find();
        const courses = await Course.find();

        console.log(`Seeding fees for ${colleges.length} colleges...`);

        for (const college of colleges) {
            // Find courses for this college
            const collegeCourses = courses.filter(c => c.collegeId.toString() === college._id.toString());
            
            for (const course of collegeCourses) {
                const tuition = college.management === 'Government' ? 15000 : 50000 + Math.random() * 30000;
                const hostel = 25000 + Math.random() * 10000;
                const exam = 2500;
                const library = 1500;
                const lab = 3000;
                const other = 5000;
                
                const total = tuition + hostel + exam + library + lab + other;

                await Fees.create({
                    feesId: `FEE-${college.collegeId}-${course.courseId.split('-').pop()}`,
                    collegeId: college._id,
                    courseId: course._id,
                    totalFees: Math.round(total),
                    breakdown: {
                        tuition: Math.round(tuition),
                        hostel: Math.round(hostel),
                        exam: exam,
                        library: library,
                        lab: lab,
                        other: other
                    },
                    scholarshipAvailable: college.management === 'Government',
                    scholarshipDetails: college.management === 'Government' ? 'Post-Matric Scholarship, First Graduate Waiver' : 'Merit-based scholarships available'
                });
            }
        }

        console.log('Fees seeded successfully!');
        process.exit();
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
};

seedAllFees();
