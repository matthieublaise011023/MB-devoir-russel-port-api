// ============================================================
// src/middlewares/auth.js — Middlewares d'authentification
// ============================================================

// ============================================================
// Middleware requireAuth : vérifie que l'utilisateur est connecté
// ============================================================

/**
 * Vérifie qu'un utilisateur est connecté via sa session.
 * Si oui, passe au middleware suivant.
 * Si non, renvoie 401 (API) ou redirige vers / (web).
 * @param {import('express').Request} req - Requête Express
 * @param {import('express').Response} res - Réponse Express
 * @param {import('express').NextFunction} next - Fonction suivante
 */
function requireAuth(req, res, next) {
  // Vérifie la présence d'un userId dans la session
  if (!req.session || !req.session.userId) {
    // Si la requête est une requête API (commence par /api)
    if (req.originalUrl.startsWith('/api')) {
      // Réponse JSON 401 Non authentifié
      return res.status(401).json({
        success: false,
        message: 'Authentification requise',
      });
    }
    // Sinon (route web) → redirige vers la page d'accueil (login)
    return res.redirect('/');
  }
  // Utilisateur connecté → passe au middleware suivant
  return next();
}

// ============================================================
// Middleware requireAdmin : vérifie que l'utilisateur est admin
// ============================================================

/**
 * Vérifie que l'utilisateur connecté a le rôle "admin".
 * Doit être utilisé APRÈS requireAuth (qui a déjà vérifié la session).
 * Si non admin, renvoie 403 (API) ou redirige vers /dashboard (web).
 * @param {import('express').Request} req - Requête Express
 * @param {import('express').Response} res - Réponse Express
 * @param {import('express').NextFunction} next - Fonction suivante
 */
function requireAdmin(req, res, next) {
  // Vérifie que l'utilisateur connecté a bien le rôle admin
  if (!req.session || req.session.role !== 'admin') {
    // Si la requête est une requête API → réponse JSON 403 Forbidden
    if (req.originalUrl.startsWith('/api')) {
      return res.status(403).json({
        success: false,
        message: 'Accès réservé aux administrateurs',
      });
    }
    // Sinon (route web) → redirige vers le tableau de bord
    return res.redirect('/dashboard');
  }
  // Utilisateur admin → passe au middleware suivant
  return next();
}

// ============================================================
// Export des middlewares
// ============================================================

// Exporte les deux middlewares pour utilisation dans les routes
module.exports = { requireAuth, requireAdmin };