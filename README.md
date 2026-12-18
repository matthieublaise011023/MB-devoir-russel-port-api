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

```bash
npm run seed
```

## Lancement

```bash
npm run dev    # développement (nodemon)
npm start      # production
```

## Documentation API

Swagger UI : `/api-docs`

## Auteur

Nom : Matthieu Blaise
GitHub : matthieu.blaise011023
