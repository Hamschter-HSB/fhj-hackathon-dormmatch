const express = require('express');
const router = express.Router();
const reviewController = require('../controllers/ReviewController');
const { verifyToken, requireAdmin } = require('../middlewares/authMiddleware');

router.get('/listing/:listingId', reviewController.getByListing);
router.post('/', verifyToken, reviewController.create);
router.get('/', verifyToken, requireAdmin, reviewController.getAll);
router.delete('/:id', verifyToken, requireAdmin, reviewController.delete);

module.exports = router;
