const router = require('express').Router();
const c = require('../controllers/product.controller');
const { protect, authorize } = require('../middleware/auth');

router.get('/', c.listProducts);                                              // public
router.get('/seller/mine', protect, authorize('seller'), c.myProducts);       // must be before '/:id'
router.get('/:id', c.getProduct);                                             // public
router.post('/', protect, authorize('seller', 'admin'), c.createProduct);
router.put('/:id', protect, authorize('seller', 'admin'), c.updateProduct);
router.delete('/:id', protect, authorize('seller', 'admin'), c.deleteProduct);

module.exports = router;
