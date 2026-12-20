// ============================================================
// scripts/seed.js — Script d'import des données JSON dans MongoDB
// ============================================================

// Charge les variables d'environnement (.env)
require('dotenv').config();

// Importe Mongoose pour la connexion à MongoDB
const mongoose = require('mongoose');

// Importe les modèles
const Catway = require('../src/models/Catway');
const Reservation = require('../src/models/Reservation');

// Importe les données JSON fournies
const catwaysData = require('../data/catways.json');
const reservationsData = require('../data/reservations.json');

// ============================================================
// Fonction principale d'import
// ============================================================

/**
 * Se connecte à MongoDB, vide les collections catways/reservations,
 * puis insère les données des fichiers JSON.
 * @async
 * @returns {Promise<void>}
 */
async function seed() {
  try {
    // Connexion à MongoDB
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ MongoDB connecté');

    // Vide les collections existantes (pour éviter les doublons)
    await Catway.deleteMany({});
    await Reservation.deleteMany({});
    console.log('🗑️  Collections catways et reservations vidées');

    // Insère les catways
    const catways = await Catway.insertMany(catwaysData);
    console.log(`✅ ${catways.length} catways importés`);

    // Insère les réservations
    const reservations = await Reservation.insertMany(reservationsData);
    console.log(`✅ ${reservations.length} réservations importées`);

    // Ferme la connexion proprement
    await mongoose.connection.close();
    console.log('🔌 Connexion MongoDB fermée');
    process.exit(0);
  } catch (err) {
    // En cas d'erreur, log et exit avec code 1
    console.error('❌ Erreur lors de l\'import :', err.message);
    process.exit(1);
  }
}

// Lance l'import
seed();