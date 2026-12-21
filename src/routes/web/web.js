// ============================================================
// src/routes/web/web.js — Routes des pages web
// ============================================================

// Importe Express pour créer un routeur
const express = require('express');

// Crée un routeur Express
const router = express.Router();

// Importe les contrôleurs web
const {
  loginPage,
  loginWeb,
  logoutWeb,
  dashboard,
} = require('../../controllers/webController');

// Importe le middleware d'authentification
const { requireAuth } = require('../../middlewares/auth');

// Importe le rate limiter pour les routes de login
const { loginLimiter } = require('../../config/rateLimit');

// ============================================================
// GET / — Page d'accueil (formulaire de login)
// ============================================================

// Route publique : affiche le formulaire de login
router.get('/', loginPage);

// ============================================================
// POST /login — Connexion (formulaire web)
// ============================================================

// Route publique : traite le formulaire de login
router.post('/login',loginLimiter, loginWeb);

// ============================================================
// GET /logout — Déconnexion (web)
// ============================================================

// Route protégée : détruit la session et redirige vers /
router.get('/logout', requireAuth, logoutWeb);

// ============================================================
// GET /dashboard — Tableau de bord
// ============================================================

// Route protégée : affiche le dashboard
router.get('/dashboard', requireAuth, dashboard);

// ============================================================
// Export du routeur
// ============================================================

// Exporte le routeur pour montage dans app.js
module.exports = router;