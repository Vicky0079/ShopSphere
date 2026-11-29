const router = require('express').Router();
const { sellerStats } = require('../controllers/admin.controller');
const { protect, authorize } = require('../middleware/auth');

router.get('/stats', protect, authorize('seller'), sellerStats);
module.exports = router;
