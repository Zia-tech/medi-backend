const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const doctorSchema = new mongoose.Schema({
    // ==================== PERSONAL INFORMATION ====================
    name: {
        type: String,
        required: true,
        trim: true
    },
    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true
    },
    password: {
        type: String,
        required: true,
        minlength: 6,
        select: false
    },
    phone: {
        type: Number,
        required: true
    },
    gender: {
        type: String,
        enum: ['Male', 'Female', 'Other'],
        required: true
    },
    dob: {
        type: String,
        required: true
    },
    photo: {
        type: String,
        default: null
    },

    // ==================== PROFESSIONAL INFORMATION ====================
    specialization: {
        type: String,
        required: true
    },
    yearOfExperience: {
        type: Number,
        required: true,
        min: 0
    },
    license: {
        type: String,
        required: true,
        unique: true,
        uppercase: true
    },
    hospital: {
        type: String,
        required: true
    },
    consultationFee: {
        type: Number,
        required: true,
        min: 0
    },
    availability: {
        type: String,
        required: true
    },
    address: {
        type: String,
        default: ''
    },

    // ==================== STATUS MANAGEMENT ====================
    status: {
        type: String,
        enum: ['pending', 'approved', 'rejected'],
        default: 'pending',
        required: true
    },
    adminRemark: {
        type: String,
        default: ''
    },
    // ✅ ADD THIS FIELD - It was missing!
    reviewedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        default: null
    },
    reviewedAt: {
        type: Date,
        default: null
    },
    isActive: {
        type: Boolean,
        default: true
    },

    // ==================== ROLE REFERENCE ====================
    role: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Role',
        required: true
    }
}, {
    timestamps: true
});

// ✅ Pre-save hook for password hashing
doctorSchema.pre('save', async function(next) {
    if (!this.isModified('password')) return next();
    try {
        const salt = await bcrypt.genSalt(10);
        this.password = await bcrypt.hash(this.password, salt);
        next();
    } catch (error) {
        next(error);
    }
});

// ✅ Compare password method
doctorSchema.methods.comparePassword = async function(enteredPassword) {
    return await bcrypt.compare(enteredPassword, this.password);
};

// ✅ Remove password from JSON response
doctorSchema.set('toJSON', {
    transform: function(doc, ret) {
        delete ret.password;
        delete ret.__v;
        return ret;
    }
});

module.exports = mongoose.model('Doctor', doctorSchema);