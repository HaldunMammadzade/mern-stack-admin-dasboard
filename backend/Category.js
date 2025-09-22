const mongoose = require('mongoose');

const categorySchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, 'Kateqoriya adı daxil edilməlidir'],
        unique: true,
        trim: true,
        maxlength: [50, 'Kateqoriya adı ən çox 50 simvol ola bilər']
    },
    description: {
        type: String,
        maxlength: [500, 'Təsvir ən çox 500 simvol ola bilər']
    },
    slug: {
        type: String,
        unique: true,
        lowercase: true
    },
    image: {
        type: String
    },
    parentCategory: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Category',
        default: null
    },
    isActive: {
        type: Boolean,
        default: true
    },
    sortOrder: {
        type: Number,
        default: 0
    },
    seoTitle: {
        type: String,
        maxlength: [70, 'SEO başlıq ən çox 70 simvol ola bilər']
    },
    seoDescription: {
        type: String,
        maxlength: [160, 'SEO təsvir ən çox 160 simvol ola bilər']
    },
    createdBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    }
}, {
    timestamps: true
});

// Slug yaratmaq üçün middleware
categorySchema.pre('save', function(next) {
    if (this.name && (!this.slug || this.isModified('name'))) {
        this.slug = this.name
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/(^-|-$)+/g, '');
    }
    next();
});

// Virtual field - bu kateqoriyadakı məhsulların sayı
categorySchema.virtual('productCount', {
    ref: 'Product',
    localField: '_id',
    foreignField: 'category',
    count: true
});

// Alt kateqoriyalar
categorySchema.virtual('subcategories', {
    ref: 'Category',
    localField: '_id',
    foreignField: 'parentCategory'
});

// JSON çıxışında virtual fieldləri daxil et
categorySchema.set('toJSON', { virtuals: true });

const Category = mongoose.model('Category', categorySchema);

module.exports = Category;
