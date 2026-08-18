# 🇸🇳 Mon Panier Sénégal — Observatoire Citoyen de l'Inflation (ANSD 20 Ans)

> **Application Web Progressive (PWA) complète et autonome** conçue pour le hackathon des 20 ans de l'**Agence Nationale de la Statistique et de la Démographie (ANSD)** du Sénégal.

---

## 🌟 Présentation du Projet

**Mon Panier Sénégal** permet à tout citoyen sénégalais de :
- 📈 **Suivre l'évolution du coût de la vie** par région et par catégorie de dépense à partir des données statistiques publiques officielles (IHPC).
- ⚖️ **Comparer sa région à la moyenne nationale** via des visualisations graphiques interactives (Recharts).
- 🛒 **Simuler l'impact réel de l'inflation sur son budget familial** (comparatif aujourd'hui vs il y a 6 et 12 mois avec surcoût en FCFA).
- 🔔 **Définir des alertes personnalisées** pour être prévenu dès qu'un poste de dépense critique dépasse un seuil d'augmentation défini.
- 📂 **Consulter et exporter les séries statistiques en Open Data (CSV)** librement sans nécessiter de compte.
- 🛡️ **Superviser l'observatoire via un panneau d'administration** dédié aux analystes de l'ANSD.

---

## 🛠️ Stack Technique

- **Frontend** : React 18, TypeScript, Vite, TailwindCSS (thème institutionnel sénégalais), Recharts, React Router, Lucide Icons, Vite PWA.
- **Backend** : Node.js, Express, TypeScript, Prisma ORM, PostgreSQL, Zod (validation stricte), Bcryptjs, JWT, Helmet, Express Rate Limit.
- **Data Module** : Script d'ingestion automatisé CSV/API, templates `/data/imports/`, 24 mois de données IHPC de démonstration réalistes.
- **Qualité & Tests** : Vitest (11 tests automatisés validés), architecture propre et modulaire.
- **Déploiement** : Docker multi-stage, Docker Compose, prêt pour Render, Railway et VPS.

---

## 📁 Architecture du Monorepo

```
mon-panier-senegal/
├── backend/                  # API REST Express + TypeScript + Prisma
│   ├── prisma/               # Schéma Prisma & Script de seed (24 mois d'indices)
│   ├── src/
│   │   ├── controllers/      # Contrôleurs métier (Auth, Indices, Stats, Panier, Alertes, Admin)
│   │   ├── middleware/       # Auth JWT, Rate Limit, Helmet, Validation Zod, Error Handler
│   │   ├── routes/           # Définition des endpoints API
│   │   ├── schemas/          # Schémas de validation Zod
│   │   ├── services/         # Moteur mathématique de calcul d'inflation
│   │   └── __tests__/        # Tests automatisés Vitest
│   ├── Dockerfile
│   └── package.json
├── frontend/                 # Application Web Progressive (PWA) React 18
│   ├── public/               # Manifest PWA, Favicon et icônes
│   ├── src/
│   │   ├── components/       # Composants UI (Navbar, Footer, Graphiques Recharts, Skeletons)
│   │   ├── context/          # Contexte d'authentification globale
│   │   ├── pages/            # Pages (Dashboard, Panier, Explorer, Alertes, Profil, Admin, Auth)
│   │   ├── services/         # Client API avec gestion du token et cache offline
│   │   └── types/            # Typage TypeScript
│   ├── Dockerfile
│   ├── nginx.conf
│   └── package.json
├── data/                     # Ingestion de données & Sources ANSD
│   ├── imports/              # Fichiers CSV d'importation
│   ├── ingest.ts             # Script d'ingestion et upsert automatique
├── DATA_SOURCES.md           # Documentation détaillée des données statistiques
├── DEPLOYMENT.md             # Guide de déploiement multi-plateformes
├── docker-compose.yml        # Orchestration locale / production complète
└── .env.example              # Variables d'environnement
```

---

## ⚡ Démarrage Rapide

### Option 1 : Avec Docker Compose (Recommandé)

Lancez l'ensemble de l'infrastructure (Postgres + Backend + Frontend + Données seed) en une seule commande :

```bash
docker compose up -d --build
```

- **Frontend** : [http://localhost:3000](http://localhost:3000)
- **Backend API** : [http://localhost:5000](http://localhost:5000)
- **Health Check** : [http://localhost:5000/api/health](http://localhost:5000/api/health)

---

### Option 2 : Installation Locale (Node.js & PostgreSQL)

#### 1. Configuration de la base de données & Backend
```bash
cd backend
cp .env.example .env
npm install
npx prisma db push
npm run seed     # Initialise les 24 mois d'indices, régions, catégories et comptes démo
npm run dev      # Démarre l'API sur http://localhost:5000
```

#### 2. Lancement du Frontend
```bash
cd ../frontend
npm install
npm run dev      # Démarre l'interface sur http://localhost:3000
```

---

## 🔑 Comptes de Démonstration (Accès Rapide 1-Clic)

| Type de Compte | Email | Mot de Passe | Rôle & Usage |
| :--- | :--- | :--- | :--- |
| **Citoyen** | `demo@panier.sn` | `password123` | Compte résident de Dakar avec budget et alertes simulés |
| **Analyste ANSD** | `admin@panier.sn` | `admin123` | Accès au Panneau d'Administration et injection d'indices |

*Note : La page de connexion dispose également de boutons d'accès rapide 1-clic pour tester instantanément les deux profils sans saisie manuelle.*

---

## 🧪 Tests Automatisés

Le backend inclut une suite de tests automatisés avec **Vitest** et **Supertest** couvrant les calculs mathématiques d'inflation, la validation des schémas Zod, l'authentification JWT/bcrypt et les endpoints Express :

```bash
cd backend
npm test
```

Résultat : **11 tests réussis sur 3 suites de tests**.

---

## 📡 Endpoints API Principaux

- `POST /api/auth/register` : Inscription citoyen avec région de résidence.
- `POST /api/auth/login` : Connexion avec remise de jeton JWT.
- `GET /api/auth/me` : Profil de l'utilisateur connecté.
- `GET /api/regions` : Liste des régions statistiques (Dakar, Thiès, Saint-Louis, Kaolack, Ziguinchor).
- `GET /api/categories` : Liste des 6 catégories du panier moyen sénégalais.
- `GET /api/indices` : Historique des indices de prix (filtrable par région, catégorie, année, mois).
- `GET /api/indices/export` : Export direct du jeu de données en CSV UTF-8.
- `GET /api/stats/summary` : Calcul des taux d'inflation sur 1 mois, 3 mois et 12 mois.
- `GET /api/stats/comparison` : Série chronologique comparant une région à la moyenne nationale.
- `POST /api/paniers/simulate` : Simulateur de coût d'un panier aujourd'hui vs 6 mois vs 12 mois.
- `GET /api/alertes/check` : Évaluation des alertes actives selon les hausses constatées.
- `GET /api/admin/stats` : Statistiques de la plateforme réservées aux administrateurs.

---

## 📄 Documentation Complémentaire

- Consultez [`DATA_SOURCES.md`](./DATA_SOURCES.md) pour la méthodologie de l'IHPC ANSD et le format d'import CSV.
- Consultez [`DEPLOYMENT.md`](./DEPLOYMENT.md) pour les instructions de déploiement cloud (Render, Railway, VPS).
