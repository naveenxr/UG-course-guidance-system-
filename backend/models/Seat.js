const mongoose = require('mongoose');

const seatSchema = new mongoose.Schema({
    courseId: { type: mongoose.Schema.Types.ObjectId, ref: 'Course', required: true, unique: true },
    totalSeats: { type: Number, required: true },
    availableSeats: { type: Number, required: true }
}, { timestamps: true });

module.exports = mongoose.model('Seat', seatSchema);
