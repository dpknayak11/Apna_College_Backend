const express = require('express');
const attemptController = require('../controllers/attemptController');
const authMiddleware = require('../middleware/authMiddleware');

const router = express.Router();

// Protected routes - all require authentication
router.get('/', authMiddleware.verifyToken, attemptController.getAll);
router.post('/get', authMiddleware.verifyToken, attemptController.get);
router.post('/create-update', authMiddleware.verifyToken, attemptController.createUpdate);
router.get('/all-prograss', authMiddleware.verifyToken, attemptController.getAllProgress);



module.exports = router;
