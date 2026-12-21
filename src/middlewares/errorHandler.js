// ============================================================
// src/middlewares/errorHandler.js — Gestion centralisée des erreurs
// ============================================================

/**
 * Middleware de gestion d'erreurs Express.
 * Doit être monté EN DERNIER dans app.js (après toutes les routes).
 * @param {Error} err - L'erreur
 * @param {import('express').Request} req - Requête Express
 * @param {import('express').Response} res - Réponse Express
 * @param {import('express').NextFunction} next - Fonction suivante
 */
function errorHandler(err, req, res, next) {
  // Log l'erreur côté serveur (pour le débogage)
  console.error('❌ Erreur non gérée :', err.message);

  // Détermine le code HTTP à renvoyer
  let status = err.status || 500;
  let message = err.message || 'Erreur serveur';

  // Gestion des erreurs Mongoose connues
  if (err.name === 'ValidationError') {
    status = 400;
    message = Object.values(err.errors).map((e) => e.message).join(', ');
  } else if (err.name === 'CastError') {
    status = 400;
    message = 'Identifiant invalide';
  } else if (err.code === 11000) {
    status = 409;
    message = 'Cette valeur existe déjà';
  }

  // Si c'est une requête API → réponse JSON
  if (req.originalUrl.startsWith('/api')) {
    return res.status(status).json({
      success: false,
      message,
    });
  }

  // Sinon (route web) → page d'erreur simple
  return res.status(status).render('error', {
    title: 'Erreur',
    status,
    message,
  });
}

// Exporte le middleware
module.exports = errorHandler;