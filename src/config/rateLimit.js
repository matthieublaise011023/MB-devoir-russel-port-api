// ============================================================
// src/config/rateLimit.js — Rate limiting
// ============================================================

// Importe express-rate-limit
const rateLimit = require('express-rate-limit');

// ============================================================
// Limiteur pour les routes de login (anti-bruteforce)
// ============================================================

// Limite à 5 tentatives de connexion par IP toutes les 15 minutes
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes en ms
  max: 5, // 5 requêtes max par fenêtre
  message: 'Trop de tentatives de connexion, réessayez plus tard.',
  // Réponse JSON personnalisée (au lieu du message texte par défaut)
  handler: (req, res) => {
    return res.status(429).json({
      success: false,
      message: 'Trop de tentatives de connexion, réessayez dans 15 minutes.',
    });
  },
});

// Exporte le limiteur
module.exports = { loginLimiter };