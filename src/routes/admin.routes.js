const router = require('express').Router();
const admin = require('../controllers/admin.controller');
const orders = require('../controllers/order.controller');
const { protect, authorize } = require('../middleware/auth');

router.use(protect, authorize('admin'));
router.get('/users', admin.listUsers);
router.put('/users/:id/status', admin.setUserStatus);
router.delete('/users/:id', admin.deleteUser);
router.get('/orders', orders.allOrders);
router.get('/stats', admin.adminStats);

module.exports = router;
