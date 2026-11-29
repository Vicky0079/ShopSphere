const router = require('express').Router();
const c = require('../controllers/cart.controller');
const { protect, authorize } = require('../middleware/auth');

router.use(protect, authorize('customer')); // middleware chaining (Lecture 17)
router.route('/').get(c.getCart).delete(c.clearCart);
router.post('/items', c.addItem);
router.route('/items/:productId').put(c.updateItem).delete(c.removeItem);

module.exports = router;
