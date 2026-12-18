const express = require('express');
const router = express.Router();
const contactController = require('../controllers/contactController');
const auth = require('../middleware/auth');
const admin = require('../middleware/admin');
const botProtection = require('../middleware/botProtection');
const { submissionLimiter } = require('../middleware/rateLimiters');

router.post('/', submissionLimiter, botProtection, contactController.create);

router.get('/', auth, admin, contactController.getAll);
router.get('/:id', auth, admin, contactController.getById);
router.patch('/:id/status', auth, admin, contactController.updateStatus);
router.delete('/:id', auth, admin, contactController.delete);

module.exports = router;
