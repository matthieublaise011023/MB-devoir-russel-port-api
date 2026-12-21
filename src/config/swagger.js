// ============================================================
// src/config/swagger.js — Configuration Swagger/OpenAPI
// ============================================================

// Importe swagger-jsdoc pour générer la spec à partir des annotations @openapi
const swaggerJsdoc = require('swagger-jsdoc');

// ============================================================
// Définition OpenAPI
// ============================================================

// Options de configuration pour swagger-jsdoc
const options = {
  // Définition de base de l'API (OpenAPI 3.0)
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'API — Port de Plaisance Russell',
      version: '1.0.0',
      description:
        'API REST de gestion du port de plaisance Russell : catways, réservations et utilisateurs.',
    },
    // Serveurs (URL de base)
    servers: [
      {
        url: 'http://localhost:3000',
        description: 'Serveur de développement',
      },
    ],
    // Schémas de sécurité (cookie de session)
    components: {
      securitySchemes: {
        cookieAuth: {
          type: 'apiKey',
          in: 'cookie',
          name: 'connect.sid',
        },
      },
    },
  },
  // Fichiers à scanner pour les annotations @openapi
  apis: ['./src/routes/api/*.js'],
};

// Génère la spec Swagger à partir des options
const swaggerSpec = swaggerJsdoc(options);

// Exporte la spec
module.exports = swaggerSpec;