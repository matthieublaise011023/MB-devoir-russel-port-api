// ============================================================
// src/server.js — Point d'entrée du serveur
// ============================================================

// Charge les variables d'environnement (.env) dans process.env
require('dotenv').config();

// Importe l'application Express configurée (src/app.js)
const app = require('./app');

// Importe Mongoose pour la connexion à MongoDB
const mongoose = require('mongoose');

// Port d'écoute : depuis .env, ou 3000 par défaut
const PORT = process.env.PORT || 3000;

// ============================================================
// Connexion à MongoDB puis démarrage du serveur
// ============================================================

/**
 * Démarre le serveur après connexion réussie à MongoDB.
 * @async
 * @returns {Promise<void>}
 */
async function start() {
  try {
    // Connexion à MongoDB Atlas via l'URI du .env
    await mongoose.connect(process.env.MONGODB_URI);

    // Log de confirmation (sans exposer l'URI complète)
    console.log('✅ MongoDB connecté');

    // Démarre l'écoute HTTP sur le port défini
    app.listen(PORT, () => {
      // Log de confirmation au démarrage
      console.log(`🚀 Serveur démarré sur http://localhost:${PORT}`);
    });
  } catch (err) {
    // En cas d'échec de connexion DB, on log et on arrête le processus
    console.error('❌ Erreur au démarrage :', err.message);
    // Code de sortie 1 = erreur (utile pour Render / CI)
    process.exit(1);
  }
}

// Lance le démarrage
start();