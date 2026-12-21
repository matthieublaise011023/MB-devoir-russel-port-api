# API — Port de Plaisance Russell

API REST de gestion du port de plaisance Russell : catways, réservations et utilisateurs.

## Stack technique

- Node.js + Express
- MongoDB (Atlas) + Mongoose
- Sessions : `express-session` + `connect-mongo`
- Authentification : `bcrypt`
- Templates : EJS + `express-ejs-layouts`
- Documentation API : Swagger (`swagger-jsdoc` + `swagger-ui-express`)
- Sécurité : `helmet`, `express-rate-limit`
- Déploiement : Render

## Installation

```bash
git clone https://github.com/matthieu.blaise011023/MB-devoir-russel-port-api.git
cd MB-devoir-russel-port-api
npm install 
```

## Configuration

Copier `.env.example` en `.env` et renseigner les variables :

```bash
cp .env.example .env
```

| Variable | Description |
|---|---|
| `PORT` | Port du serveur (défaut `3000`) |
| `NODE_ENV` | `development` ou `production` |
| `MONGODB_URI` | URI de connexion MongoDB Atlas |
| `SESSION_SECRET` | Secret de signature du cookie de session |
| `SESSION_MAX_AGE` | Durée de vie de session en ms (défaut 24h) |

## Import des données

Les données peuvent être importées de deux façons :

### Méthode 1 — Script de seed (recommandée)

```bash
npm run seed
```
### Méthode 2 — MongoDB Compass
1. Ouvrir MongoDB Compass et se connecter au cluster Atlas
2. Sélectionner la base russel-port
3. Pour chaque collection (catways, reservations) : Add Data -> Import JSON or CSV file -> sélectionner le fichier correspondant dans data/
4. Cliquer sur Import


## Lancement

```bash
npm run dev    # développement (nodemon)
npm start      # production
```

## Documentation API

Swagger UI : `/api-docs`

## Déploiement

L'application est déployée sur Render : https://mb-devoir-russel-port-api.onrender.com/

## Compte de démonstration

Email : admin@russel.fr
Mot de passe : Admin1234!
Rôle : admin

## Routes API

Auth
- POST /api/login —— Connexion (email ou username + password)
- GET /api/logout —— Déconnexion

Catways
- GET /api/catways —— Liste tous les catways
- GET /api/catways/:id —— Détail d'un catway
- POST /api/catways —— Créer un catway
- PUT /api/catways/:id —— Modifier l'état ( catwayState uniquement)
- DELETE /api/catways/:id —— Supprimer un catway

Réservations (sous-ressource catway)
- GET /api/catways/:id/reservations —— Liste les réservations d'un catway
- GET /api/catways/:id/reservations/:idReservation —— Détail d'une réservation
- POST /api/catways/:id/reservations —— Créer une réservation
- PUT /api/catways/:id/reservations/:idReservation —— Modifier une réservation
- DELETE /api/catways/:id/reservations/:idReservation —— Supprimer une réservation

Utilisateurs
- GET /api/users —— Listes tous les utilisateurs (admin)
- GET /api/users/:email —— Détail d'un utilisateur (admin ou self)
- POST /api/users —— Créer un utilisateur (admin)
- PUT /api/users/:email —— Modifier un utilisateur (admin ou self, currentPassword requis pour email/password)
- DELETE /api/users/:email —— Supprimer un utilisateur (admin)

Pages web
- / —— Page d'accueil (présentation + formulaire de login + lien doc API)
- /dashboard —— Tableau de bord (infos user, date du jour, réservations en cours)
- /catways —— CRUD catways
- /reservations —— CRUD réservations
- /users —— CRUD utilisateurs (admin)
- /api-docs —— Documentation Swagger

## Auteur

Nom : Matthieu Blaise
GitHub : matthieu.blaise011023
