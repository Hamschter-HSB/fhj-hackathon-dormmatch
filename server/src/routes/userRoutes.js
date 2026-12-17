const express = require('express');
const router = express.Router();
const userController = require('../controllers/UserController');
const databaseSeeder = require('../database/DatabaseSeeder');
const { verifyToken, requireAdmin } = require('../middlewares/authMiddleware');

/**
 * User Management Routes (OOP Architecture)
 */
router.get('/', userController.getAll);
router.get('/stats', userController.getStats);
router.get('/:id', userController.getById);
router.post('/', userController.create);
router.put('/:id', userController.update);
router.put('/:id/verify', userController.toggleVerification);
router.delete('/:id', userController.delete);

// Reset SQLite database to default seed state
router.post('/reset', async (req, res) => {
  try {
    await databaseSeeder.reset();
    const stats = await userController.userService.getStats();
    return res.json({
      success: true,
      message: 'SQLite database reset and re-seeded successfully with Students, Landlords, and Admins.',
      stats
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

module.exports = router;
