const mongoose = require('mongoose');

const feesSchema = new mongoose.Schema({
    feesId: { type: String, required: true, unique: true },
    courseId: { type: mongoose.Schema.Types.ObjectId, ref: 'Course' },
    collegeId: { type: mongoose.Schema.Types.ObjectId, ref: 'College', required: true },
    totalFees: { type: Number, required: true },
    breakdown: {
        tuition: { type: Number, default: 0 },
        hostel: { type: Number, default: 0 },
        exam: { type: Number, default: 0 },
        library: { type: Number, default: 0 },
        lab: { type: Number, default: 0 },
        other: { type: Number, default: 0 }
    },
    scholarshipAvailable: { type: Boolean, default: false },
    scholarshipDetails: { type: String }
}, { timestamps: true });

module.exports = mongoose.model('Fees', feesSchema);
