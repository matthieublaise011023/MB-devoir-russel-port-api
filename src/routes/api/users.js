// ============================================================
// src/routes/api/users.js — Routes users
// ============================================================

// Importe Express pour créer un routeur
const express = require('express');

// Crée un routeur Express
const router = express.Router();

// Importe les contrôleurs users
const {
  list,
  getOne,
  create,
  update,
  remove,
} = require('../../controllers/userController');

// Importe les middlewares d'authentification
const { requireAuth, requireAdmin } = require('../../middlewares/auth');

// ============================================================
// GET /api/users — Liste tous les utilisateurs (admin only)
// ============================================================

/**
 * @openapi
 * /api/users:
 *   get:
 *     summary: Liste tous les utilisateurs
 *     description: Réservé aux administrateurs.
 *     tags: [Users]
 *     security:
 *       - cookieAuth: []
 *     responses:
 *       200:
 *         description: Liste des utilisateurs
 *       401:
 *         description: Non authentifié
 *       403:
 *         description: Accès refusé (non admin)
 */
router.get('/', requireAuth, requireAdmin, list);

// ============================================================
// POST /api/users — Créer un utilisateur (admin only)
// ============================================================

/**
 * @openapi
 * /api/users:
 *   post:
 *     summary: Créer un utilisateur
 *     description: Réservé aux administrateurs.
 *     tags: [Users]
 *     security:
 *       - cookieAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [username, email, password]
 *             properties:
 *               username:
 *                 type: string
 *                 example: jdupont
 *               email:
 *                 type: string
 *                 example: jdupont@example.com
 *               password:
 *                 type: string
 *                 example: Password1234!
 *               role:
 *                 type: string
 *                 enum: [user, admin]
 *                 default: user
 *     responses:
 *       201:
 *         description: Utilisateur créé
 *       400:
 *         description: Données invalides
 *       409:
 *         description: Email ou username déjà utilisé
 */
router.post('/', requireAuth, requireAdmin, create);

// ============================================================
// GET /api/users/:email — Détail d'un utilisateur
// ============================================================

/**
 * @openapi
 * /api/users/{email}:
 *   get:
 *     summary: Détail d'un utilisateur
 *     description: Accessible aux admins ou à l'utilisateur lui-même.
 *     tags: [Users]
 *     security:
 *       - cookieAuth: []
 *     parameters:
 *       - in: path
 *         name: email
 *         required: true
 *         schema:
 *           type: string
 *         example: jdupont@example.com
 *     responses:
 *       200:
 *         description: Utilisateur trouvé
 *       404:
 *         description: Utilisateur introuvable
 */
router.get('/:email', requireAuth, getOne);

// ============================================================
// PUT /api/users/:email — Modifier un utilisateur
// ============================================================

/**
 * @openapi
 * /api/users/{email}:
 *   put:
 *     summary: Modifier un utilisateur
 *     description: Admin ou l'utilisateur lui-même. currentPassword requis si un non-admin change email/password.
 *     tags: [Users]
 *     security:
 *       - cookieAuth: []
 *     parameters:
 *       - in: path
 *         name: email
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
 *               username:
 *                 type: string
 *               email:
 *                 type: string
 *               password:
 *                 type: string
 *               currentPassword:
 *                 type: string
 *               role:
 *                 type: string
 *                 enum: [user, admin]
 *     responses:
 *       200:
 *         description: Utilisateur mis à jour
 *       403:
 *         description: Accès refusé
 *       404:
 *         description: Utilisateur introuvable
 */
router.put('/:email', requireAuth, update);

// ============================================================
// DELETE /api/users/:email — Supprimer un utilisateur (admin only)
// ============================================================

/**
 * @openapi
 * /api/users/{email}:
 *   delete:
 *     summary: Supprimer un utilisateur
 *     description: Réservé aux administrateurs.
 *     tags: [Users]
 *     security:
 *       - cookieAuth: []
 *     parameters:
 *       - in: path
 *         name: email
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Utilisateur supprimé
 *       404:
 *         description: Utilisateur introuvable
 */
router.delete('/:email', requireAuth, requireAdmin, remove);

// ============================================================
// Export du routeur
// ============================================================

// Exporte le routeur pour montage dans app.js
module.exports = router;