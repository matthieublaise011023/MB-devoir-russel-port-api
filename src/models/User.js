// ============================================================
// src/models/User.js — Modèle Mongoose pour les utilisateurs
// ============================================================

// Importe Mongoose (ODM MongoDB)
const mongoose = require('mongoose');

// Importe bcrypt pour hasher les mots de passe
const bcrypt = require('bcrypt');

// ============================================================
// Définition du schéma User
// ============================================================

// Crée le schéma Mongoose qui définit la structure d'un utilisateur
const userSchema = new mongoose.Schema(
  {
    // Nom d'utilisateur (unique, 3 à 30 caractères)
    username: {
      type: String,       // type de donnée : chaîne de caractères
      required: [true, 'Le nom d\'utilisateur est requis'], // champ obligatoire + message d'erreur
      unique: true,       // contrainte d'unicité (index unique en DB)
      trim: true,         // supprime les espaces en début/fin automatiquement
      minlength: [3, 'Le nom d\'utilisateur doit faire au moins 3 caractères'],
      maxlength: [30, 'Le nom d\'utilisateur doit faire au plus 30 caractères'],
    },
    // Adresse email (unique, format valide, minuscules)
    email: {
      type: String,
      required: [true, 'L\'adresse email est requise'],
      unique: true,
      trim: true,
      lowercase: true,    // convertit automatiquement en minuscules
      match: [/^\S+@\S+\.\S+$/, 'Format d\'email invalide'], // regex de validation
    },
    // Mot de passe (hashé, jamais en clair)
    password: {
      type: String,
      required: [true, 'Le mot de passe est requis'],
      minlength: [8, 'Le mot de passe doit faire au moins 8 caractères'],
      select: false,      // n'est PAS renvoyé par défaut dans les requêtes (sécurité)
    },
    // Rôle de l'utilisateur : "user" (défaut) ou "admin"
    role: {
      type: String,
      enum: ['user', 'admin'], // valeurs autorisées uniquement
      default: 'user',         // valeur par défaut
    },
  },
  {
    // Options du schéma
    timestamps: true, // ajoute automatiquement createdAt et updatedAt
  }
);

// ============================================================
// Middleware pre-save : hash du mot de passe avant enregistrement
// ============================================================

// Avant chaque sauvegarde d'un User, hash le password s'il a été modifié
userSchema.pre('save', async function (next) {
  // Si le mot de passe n'a pas été modifié, on passe au suivant
  // (évite de re-hasher un password déjà hashé lors d'une mise à jour d'un autre champ)
  if (!this.isModified('password')) return next();

  // Hash le mot de passe avec bcrypt (10 rounds de salt)
  // "this.password" = le mot de passe en clair reçu
  const salt = await bcrypt.genSalt(10);       // génère un sel aléatoire (10 rounds)
  this.password = await bcrypt.hash(this.password, salt); // hash + sel
  next(); // passe au middleware suivant
});

// ============================================================
// Méthode d'instance : comparer un mot de passe en clair avec le hash
// ============================================================

// Méthode utilisable sur un document User (ex: user.comparePassword(...))
userSchema.methods.comparePassword = async function (candidatePassword) {
  // bcrypt.compare renvoie true si le mot de passe en clair correspond au hash
  return bcrypt.compare(candidatePassword, this.password);
};

// ============================================================
// Export du modèle
// ============================================================

// Crée le modèle "User" à partir du schéma → collection MongoDB "users"
module.exports = mongoose.model('User', userSchema);