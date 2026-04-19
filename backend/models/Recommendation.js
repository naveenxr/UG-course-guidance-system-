const mongoose = require('mongoose');

const recommendationSchema = new mongoose.Schema({
    recommendationId: { type: String, required: true, unique: true },
    studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true },
    courseId: { type: mongoose.Schema.Types.ObjectId, ref: 'Course', required: true },
    collegeId: { type: mongoose.Schema.Types.ObjectId, ref: 'College', required: true },
    rankScore: { type: Number, required: true },
    priority: { type: Number, default: 1 } // Lower number = higher priority
}, { timestamps: true });

module.exports = mongoose.model('Recommendation', recommendationSchema);
