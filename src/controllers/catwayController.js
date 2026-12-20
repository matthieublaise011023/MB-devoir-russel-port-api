// ============================================================
// src/controllers/catwayController.js — Contrôleur catways
// ============================================================

// Importe le modèle Catway
const Catway = require('../models/Catway');

// ============================================================
// GET /api/catways — Liste tous les catways
// ============================================================

/**
 * Liste tous les catways, triés par numéro croissant.
 * @param {import('express').Request} req - Requête Express
 * @param {import('express').Response} res - Réponse Express
 */
async function list(req, res) {
  try {
    // Récupère tous les catways, triés par numéro croissant
    const catways = await Catway.find().sort({ catwayNumber: 1 });

    // Réponse 200 avec la liste
    return res.status(200).json({
      success: true,
      data: catways,
    });
  } catch (err) {
    // Erreur serveur → 500
    return res.status(500).json({
      success: false,
      message: 'Erreur serveur lors de la récupération des catways',
    });
  }
}

// ============================================================
// GET /api/catways/:id — Détail d'un catway
// ============================================================

/**
 * Récupère un catway par son numéro.
 * @param {import('express').Request} req - Requête Express (params: { id })
 * @param {import('express').Response} res - Réponse Express
 */
async function getOne(req, res) {
  try {
    // Récupère le numéro depuis l'URL et le convertit en nombre
    const catwayNumber = Number(req.params.id);

    // Vérifie que le numéro est un entier valide
    if (!Number.isInteger(catwayNumber)) {
      return res.status(400).json({
        success: false,
        message: 'Le numéro de catway doit être un entier',
      });
    }

    // Cherche le catway par son numéro
    const catway = await Catway.findOne({ catwayNumber });

    // Si introuvable → 404
    if (!catway) {
      return res.status(404).json({
        success: false,
        message: 'Catway introuvable',
      });
    }

    // Réponse 200 avec le catway
    return res.status(200).json({
      success: true,
      data: catway,
    });
  } catch (err) {
    // Erreur serveur → 500
    return res.status(500).json({
      success: false,
      message: 'Erreur serveur lors de la récupération du catway',
    });
  }
}

// ============================================================
// POST /api/catways — Créer un catway
// ============================================================

/**
 * Crée un nouveau catway.
 * @param {import('express').Request} req - Requête Express (body: { catwayNumber, catwayType, catwayState })
 * @param {import('express').Response} res - Réponse Express
 */
async function create(req, res) {
  try {
    // Récupère les champs du body
    const { catwayNumber, catwayType, catwayState } = req.body;

    // Vérifie que les 3 champs obligatoires sont présents
    if (catwayNumber === undefined || !catwayType || !catwayState) {
      return res.status(400).json({
        success: false,
        message: 'catwayNumber, catwayType et catwayState sont requis',
      });
    }

    // Crée le catway (les validations Mongoose s'appliquent)
    const catway = await Catway.create({
      catwayNumber,
      catwayType,
      catwayState,
    });

    // Réponse 201 Created
    return res.status(201).json({
      success: true,
      message: 'Catway créé',
      data: catway,
    });
  } catch (err) {
    // Erreur de validation Mongoose → 400
    if (err.name === 'ValidationError') {
      return res.status(400).json({
        success: false,
        message: 'Données invalides',
        errors: Object.values(err.errors).map((e) => e.message),
      });
    }

    // Doublon catwayNumber → 409
    if (err.code === 11000) {
      return res.status(409).json({
        success: false,
        message: 'Ce numéro de catway existe déjà',
      });
    }

    // Autre erreur → 500
    return res.status(500).json({
      success: false,
      message: 'Erreur serveur lors de la création du catway',
    });
  }
}

// ============================================================
// PUT /api/catways/:id — Modifier un catway (catwayState uniquement)
// ============================================================

/**
 * Modifie l'état d'un catway.
 * Seul catwayState est modifiable (catwayNumber et catwayType sont immuables).
 * @param {import('express').Request} req - Requête Express (params: { id }, body: { catwayState })
 * @param {import('express').Response} res - Réponse Express
 */
async function update(req, res) {
  try {
    // Récupère le numéro depuis l'URL et le convertit en nombre
    const catwayNumber = Number(req.params.id);

    // Vérifie que le numéro est un entier valide
    if (!Number.isInteger(catwayNumber)) {
      return res.status(400).json({
        success: false,
        message: 'Le numéro de catway doit être un entier',
      });
    }

    // Récupère uniquement catwayState du body
    // (catwayNumber et catwayType sont ignorés s'ils sont envoyés)
    const { catwayState } = req.body;

    // Vérifie que catwayState est fourni
    if (!catwayState) {
      return res.status(400).json({
        success: false,
        message: 'catwayState est requis',
      });
    }

    // Cherche et met à jour le catway
    // On utilise findOneAndUpdate avec { new: true } pour récupérer le doc mis à jour
    const catway = await Catway.findOneAndUpdate(
      { catwayNumber },
      { catwayState },
      {
        new: true,           // renvoie le document APRÈS mise à jour
        runValidators: true, // applique les validations du schéma (maxlength, etc.)
      }
    );

    // Si introuvable → 404
    if (!catway) {
      return res.status(404).json({
        success: false,
        message: 'Catway introuvable',
      });
    }

    // Réponse 200 avec le catway mis à jour
    return res.status(200).json({
      success: true,
      message: 'Catway mis à jour',
      data: catway,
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
      message: 'Erreur serveur lors de la mise à jour du catway',
    });
  }
}

// ============================================================
// DELETE /api/catways/:id — Supprimer un catway
// ============================================================

/**
 * Supprime un catway par son numéro.
 * @param {import('express').Request} req - Requête Express (params: { id })
 * @param {import('express').Response} res - Réponse Express
 */
async function remove(req, res) {
  try {
    // Récupère le numéro depuis l'URL et le convertit en nombre
    const catwayNumber = Number(req.params.id);

    // Vérifie que le numéro est un entier valide
    if (!Number.isInteger(catwayNumber)) {
      return res.status(400).json({
        success: false,
        message: 'Le numéro de catway doit être un entier',
      });
    }

    // Supprime et récupère le document supprimé
    const catway = await Catway.findOneAndDelete({ catwayNumber });

    // Si introuvable → 404
    if (!catway) {
      return res.status(404).json({
        success: false,
        message: 'Catway introuvable',
      });
    }

    // Réponse 200
    return res.status(200).json({
      success: true,
      message: 'Catway supprimé',
    });
  } catch (err) {
    // Erreur serveur → 500
    return res.status(500).json({
      success: false,
      message: 'Erreur serveur lors de la suppression du catway',
    });
  }
}

// ============================================================
// Export du contrôleur
// ============================================================

// Exporte toutes les fonctions du contrôleur
module.exports = { list, getOne, create, update, remove };