// ============================================================
// src/routes/web/catways.js — Routes web catways
// ============================================================

// Importe Express pour créer un routeur
const express = require('express');

// Crée un routeur Express
const router = express.Router();

// Importe le modèle Catway (pour les requêtes DB)
const Catway = require('../../models/Catway');

// Importe le middleware d'authentification
const { requireAuth } = require('../../middlewares/auth');

// ============================================================
// GET /catways — Liste des catways
// ============================================================

/**
 * Affiche la liste des catways.
 * @param {import('express').Request} req - Requête Express
 * @param {import('express').Response} res - Réponse Express
 */
router.get('/', requireAuth, async (req, res) => {
  try {
    // Récupère tous les catways triés par numéro
    const catways = await Catway.find().sort({ catwayNumber: 1 });

    // Rend la vue list.ejs
    return res.render('catways/list', {
      title: 'Catways',
      catways,
    });
  } catch (err) {
    // Erreur serveur → redirige vers le dashboard
    return res.redirect('/dashboard');
  }
});

// ============================================================
// GET /catways/new — Formulaire de création
// ============================================================

/**
 * Affiche le formulaire de création d'un catway.
 * @param {import('express').Request} req - Requête Express
 * @param {import('express').Response} res - Réponse Express
 */
router.get('/new', requireAuth, (req, res) => {
  // Rend le formulaire (error = null au premier affichage)
  return res.render('catways/new', {
    title: 'Nouveau catway',
    error: null,
  });
});

// ============================================================
// POST /catways — Créer un catway (formulaire)
// ============================================================

/**
 * Crée un catway depuis le formulaire et redirige vers la liste.
 * En cas d'erreur, réaffiche le formulaire avec un message.
 * @param {import('express').Request} req - Requête Express
 * @param {import('express').Response} res - Réponse Express
 */
router.post('/', requireAuth, async (req, res) => {
  try {
    // Récupère les champs du formulaire
    const { catwayNumber, catwayType, catwayState } = req.body;

    // Crée le catway (validations Mongoose appliquées)
    await Catway.create({
      catwayNumber,
      catwayType,
      catwayState,
    });

    // Redirige vers la liste
    return res.redirect('/catways');
  } catch (err) {
    // Erreur → réaffiche le formulaire avec message
    let error = 'Erreur lors de la création du catway';
    if (err.name === 'ValidationError') {
      error = Object.values(err.errors).map((e) => e.message).join(', ');
    } else if (err.code === 11000) {
      error = 'Ce numéro de catway existe déjà';
    }

    return res.render('catways/new', {
      title: 'Nouveau catway',
      error,
    });
  }
});

// ============================================================
// GET /catways/:id — Détail d'un catway
// ============================================================

/**
 * Affiche le détail d'un catway.
 * @param {import('express').Request} req - Requête Express (params: { id })
 * @param {import('express').Response} res - Réponse Express
 */
router.get('/:id', requireAuth, async (req, res) => {
  try {
    // Convertit l'id en nombre
    const catwayNumber = Number(req.params.id);

    // Cherche le catway
    const catway = await Catway.findOne({ catwayNumber });

    // Si introuvable → redirige vers la liste
    if (!catway) {
      return res.redirect('/catways');
    }

    // Rend la vue show.ejs
    return res.render('catways/show', {
      title: `Catway n°${catway.catwayNumber}`,
      catway,
    });
  } catch (err) {
    return res.redirect('/catways');
  }
});

// ============================================================
// GET /catways/:id/edit — Formulaire de modification
// ============================================================

/**
 * Affiche le formulaire de modification d'un catway.
 * @param {import('express').Request} req - Requête Express (params: { id })
 * @param {import('express').Response} res - Réponse Express
 */
router.get('/:id/edit', requireAuth, async (req, res) => {
  try {
    // Convertit l'id en nombre
    const catwayNumber = Number(req.params.id);

    // Cherche le catway
    const catway = await Catway.findOne({ catwayNumber });

    // Si introuvable → redirige vers la liste
    if (!catway) {
      return res.redirect('/catways');
    }

    // Rend la vue edit.ejs
    return res.render('catways/edit', {
      title: `Modifier catway n°${catway.catwayNumber}`,
      catway,
      error: null,
    });
  } catch (err) {
    return res.redirect('/catways');
  }
});

// ============================================================
// POST /catways/:id/edit — Modifier un catway (formulaire)
// ============================================================

/**
 * Met à jour catwayState d'un catway et redirige vers la liste.
 * @param {import('express').Request} req - Requête Express (params: { id }, body: { catwayState })
 * @param {import('express').Response} res - Réponse Express
 */
router.post('/:id/edit', requireAuth, async (req, res) => {
  try {
    // Convertit l'id en nombre
    const catwayNumber = Number(req.params.id);

    // Récupère catwayState du body
    const { catwayState } = req.body;

    // Met à jour le catway
    const catway = await Catway.findOneAndUpdate(
      { catwayNumber },
      { catwayState },
      { new: true, runValidators: true }
    );

    // Si introuvable → redirige
    if (!catway) {
      return res.redirect('/catways');
    }

    // Redirige vers la liste
    return res.redirect('/catways');
  } catch (err) {
    // Erreur → réaffiche le formulaire avec message
    let error = 'Erreur lors de la mise à jour du catway';
    if (err.name === 'ValidationError') {
      error = Object.values(err.errors).map((e) => e.message).join(', ');
    }

    // Recharge le catway pour réafficher le formulaire
    const catwayNumber = Number(req.params.id);
    const catway = await Catway.findOne({ catwayNumber });

    return res.render('catways/edit', {
      title: `Modifier catway n°${catwayNumber}`,
      catway,
      error,
    });
  }
});

// ============================================================
// POST /catways/:id/delete — Supprimer un catway (formulaire)
// ============================================================

/**
 * Supprime un catway et redirige vers la liste.
 * @param {import('express').Request} req - Requête Express (params: { id })
 * @param {import('express').Response} res - Réponse Express
 */
router.post('/:id/delete', requireAuth, async (req, res) => {
  try {
    // Convertit l'id en nombre
    const catwayNumber = Number(req.params.id);

    // Supprime le catway
    await Catway.findOneAndDelete({ catwayNumber });

    // Redirige vers la liste
    return res.redirect('/catways');
  } catch (err) {
    return res.redirect('/catways');
  }
});

// ============================================================
// Export du routeur
// ============================================================

// Exporte le routeur pour montage dans app.js
module.exports = router;