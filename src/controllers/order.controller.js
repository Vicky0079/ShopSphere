// Orders: place (with atomic stock reservation), view, cancel, status updates
const Order = require('../models/Order');
const Cart = require('../models/Cart');
const Product = require('../models/Product');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');

const STATUSES = ['Pending', 'Confirmed', 'Shipped', 'Delivered', 'Cancelled'];

const restock = (items) =>
  Promise.all(items.map((i) => Product.updateOne({ _id: i.product }, { $inc: { stock: i.quantity } })));

// POST /api/orders  — body: { items?: [{productId, quantity}], shippingAddress, paymentMethod? }
// If items is omitted, the customer's cart is checked out.
exports.placeOrder = asyncHandler(async (req, res) => {
  const { shippingAddress, paymentMethod } = req.body;
  if (!shippingAddress) throw new ApiError(400, 'shippingAddress is required');

  let items = req.body.items;
  let fromCart = false;
  if (!Array.isArray(items) || items.length === 0) {
    const cart = await Cart.findOne({ user: req.user._id });
    items = (cart ? cart.items : []).map((i) => ({ productId: i.product, quantity: i.quantity }));
    fromCart = true;
  }
  if (items.length === 0) throw new ApiError(400, 'No items to order');

  const reserved = [];
  const orderItems = [];
  try {
    for (const it of items) {
      const quantity = Number(it.quantity);
      if (!Number.isInteger(quantity) || quantity < 1) throw new ApiError(400, 'Quantity must be a positive integer');
      // Atomic check-and-decrement prevents overselling under concurrent orders
      const product = await Product.findOneAndUpdate(
        { _id: it.productId, isActive: true, stock: { $gte: quantity } },
        { $inc: { stock: -quantity } },
        { new: true }
      );
      if (!product) {
        const exists = await Product.findById(it.productId);
        throw exists ? new ApiError(409, `Insufficient stock for ${exists.name}`) : new ApiError(404, 'Product not found');
      }
      reserved.push({ product: product._id, quantity });
      orderItems.push({ product: product._id, name: product.name, image: product.images && product.images[0], price: product.price, quantity, seller: product.seller });
    }
    const totalAmount = orderItems.reduce((s, i) => s + i.price * i.quantity, 0);
    const order = await Order.create({ user: req.user._id, items: orderItems, shippingAddress, paymentMethod, totalAmount });
    if (fromCart) await Cart.updateOne({ user: req.user._id }, { $set: { items: [] } });
    res.status(201).json({
      success: true,
      message: 'Order placed successfully',
      data: { orderId: order.orderNumber, id: order._id, status: order.status, totalAmount },
    });
  } catch (err) {
    await restock(reserved); // roll back reserved stock
    throw err;
  }
});

exports.myOrders = asyncHandler(async (req, res) => {
  const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
  res.json({ success: true, count: orders.length, data: orders });
});

exports.getOrder = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id).populate('user', 'name email');
  if (!order) throw new ApiError(404, 'Order not found');
  const isOwner = order.user._id.equals(req.user._id);
  const isSeller = order.items.some((i) => i.seller.equals(req.user._id));
  if (!isOwner && !isSeller && req.user.role !== 'admin') throw new ApiError(403, 'Not allowed to view this order');
  res.json({ success: true, data: order });
});

exports.cancelOrder = asyncHandler(async (req, res) => {
  const order = await Order.findOne({ _id: req.params.id, user: req.user._id });
  if (!order) throw new ApiError(404, 'Order not found');
  if (!['Pending', 'Confirmed'].includes(order.status)) throw new ApiError(400, `Cannot cancel an order that is ${order.status}`);
  order.status = 'Cancelled';
  await order.save();
  await restock(order.items);
  res.json({ success: true, message: 'Order cancelled', data: order });
});

// Seller: orders that contain at least one of the seller's products (only their items are shown)
exports.sellerOrders = asyncHandler(async (req, res) => {
  const orders = await Order.find({ 'items.seller': req.user._id }).sort({ createdAt: -1 }).populate('user', 'name email');
  const data = orders.map((o) => {
    const obj = o.toObject();
    obj.items = obj.items.filter((i) => i.seller.equals(req.user._id));
    return obj;
  });
  res.json({ success: true, count: data.length, data });
});

// Seller (own orders) or Admin (any order)
exports.updateStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;
  if (!STATUSES.includes(status)) throw new ApiError(400, `Status must be one of: ${STATUSES.join(', ')}`);
  const order = await Order.findById(req.params.id);
  if (!order) throw new ApiError(404, 'Order not found');
  if (['Delivered', 'Cancelled'].includes(order.status)) throw new ApiError(400, `Order is already ${order.status}`);

  if (req.user.role === 'seller') {
    if (!order.items.some((i) => i.seller.equals(req.user._id))) throw new ApiError(403, 'This order has none of your products');
    if (!['Confirmed', 'Shipped', 'Delivered'].includes(status)) throw new ApiError(403, 'Sellers can set Confirmed, Shipped or Delivered');
  }
  if (status === 'Cancelled') await restock(order.items);
  order.status = status;
  await order.save();
  res.json({ success: true, message: `Order marked ${status}`, data: order });
});

exports.allOrders = asyncHandler(async (req, res) => {
  const filter = req.query.status ? { status: req.query.status } : {};
  const orders = await Order.find(filter).sort({ createdAt: -1 }).populate('user', 'name email');
  res.json({ success: true, count: orders.length, data: orders });
});
