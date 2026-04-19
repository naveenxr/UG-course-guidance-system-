const mongoose = require('mongoose');

const collegeSchema = new mongoose.Schema({
    collegeId:        { type: String, required: true, unique: true },
    collegeName:      { type: String, required: true },
    shortName:        { type: String, default: '' },
    location:         { type: String, required: true },
    district:         { type: String, required: true },
    management:       { type: String, enum: ['Government', 'Private', 'Aided'], default: 'Private' },
    type:             { type: String, enum: ['Engineering', 'Arts', 'Science', 'Medical', 'Other'], default: 'Engineering' },
    rankScore:        { type: Number, default: 0 },
    naacGrade:        { type: String, default: '' },
    affiliatedTo:     { type: String, default: 'Anna University' },
    establishedYear:  { type: Number, default: 2000 },
    annualFees:       { type: Number, default: 0 },
    hostelAvailable:  { type: Boolean, default: false },
    placementRate:    { type: Number, default: 0 },
    website:          { type: String, default: '' },
    description:      { type: String, default: '' },
    facilities:       [{ type: String }],
    cutoffOC:         { type: Number, default: 0 },
    cutoffBC:         { type: Number, default: 0 },
    cutoffMBC:        { type: Number, default: 0 },
    cutoffSC:         { type: Number, default: 0 },
    cutoffST:         { type: Number, default: 0 },
    nbaAccredited:    { type: Boolean, default: false },
    autonomousStatus: { type: Boolean, default: false },
    // Verification System
    affiliation_certificate_url: { type: String, default: '' },
    naac_certificate_url:        { type: String, default: '' },
    nba_certificate_url:         { type: String, default: '' },
    verification_status: { 
        type: String, 
        enum: ['pending', 'verified', 'rejected'], 
        default: 'pending' 
    },
    approvedBy:       { type: mongoose.Schema.Types.ObjectId, ref: 'Admin', default: null },
    approvedAt:       { type: Date, default: null },
    rejection_reason:  { type: String, default: '' },
}, { timestamps: true });

module.exports = mongoose.model('College', collegeSchema);
