// ============================================================
// src/controllers/userController.js — Contrôleur users
// ============================================================

// Importe le modèle User
const User = require('../models/User');

// Importe bcrypt pour vérifier le mot de passe actuel
const bcrypt = require('bcrypt');

// ============================================================
// GET /api/users — Liste tous les utilisateurs (admin only)
// ============================================================

/**
 * Liste tous les utilisateurs (sans password).
 * @param {import('express').Request} req - Requête Express
 * @param {import('express').Response} res - Réponse Express
 */
async function list(req, res) {
  try {
    // Récupère tous les users, sans password (select: false par défaut)
    const users = await User.find();

    // Réponse 200 avec la liste
    return res.status(200).json({
      success: true,
      data: users,
    });
  } catch (err) {
    // Erreur serveur → 500
    return res.status(500).json({
      success: false,
      message: 'Erreur serveur lors de la récupération des utilisateurs',
    });
  }
}

// ============================================================
// GET /api/users/:email — Détail d'un utilisateur
// ============================================================

/**
 * Récupère un utilisateur par son email.
 * Accessible aux admins ou à l'utilisateur lui-même.
 * @param {import('express').Request} req - Requête Express (params: { email })
 * @param {import('express').Response} res - Réponse Express
 */
async function getOne(req, res) {
  try {
    // Récupère l'email depuis les paramètres d'URL
    const email = req.params.email.toLowerCase();

    // Cherche l'utilisateur par email
    const user = await User.findOne({ email });

    // Si introuvable → 404
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'Utilisateur introuvable',
      });
    }

    // Vérifie les droits : admin OU l'utilisateur lui-même
    const isAdmin = req.session.role === 'admin';
    const isSelf = req.session.userId === user._id.toString();

    // Ni admin ni propriétaire → 403
    if (!isAdmin && !isSelf) {
      return res.status(403).json({
        success: false,
        message: 'Accès refusé',
      });
    }

    // Réponse 200 avec l'utilisateur
    return res.status(200).json({
      success: true,
      data: user,
    });
  } catch (err) {
    // Erreur serveur → 500
    return res.status(500).json({
      success: false,
      message: 'Erreur serveur lors de la récupération de l\'utilisateur',
    });
  }
}

// ============================================================
// POST /api/users — Créer un utilisateur (admin only)
// ============================================================

/**
 * Crée un nouvel utilisateur.
 * @param {import('express').Request} req - Requête Express (body: { username, email, password, role? })
 * @param {import('express').Response} res - Réponse Express
 */
async function create(req, res) {
  try {
    // Récupère les champs du body
    const { username, email, password, role } = req.body;

    // Vérifie que les champs obligatoires sont présents
    if (!username || !email || !password) {
      return res.status(400).json({
        success: false,
        message: 'username, email et password sont requis',
      });
    }

    // Vérifie que le rôle (s'il est fourni) est valide
    // (seul un admin peut créer un admin, et le rôle doit être "user" ou "admin")
    const userRole = role && ['user', 'admin'].includes(role) ? role : 'user';

    // Crée le nouvel utilisateur
    // Le pre('save') du modèle va hasher le password automatiquement
    const user = await User.create({
      username,
      email,
      password,
      role: userRole,
    });

    // Réponse 201 Created avec l'utilisateur créé (sans password)
    return res.status(201).json({
      success: true,
      message: 'Utilisateur créé',
      data: {
        id: user._id,
        username: user.username,
        email: user.email,
        role: user.role,
      },
    });
  } catch (err) {
    // Si erreur de validation Mongoose → 400
    if (err.name === 'ValidationError') {
      return res.status(400).json({
        success: false,
        message: 'Données invalides',
        errors: Object.values(err.errors).map((e) => e.message),
      });
    }

    // Si erreur d'unicité (email ou username déjà pris) → 409
    if (err.code === 11000) {
      return res.status(409).json({
        success: false,
        message: 'Email ou nom d\'utilisateur déjà utilisé',
      });
    }

    // Autre erreur → 500
    console.error('Erreur serveur lors de la création de l\'utilisateur :', err);
    return res.status(500).json({
      success: false,
      message: 'Erreur serveur lors de la création de l\'utilisateur',
    });
  }
}

// ============================================================
// PUT /api/users/:email — Modifier un utilisateur
// ============================================================

/**
 * Modifie un utilisateur (admin, ou l'utilisateur lui-même).
 * Si un user modifie son propre email/password, il doit fournir currentPassword.
 * @param {import('express').Request} req - Requête Express (params: { email }, body: { username?, email?, password?, currentPassword?, role? })
 * @param {import('express').Response} res - Réponse Express
 */
async function update(req, res) {
  try {
    // Récupère l'email cible depuis l'URL
    const targetEmail = req.params.email.toLowerCase();

    // Cherche l'utilisateur cible (avec password pour vérification éventuelle)
    const user = await User.findOne({ email: targetEmail }).select('+password');

    // Si introuvable → 404
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'Utilisateur introuvable',
      });
    }

    // Détermine si le demandeur est admin
    const isAdmin = req.session.role === 'admin';

    // Détermine si le demandeur modifie son propre compte
    const isSelf = req.session.userId === user._id.toString();

    // Un user non-admin ne peut modifier que son propre compte
    if (!isAdmin && !isSelf) {
      return res.status(403).json({
        success: false,
        message: 'Vous ne pouvez modifier que votre propre compte',
      });
    }

    // Récupère les champs modifiables du body
    const { username, email, password, currentPassword } = req.body;

    // Si le demandeur n'est pas admin ET veut changer email ou password
    // → exiger currentPassword et le vérifier
    if (!isAdmin && (email || password)) {
      // currentPassword obligatoire
      if (!currentPassword) {
        return res.status(400).json({
          success: false,
          message: 'Le mot de passe actuel est requis pour modifier email ou password',
        });
      }

      // Vérifie currentPassword contre le hash stocké
      const isMatch = await bcrypt.compare(currentPassword, user.password);

      // Si mauvais → 401
      if (!isMatch) {
        return res.status(401).json({
          success: false,
          message: 'Mot de passe actuel incorrect',
        });
      }
    }

    // Applique les modifications si les champs sont fournis
    if (username) user.username = username;
    if (email) user.email = email.toLowerCase();
    if (password) user.password = password; // sera hashé par pre('save')

    // Seul un admin peut modifier le rôle
    if (isAdmin && req.body.role) {
      // Un admin ne peut pas se retirer son propre rôle admin (garde-fou anti-lockout)
      if (isSelf && req.body.role !== 'admin') {
        return res.status(400).json({
          success: false,
          message: 'Un admin ne peut pas se retirer son propre rôle admin',
        });
      }
      user.role = req.body.role;
    }

    // Sauvegarde (déclenche pre('save') → hash si password modifié)
    await user.save();

    // Réponse 200 avec l'utilisateur mis à jour (sans password)
    return res.status(200).json({
      success: true,
      message: 'Utilisateur mis à jour',
      data: {
        id: user._id,
        username: user.username,
        email: user.email,
        role: user.role,
      },
    });
  } catch (err) {
    // Erreur de validation → 400
    if (err.name === 'ValidationError') {
      return res.status(400).json({
        success: false,
        message: 'Données invalides',
        errors: Object.values(err.errors).map((e) => e.message),
      });
    }

    // Doublon email/username → 409
    if (err.code === 11000) {
      return res.status(409).json({
        success: false,
        message: 'Email ou nom d\'utilisateur déjà utilisé',
      });
    }

    // Autre erreur → 500
    return res.status(500).json({
      success: false,
      message: 'Erreur serveur lors de la mise à jour de l\'utilisateur',
    });
  }
}

// ============================================================
// DELETE /api/users/:email — Supprimer un utilisateur (admin only)
// ============================================================

/**
 * Supprime un utilisateur.
 * @param {import('express').Request} req - Requête Express (params: { email })
 * @param {import('express').Response} res - Réponse Express
 */
async function remove(req, res) {
  try {
    // Récupère l'email depuis l'URL
    const email = req.params.email.toLowerCase();

    // Supprime et récupère le document supprimé
    const user = await User.findOneAndDelete({ email });

    // Si introuvable → 404
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'Utilisateur introuvable',
      });
    }

    // Réponse 200
    return res.status(200).json({
      success: true,
      message: 'Utilisateur supprimé',
    });
  } catch (err) {
    // Erreur serveur → 500
    return res.status(500).json({
      success: false,
      message: 'Erreur serveur lors de la suppression de l\'utilisateur',
    });
  }
}

// ============================================================
// Export du contrôleur
// ============================================================

// Exporte toutes les fonctions du contrôleur
module.exports = { list, getOne, create, update, remove };