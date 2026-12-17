const express = require('express');
const router = express.Router();
const applicationController = require('../controllers/ApplicationController');
const { verifyToken } = require('../middlewares/authMiddleware');

/**
 * Application Routes (OOP Architecture)
 */
router.get('/', applicationController.getAll);
router.post('/', applicationController.create);
router.put('/:id/status', applicationController.updateStatus);
router.post('/:id/assign', applicationController.assignRoom);

module.exports = router;
