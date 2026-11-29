const router = require('express').Router();
const c = require('../controllers/order.controller');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);
router.post('/', authorize('customer'), c.placeOrder);
router.get('/my-orders', authorize('customer'), c.myOrders);
router.get('/seller/orders', authorize('seller'), c.sellerOrders);   // before '/:id'
router.get('/:id', c.getOrder);                                      // owner / involved seller / admin (checked in controller)
router.put('/:id/cancel', authorize('customer'), c.cancelOrder);
router.put('/:id/status', authorize('seller', 'admin'), c.updateStatus);

module.exports = router;
