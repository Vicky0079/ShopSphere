// Shopping cart (customer only)
const Cart = require('../models/Cart');
const Product = require('../models/Product');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');

const getOrCreateCart = (userId) =>
  Cart.findOneAndUpdate({ user: userId }, { $setOnInsert: { user: userId } }, { upsert: true, new: true });

const respond = async (res, cart, message) => {
  await cart.populate('items.product', 'name brand price mrp images stock isActive category');
  const items = cart.items.filter((i) => i.product && i.product.isActive);
  const totalAmount = items.reduce((sum, i) => sum + i.product.price * i.quantity, 0);
  res.json({ success: true, ...(message && { message }), data: { items, totalAmount } });
};

exports.getCart = asyncHandler(async (req, res) => respond(res, await getOrCreateCart(req.user._id)));

exports.addItem = asyncHandler(async (req, res) => {
  const { productId } = req.body;
  const quantity = Number(req.body.quantity ?? 1);
  if (!Number.isInteger(quantity) || quantity < 1) throw new ApiError(400, 'Quantity must be a positive integer');
  const product = await Product.findOne({ _id: productId, isActive: true });
  if (!product) throw new ApiError(404, 'Product not found');

  const cart = await getOrCreateCart(req.user._id);
  const existing = cart.items.find((i) => i.product.equals(productId));
  const newQty = (existing ? existing.quantity : 0) + quantity;
  if (newQty > product.stock) throw new ApiError(409, `Only ${product.stock} unit(s) of ${product.name} in stock`);
  if (existing) existing.quantity = newQty;
  else cart.items.push({ product: productId, quantity });
  await cart.save();
  await respond(res, cart, 'Item added to cart');
});

exports.updateItem = asyncHandler(async (req, res) => {
  const quantity = Number(req.body.quantity);
  if (!Number.isInteger(quantity) || quantity < 1) throw new ApiError(400, 'Quantity must be a positive integer');
  const product = await Product.findById(req.params.productId);
  if (!product) throw new ApiError(404, 'Product not found');
  if (quantity > product.stock) throw new ApiError(409, `Only ${product.stock} unit(s) in stock`);
  const cart = await getOrCreateCart(req.user._id);
  const item = cart.items.find((i) => i.product.equals(req.params.productId));
  if (!item) throw new ApiError(404, 'Item not in cart');
  item.quantity = quantity;
  await cart.save();
  await respond(res, cart, 'Cart updated');
});

exports.removeItem = asyncHandler(async (req, res) => {
  const cart = await getOrCreateCart(req.user._id);
  cart.items = cart.items.filter((i) => !i.product.equals(req.params.productId));
  await cart.save();
  await respond(res, cart, 'Item removed');
});

exports.clearCart = asyncHandler(async (req, res) => {
  const cart = await getOrCreateCart(req.user._id);
  cart.items = [];
  await cart.save();
  await respond(res, cart, 'Cart cleared');
});
