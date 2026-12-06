const express = require('express');
const wishlistController = require('../controllers/wishlistController');
const { requireAuth } = require('../middleware/auth');
const { validateBody } = require('../middleware/validate');

const router = express.Router();

router.get('/', requireAuth, wishlistController.myWishlists);
router.post('/', requireAuth, validateBody(['title']), wishlistController.create);
router.get('/share/:slug', wishlistController.getPublicBySlug);
router.patch('/:id', requireAuth, wishlistController.update);
router.post('/:id/items', requireAuth, validateBody(['name']), wishlistController.addItem);

module.exports = router;