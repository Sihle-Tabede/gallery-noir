const express = require('express');

const mediaController = require('../controllers/mediaController');
const auth = require('../middleware/auth');
const admin = require('../middleware/admin');

const router = express.Router();

// Authorised before the body is read, so strangers cannot make the server buffer uploads.
router.post('/', auth, admin, express.raw({ type: 'image/*', limit: '4mb' }), mediaController.upload);

// A regular-expression route safely captures nested paths such as
// /artworks/portraits/fragmented-gaze.webp under the /api/media mount.
router.get(/^\/(.+)$/, mediaController.getByPath);

module.exports = router;
