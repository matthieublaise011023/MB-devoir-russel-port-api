// ============================================================
// src/models/Reservation.js — Modèle Mongoose pour les réservations
// ============================================================

// Importe Mongoose (ODM MongoDB)
const mongoose = require('mongoose');

// ============================================================
// Définition du schéma Reservation
// ============================================================

// Crée le schéma Mongoose qui définit la structure d'une réservation
const reservationSchema = new mongoose.Schema(
  {
    // Numéro du catway réservé (référence vers un Catway)
    catwayNumber: {
      type: Number,
      required: [true, 'Le numéro de catway est requis'],
      // Référence au modèle Catway (clé étrangère logique)
      ref: 'Catway',
    },
    // Nom du client ayant effectué la réservation
    clientName: {
      type: String,
      required: [true, 'Le nom du client est requis'],
      trim: true,
      minlength: [2, 'Le nom du client doit faire au moins 2 caractères'],
      maxlength: [100, 'Le nom du client doit faire au plus 100 caractères'],
    },
    // Nom du bateau amarré
    boatName: {
      type: String,
      required: [true, 'Le nom du bateau est requis'],
      trim: true,
      minlength: [2, 'Le nom du bateau doit faire au moins 2 caractères'],
      maxlength: [100, 'Le nom du bateau doit faire au plus 100 caractères'],
    },
    // Date de début de la réservation
    startDate: {
      type: Date,
      required: [true, 'La date de début est requise'],
    },
    // Date de fin de la réservation
    endDate: {
      type: Date,
      required: [true, 'La date de fin est requise'],
    },
  },
  {
    // Options du schéma
    timestamps: true, // ajoute createdAt et updatedAt automatiquement
  }
);

// ============================================================
// Validation personnalisée : endDate > startDate
// ============================================================

// Ajoute un validateur au niveau du document (schéma)
reservationSchema.pre('validate', function (next) {
  // Si les deux dates sont présentes et que endDate <= startDate → erreur
  if (this.startDate && this.endDate && this.endDate <= this.startDate) {
    // Invalide le champ endDate avec un message explicite
    this.invalidate('endDate', 'La date de fin doit être postérieure à la date de début');
  }
  // Passe au middleware suivant (validation ou save)
  next();
});

// ============================================================
// Export du modèle
// ============================================================

// Crée le modèle "Reservation" → collection MongoDB "reservations"
module.exports = mongoose.model('Reservation', reservationSchema);