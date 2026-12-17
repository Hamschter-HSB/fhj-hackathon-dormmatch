const express = require('express');
const router = express.Router();
const listingController = require('../controllers/ListingController');
const { verifyToken } = require('../middlewares/authMiddleware');

function optionalAuth(req, res, next) {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    return verifyToken(req, res, next);
  }
  next();
}

/**
 * Listing Routes (OOP Architecture)
 */
router.get('/', listingController.getAll);
router.get('/:id', listingController.getById);
router.post('/', optionalAuth, listingController.create);
router.put('/:id', optionalAuth, listingController.update);
router.put('/:id/units/:unitId', optionalAuth, listingController.manageUnit);
router.delete('/:id', optionalAuth, listingController.delete);

module.exports = router;
