const express = require('express');
const problemController = require('../controllers/problemController');
const authMiddleware = require('../middleware/authMiddleware');

const router = express.Router();
// Public routes
router.get('/', problemController.getAllProblems);
// Protected routes - Bulk operations only
router.post('/bulk/upload', problemController.bulkUploadProblems);

module.exports = router;
