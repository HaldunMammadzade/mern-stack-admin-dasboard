const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

// User şeması (sxemi)
const userSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, 'Ad daxil edilməlidir'],
        trim: true,
        minlength: [2, 'Ad ən azı 2 simvol olmalıdır'],
        maxlength: [50, 'Ad ən çox 50 simvol ola bilər']
    },
    email: {
        type: String,
        required: [true, 'Email daxil edilməlidir'],
        unique: true,
        lowercase: true,
        trim: true,
        match: [
            /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/,
            'Email düzgün formatda deyil'
        ]
    },
    password: {
        type: String,
        required: [true, 'Parol daxil edilməlidir'],
        minlength: [6, 'Parol ən azı 6 simvol olmalıdır'],
        select: false // Default olaraq parol qaytarılmayacaq
    },
    role: {
        type: String,
        enum: ['user', 'admin'],
        default: 'user'
    },
    isActive: {
        type: Boolean,
        default: true
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

// Parol şifrələmək (middleware)
userSchema.pre('save', async function(next) {
    // Əgər parol dəyişməyibsə, davam et
    if (!this.isModified('password')) return next();
    
    try {
        // Parolu şifrələ
        const salt = await bcrypt.genSalt(10);
        this.password = await bcrypt.hash(this.password, salt);
        next();
    } catch (error) {
        next(error);
    }
});

// Parol yoxlamaq üçün metod
userSchema.methods.comparePassword = async function(enteredPassword) {
    return await bcrypt.compare(enteredPassword, this.password);
};

// JSON qaytararkən parolu gizlət
userSchema.methods.toJSON = function() {
    const user = this.toObject();
    delete user.password;
    return user;
};

const User = mongoose.model('User', userSchema);

module.exports = User;