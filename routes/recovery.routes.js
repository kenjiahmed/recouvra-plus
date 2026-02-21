const express = require('express');
const router = express.Router();
const recoveryController = require('../controllers/recovery.controller');
const protect = require('../middleware/auth');
const authorize = require('../middleware/authorize');
const validate = require('../middleware/validate');
const { createRecoveryActionSchema, updateRecoveryActionSchema } = require('../validations/index');

router.use(protect);

/**
 * @swagger
 * tags:
 *   name: Recovery
 *   description: Recovery action management endpoints
 */

/**
 * @swagger
 * /api/recovery:
 *   get:
 *     summary: Obtenir toutes les actions de recouvrement
 *     tags: [Recovery]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [planifiee, en_cours, completee, echouee, annulee]
 *       - in: query
 *         name: type
 *         schema:
 *           type: string
 *           enum: [email, telephone, courrier, mise_en_demeure, huissier, tribunal, visite]
 *       - in: query
 *         name: invoice
 *         schema:
 *           type: string
 *       - in: query
 *         name: assignedTo
 *         schema:
 *           type: string
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 10
 *     responses:
 *       200:
 *         description: Liste des actions de recouvrement
 *   post:
 *     summary: Créer une action de recouvrement
 *     tags: [Recovery]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - invoice
 *               - type
 *               - scheduledDate
 *               - assignedTo
 *             properties:
 *               invoice:
 *                 type: string
 *               type:
 *                 type: string
 *                 enum: [email, telephone, courrier, mise_en_demeure, huissier, tribunal, visite]
 *               scheduledDate:
 *                 type: string
 *                 format: date
 *               assignedTo:
 *                 type: string
 *               notes:
 *                 type: string
 *     responses:
 *       201:
 *         description: Action créée
 */
router.route('/')
  .get(recoveryController.getAllRecoveryActions)
  .post(validate(createRecoveryActionSchema), recoveryController.createRecoveryAction);

/**
 * @swagger
 * /api/recovery/{id}:
 *   get:
 *     summary: Obtenir une action de recouvrement par ID
 *     tags: [Recovery]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Action trouvée
 *       404:
 *         description: Action non trouvée
 *   put:
 *     summary: Mettre à jour une action de recouvrement
 *     tags: [Recovery]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               status:
 *                 type: string
 *                 enum: [planifiee, en_cours, completee, echouee, annulee]
 *               result:
 *                 type: string
 *               notes:
 *                 type: string
 *               completedDate:
 *                 type: string
 *                 format: date
 *     responses:
 *       200:
 *         description: Action mise à jour
 *   delete:
 *     summary: Supprimer une action de recouvrement
 *     tags: [Recovery]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Action supprimée
 */
router.route('/:id')
  .get(recoveryController.getRecoveryActionById)
  .put(validate(updateRecoveryActionSchema), recoveryController.updateRecoveryAction)
  .delete(authorize('admin', 'manager'), recoveryController.deleteRecoveryAction);

module.exports = router;
