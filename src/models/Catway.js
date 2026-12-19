// ============================================================
// src/models/Catway.js — Modèle Mongoose pour les catways
// ============================================================

// Importe Mongoose (ODM MongoDB)
const mongoose = require('mongoose');

// ============================================================
// Définition du schéma Catway
// ============================================================

// Crée le schéma Mongoose qui définit la structure d'un catway
const catwaySchema = new mongoose.Schema(
  {
    // Numéro du catway (unique, entier positif, non modifiable)
    catwayNumber: {
      type: Number,        // type numérique
      required: [true, 'Le numéro de catway est requis'],
      unique: true,        // contrainte d'unicité (index unique en DB)
      min: [1, 'Le numéro de catway doit être un entier positif'],
      validate: {
        // Validateur personnalisé : vérifie que la valeur est un entier
        validator: Number.isInteger, // Number.isInteger(1.5) → false
        message: 'Le numéro de catway doit être un entier',
      },
    },
    // Type du catway : "long" ou "short" (non modifiable)
    catwayType: {
      type: String,
      required: [true, 'Le type de catway est requis'],
      enum: {
        values: ['long', 'short'], // valeurs autorisées uniquement
        message: 'Le type doit être "long" ou "short"',
      },
    },
    // Description de l'état de la passerelle (modifiable)
    catwayState: {
      type: String,
      required: [true, 'L\'état du catway est requis'],
      trim: true,          // supprime les espaces début/fin
      minlength: [1, 'L\'état ne peut pas être vide'],
      maxlength: [500, 'L\'état doit faire au plus 500 caractères'],
    },
  },
  {
    // Options du schéma
    timestamps: true, // ajoute createdAt et updatedAt automatiquement
  }
);

// ============================================================
// Export du modèle
// ============================================================

// Crée le modèle "Catway" → collection MongoDB "catways"
module.exports = mongoose.model('Catway', catwaySchema);