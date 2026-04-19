const mongoose = require('mongoose');
const dotenv = require('dotenv');
const College = require('./models/College');
const Course = require('./models/Course');
const Seat = require('./models/Seat');

dotenv.config();

mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/ugcourse', {
    useNewUrlParser: true,
    useUnifiedTopology: true,
});

// ─── Core Course Definitions ────────────────────────────────
const coreCourseDefs = [
  { courseId: 'CSE', courseName: 'Computer Science and Engineering', intake: 120 },
  { courseId: 'ECE', courseName: 'Electronics and Communication Engineering', intake: 60 },
  { courseId: 'EEE', courseName: 'Electrical and Electronics Engineering', intake: 60 },
  { courseId: 'MECH', courseName: 'Mechanical Engineering', intake: 60 },
  { courseId: 'IT', courseName: 'Information Technology', intake: 60 },
  { courseId: 'AIDS', courseName: 'Artificial Intelligence and Data Science', intake: 60 },
  { courseId: 'AIML', courseName: 'Artificial Intelligence and Machine Learning', intake: 60 },
  { courseId: 'CIVIL', courseName: 'Civil Engineering', intake: 60 }
];

// District Master List (all districts of TN)
const districts = [
  "Chennai", "Coimbatore", "Madurai", "Tiruchirappalli", "Salem", "Tirunelveli", "Erode", "Vellore", "Thanjavur", "Namakkal", 
  "Dindigul", "Nagercoil", "Kancheepuram", "Tiruvallur", "Cuddalore", "Virudhunagar", "Tuticorin", "Karur", "Nagapattinam", "Sivaganga", 
  "Krishnagiri", "Dharmapuri", "Ramnathapuram", "Pudukkottai", "Theni", "Tiruvannamalai", "Tiruppur", "The Nilgiris", "Villupuram", "Ariyalur", 
  "Perambalur", "Tiruvarur", "Nagapattinam", "Ranipet", "Tenkasi", "Tirupattur", "Kallakurichi", "Chengalpattu"
];

const prefixes = ["Sri", "St.", "Siva", "Vel", "Karpagam", "Vigneshwara", "Indira", "Arunachala", "Meenakshi", "Ganesh", "Subramanya", "Nandha", "Mahendra", "Jayam", "Pavai", "Excel", "Gnanamani", "Sona", "Adhiyaman", "Madan", "Bharath", "Loyola", "Christ", "Royal", "Global", "Universal", "Heritage", "Zenith", "Apex", "Ideal", "Bright", "Wisdom"];
const middle = ["Krishna", "Venkateswara", "Ramakrishna", "Murugan", "Subramanian", "Pandian", "Cholan", "Pallava", "Cheran", "King", "Prince", "Queen", "Empower", "Global", "International", "Regional", "Academy of", "Institute of", "School of"];
const types = ["College of Engineering", "Institute of Technology", "College of Engineering and Technology", "School of Engineering"];

// Helper to get random item
const rand = (arr) => arr[Math.floor(Math.random() * arr.length)];
const randRange = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;

// Generate unique college name
const usedNames = new Set();
const generateCollege = (index) => {
  let name = "";
  let district = rand(districts);
  
  // Try to make name unique
  while(true) {
    name = `${rand(prefixes)} ${rand(middle)} ${rand(types)}`;
    if (!usedNames.has(name)) {
      usedNames.add(name);
      break;
    }
  }

  const management = Math.random() > 0.15 ? "Private" : (Math.random() > 0.5 ? "Government" : "Aided");
  const rank = randRange(40, 95);
  const cutoffBase = 150 + (rank / 2);
  const fees = management === "Government" ? randRange(25000, 45000) : randRange(75000, 150000);

  return {
    collegeId: `TN${(index + 101).toString().padStart(3, '0')}`,
    collegeName: name,
    location: district,
    district: district,
    management: management,
    rankScore: rank,
    naacGrade: rank > 90 ? 'A++' : (rank > 80 ? 'A+' : (rank > 70 ? 'A' : 'B++')),
    establishedYear: randRange(1980, 2015),
    annualFees: fees,
    hostelAvailable: Math.random() > 0.2,
    placementRate: rank - randRange(5, 10),
    nbaAccredited: rank > 75 && Math.random() > 0.3,
    autonomousStatus: rank > 70 && Math.random() > 0.3,
    cutoffOC: cutoffBase,
    cutoffBC: cutoffBase - 5,
    cutoffMBC: cutoffBase - 10,
    cutoffSC: cutoffBase - 25,
    cutoffST: cutoffBase - 35,
    facilities: ['Library', 'Labs', 'Sports', 'Wi-Fi', 'Hostels'].slice(0, randRange(3, 5)),
    description: `A premier ${management.toLowerCase()} institution located in ${district}, offering high quality technical education.`
  };
};

const importData = async () => {
  try {
    // 1. Clear existing
    await College.deleteMany({});
    await Course.deleteMany({});
    await Seat.deleteMany({});
    console.log('🗑️ Cleared existing database');

    // 2. Generate 400 colleges (100 top ones + 300 generated)
    // For brevity of script, I'll generate all 400 programmatically but with some Tier-1 overrides at the start
    const allColleges = [];
    
    // Add some Top-Tier Real Ones manually first
    allColleges.push(
      { collegeId: 'TN001', collegeName: 'College of Engineering, Guindy (CEG)', location: 'Chennai', district: 'Chennai', management: 'Government', rankScore: 100, naacGrade: 'A++', establishedYear: 1794, annualFees: 35000, hostelAvailable: true, placementRate: 98, nbaAccredited: true, autonomousStatus: true, cutoffOC: 199.5, cutoffBC: 198.5, cutoffMBC: 197.0, cutoffSC: 192.0, cutoffST: 188.0, facilities: ['Library', 'Sports', 'Research Hub'], description: 'Top ranked government college in TN.' },
      { collegeId: 'TN002', collegeName: 'Madras Institute of Technology (MIT)', location: 'Chennai', district: 'Chennai', management: 'Government', rankScore: 97, naacGrade: 'A++', establishedYear: 1949, annualFees: 38000, hostelAvailable: true, placementRate: 96, nbaAccredited: true, autonomousStatus: true, cutoffOC: 198.5, cutoffBC: 197.0, cutoffMBC: 196.0, cutoffSC: 190.0, cutoffST: 185.0, facilities: ['Aeronautical Lab', 'Library'], description: 'Famous for aeronautical engineering.' },
      { collegeId: 'TN003', collegeName: 'PSG College of Technology', location: 'Coimbatore', district: 'Coimbatore', management: 'Aided', rankScore: 95, naacGrade: 'A+', establishedYear: 1951, annualFees: 85000, hostelAvailable: true, placementRate: 95, nbaAccredited: true, autonomousStatus: true, cutoffOC: 197.5, cutoffBC: 196.0, cutoffMBC: 195.0, cutoffSC: 189.0, cutoffST: 184.0, facilities: ['Research Park', 'Labs'], description: 'Top autonomous college in Coimbatore.' },
      { collegeId: 'TN004', collegeName: 'Thiagarajar College of Engineering (TCE)', location: 'Madurai', district: 'Madurai', management: 'Aided', rankScore: 94, naacGrade: 'A+', establishedYear: 1957, annualFees: 82000, hostelAvailable: true, placementRate: 92, nbaAccredited: true, autonomousStatus: true, cutoffOC: 197.0, cutoffBC: 195.5, cutoffMBC: 194.5, cutoffSC: 188.0, cutoffST: 183.0 }
    );

    console.log('🔨 Generating 400 realistic colleges...');
    for (let i = 0; i < 400; i++) {
        allColleges.push(generateCollege(i));
    }

    const createdColleges = await College.insertMany(allColleges);
    console.log(`✅ Inserted ${createdColleges.length} colleges`);

    // 3. Create courses for each college
    const courseDocs = [];
    for (const college of createdColleges) {
      // High rank colleges have 8 courses, Mid have 6, Low have 4
      let count = college.rankScore > 85 ? 8 : (college.rankScore > 70 ? 6 : 4);
      const collegeCourses = coreCourseDefs.slice(0, count);
      
      for (const cd of collegeCourses) {
        // Random variance in cutoff per course
        const variance = (Math.random() * 4) - 2; 
        courseDocs.push({
          courseId: `C_${college.collegeId}_${cd.courseId}`,
          courseName: cd.courseName,
          collegeId: college._id,
          cutoffMarks: parseFloat((college.cutoffOC + variance).toFixed(1)),
          cutoffBC: parseFloat((college.cutoffBC + variance).toFixed(1)),
          cutoffMBC: parseFloat((college.cutoffMBC + variance).toFixed(1)),
          cutoffSC: parseFloat((college.cutoffSC + variance).toFixed(1)),
          cutoffST: parseFloat((college.cutoffST + variance).toFixed(1)),
          intakeCapacity: cd.intake,
        });
      }
    }

    const createdCourses = await Course.insertMany(courseDocs);
    console.log(`✅ Inserted ${createdCourses.length} courses total (${(createdCourses.length / createdColleges.length).toFixed(1)} avg per college)`);

    // 4. Create seats
    const seatDocs = createdCourses.map(c => ({
      courseId: c._id,
      totalSeats: c.intakeCapacity,
      availableSeats: c.intakeCapacity
    }));
    await Seat.insertMany(seatDocs);
    console.log(`✅ Inserted ${seatDocs.length} seat records`);

    console.log('\n🌟 SUCCESS: Massive Tamil Nadu Database (400+ Colleges) Seeded!');
    process.exit();
  } catch (error) {
    console.error('❌ Seed error:', error);
    process.exit(1);
  }
};

importData();
