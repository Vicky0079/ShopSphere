// Product: references its seller (one-to-many relationship) + indexes (Lectures 23, 24)
const mongoose = require('mongoose');

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, 'Product name is required'], trim: true, maxlength: 120 },
    description: { type: String, required: [true, 'Description is required'], maxlength: 2000 },
    price: { type: Number, required: [true, 'Price is required'], min: [1, 'Price must be at least 1'] },
    stock: { type: Number, required: [true, 'Stock is required'], min: [0, 'Stock cannot be negative'], validate: { validator: Number.isInteger, message: 'Stock must be an integer' } },
    category: { type: String, required: [true, 'Category is required'], trim: true, lowercase: true },
    brand: { type: String, trim: true, maxlength: 60 },
    mrp: {
      type: Number, min: [0, 'MRP cannot be negative'],
      validate: { validator: function (v) { return v == null || v >= this.price; }, message: 'MRP cannot be lower than the selling price' },
    },
    rating: { type: Number, min: 0, max: 5, default: 0 },       // sample data, set by seed script
    numReviews: { type: Number, min: 0, default: 0 },
    images: [{ type: String, match: [/^https?:\/\//, 'Image must be a valid http(s) URL'] }],
    seller: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

productSchema.index({ name: 'text', description: 'text' });      // full-text search
productSchema.index({ category: 1, price: 1 });                  // category filter + price sort
productSchema.index({ seller: 1 });                              // seller's catalogue

module.exports = mongoose.model('Product', productSchema);
