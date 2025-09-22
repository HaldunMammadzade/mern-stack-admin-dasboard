
const express = require('express');
const Category = require('../models/Category');
const User = require('../models/User');
const jwt = require('jsonwebtoken');

const router = express.Router();

// Auth middleware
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

// GET /api/categories - Bütün kateqoriyaları əldə et
router.get('/', async (req, res) => {
    try {
        const includeInactive = req.query.includeInactive === 'true';
        const parentId = req.query.parent;

        let filter = {};
        
        if (!includeInactive) {
            filter.isActive = true;
        }
        
        if (parentId) {
            filter.parentCategory = parentId;
        } else if (req.query.rootOnly === 'true') {
            filter.parentCategory = null;
        }

        const categories = await Category.find(filter)
            .populate('parentCategory', 'name slug')
            .populate('subcategories')
            .populate('productCount')
            .populate('createdBy', 'name')
            .sort({ sortOrder: 1, name: 1 });

        res.json({
            success: true,
            data: categories
        });

    } catch (error) {
        console.error('Kateqoriyaları əldə etmə xətası:', error);
        res.status(500).json({
            success: false,
            message: 'Server xətası'
        });
    }
});

// GET /api/categories/:id - Təkə kateqoriya əldə et
router.get('/:id', async (req, res) => {
    try {
        const category = await Category.findById(req.params.id)
            .populate('parentCategory', 'name slug')
            .populate('subcategories')
            .populate('productCount')
            .populate('createdBy', 'name email');

        if (!category) {
            return res.status(404).json({
                success: false,
                message: 'Kateqoriya tapılmadı'
            });
        }

        res.json({
            success: true,
            data: category
        });

    } catch (error) {
        console.error('Kateqoriya əldə etmə xətası:', error);
        res.status(500).json({
            success: false,
            message: 'Server xətası'
        });
    }
});

// POST /api/categories - Yeni kateqoriya yarat (Auth lazımdır)
router.post('/', authMiddleware, async (req, res) => {
    try {
        const {
            name,
            description,
            image,
            parentCategory,
            sortOrder,
            seoTitle,
            seoDescription
        } = req.body;

        // Əgər parent kateqoriya seçilibsə, mövcudluğunu yoxla
        if (parentCategory) {
            const parentExists = await Category.findById(parentCategory);
            if (!parentExists) {
                return res.status(400).json({
                    success: false,
                    message: 'Seçilən ana kateqoriya tapılmadı'
                });
            }
        }

        // Yeni kateqoriya yarat
        const category = new Category({
            name,
            description,
            image,
            parentCategory: parentCategory || null,
            sortOrder: sortOrder || 0,
            seoTitle,
            seoDescription,
            createdBy: req.user._id
        });

        await category.save();

        // Populate edərək qaytır
        await category.populate('parentCategory', 'name slug');
        await category.populate('createdBy', 'name');

        res.status(201).json({
            success: true,
            message: 'Kateqoriya uğurla yaradıldı',
            data: category
        });

    } catch (error) {
        console.error('Kateqoriya yaratma xətası:', error);
        
        if (error.code === 11000) {
            return res.status(400).json({
                success: false,
                message: 'Bu adda kateqoriya artıq mövcuddur'
            });
        }
        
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

// PUT /api/categories/:id - Kateqoriyanı yenilə (Auth lazımdır)
router.put('/:id', authMiddleware, async (req, res) => {
    try {
        const category = await Category.findById(req.params.id);

        if (!category) {
            return res.status(404).json({
                success: false,
                message: 'Kateqoriya tapılmadı'
            });
        }

        // Əgər parent kateqoriya dəyişdirilirsə, mövcudluğunu yoxla
        if (req.body.parentCategory && req.body.parentCategory !== category.parentCategory?.toString()) {
            const parentExists = await Category.findById(req.body.parentCategory);
            if (!parentExists) {
                return res.status(400).json({
                    success: false,
                    message: 'Seçilən ana kateqoriya tapılmadı'
                });
            }

            // Özünü parent olaraq seçə bilməz
            if (req.body.parentCategory === req.params.id) {
                return res.status(400).json({
                    success: false,
                    message: 'Kateqoriya özünü ana kateqoriya olaraq seçə bilməz'
                });
            }
        }

        // Kateqoriyanı yenilə
        const updatedCategory = await Category.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        )
        .populate('parentCategory', 'name slug')
        .populate('createdBy', 'name');

        res.json({
            success: true,
            message: 'Kateqoriya uğurla yeniləndi',
            data: updatedCategory
        });

    } catch (error) {
        console.error('Kateqoriya yeniləmə xətası:', error);
        
        if (error.code === 11000) {
            return res.status(400).json({
                success: false,
                message: 'Bu adda kateqoriya artıq mövcuddur'
            });
        }
        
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

// DELETE /api/categories/:id - Kateqoriyanı sil (Auth lazımdır)
router.delete('/:id', authMiddleware, async (req, res) => {
    try {
        const category = await Category.findById(req.params.id);

        if (!category) {
            return res.status(404).json({
                success: false,
                message: 'Kateqoriya tapılmadı'
            });
        }

        // Bu kateqoriyada məhsul var mı yoxla
        const Product = require('../models/Product');
        const productCount = await Product.countDocuments({ 
            category: req.params.id, 
            isActive: true 
        });

        if (productCount > 0) {
            return res.status(400).json({
                success: false,
                message: `Bu kateqoriyada ${productCount} məhsul var. Əvvəlcə məhsulları silin və ya başqa kateqoriyaya köçürün.`
            });
        }

        // Alt kateqoriya var mı yoxla
        const subcategoryCount = await Category.countDocuments({ 
            parentCategory: req.params.id,
            isActive: true 
        });

        if (subcategoryCount > 0) {
            return res.status(400).json({
                success: false,
                message: `Bu kateqoriyada ${subcategoryCount} alt kateqoriya var. Əvvəlcə alt kateqoriyaları silin.`
            });
        }

        // Soft delete
        category.isActive = false;
        await category.save();

        res.json({
            success: true,
            message: 'Kateqoriya uğurla silindi'
        });

    } catch (error) {
        console.error('Kateqoriya silmə xətası:', error);
        res.status(500).json({
            success: false,
            message: 'Server xətası'
        });
    }
});

// GET /api/categories/slug/:slug - Slug ilə kateqoriya tap
router.get('/slug/:slug', async (req, res) => {
    try {
        const category = await Category.findOne({ 
            slug: req.params.slug,
            isActive: true 
        })
        .populate('parentCategory', 'name slug')
        .populate('subcategories')
        .populate('productCount');

        if (!category) {
            return res.status(404).json({
                success: false,
                message: 'Kateqoriya tapılmadı'
            });
        }

        res.json({
            success: true,
            data: category
        });

    } catch (error) {
        console.error('Kateqoriya əldə etmə xətası:', error);
        res.status(500).json({
            success: false,
            message: 'Server xətası'
        });
    }
});

module.exports = router;