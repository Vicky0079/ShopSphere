const router = require('express').Router();
const c = require('../controllers/user.controller');
const { protect } = require('../middleware/auth');

router.post('/register', c.register);
router.post('/login', c.login);
router.post('/refresh-token', c.refreshToken);

router.use(protect); // everything below requires a valid access token
router.post('/logout', c.logout);
router.route('/profile').get(c.getProfile).put(c.updateProfile);
router.put('/change-password', c.changePassword);

module.exports = router;
