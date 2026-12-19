// ============================================================
// src/controllers/authController.js — Contrôleur d'authentification
// ============================================================

// Importe le modèle User (pour chercher l'utilisateur)
const User = require('../models/User');

// ============================================================
// POST /api/login — Connexion utilisateur
// ============================================================

/**
 * Authentifie un utilisateur (email ou username + password)
 * et crée une session.
 * @param {import('express').Request} req - Requête Express (body: { identifier, password })
 * @param {import('express').Response} res - Réponse Express
 */
async function login(req, res) {
  try {
    // Récupère l'identifiant (email OU username) et le mot de passe du body
    const { identifier, password } = req.body;

    // Vérifie que les deux champs sont présents
    if (!identifier || !password) {
      return res.status(400).json({
        success: false,
        message: 'Identifiant et mot de passe requis',
      });
    }

    // Cherche l'utilisateur par email OU par username
    // +password car le champ est en select:false dans le schéma
    const user = await User.findOne({
      $or: [{ email: identifier.toLowerCase() }, { username: identifier }],
    }).select('+password');

    // Si aucun utilisateur trouvé → 401 (message générique pour ne pas révéler
    // si l'email existe ou non)
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Identifiants invalides',
      });
    }

    // Compare le mot de passe fourni avec le hash stocké
    const isMatch = await user.comparePassword(password);

    // Si le mot de passe ne correspond pas → 401
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Identifiants invalides',
      });
    }

    // Crée la session : stocke l'id et le rôle de l'utilisateur
    req.session.userId = user._id.toString();
    req.session.role = user.role;
    req.session.username = user.username;

    // Réponse 200 avec les infos publiques de l'utilisateur (sans password)
    return res.status(200).json({
      success: true,
      message: 'Connexion réussie',
      data: {
        id: user._id,
        username: user.username,
        email: user.email,
        role: user.role,
      },
    });
  } catch (err) {
    // Erreur serveur → 500
    return res.status(500).json({
      success: false,
      message: 'Erreur serveur lors de la connexion',
    });
  }
}

// ============================================================
// GET /api/logout — Déconnexion utilisateur
// ============================================================

/**
 * Détruit la session de l'utilisateur (déconnexion).
 * @param {import('express').Request} req - Requête Express
 * @param {import('express').Response} res - Réponse Express
 */
function logout(req, res) {
  // Détruit la session côté serveur
  req.session.destroy((err) => {
    // Si erreur lors de la destruction → 500
    if (err) {
      return res.status(500).json({
        success: false,
        message: 'Erreur lors de la déconnexion',
      });
    }

    // Supprime le cookie de session côté client
    res.clearCookie('connect.sid');

    // Réponse 200
    return res.status(200).json({
      success: true,
      message: 'Déconnexion réussie',
    });
  });
}

// ============================================================
// Export du contrôleur
// ============================================================

// Exporte les fonctions login et logout
module.exports = { login, logout };