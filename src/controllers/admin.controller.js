// Admin: user management + analytics using the Aggregation Pipeline (Lecture 23)
const mongoose = require('mongoose');
const User = require('../models/User');
const Order = require('../models/Order');
const Product = require('../models/Product');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');

exports.listUsers = asyncHandler(async (req, res) => {
  const filter = req.query.role ? { role: req.query.role } : {};
  const users = await User.find(filter).sort({ createdAt: -1 });
  res.json({ success: true, count: users.length, data: users });
});

exports.setUserStatus = asyncHandler(async (req, res) => {
  const { isActive } = req.body;
  if (typeof isActive !== 'boolean') throw new ApiError(400, 'isActive (boolean) is required');
  if (req.params.id === String(req.user._id)) throw new ApiError(400, 'You cannot deactivate yourself');
  const user = await User.findByIdAndUpdate(req.params.id, { isActive }, { new: true });
  if (!user) throw new ApiError(404, 'User not found');
  res.json({ success: true, message: `User ${isActive ? 'activated' : 'deactivated'}`, data: user });
});

exports.deleteUser = asyncHandler(async (req, res) => {
  if (req.params.id === String(req.user._id)) throw new ApiError(400, 'You cannot delete yourself');
  const user = await User.findByIdAndDelete(req.params.id);
  if (!user) throw new ApiError(404, 'User not found');
  res.json({ success: true, message: 'User deleted' });
});

// Builds sales analytics; pass sellerId to scope everything to one seller
const buildStats = async (sellerId) => {
  const active = { status: { $ne: 'Cancelled' } };
  const base = sellerId ? [{ $match: { ...active, 'items.seller': sellerId } }] : [{ $match: active }];
  const lines = [...base, { $unwind: '$items' }, ...(sellerId ? [{ $match: { 'items.seller': sellerId } }] : [])];
  const lineRevenue = { $multiply: ['$items.price', '$items.quantity'] };

  const [totals, topProducts, byCategory, byStatus, daily] = await Promise.all([
    Order.aggregate([...lines, { $group: { _id: null, revenue: { $sum: lineRevenue }, unitsSold: { $sum: '$items.quantity' }, orders: { $addToSet: '$_id' } } },
      { $project: { _id: 0, revenue: 1, unitsSold: 1, orders: { $size: '$orders' } } }]),
    Order.aggregate([...lines,
      { $group: { _id: '$items.product', name: { $first: '$items.name' }, unitsSold: { $sum: '$items.quantity' }, revenue: { $sum: lineRevenue } } },
      { $sort: { unitsSold: -1 } }, { $limit: 5 }]),
    Order.aggregate([...lines,
      { $lookup: { from: 'products', localField: 'items.product', foreignField: '_id', as: 'p' } },
      { $unwind: '$p' },
      { $group: { _id: '$p.category', revenue: { $sum: lineRevenue }, unitsSold: { $sum: '$items.quantity' } } },
      { $sort: { revenue: -1 } }]),
    Order.aggregate([...(sellerId ? [{ $match: { 'items.seller': sellerId } }] : []), { $group: { _id: '$status', count: { $sum: 1 } } }]),
    Order.aggregate([...lines,
      { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } }, revenue: { $sum: lineRevenue } } },
      { $sort: { _id: -1 } }, { $limit: 7 }, { $sort: { _id: 1 } }]),
  ]);
  return { totals: totals[0] || { revenue: 0, unitsSold: 0, orders: 0 }, topProducts, byCategory, byStatus, daily };
};

exports.adminStats = asyncHandler(async (req, res) => {
  const [stats, usersByRole, productCount] = await Promise.all([
    buildStats(null),
    User.aggregate([{ $group: { _id: '$role', count: { $sum: 1 } } }]),
    Product.countDocuments(),
  ]);
  res.json({ success: true, data: { ...stats, usersByRole, productCount } });
});

exports.sellerStats = asyncHandler(async (req, res) => {
  const sellerId = new mongoose.Types.ObjectId(req.user._id);
  const [stats, productCount, lowStock] = await Promise.all([
    buildStats(sellerId),
    Product.countDocuments({ seller: sellerId }),
    Product.find({ seller: sellerId, stock: { $lte: 5 } }).select('name stock'),
  ]);
  res.json({ success: true, data: { ...stats, productCount, lowStock } });
});
