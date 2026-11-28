const express = require('express');
const router = express.Router();
const controller = require('../controllers/compilerController');
const { executionLimiter, generalLimiter } = require('../middleware/rateLimiter');

router.get('/health', generalLimiter, controller.healthCheck);
router.get('/languages', generalLimiter, controller.getLanguages);
router.post('/execute', executionLimiter, controller.executeCode);
router.get('/execute/:token', generalLimiter, controller.getResult);

module.exports = router;
