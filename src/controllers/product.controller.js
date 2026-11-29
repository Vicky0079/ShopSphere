// Product CRUD with search, filter, sort, pagination (Lectures 10, 14, 21, 22)
const mongoose = require('mongoose');
const Product = require('../models/Product');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');

const FIELDS = ['name', 'brand', 'description', 'price', 'mrp', 'stock', 'category', 'images'];
const pick = (obj, keys) => keys.reduce((acc, k) => (obj[k] !== undefined ? { ...acc, [k]: obj[k] } : acc), {});

const assertOwnerOrAdmin = (product, user) => {
  if (user.role !== 'admin' && !product.seller.equals(user._id))
    throw new ApiError(403, 'You can only modify your own products');
};

exports.listProducts = asyncHandler(async (req, res) => {
  const { search, category, minPrice, maxPrice, minRating, deals, inStock, ids, sort = 'newest' } = req.query;
  const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
  const limit = Math.min(parseInt(req.query.limit, 10) || 12, 50);

  const filter = { isActive: true };
  if (search) filter.$text = { $search: search };
  if (category) filter.category = category.toLowerCase();
  if (minPrice || maxPrice) {
    filter.price = {};
    if (minPrice) filter.price.$gte = Number(minPrice);
    if (maxPrice) filter.price.$lte = Number(maxPrice);
  }
  if (minRating) filter.rating = { $gte: Number(minRating) };
  if (inStock === 'true') filter.stock = { $gt: 0 };
  if (ids) filter._id = { $in: String(ids).split(',').filter((id) => mongoose.isValidObjectId(id)) };
  // "deals" = products discounted by 30% or more from their MRP
  if (deals === 'true') {
    filter.$expr = { $and: [{ $gt: ['$mrp', 0] }, { $gte: [{ $divide: [{ $subtract: ['$mrp', '$price'] }, '$mrp'] }, 0.3] }] };
  }
  const sortMap = { newest: { createdAt: -1 }, price_asc: { price: 1 }, price_desc: { price: -1 }, rating: { rating: -1, numReviews: -1 } };

  const [total, products] = await Promise.all([
    Product.countDocuments(filter),
    Product.find(filter).sort(sortMap[sort] || sortMap.newest).skip((page - 1) * limit).limit(limit).populate('seller', 'name'),
  ]);
  res.json({ success: true, count: products.length, total, page, pages: Math.ceil(total / limit), data: products });
});

exports.getProduct = asyncHandler(async (req, res) => {
  const product = await Product.findOne({ _id: req.params.id, isActive: true }).populate('seller', 'name');
  if (!product) throw new ApiError(404, 'Product not found');
  res.json({ success: true, data: product });
});

exports.myProducts = asyncHandler(async (req, res) => {
  const products = await Product.find({ seller: req.user._id }).sort({ createdAt: -1 });
  res.json({ success: true, count: products.length, data: products });
});

exports.createProduct = asyncHandler(async (req, res) => {
  const product = await Product.create({ ...pick(req.body, FIELDS), seller: req.user._id });
  res.status(201).json({ success: true, message: 'Product created', data: product });
});

exports.updateProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) throw new ApiError(404, 'Product not found');
  assertOwnerOrAdmin(product, req.user);
  Object.assign(product, pick(req.body, [...FIELDS, 'isActive']));
  await product.save(); // runs schema validators
  res.json({ success: true, message: 'Product updated', data: product });
});

exports.deleteProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) throw new ApiError(404, 'Product not found');
  assertOwnerOrAdmin(product, req.user);
  await product.deleteOne();
  res.json({ success: true, message: 'Product deleted' });
});
