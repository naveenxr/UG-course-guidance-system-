const mongoose = require('mongoose');

const courseSchema = new mongoose.Schema({
    courseId: { type: String, required: true, unique: true },
    courseName: { type: String, required: true },
    collegeId: { type: mongoose.Schema.Types.ObjectId, ref: 'College', required: true },
    cutoffMarks: { type: Number, required: true },   // OC cutoff (general)
    cutoffBC:   { type: Number, default: 0 },         // BC community cutoff
    cutoffMBC:  { type: Number, default: 0 },         // MBC community cutoff
    cutoffSC:   { type: Number, default: 0 },         // SC community cutoff
    cutoffST:   { type: Number, default: 0 },         // ST community cutoff
    intakeCapacity: { type: Number, required: true }
}, { timestamps: true });

module.exports = mongoose.model('Course', courseSchema);
