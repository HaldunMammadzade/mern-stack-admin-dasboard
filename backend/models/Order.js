const mongoose = require('mongoose');

const orderItemSchema = new mongoose.Schema({
    product: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Product',
        required: true
    },
    name: {
        type: String,
        required: true
    },
    image: {
        type: String,
        required: true
    },
    price: {
        type: Number,
        required: true,
        min: 0
    },
    quantity: {
        type: Number,
        required: true,
        min: 1
    },
    color: String,
    size: String
});

const shippingAddressSchema = new mongoose.Schema({
    fullName: {
        type: String,
        required: true
    },
    address: {
        type: String,
        required: true
    },
    city: {
        type: String,
        required: true
    },
    postalCode: {
        type: String,
        required: true
    },
    country: {
        type: String,
        required: true,
        default: 'Azərbaycan'
    },
    phone: {
        type: String,
        required: true
    }
});

const orderSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    orderItems: [orderItemSchema],
    shippingAddress: {
        type: shippingAddressSchema,
        required: true
    },
    paymentMethod: {
        type: String,
        required: true,
        enum: ['nağd', 'kart', 'bank_köçürməsi', 'online'],
        default: 'nağd'
    },
    paymentResult: {
        id: String,
        status: String,
        update_time: String,
        email_address: String
    },
    itemsPrice: {
        type: Number,
        required: true,
        min: 0
    },
    taxPrice: {
        type: Number,
        required: true,
        min: 0,
        default: 0
    },
    shippingPrice: {
        type: Number,
        required: true,
        min: 0,
        default: 0
    },
    totalPrice: {
        type: Number,
        required: true,
        min: 0
    },
    orderStatus: {
        type: String,
        enum: ['gözləmədə', 'təsdiqləndi', 'hazırlanır', 'göndərildi', 'çatdırıldı', 'ləğv_edildi', 'geri_qaytarıldı'],
        default: 'gözləmədə'
    },
    isPaid: {
        type: Boolean,
        required: true,
        default: false
    },
    paidAt: {
        type: Date
    },
    isDelivered: {
        type: Boolean,
        required: true,
        default: false
    },
    deliveredAt: {
        type: Date
    },
    orderNumber: {
        type: String,
        unique: true
    },
    notes: {
        type: String,
        maxlength: [500, 'Qeydlər ən çox 500 simvol ola bilər']
    }
}, {
    timestamps: true
});

// Sifariş nömrəsi yaratmaq üçün middleware
orderSchema.pre('save', function(next) {
    if (!this.orderNumber) {
        const now = new Date();
        const year = now.getFullYear().toString().slice(-2);
        const month = (now.getMonth() + 1).toString().padStart(2, '0');
        const day = now.getDate().toString().padStart(2, '0');
        const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
        this.orderNumber = `ORD${year}${month}${day}${random}`;
    }
    next();
});

// Virtual field - sifariş elementlərinin sayı
orderSchema.virtual('itemCount').get(function() {
    return this.orderItems.reduce((total, item) => total + item.quantity, 0);
});

// JSON çıxışında virtual fieldləri daxil et
orderSchema.set('toJSON', { virtuals: true });

const Order = mongoose.model('Order', orderSchema);

module.exports = Order;