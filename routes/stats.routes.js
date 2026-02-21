const express = require('express');
const router = express.Router();
const statsController = require('../controllers/stats.controller');
const protect = require('../middleware/auth');
const authorize = require('../middleware/authorize');

router.use(protect);

/**
 * @swagger
 * tags:
 *   name: Statistics
 *   description: Statistics and reporting endpoints
 */

/**
 * @swagger
 * /api/stats/dashboard:
 *   get:
 *     summary: Obtenir les statistiques du tableau de bord
 *     tags: [Statistics]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Statistiques générales
 */
router.get('/dashboard', statsController.getDashboardStats);

/**
 * @swagger
 * /api/stats/recovery:
 *   get:
 *     summary: Obtenir les statistiques de recouvrement
 *     tags: [Statistics]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Statistiques de performance de recouvrement
 */
router.get('/recovery', statsController.getRecoveryStats);

/**
 * @swagger
 * /api/stats/agents:
 *   get:
 *     summary: Obtenir les statistiques par agent
 *     tags: [Statistics]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Statistiques par agent
 */
router.get('/agents', authorize('admin', 'manager'), statsController.getAgentStats);

module.exports = router;
