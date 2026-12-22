const express = require('express');
const router = express.Router();
router.use((_req,res,next)=>{res.set('Cache-Control','no-store');next();});
const orderController = require('../controllers/orderController');
const auth = require('../middleware/auth');
const admin = require('../middleware/admin');
const env = require('../config/env');
const { orderLimiter } = require('../middleware/rateLimiters');

const requireOrdersEnabled = (_req, res, next) => (env.ordersEnabled
    ? next()
    : res.status(503).json({ message: 'Online ordering is not open yet. Please send the studio an inquiry.' }));

router.post('/', auth, requireOrdersEnabled, orderLimiter, orderController.createOrder);
router.get('/me', auth, orderController.getMyOrders); // user's own orders
router.get('/all', auth, admin, orderController.getAll);
router.patch('/:id/status', auth, admin, orderController.updateStatus);
router.get('/:id', auth, orderController.getById);   // own order (or admin)

module.exports = router;
