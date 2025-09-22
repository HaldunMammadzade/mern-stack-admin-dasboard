const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, 'Məhsul adı daxil edilməlidir'],
        trim: true,
        maxlength: [100, 'Məhsul adı ən çox 100 simvol ola bilər']
    },
    description: {
        type: String,
        required: [true, 'Məhsul təsviri daxil edilməlidir'],
        maxlength: [2000, 'Təsvir ən çox 2000 simvol ola bilər']
    },
    price: {
        type: Number,
        required: [true, 'Qiymət daxil edilməlidir'],
        min: [0, 'Qiymət mənfi ola bilməz']
    },
    originalPrice: {
        type: Number,
        min: [0, 'Orijinal qiymət mənfi ola bilməz']
    },
    category: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Category',
        required: [false, 'Kateqoriya seçilməlidir']
    },
    brand: {
        type: String,
        trim: true,
        maxlength: [50, 'Brend adı ən çox 50 simvol ola bilər']
    },
    stock: {
        type: Number,
        required: [true, 'Stok miqdarı daxil edilməlidir'],
        min: [0, 'Stok miqdarı mənfi ola bilməz'],
        default: 0
    },
    images: [{
        type: String,
        required: false
    }],
    colors: [String],
    sizes: [String],
    specifications: {
        type: Map,
        of: String
    },
    rating: {
        type: Number,
        default: 0,
        min: [0, 'Rating ən az 0 ola bilər'],
        max: [5, 'Rating ən çox 5 ola bilər']
    },
    numReviews: {
        type: Number,
        default: 0
    },
    isActive: {
        type: Boolean,
        default: true
    },
    isFeatured: {
        type: Boolean,
        default: false
    },
    tags: [String],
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

// Virtual fields
productSchema.virtual('discountPercentage').get(function() {
    if (this.originalPrice && this.originalPrice > this.price) {
        return Math.round(((this.originalPrice - this.price) / this.originalPrice) * 100);
    }
    return 0;
});

productSchema.virtual('isOnSale').get(function() {
    return this.originalPrice && this.originalPrice > this.price;
});

// Indexlər
productSchema.index({ name: 'text', description: 'text' });
productSchema.index({ category: 1 });
productSchema.index({ price: 1 });
productSchema.index({ rating: -1 });
productSchema.index({ createdAt: -1 });

// JSON çıxışında virtual fieldləri daxil et
productSchema.set('toJSON', { virtuals: true });

const Product = mongoose.model('Product', productSchema);

module.exports = Product;