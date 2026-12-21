// ============================================================
// src/routes/web/reservations.js — Routes web reservations
// ============================================================

// Importe Express pour créer un routeur
const express = require('express');

// Crée un routeur Express
const router = express.Router();

// Importe les modèles Reservation et Catway
const Reservation = require('../../models/Reservation');
const Catway = require('../../models/Catway');

// Importe le middleware d'authentification
const { requireAuth } = require('../../middlewares/auth');

// ============================================================
// GET /reservations — Liste globale des réservations
// ============================================================

/**
 * Affiche la liste de toutes les réservations.
 * @param {import('express').Request} req - Requête Express
 * @param {import('express').Response} res - Réponse Express
 */
router.get('/', requireAuth, async (req, res) => {
  try {
    // Récupère toutes les réservations, triées par date de début
    const reservations = await Reservation.find().sort({ startDate: 1 });

    // Rend la vue list.ejs
    return res.render('reservations/list', {
      title: 'Réservations',
      reservations,
    });
  } catch (err) {
    return res.redirect('/dashboard');
  }
});

// ============================================================
// GET /reservations/new — Formulaire de création
// ============================================================

/**
 * Affiche le formulaire de création d'une réservation.
 * @param {import('express').Request} req - Requête Express
 * @param {import('express').Response} res - Réponse Express
 */
router.get('/new', requireAuth, async (req, res) => {
  try {
    // Récupère tous les catways pour le select
    const catways = await Catway.find().sort({ catwayNumber: 1 });

    // Rend le formulaire
    return res.render('reservations/new', {
      title: 'Nouvelle réservation',
      catways,
      error: null,
    });
  } catch (err) {
    return res.redirect('/reservations');
  }
});

// ============================================================
// POST /reservations — Créer une réservation (formulaire)
// ============================================================

/**
 * Crée une réservation depuis le formulaire et redirige vers la liste.
 * @param {import('express').Request} req - Requête Express
 * @param {import('express').Response} res - Réponse Express
 */
router.post('/', requireAuth, async (req, res) => {
  try {
    // Récupère les champs du formulaire
    const { catwayNumber, clientName, boatName, startDate, endDate } = req.body;

    // Convertit catwayNumber en nombre
    const catwayNum = Number(catwayNumber);

    // Vérifie que le catway existe
    const catway = await Catway.findOne({ catwayNumber: catwayNum });
    if (!catway) {
      const catways = await Catway.find().sort({ catwayNumber: 1 });
      return res.render('reservations/new', {
        title: 'Nouvelle réservation',
        catways,
        error: 'Catway introuvable',
      });
    }

    // Convertit les dates
    const start = new Date(startDate);
    const end = new Date(endDate);

    // Vérifie la cohérence des dates
    if (end <= start) {
      const catways = await Catway.find().sort({ catwayNumber: 1 });
      return res.render('reservations/new', {
        title: 'Nouvelle réservation',
        catways,
        error: 'La date de fin doit être postérieure à la date de début',
      });
    }

    // Vérifie le chevauchement
    const overlapping = await Reservation.findOne({
      catwayNumber: catwayNum,
      startDate: { $lte: end },
      endDate: { $gte: start },
    });

    if (overlapping) {
      const catways = await Catway.find().sort({ catwayNumber: 1 });
      return res.render('reservations/new', {
        title: 'Nouvelle réservation',
        catways,
        error: 'Ce catway est déjà réservé sur cette période',
      });
    }

    // Crée la réservation
    await Reservation.create({
      catwayNumber: catwayNum,
      clientName,
      boatName,
      startDate: start,
      endDate: end,
    });

    // Redirige vers la liste
    return res.redirect('/reservations');
  } catch (err) {
    // Erreur → réaffiche le formulaire
    const catways = await Catway.find().sort({ catwayNumber: 1 });
    let error = 'Erreur lors de la création de la réservation';
    if (err.name === 'ValidationError') {
      error = Object.values(err.errors).map((e) => e.message).join(', ');
    }

    return res.render('reservations/new', {
      title: 'Nouvelle réservation',
      catways,
      error,
    });
  }
});

// ============================================================
// GET /reservations/:id — Détail d'une réservation
// ============================================================

/**
 * Affiche le détail d'une réservation par son _id.
 * @param {import('express').Request} req - Requête Express (params: { id })
 * @param {import('express').Response} res - Réponse Express
 */
router.get('/:id', requireAuth, async (req, res) => {
  try {
    // Cherche la réservation par _id
    const reservation = await Reservation.findById(req.params.id);

    // Si introuvable → redirige
    if (!reservation) {
      return res.redirect('/reservations');
    }

    // Rend la vue show.ejs
    return res.render('reservations/show', {
      title: `Réservation — ${reservation.clientName}`,
      reservation,
    });
  } catch (err) {
    return res.redirect('/reservations');
  }
});

// ============================================================
// GET /reservations/:id/edit — Formulaire de modification
// ============================================================

/**
 * Affiche le formulaire de modification d'une réservation.
 * @param {import('express').Request} req - Requête Express (params: { id })
 * @param {import('express').Response} res - Réponse Express
 */
router.get('/:id/edit', requireAuth, async (req, res) => {
  try {
    // Cherche la réservation par _id
    const reservation = await Reservation.findById(req.params.id);

    // Si introuvable → redirige
    if (!reservation) {
      return res.redirect('/reservations');
    }

    // Rend la vue edit.ejs
    return res.render('reservations/edit', {
      title: `Modifier réservation — ${reservation.clientName}`,
      reservation,
      error: null,
    });
  } catch (err) {
    return res.redirect('/reservations');
  }
});

// ============================================================
// POST /reservations/:id/edit — Modifier une réservation (formulaire)
// ============================================================

/**
 * Met à jour une réservation et redirige vers la liste.
 * @param {import('express').Request} req - Requête Express (params: { id }, body: { clientName, boatName, startDate, endDate })
 * @param {import('express').Response} res - Réponse Express
 */
router.post('/:id/edit', requireAuth, async (req, res) => {
  try {
    // Cherche la réservation
    const reservation = await Reservation.findById(req.params.id);
    if (!reservation) {
      return res.redirect('/reservations');
    }

    // Récupère les champs du body
    const { clientName, boatName, startDate, endDate } = req.body;

    // Convertit les dates
    const start = startDate ? new Date(startDate) : reservation.startDate;
    const end = endDate ? new Date(endDate) : reservation.endDate;

    // Vérifie la cohérence des dates
    if (end <= start) {
      return res.render('reservations/edit', {
        title: `Modifier réservation — ${reservation.clientName}`,
        reservation,
        error: 'La date de fin doit être postérieure à la date de début',
      });
    }

    // Vérifie le chevauchement (en excluant la réservation en cours)
    const overlapping = await Reservation.findOne({
      catwayNumber: reservation.catwayNumber,
      _id: { $ne: reservation._id },
      startDate: { $lte: end },
      endDate: { $gte: start },
    });

    if (overlapping) {
      return res.render('reservations/edit', {
        title: `Modifier réservation — ${reservation.clientName}`,
        reservation,
        error: 'Ce catway est déjà réservé sur cette période',
      });
    }

    // Applique les modifications
    if (clientName) reservation.clientName = clientName;
    if (boatName) reservation.boatName = boatName;
    if (startDate) reservation.startDate = start;
    if (endDate) reservation.endDate = end;

    // Sauvegarde
    await reservation.save();

    // Redirige vers la liste
    return res.redirect('/reservations');
  } catch (err) {
    // Erreur → réaffiche le formulaire
    const reservation = await Reservation.findById(req.params.id);
    let error = 'Erreur lors de la mise à jour de la réservation';
    if (err.name === 'ValidationError') {
      error = Object.values(err.errors).map((e) => e.message).join(', ');
    }

    return res.render('reservations/edit', {
      title: `Modifier réservation — ${reservation.clientName}`,
      reservation,
      error,
    });
  }
});

// ============================================================
// POST /reservations/:id/delete — Supprimer une réservation (formulaire)
// ============================================================

/**
 * Supprime une réservation et redirige vers la liste.
 * @param {import('express').Request} req - Requête Express (params: { id })
 * @param {import('express').Response} res - Réponse Express
 */
router.post('/:id/delete', requireAuth, async (req, res) => {
  try {
    // Supprime la réservation par _id
    await Reservation.findByIdAndDelete(req.params.id);

    // Redirige vers la liste
    return res.redirect('/reservations');
  } catch (err) {
    return res.redirect('/reservations');
  }
});

// ============================================================
// Export du routeur
// ============================================================

// Exporte le routeur pour montage dans app.js
module.exports = router;