// ============================================================
// src/routes/api/catways.js — Routes catways
// ============================================================

// Importe Express pour créer un routeur
const express = require('express');

// Crée un routeur Express
const router = express.Router();

// Importe les contrôleurs catways
const {
  list,
  getOne,
  create,
  update,
  remove,
} = require('../../controllers/catwayController');

// Importe le middleware d'authentification
const { requireAuth } = require('../../middlewares/auth');

// ============================================================
// GET /api/catways — Liste tous les catways
// ============================================================

/**
 * @openapi
 * /api/catways:
 *   get:
 *     summary: Liste tous les catways
 *     tags: [Catways]
 *     security:
 *       - cookieAuth: []
 *     responses:
 *       200:
 *         description: Liste des catways
 *       401:
 *         description: Non authentifié
 */
router.get('/', requireAuth, list);

// ============================================================
// POST /api/catways — Créer un catway
// ============================================================

/**
 * @openapi
 * /api/catways:
 *   post:
 *     summary: Créer un catway
 *     tags: [Catways]
 *     security:
 *       - cookieAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [catwayNumber, catwayType, catwayState]
 *             properties:
 *               catwayNumber:
 *                 type: integer
 *                 example: 1
 *               catwayType:
 *                 type: string
 *                 enum: [long, short]
 *                 example: long
 *               catwayState:
 *                 type: string
 *                 example: Bon état
 *     responses:
 *       201:
 *         description: Catway créé
 *       400:
 *         description: Données invalides
 *       409:
 *         description: Numéro déjà utilisé
 */
router.post('/', requireAuth, create);

// ============================================================
// GET /api/catways/:id — Détail d'un catway
// ============================================================

/**
 * @openapi
 * /api/catways/{id}:
 *   get:
 *     summary: Détail d'un catway
 *     tags: [Catways]
 *     security:
 *       - cookieAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Numéro du catway
 *         example: 1
 *     responses:
 *       200:
 *         description: Catway trouvé
 *       404:
 *         description: Catway introuvable
 */
router.get('/:id', requireAuth, getOne);

// ============================================================
// PUT /api/catways/:id — Modifier un catway (catwayState uniquement)
// ============================================================

/**
 * @openapi
 * /api/catways/{id}:
 *   put:
 *     summary: Modifier l'état d'un catway
 *     description: Seul catwayState est modifiable.
 *     tags: [Catways]
 *     security:
 *       - cookieAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [catwayState]
 *             properties:
 *               catwayState:
 *                 type: string
 *                 example: Excellent état
 *     responses:
 *       200:
 *         description: Catway mis à jour
 *       404:
 *         description: Catway introuvable
 */
router.put('/:id', requireAuth, update);

// ============================================================
// DELETE /api/catways/:id — Supprimer un catway
// ============================================================

/**
 * @openapi
 * /api/catways/{id}:
 *   delete:
 *     summary: Supprimer un catway
 *     tags: [Catways]
 *     security:
 *       - cookieAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Catway supprimé
 *       404:
 *         description: Catway introuvable
 */
router.delete('/:id', requireAuth, remove);

// ============================================================
// Export du routeur
// ============================================================

// Exporte le routeur pour montage dans app.js
module.exports = router;