const express = require('express');
const router = express.Router();
const authController = require('../controllers/AuthController');
const { verifyToken } = require('../middlewares/authMiddleware');

/**
 * Authentication Routes (OOP Architecture)
 */
router.post('/register', authController.register);
router.post('/login', authController.login);
router.get('/me', verifyToken, authController.getMe);
router.put('/me', verifyToken, authController.updateMe);

module.exports = router;
