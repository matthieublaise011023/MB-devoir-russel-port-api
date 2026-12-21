// ============================================================
// src/app.js — Configuration de l'application Express
// ============================================================

// Charge les variables d'environnement du fichier .env dans process.env
require('dotenv').config();

// Framework web : gère les routes, middlewares, requêtes/réponses HTTP
const express = require('express');

// Sécurise les headers HTTP (protection XSS, clickjacking, sniffing...)
const helmet = require('helmet');

// Limite le nombre de requêtes par IP (anti-bruteforce, notamment sur /login)
const rateLimit = require('express-rate-limit');

// Gestion des sessions utilisateur (cookie httpOnly signé)
const session = require('express-session');

// Stocke les sessions dans MongoDB (survit aux redémarrages du serveur)
const { MongoStore } = require('connect-mongo');

// Moteur de templates EJS pour le rendu HTML côté serveur
const path = require('path');

// Layouts EJS : un template commun (header/footer) pour toutes les pages
const expressLayouts = require('express-ejs-layouts');


// ============================================================
// Création de l'application Express
// ============================================================

// Initialise l'application Express
const app = express();


// ============================================================
// Configuration du moteur de templates (EJS + layouts)
// ============================================================

// Définit EJS comme moteur de vues
app.set('view engine', 'ejs');

// Indique où se trouvent les fichiers de vues (.ejs)
app.set('views', path.join(__dirname, 'views'));

// Active les layouts : chaque vue sera injectée dans layouts/main.ejs
app.use(expressLayouts);

// Définit le layout par défaut
app.set('layout', 'layouts/main');


// ============================================================
// Middlewares globaux
// ============================================================

// Sécurité des headers HTTP (XSS, clickjacking, sniffing...)
app.use(helmet());

// Parse les corps de requête JSON (req.body) — pour l'API
app.use(express.json());

// Parse les corps de formulaire HTML (req.body) — pour les vues EJS
app.use(express.urlencoded({ extended: true }));

// Sert les fichiers statiques (CSS, JS client, images) depuis /public
app.use(express.static(path.join(__dirname, 'public')));


// ============================================================
// Sessions (cookie httpOnly + stockage MongoDB)
// ============================================================

// Configure express-session avec stockage MongoDB
app.use(
  session({
    // Clé secrète pour signer le cookie (vient du .env)
    secret: process.env.SESSION_SECRET,
    // Ne renvoie pas le cookie si la session n'a pas été modifiée
    resave: false,
    // N'enregistre pas une session vide (pas de cookie si non connecté)
    saveUninitialized: false,
    // Stocke les sessions dans MongoDB via connect-mongo
    store: MongoStore.create({
      mongoUrl: process.env.MONGODB_URI,
    }),
    // Attributs du cookie
    cookie: {
      // Non accessible en JavaScript côté client (protection XSS)
      httpOnly: true,
      // Protection CSRF : cookie envoyé uniquement pour le même site
      sameSite: 'lax',
      // Durée de vie du cookie en millisecondes
      maxAge: Number(process.env.SESSION_MAX_AGE) || 86400000,
    },
  })
);

// ============================================================
// Middleware : injecte l'utilisateur connecté dans res.locals
// (accessible dans toutes les vues EJS via "user")
// ============================================================

app.use((req, res, next) => {
  // Si une session existe avec un userId → on expose l'utilisateur
  if (req.session && req.session.userId) {
    res.locals.user = {
      id: req.session.userId,
      username: req.session.username,
      email: req.session.email,
      role: req.session.role,
    };
  } else {
    // Sinon → user = null (le header ne s'affichera pas)
    res.locals.user = null;
  }
  next();
});

// ============================================================
// Rate limiting (anti-bruteforce sur /login)
// ============================================================

// Limite à 5 tentatives de connexion par IP toutes les 15 minutes
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes en ms
  max: 5, // 5 requêtes max par fenêtre
  message: 'Trop de tentatives de connexion, réessayez plus tard.',
});

// ============================================================
// Montage des routes
// ============================================================

// Importe le routeur d'authentification
const authRoutes = require('./routes/api/auth');

// Monte les routes d'auth sur /api (→ /api/login, /api/logout)
app.use('/api', authRoutes);

// Importe le routeur users
const userRoutes = require('./routes/api/users');

// Monte les routes users sur /api (→ /api/users, /api/users/:email)
app.use('/api/users', userRoutes);

// Importe le routeur catways
const catwayRoutes = require('./routes/api/catways');

// Monte les routes catways sur /api/catways
app.use('/api/catways', catwayRoutes);

// Importe le routeur reservations
const reservationRoutes = require('./routes/api/reservations');

// Monte les routes reservations sous /api/catways/:id/reservations
app.use('/api/catways/:id/reservations', reservationRoutes);

// Importe le routeur web
const webRoutes = require('./routes/web/web');

// Monte les routes web à la racine (→ /, /login, /logout, /dashboard)
app.use('/', webRoutes);

// Importe le routeur web catways
const webCatwayRoutes = require('./routes/web/catways');

// Monte les routes web catways sur /catways
app.use('/catways', webCatwayRoutes);

// Importe le routeur web reservations
const webReservationRoutes = require('./routes/web/reservations');

// Monte les routes web reservations sur /reservations
app.use('/reservations', webReservationRoutes);

// Importe le routeur web users
const webUserRoutes = require('./routes/web/users');

// Monte les routes web users sur /users
app.use('/users', webUserRoutes);

// ============================================================
// Export de l'application
// ============================================================

// Exporte app pour que server.js puisse la démarrer
module.exports = app;