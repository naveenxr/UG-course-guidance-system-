const mongoose = require('mongoose');
const bcrypt = require('bcrypt');

const studentSchema = new mongoose.Schema({
    studentId: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    marks: { type: Number, default: 0, max: [600, 'Total marks cannot exceed 600'] },
    cutoff: { type: Number, default: 0, max: [200, 'Cutoff marks cannot exceed unique Anna University limit of 200'] },
    community: { type: String, default: 'General' },
    preferredCourses: [{ type: String }],
    preferredLocation: { type: String, default: '' },
    preferredManagement: { type: String, enum: ['Government', 'Private', 'Aided', ''], default: '' },
    profileComplete: { type: Boolean, default: false },
    marksheet_url: { type: String, default: '' },
    community_certificate_url: { type: String, default: '' },
    verification_status: { 
        type: String, 
        enum: ['pending_verification', 'verified', 'rejected'], 
        default: 'pending_verification' 
    },
    rejection_reason: { type: String, default: '' }
}, { timestamps: true });

// Hash password before saving
studentSchema.pre('save', async function(next) {
    if (!this.isModified('password')) return next();
    try {
        const salt = await bcrypt.genSalt(10);
        this.password = await bcrypt.hash(this.password, salt);
        next();
    } catch (err) {
        next(err);
    }
});

// Compare password
studentSchema.methods.matchPassword = async function(enteredPassword) {
    return await bcrypt.compare(enteredPassword, this.password);
};

const Student = mongoose.model('Student', studentSchema);
module.exports = Student;
