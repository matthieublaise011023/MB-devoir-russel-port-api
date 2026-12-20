// ============================================================
// src/controllers/reservationController.js — Contrôleur reservations
// ============================================================

// Importe le modèle Reservation
const Reservation = require('../models/Reservation');

// Importe le modèle Catway (pour vérifier l'existence du catway)
const Catway = require('../models/Catway');

// ============================================================
// GET /api/catways/:id/reservations — Liste les réservations d'un catway
// ============================================================

/**
 * Liste toutes les réservations d'un catway.
 * @param {import('express').Request} req - Requête Express (params: { id })
 * @param {import('express').Response} res - Réponse Express
 */
async function listByCatway(req, res) {
  try {
    // Récupère le numéro du catway depuis l'URL
    const catwayNumber = Number(req.params.id);

    // Vérifie que le numéro est un entier valide
    if (!Number.isInteger(catwayNumber)) {
      return res.status(400).json({
        success: false,
        message: 'Le numéro de catway doit être un entier',
      });
    }

    // Vérifie que le catway existe
    const catway = await Catway.findOne({ catwayNumber });

    // Si le catway n'existe pas → 404
    if (!catway) {
      return res.status(404).json({
        success: false,
        message: 'Catway introuvable',
      });
    }

    // Récupère toutes les réservations de ce catway, triées par date de début
    const reservations = await Reservation.find({ catwayNumber }).sort({
      startDate: 1,
    });

    // Réponse 200 avec la liste
    return res.status(200).json({
      success: true,
      data: reservations,
    });
  } catch (err) {
    // Erreur serveur → 500
    return res.status(500).json({
      success: false,
      message: 'Erreur serveur lors de la récupération des réservations',
    });
  }
}

// ============================================================
// GET /api/catways/:id/reservations/:idReservation — Détail d'une réservation
// ============================================================

/**
 * Récupère une réservation par son _id, pour un catway donné.
 * @param {import('express').Request} req - Requête Express (params: { id, idReservation })
 * @param {import('express').Response} res - Réponse Express
 */
async function getOne(req, res) {
  try {
    // Récupère le numéro du catway depuis l'URL
    const catwayNumber = Number(req.params.id);

    // Vérifie que le numéro est un entier valide
    if (!Number.isInteger(catwayNumber)) {
      return res.status(400).json({
        success: false,
        message: 'Le numéro de catway doit être un entier',
      });
    }

    // Récupère l'_id de la réservation depuis l'URL
    const { idReservation } = req.params;

    // Cherche la réservation par _id ET par catwayNumber
    // (garantit que la réservation appartient bien à ce catway)
    const reservation = await Reservation.findOne({
      _id: idReservation,
      catwayNumber,
    });

    // Si introuvable → 404
    if (!reservation) {
      return res.status(404).json({
        success: false,
        message: 'Réservation introuvable',
      });
    }

    // Réponse 200 avec la réservation
    return res.status(200).json({
      success: true,
      data: reservation,
    });
  } catch (err) {
    // Si l'_id n'est pas un ObjectId valide → Mongoose lance CastError → 400
    if (err.name === 'CastError') {
      return res.status(400).json({
        success: false,
        message: 'Identifiant de réservation invalide',
      });
    }

    // Erreur serveur → 500
    return res.status(500).json({
      success: false,
      message: 'Erreur serveur lors de la récupération de la réservation',
    });
  }
}

// ============================================================
// POST /api/catways/:id/reservations — Créer une réservation
// ============================================================

/**
 * Crée une réservation sur un catway.
 * Vérifie l'existence du catway, la cohérence des dates et l'absence de chevauchement.
 * @param {import('express').Request} req - Requête Express (params: { id }, body: { clientName, boatName, startDate, endDate })
 * @param {import('express').Response} res - Réponse Express
 */
async function create(req, res) {
  try {
    // Récupère le numéro du catway depuis l'URL
    const catwayNumber = Number(req.params.id);

    // Vérifie que le numéro est un entier valide
    if (!Number.isInteger(catwayNumber)) {
      return res.status(400).json({
        success: false,
        message: 'Le numéro de catway doit être un entier',
      });
    }

    // Vérifie que le catway existe
    const catway = await Catway.findOne({ catwayNumber });
    if (!catway) {
      return res.status(404).json({
        success: false,
        message: 'Catway introuvable',
      });
    }

    // Récupère les champs du body
    const { clientName, boatName, startDate, endDate } = req.body;

    // Vérifie que tous les champs obligatoires sont présents
    if (!clientName || !boatName || !startDate || !endDate) {
      return res.status(400).json({
        success: false,
        message: 'clientName, boatName, startDate et endDate sont requis',
      });
    }

    // Convertit les dates en objets Date pour comparaison
    const start = new Date(startDate);
    const end = new Date(endDate);

    // Vérifie que les dates sont valides
    if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
      return res.status(400).json({
        success: false,
        message: 'Dates invalides',
      });
    }

    // Vérifie que endDate > startDate
    if (end <= start) {
      return res.status(400).json({
        success: false,
        message: 'La date de fin doit être postérieure à la date de début',
      });
    }

    // Vérifie l'absence de chevauchement avec une réservation existante
    // Chevauchement = (start1 <= end2) ET (end1 >= start2)
    const overlapping = await Reservation.findOne({
      catwayNumber,
      startDate: { $lte: end },
      endDate: { $gte: start },
    });

    // Si chevauchement → 409 Conflict
    if (overlapping) {
      return res.status(409).json({
        success: false,
        message: 'Ce catway est déjà réservé sur cette période',
      });
    }

    // Crée la réservation
    const reservation = await Reservation.create({
      catwayNumber,
      clientName,
      boatName,
      startDate: start,
      endDate: end,
    });

    // Réponse 201 Created
    return res.status(201).json({
      success: true,
      message: 'Réservation créée',
      data: reservation,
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

    // Autre erreur → 500
    return res.status(500).json({
      success: false,
      message: 'Erreur serveur lors de la création de la réservation',
    });
  }
}

// ============================================================
// PUT /api/catways/:id/reservations/:idReservation — Modifier une réservation
// ============================================================

/**
 * Modifie une réservation existante.
 * Vérifie la cohérence des dates et l'absence de chevauchement (en excluant la réservation en cours).
 * @param {import('express').Request} req - Requête Express (params: { id, idReservation }, body: { clientName?, boatName?, startDate?, endDate? })
 * @param {import('express').Response} res - Réponse Express
 */
async function update(req, res) {
  try {
    // Récupère le numéro du catway depuis l'URL
    const catwayNumber = Number(req.params.id);

    // Vérifie que le numéro est un entier valide
    if (!Number.isInteger(catwayNumber)) {
      return res.status(400).json({
        success: false,
        message: 'Le numéro de catway doit être un entier',
      });
    }

    // Récupère l'_id de la réservation depuis l'URL
    const { idReservation } = req.params;

    // Cherche la réservation existante (appartenant bien à ce catway)
    const reservation = await Reservation.findOne({
      _id: idReservation,
      catwayNumber,
    });

    // Si introuvable → 404
    if (!reservation) {
      return res.status(404).json({
        success: false,
        message: 'Réservation introuvable',
      });
    }

    // Récupère les champs modifiables du body
    const { clientName, boatName, startDate, endDate } = req.body;

    // Détermine les nouvelles dates (celles fournies, ou les anciennes)
    const newStart = startDate ? new Date(startDate) : reservation.startDate;
    const newEnd = endDate ? new Date(endDate) : reservation.endDate;

    // Vérifie que les dates sont valides
    if (Number.isNaN(newStart.getTime()) || Number.isNaN(newEnd.getTime())) {
      return res.status(400).json({
        success: false,
        message: 'Dates invalides',
      });
    }

    // Vérifie que endDate > startDate
    if (newEnd <= newStart) {
      return res.status(400).json({
        success: false,
        message: 'La date de fin doit être postérieure à la date de début',
      });
    }

    // Vérifie le chevauchement avec une AUTRE réservation
    // On exclut la réservation en cours (_id: { $ne: idReservation })
    const overlapping = await Reservation.findOne({
      catwayNumber,
      _id: { $ne: idReservation },
      startDate: { $lte: newEnd },
      endDate: { $gte: newStart },
    });

    // Si chevauchement → 409
    if (overlapping) {
      return res.status(409).json({
        success: false,
        message: 'Ce catway est déjà réservé sur cette période',
      });
    }

    // Applique les modifications
    if (clientName) reservation.clientName = clientName;
    if (boatName) reservation.boatName = boatName;
    if (startDate) reservation.startDate = newStart;
    if (endDate) reservation.endDate = newEnd;

    // Sauvegarde (déclenche les validations du schéma)
    await reservation.save();

    // Réponse 200 avec la réservation mise à jour
    return res.status(200).json({
      success: true,
      message: 'Réservation mise à jour',
      data: reservation,
    });
  } catch (err) {
    // CastError (id invalide) → 400
    if (err.name === 'CastError') {
      return res.status(400).json({
        success: false,
        message: 'Identifiant de réservation invalide',
      });
    }

    // Erreur de validation → 400
    if (err.name === 'ValidationError') {
      return res.status(400).json({
        success: false,
        message: 'Données invalides',
        errors: Object.values(err.errors).map((e) => e.message),
      });
    }

    // Autre erreur → 500
    return res.status(500).json({
      success: false,
      message: 'Erreur serveur lors de la mise à jour de la réservation',
    });
  }
}

// ============================================================
// DELETE /api/catways/:id/reservations/:idReservation — Supprimer une réservation
// ============================================================

/**
 * Supprime une réservation par son _id (pour un catway donné).
 * @param {import('express').Request} req - Requête Express (params: { id, idReservation })
 * @param {import('express').Response} res - Réponse Express
 */
async function remove(req, res) {
  try {
    // Récupère le numéro du catway depuis l'URL
    const catwayNumber = Number(req.params.id);

    // Vérifie que le numéro est un entier valide
    if (!Number.isInteger(catwayNumber)) {
      return res.status(400).json({
        success: false,
        message: 'Le numéro de catway doit être un entier',
      });
    }

    // Récupère l'_id de la réservation depuis l'URL
    const { idReservation } = req.params;

    // Supprime la réservation (en vérifiant qu'elle appartient au bon catway)
    const reservation = await Reservation.findOneAndDelete({
      _id: idReservation,
      catwayNumber,
    });

    // Si introuvable → 404
    if (!reservation) {
      return res.status(404).json({
        success: false,
        message: 'Réservation introuvable',
      });
    }

    // Réponse 200
    return res.status(200).json({
      success: true,
      message: 'Réservation supprimée',
    });
  } catch (err) {
    // CastError (id invalide) → 400
    if (err.name === 'CastError') {
      return res.status(400).json({
        success: false,
        message: 'Identifiant de réservation invalide',
      });
    }

    // Erreur serveur → 500
    return res.status(500).json({
      success: false,
      message: 'Erreur serveur lors de la suppression de la réservation',
    });
  }
}

// ============================================================
// Export du contrôleur
// ============================================================

// Exporte toutes les fonctions du contrôleur
module.exports = { listByCatway, getOne, create, update, remove };