const express = require('express');
const Product = require('../models/Product');
const Category = require('../models/Category');
const User = require('../models/User');
const jwt = require('jsonwebtoken');

const router = express.Router();

// Auth middleware - istifadəçinin login olub-olmadığını yoxlayır
const authMiddleware = async (req, res, next) => {
    try {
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

        req.user = user;
        next();
    } catch (error) {
        res.status(401).json({
            success: false,
            message: 'Token düzgün deyil'
        });
    }
};

// GET /api/products - Bütün məhsulları əldə et
router.get('/', async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const category = req.query.category;
        const search = req.query.search;
        const sortBy = req.query.sortBy || 'createdAt';
        const sortOrder = req.query.sortOrder === 'asc' ? 1 : -1;

        // Filter obyekti
        let filter = { isActive: true };
        
        if (category) {
            filter.category = category;
        }
        
        if (search) {
            filter.$text = { $search: search };
        }

        // Məhsulları tap
        const products = await Product.find(filter)
            .populate('category', 'name slug')
            .populate('createdBy', 'name')
            .sort({ [sortBy]: sortOrder })
            .limit(limit * 1)
            .skip((page - 1) * limit)
            .exec();

        // Ümumi sayı tap
        const total = await Product.countDocuments(filter);

        res.json({
            success: true,
            data: products,
            pagination: {
                page,
                limit,
                total,
                pages: Math.ceil(total / limit)
            }
        });

    } catch (error) {
        console.error('Məhsulları əldə etmə xətası:', error);
        res.status(500).json({
            success: false,
            message: 'Server xətası'
        });
    }
});

// GET /api/products/:id - Təkə məhsul əldə et
router.get('/:id', async (req, res) => {
    try {
        const product = await Product.findById(req.params.id)
            .populate('category', 'name slug')
            .populate('createdBy', 'name email');

        if (!product) {
            return res.status(404).json({
                success: false,
                message: 'Məhsul tapılmadı'
            });
        }

        res.json({
            success: true,
            data: product
        });

    } catch (error) {
        console.error('Məhsul əldə etmə xətası:', error);
        res.status(500).json({
            success: false,
            message: 'Server xətası'
        });
    }
});

// POST /api/products - Yeni məhsul yarat (Auth lazımdır)
router.post('/', authMiddleware, async (req, res) => {
    try {
        const {
            name,
            description,
            price,
            originalPrice,
            category,
            brand,
            stock,
            images,
            colors,
            sizes,
            specifications,
            tags,
            isFeatured,
            seoTitle,
            seoDescription
        } = req.body;

        // Kateqoriyanın mövcudluğunu yoxla
        const categoryExists = await Category.findById(category);
        if (!categoryExists) {
            return res.status(400).json({
                success: false,
                message: 'Seçilən kateqoriya tapılmadı'
            });
        }

        // Yeni məhsul yarat
        const product = new Product({
            name,
            description,
            price,
            originalPrice,
            category,
            brand,
            stock,
            images: images || [],
            colors: colors || [],
            sizes: sizes || [],
            specifications,
            tags: tags || [],
            isFeatured: isFeatured || false,
            seoTitle,
            seoDescription,
            createdBy: req.user._id
        });

        await product.save();

        // Populate edərək qaytır
        await product.populate('category', 'name slug');
        await product.populate('createdBy', 'name');

        res.status(201).json({
            success: true,
            message: 'Məhsul uğurla yaradıldı',
            data: product
        });

    } catch (error) {
        console.error('Məhsul yaratma xətası:', error);
        
        if (error.name === 'ValidationError') {
            const errors = Object.values(error.errors).map(err => err.message);
            return res.status(400).json({
                success: false,
                message: 'Validasiya xətası',
                errors
            });
        }

        res.status(500).json({
            success: false,
            message: 'Server xətası'
        });
    }
});

// PUT /api/products/:id - Məhsulu yenilə (Auth lazımdır)
router.put('/:id', authMiddleware, async (req, res) => {
    try {
        const product = await Product.findById(req.params.id);

        if (!product) {
            return res.status(404).json({
                success: false,
                message: 'Məhsul tapılmadı'
            });
        }

        // Əgər kateqoriya dəyişdirilirsə, mövcudluğunu yoxla
        if (req.body.category && req.body.category !== product.category.toString()) {
            const categoryExists = await Category.findById(req.body.category);
            if (!categoryExists) {
                return res.status(400).json({
                    success: false,
                    message: 'Seçilən kateqoriya tapılmadı'
                });
            }
        }

        // Məhsulu yenilə
        const updatedProduct = await Product.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        )
        .populate('category', 'name slug')
        .populate('createdBy', 'name');

        res.json({
            success: true,
            message: 'Məhsul uğurla yeniləndi',
            data: updatedProduct
        });

    } catch (error) {
        console.error('Məhsul yeniləmə xətası:', error);
        
        if (error.name === 'ValidationError') {
            const errors = Object.values(error.errors).map(err => err.message);
            return res.status(400).json({
                success: false,
                message: 'Validasiya xətası',
                errors
            });
        }

        res.status(500).json({
            success: false,
            message: 'Server xətası'
        });
    }
});

// DELETE /api/products/:id - Məhsulu sil (Auth lazımdır)
router.delete('/:id', authMiddleware, async (req, res) => {
    try {
        const product = await Product.findById(req.params.id);

        if (!product) {
            return res.status(404).json({
                success: false,
                message: 'Məhsul tapılmadı'
            });
        }

        // Soft delete - sadəcə isActive-i false et
        product.isActive = false;
        await product.save();

        res.json({
            success: true,
            message: 'Məhsul uğurla silindi'
        });

    } catch (error) {
        console.error('Məhsul silmə xətası:', error);
        res.status(500).json({
            success: false,
            message: 'Server xətası'
        });
    }
});

// GET /api/products/featured/list - Seçilmiş məhsullar
router.get('/featured/list', async (req, res) => {
    try {
        const products = await Product.find({ 
            isActive: true, 
            isFeatured: true 
        })
        .populate('category', 'name slug')
        .sort({ createdAt: -1 })
        .limit(8);

        res.json({
            success: true,
            data: products
        });

    } catch (error) {
        console.error('Seçilmiş məhsulları əldə etmə xətası:', error);
        res.status(500).json({
            success: false,
            message: 'Server xətası'
        });
    }
});

module.exports = router;