const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
    },
    gender: {
        type: String,
        
    },
    dob: {
        type: String,
        
    },
    phone: {
        type: Number,
        
    },
    email:{
        type: String,
        required: true,
        unique: true,
    },
    password: {
        type: String,
        required: true,
        minlength: 6,
    },
    photo: {
        type: String,
        default: null,
        
    },
    role: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Role',
        required: true
    }
    
})
userSchema.pre('save', async function(next) {
    if (!this.isModified('password')) {
        return;
    }
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    
});

userSchema.methods.comparePassword = async function(EnteredPassword) {
    return await bcrypt.compare(EnteredPassword, this.password);
};
module.exports= mongoose.model('User',userSchema);