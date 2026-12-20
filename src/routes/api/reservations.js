// ============================================================
// src/routes/api/reservations.js — Routes reservations
// ============================================================

// Importe Express pour créer un routeur
const express = require('express');

// Crée un routeur avec mergeParams: true
// → permet de récupérer :id du parent (/api/catways/:id/reservations)
const router = express.Router({ mergeParams: true });

// Importe les contrôleurs reservations
const {
  listByCatway,
  getOne,
  create,
  update,
  remove,
} = require('../../controllers/reservationController');

// Importe le middleware d'authentification
const { requireAuth } = require('../../middlewares/auth');

// ============================================================
// GET /api/catways/:id/reservations — Liste les réservations d'un catway
// ============================================================

/**
 * @openapi
 * /api/catways/{id}/reservations:
 *   get:
 *     summary: Liste les réservations d'un catway
 *     tags: [Reservations]
 *     security:
 *       - cookieAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Numéro du catway
 *     responses:
 *       200:
 *         description: Liste des réservations
 *       404:
 *         description: Catway introuvable
 */
router.get('/', requireAuth, listByCatway);

// ============================================================
// POST /api/catways/:id/reservations — Créer une réservation
// ============================================================

/**
 * @openapi
 * /api/catways/{id}/reservations:
 *   post:
 *     summary: Créer une réservation sur un catway
 *     tags: [Reservations]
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
 *             required: [clientName, boatName, startDate, endDate]
 *             properties:
 *               clientName:
 *                 type: string
 *                 example: Jean Dupont
 *               boatName:
 *                 type: string
 *                 example: Le marin
 *               startDate:
 *                 type: string
 *                 format: date
 *                 example: "2026-07-01"
 *               endDate:
 *                 type: string
 *                 format: date
 *                 example: "2026-07-10"
 *     responses:
 *       201:
 *         description: Réservation créée
 *       400:
 *         description: Données invalides
 *       404:
 *         description: Catway introuvable
 *       409:
 *         description: Chevauchement avec une autre réservation
 */
router.post('/', requireAuth, create);

// ============================================================
// GET /api/catways/:id/reservations/:idReservation — Détail d'une réservation
// ============================================================

/**
 * @openapi
 * /api/catways/{id}/reservations/{idReservation}:
 *   get:
 *     summary: Détail d'une réservation
 *     tags: [Reservations]
 *     security:
 *       - cookieAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *       - in: path
 *         name: idReservation
 *         required: true
 *         schema:
 *           type: string
 *         description: _id MongoDB de la réservation
 *     responses:
 *       200:
 *         description: Réservation trouvée
 *       404:
 *         description: Réservation introuvable
 */
router.get('/:idReservation', requireAuth, getOne);

// ============================================================
// PUT /api/catways/:id/reservations/:idReservation — Modifier une réservation
// ============================================================

/**
 * @openapi
 * /api/catways/{id}/reservations/{idReservation}:
 *   put:
 *     summary: Modifier une réservation
 *     tags: [Reservations]
 *     security:
 *       - cookieAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *       - in: path
 *         name: idReservation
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
 *               clientName:
 *                 type: string
 *               boatName:
 *                 type: string
 *               startDate:
 *                 type: string
 *                 format: date
 *               endDate:
 *                 type: string
 *                 format: date
 *     responses:
 *       200:
 *         description: Réservation mise à jour
 *       404:
 *         description: Réservation introuvable
 *       409:
 *         description: Chevauchement
 */
router.put('/:idReservation', requireAuth, update);

// ============================================================
// DELETE /api/catways/:id/reservations/:idReservation — Supprimer une réservation
// ============================================================

/**
 * @openapi
 * /api/catways/{id}/reservations/{idReservation}:
 *   delete:
 *     summary: Supprimer une réservation
 *     tags: [Reservations]
 *     security:
 *       - cookieAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *       - in: path
 *         name: idReservation
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Réservation supprimée
 *       404:
 *         description: Réservation introuvable
 */
router.delete('/:idReservation', requireAuth, remove);

// ============================================================
// Export du routeur
// ============================================================

// Exporte le routeur pour montage dans app.js
module.exports = router;