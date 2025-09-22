const express = require('express');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

const router = express.Router();

// JWT token yaratmaq üçün funksiya
const generateToken = (userId) => {
    return jwt.sign({ userId }, 'secret123', { expiresIn: '7d' });
};

// POST /api/auth/register - Qeydiyyat
router.post('/register', async (req, res) => {
    try {
        const { name, email, password } = req.body;

        // Məlumatların olub-olmaması yoxlanır
        if (!name || !email || !password) {
            return res.status(400).json({
                success: false,
                message: 'Bütün sahələr doldurulmalıdır'
            });
        }

        // Email-in artıq istifadə olunub-olunmaması yoxlanır
        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(400).json({
                success: false,
                message: 'Bu email artıq istifadə olunur'
            });
        }

        // Yeni istifadəçi yaradılır
        const user = new User({ name, email, password });
        await user.save();

        // Token yaradılır
        const token = generateToken(user._id);

        res.status(201).json({
            success: true,
            message: 'Qeydiyyat uğurla tamamlandı',
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role
            }
        });

    } catch (error) {
        console.error('Qeydiyyat xətası:', error);
        res.status(500).json({
            success: false,
            message: 'Server xətası',
            error: error.message // Xəta mesajını da göstər
        });
    }
});

// POST /api/auth/login - Giriş
router.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;

        // Məlumatların olub-olmaması yoxlanır
        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: 'Email və parol daxil edilməlidir'
            });
        }

        // İstifadəçi tapılır (parol da daxil olmaqla)
        const user = await User.findOne({ email }).select('+password');
        
        if (!user) {
            return res.status(401).json({
                success: false,
                message: 'Email və ya parol yanlışdır'
            });
        }

        // Parol yoxlanır
        const isPasswordCorrect = await user.comparePassword(password);
        
        if (!isPasswordCorrect) {
            return res.status(401).json({
                success: false,
                message: 'Email və ya parol yanlışdır'
            });
        }

        // Hesab aktiv olub-olmaması yoxlanır
        if (!user.isActive) {
            return res.status(401).json({
                success: false,
                message: 'Hesabınız deaktiv edilib'
            });
        }

        // Token yaradılır
        const token = generateToken(user._id);

        res.json({
            success: true,
            message: 'Giriş uğurla tamamlandı',
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role
            }
        });

    } catch (error) {
        console.error('Giriş xətası:', error);
        res.status(500).json({
            success: false,
            message: 'Server xətası'
        });
    }
});

// GET /api/auth/me - İstifadəçi məlumatlarını əldə etmək
router.get('/me', async (req, res) => {
    try {
        // Token-dan istifadəçi ID-si əldə edilir
        const token = req.header('Authorization')?.replace('Bearer ', '');
        
        if (!token) {
            return res.status(401).json({
                success: false,
                message: 'Token tapılmadı'
            });
        }

        const decoded = jwt.verify(token, 'secret123');
        const user = await User.findById(decoded.userId);

        if (!user) {
            return res.status(401).json({
                success: false,
                message: 'İstifadəçi tapılmadı'
            });
        }

        res.json({
            success: true,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                createdAt: user.createdAt
            }
        });

    } catch (error) {
        console.error('Token xətası:', error);
        res.status(401).json({
            success: false,
            message: 'Token düzgün deyil'
        });
    }
});

module.exports = router;