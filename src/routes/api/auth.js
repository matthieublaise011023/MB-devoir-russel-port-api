// ============================================================
// src/routes/api/auth.js — Routes d'authentification
// ============================================================

// Importe Express pour créer un routeur
const express = require('express');

// Crée un routeur Express (mini-application pour un groupe de routes)
const router = express.Router();

// Importe les contrôleurs d'auth
const { login, logout } = require('../../controllers/authController');

// Importe le rate limiter défini dans app.js pour le login
const { loginLimiter } = require('../../config/rateLimit');

// ============================================================
// POST /api/login — Connexion
// ============================================================

/**
 * @openapi
 * /api/login:
 *   post:
 *     summary: Connexion utilisateur
 *     description: Authentifie un utilisateur par email ou username et crée une session.
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [identifier, password]
 *             properties:
 *               identifier:
 *                 type: string
 *                 description: Email ou nom d'utilisateur
 *                 example: admin@russel.fr
 *               password:
 *                 type: string
 *                 example: Admin1234!
 *     responses:
 *       200:
 *         description: Connexion réussie
 *       400:
 *         description: Champs manquants
 *       401:
 *         description: Identifiants invalides
 *       429:
 *         description: Trop de tentatives
 */
router.post('/login', loginLimiter, login);

// ============================================================
// GET /api/logout — Déconnexion
// ============================================================

/**
 * @openapi
 * /api/logout:
 *   get:
 *     summary: Déconnexion utilisateur
 *     description: Détruit la session et supprime le cookie.
 *     tags: [Auth]
 *     responses:
 *       200:
 *         description: Déconnexion réussie
 */
router.get('/logout', logout);

// ============================================================
// Export du routeur
// ============================================================

// Exporte le routeur pour montage dans app.js
module.exports = router;