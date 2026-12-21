// ============================================================
// src/routes/web/users.js — Routes web users
// ============================================================

// Importe Express pour créer un routeur
const express = require('express');

// Crée un routeur Express
const router = express.Router();

// Importe le modèle User
const User = require('../../models/User');

// Importe bcrypt pour vérifier currentPassword
const bcrypt = require('bcrypt');

// Importe les middlewares d'authentification
const { requireAuth, requireAdmin } = require('../../middlewares/auth');

// ============================================================
// GET /users — Liste des utilisateurs (admin only)
// ============================================================

/**
 * Affiche la liste de tous les utilisateurs.
 * @param {import('express').Request} req - Requête Express
 * @param {import('express').Response} res - Réponse Express
 */
router.get('/', requireAuth, requireAdmin, async (req, res) => {
  try {
    // Récupère tous les users, triés par username
    const users = await User.find().sort({ username: 1 });

    // Rend la vue list.ejs
    return res.render('users/list', {
      title: 'Utilisateurs',
      users,
    });
  } catch (err) {
    return res.redirect('/dashboard');
  }
});

// ============================================================
// GET /users/new — Formulaire de création (admin only)
// ============================================================

/**
 * Affiche le formulaire de création d'un utilisateur.
 * @param {import('express').Request} req - Requête Express
 * @param {import('express').Response} res - Réponse Express
 */
router.get('/new', requireAuth, requireAdmin, (req, res) => {
  return res.render('users/new', {
    title: 'Nouvel utilisateur',
    error: null,
  });
});

// ============================================================
// POST /users — Créer un utilisateur (formulaire, admin only)
// ============================================================

/**
 * Crée un utilisateur depuis le formulaire et redirige vers la liste.
 * @param {import('express').Request} req - Requête Express
 * @param {import('express').Response} res - Réponse Express
 */
router.post('/', requireAuth, requireAdmin, async (req, res) => {
  try {
    // Récupère les champs du formulaire
    const { username, email, password, role } = req.body;

    // Détermine le rôle (user par défaut, admin si fourni et valide)
    const userRole = role && ['user', 'admin'].includes(role) ? role : 'user';

    // Crée l'utilisateur (le pre('save') hash le password)
    await User.create({
      username,
      email,
      password,
      role: userRole,
    });

    // Redirige vers la liste
    return res.redirect('/users');
  } catch (err) {
    // Erreur → réaffiche le formulaire avec message
    let error = 'Erreur lors de la création de l\'utilisateur';
    if (err.name === 'ValidationError') {
      error = Object.values(err.errors).map((e) => e.message).join(', ');
    } else if (err.code === 11000) {
      error = 'Email ou nom d\'utilisateur déjà utilisé';
    }

    return res.render('users/new', {
      title: 'Nouvel utilisateur',
      error,
    });
  }
});

// ============================================================
// GET /users/:email — Détail d'un utilisateur (admin ou self)
// ============================================================

/**
 * Affiche le détail d'un utilisateur.
 * @param {import('express').Request} req - Requête Express (params: { email })
 * @param {import('express').Response} res - Réponse Express
 */
router.get('/:email', requireAuth, async (req, res) => {
  try {
    // Récupère l'email cible
    const targetEmail = req.params.email.toLowerCase();

    // Vérifie les droits : admin OU self
    const isAdmin = req.session.role === 'admin';
    const isSelf = req.session.email === targetEmail;

    // Ni admin ni self → redirige vers le dashboard
    if (!isAdmin && !isSelf) {
      return res.redirect('/dashboard');
    }

    // Cherche l'utilisateur
    const user = await User.findOne({ email: targetEmail });

    // Si introuvable → redirige
    if (!user) {
      return res.redirect('/users');
    }

    // Rend la vue show.ejs
    return res.render('users/show', {
      title: `Utilisateur — ${user.username}`,
      user,
    });
  } catch (err) {
    return res.redirect('/dashboard');
  }
});

// ============================================================
// GET /users/:email/edit — Formulaire de modification (admin ou self)
// ============================================================

/**
 * Affiche le formulaire de modification d'un utilisateur.
 * @param {import('express').Request} req - Requête Express (params: { email })
 * @param {import('express').Response} res - Réponse Express
 */
router.get('/:email/edit', requireAuth, async (req, res) => {
  try {
    // Récupère l'email cible
    const targetEmail = req.params.email.toLowerCase();

    // Vérifie les droits : admin OU self
    const isAdmin = req.session.role === 'admin';
    const isSelf = req.session.email === targetEmail;

    if (!isAdmin && !isSelf) {
      return res.redirect('/dashboard');
    }

    // Cherche l'utilisateur
    const user = await User.findOne({ email: targetEmail });

    if (!user) {
      return res.redirect('/users');
    }

    // Rend la vue edit.ejs (avec isAdmin pour le select role)
    return res.render('users/edit', {
      title: `Modifier utilisateur — ${user.username}`,
      user,
      isAdmin,
      error: null,
    });
  } catch (err) {
    return res.redirect('/dashboard');
  }
});

// ============================================================
// POST /users/:email/edit — Modifier un utilisateur (formulaire)
// ============================================================

/**
 * Met à jour un utilisateur et redirige vers la liste.
 * @param {import('express').Request} req - Requête Express (params: { email }, body)
 * @param {import('express').Response} res - Réponse Express
 */
router.post('/:email/edit', requireAuth, async (req, res) => {
  try {
    // Récupère l'email cible
    const targetEmail = req.params.email.toLowerCase();

    // Vérifie les droits : admin OU self
    const isAdmin = req.session.role === 'admin';
    const isSelf = req.session.email === targetEmail;

    if (!isAdmin && !isSelf) {
      return res.redirect('/dashboard');
    }

    // Cherche l'utilisateur (avec password pour vérification)
    const user = await User.findOne({ email: targetEmail }).select('+password');

    if (!user) {
      return res.redirect('/users');
    }

    // Récupère les champs du body
    const { username, email, password, currentPassword, role } = req.body;

    // Si non-admin et veut changer email ou password → exiger currentPassword
    if (!isAdmin && (email !== user.email || password)) {
      if (!currentPassword) {
        return res.render('users/edit', {
          title: `Modifier utilisateur — ${user.username}`,
          user,
          isAdmin,
          error: 'Le mot de passe actuel est requis pour modifier email ou password',
        });
      }

      // Vérifie currentPassword
      const isMatch = await bcrypt.compare(currentPassword, user.password);
      if (!isMatch) {
        return res.render('users/edit', {
          title: `Modifier utilisateur — ${user.username}`,
          user,
          isAdmin,
          error: 'Mot de passe actuel incorrect',
        });
      }
    }

    // Applique les modifications
    if (username) user.username = username;
    if (email) user.email = email.toLowerCase();
    if (password) user.password = password; // hashé par pre('save')

    // Seul un admin peut changer le rôle
    if (isAdmin && role) {
      // Garde-fou anti-lockout : un admin ne peut pas se retirer son rôle
      if (isSelf && role !== 'admin') {
        return res.render('users/edit', {
          title: `Modifier utilisateur — ${user.username}`,
          user,
          isAdmin,
          error: 'Un admin ne peut pas se retirer son propre rôle admin',
        });
      }
      user.role = role;
    }

    // Sauvegarde
    await user.save();

    // Redirige vers la liste
    return res.redirect('/users');
  } catch (err) {
    // Erreur → réaffiche le formulaire
    const targetEmail = req.params.email.toLowerCase();
    const user = await User.findOne({ email: targetEmail });
    const isAdmin = req.session.role === 'admin';

    let error = 'Erreur lors de la mise à jour de l\'utilisateur';
    if (err.name === 'ValidationError') {
      error = Object.values(err.errors).map((e) => e.message).join(', ');
    } else if (err.code === 11000) {
      error = 'Email ou nom d\'utilisateur déjà utilisé';
    }

    return res.render('users/edit', {
      title: `Modifier utilisateur — ${user.username}`,
      user,
      isAdmin,
      error,
    });
  }
});

// ============================================================
// POST /users/:email/delete — Supprimer un utilisateur (admin only)
// ============================================================

/**
 * Supprime un utilisateur et redirige vers la liste.
 * @param {import('express').Request} req - Requête Express (params: { email })
 * @param {import('express').Response} res - Réponse Express
 */
router.post('/:email/delete', requireAuth, requireAdmin, async (req, res) => {
  try {
    // Récupère l'email cible
    const targetEmail = req.params.email.toLowerCase();

    // Empêche un admin de se supprimer lui-même (garde-fou)
    if (req.session.email === targetEmail) {
      return res.redirect('/users');
    }

    // Supprime l'utilisateur
    await User.findOneAndDelete({ email: targetEmail });

    // Redirige vers la liste
    return res.redirect('/users');
  } catch (err) {
    return res.redirect('/users');
  }
});

// ============================================================
// Export du routeur
// ============================================================

// Exporte le routeur pour montage dans app.js
module.exports = router;