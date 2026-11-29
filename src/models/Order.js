// Order: items are EMBEDDED as a price/name snapshot so history never changes (Lecture 24)
const mongoose = require('mongoose');
const crypto = require('crypto');

const orderSchema = new mongoose.Schema(
  {
    orderNumber: { type: String, unique: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    items: [
      {
        _id: false,
        product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
        name: String,
        image: String,
        price: Number,
        quantity: { type: Number, min: 1, required: true },
        seller: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
      },
    ],
    shippingAddress: { type: String, required: [true, 'Shipping address is required'], minlength: 5 },
    paymentMethod: { type: String, enum: ['COD', 'ONLINE'], default: 'COD' },
    totalAmount: { type: Number, required: true, min: 0 },
    status: { type: String, enum: ['Pending', 'Confirmed', 'Shipped', 'Delivered', 'Cancelled'], default: 'Pending' },
  },
  { timestamps: true }
);

orderSchema.pre('validate', function () {
  if (!this.orderNumber) {
    this.orderNumber = `ORD-${Date.now().toString().slice(-7)}${crypto.randomInt(10, 99)}`;
  }
});

orderSchema.index({ user: 1, createdAt: -1 });
orderSchema.index({ 'items.seller': 1 });
orderSchema.index({ status: 1 });

module.exports = mongoose.model('Order', orderSchema);
