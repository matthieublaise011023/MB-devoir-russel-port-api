// ============================================================
// src/controllers/webController.js — Contrôleur des pages web
// ============================================================

// Importe le modèle User (pour le login web)
const User = require('../models/User');

// Importe le modèle Reservation (pour les réservations en cours du dashboard)
const Reservation = require('../models/Reservation');

// ============================================================
// GET / — Page d'accueil (formulaire de login)
// ============================================================

/**
 * Affiche la page d'accueil avec le formulaire de connexion.
 * Si l'utilisateur est déjà connecté, redirige vers /dashboard.
 * @param {import('express').Request} req - Requête Express
 * @param {import('express').Response} res - Réponse Express
 */
function loginPage(req, res) {
  // Si déjà connecté → redirige vers le dashboard
  if (req.session && req.session.userId) {
    return res.redirect('/dashboard');
  }

  // Rend la vue home.ejs (avec layout main.ejs automatiquement)
  return res.render('home', {
    title: 'Accueil',
    error: null, // pas d'erreur au premier affichage
  });
}

// ============================================================
// POST /login — Connexion (formulaire web)
// ============================================================

/**
 * Authentifie un utilisateur via le formulaire web et redirige vers /dashboard.
 * En cas d'échec, réaffiche la page d'accueil avec un message d'erreur.
 * @param {import('express').Request} req - Requête Express (body: { identifier, password })
 * @param {import('express').Response} res - Réponse Express
 */
async function loginWeb(req, res) {
  try {
    // Récupère les champs du formulaire
    const { identifier, password } = req.body;

    // Cherche l'utilisateur par email OU username (avec password)
    const user = await User.findOne({
      $or: [{ email: identifier.toLowerCase() }, { username: identifier }],
    }).select('+password');

    // Si pas trouvé ou mot de passe incorrect → réaffiche home avec erreur
    if (!user || !(await user.comparePassword(password))) {
      return res.render('home', {
        title: 'Accueil',
        error: 'Identifiants invalides',
      });
    }

    // Crée la session
    req.session.userId = user._id.toString();
    req.session.role = user.role;
    req.session.username = user.username;
    req.session.email = user.email;

    // Redirige vers le tableau de bord
    return res.redirect('/dashboard');
  } catch (err) {
    // Erreur serveur → réaffiche home avec erreur générique
    return res.render('home', {
      title: 'Accueil',
      error: 'Erreur serveur lors de la connexion',
    });
  }
}

// ============================================================
// GET /logout — Déconnexion (web)
// ============================================================

/**
 * Détruit la session et redirige vers la page d'accueil.
 * @param {import('express').Request} req - Requête Express
 * @param {import('express').Response} res - Réponse Express
 */
function logoutWeb(req, res) {
  // Détruit la session côté serveur
  req.session.destroy((err) => {
    // Si erreur → redirige quand même vers l'accueil (au pire la session expirera)
    if (err) {
      return res.redirect('/');
    }
    // Supprime le cookie de session
    res.clearCookie('connect.sid');
    // Redirige vers la page d'accueil
    return res.redirect('/');
  });
}

// ============================================================
// GET /dashboard — Tableau de bord
// ============================================================

/**
 * Affiche le tableau de bord : infos user, date du jour, réservations en cours.
 * @param {import('express').Request} req - Requête Express
 * @param {import('express').Response} res - Réponse Express
 */
async function dashboard(req, res) {
  try {
    // Récupère les infos de l'utilisateur depuis la session
    const user = {
      username: req.session.username,
      email: req.session.email,
      role: req.session.role,
    };

    // Date du jour formatée en français
    const today = new Date().toLocaleDateString('fr-FR', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });

    // Récupère les réservations en cours (startDate <= aujourd'hui <= endDate)
    const now = new Date();
    const ongoingReservations = await Reservation.find({
      startDate: { $lte: now },
      endDate: { $gte: now },
    }).sort({ startDate: 1 });

    // Rend la vue dashboard avec les données
    return res.render('dashboard', {
      title: 'Tableau de bord',
      user,
      today,
      ongoingReservations,
    });
  } catch (err) {
    // Erreur serveur → redirige vers l'accueil
    return res.redirect('/');
  }
}

// ============================================================
// Export du contrôleur web
// ============================================================

// Exporte les fonctions du contrôleur web
module.exports = { loginPage, loginWeb, logoutWeb, dashboard };