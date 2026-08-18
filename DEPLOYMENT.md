# 🚀 Guide de Déploiement en Production — Mon Panier Sénégal

Ce document détaille les étapes complètes pour déployer l'application **Mon Panier Sénégal** en environnement de production ou de démonstration (Docker Compose, Render, Railway, VPS Ubuntu).

---

## 1. Déploiement Local / Démo en 1 Commande (Docker Compose)

Le moyen le plus simple et robuste pour tester et valider l'application de bout en bout :

```bash
# À la racine du projet
docker compose up -d --build
```

### Ce qui est automatiquement provisionné :
1. **Base de données PostgreSQL 16** (port `5432`) avec vérification de santé (`pg_isready`).
2. **Backend API Node.js / Express** (port `5000`) : applique automatiquement le schéma Prisma (`prisma db push`), exécute le script de seed avec 24 mois d'indices ANSD, et démarre le serveur.
3. **Frontend React 18 + Nginx** (port `3000`) : build statique optimisé avec proxy `/api` et support PWA.

### Accès aux Services :
- **Application Web (Frontend)** : [http://localhost:3000](http://localhost:3000)
- **API Backend (Health Check)** : [http://localhost:5000/api/health](http://localhost:5000/api/health)
- **Documentation API** : [http://localhost:5000/](http://localhost:5000/)

---

## 2. Déploiement Cloud PaaS (Render / Railway)

### Option A : Déploiement sur Railway

1. **Créer un projet Railway** et ajouter un service **PostgreSQL Database**.
2. **Déployer le Backend** :
   - Pointer vers le dossier `/backend`.
   - Variables d'environnement à configurer :
     - `DATABASE_URL` : `${{Postgres.DATABASE_URL}}` (ou URL fournie par Railway)
     - `JWT_SECRET` : Clé aléatoire sécurisée de 32+ caractères
     - `PORT` : `5000`
     - `NODE_ENV` : `production`
   - Commande de démarrage (Start Command) : `npx prisma db push && npm run seed && npm run dev`
3. **Déployer le Frontend** :
   - Pointer vers le dossier `/frontend`.
   - Variable d'environnement :
     - `VITE_API_URL` : `https://mon-panier-backend.up.railway.app/api`
   - Build Command : `npm run build`
   - Publish Directory : `dist`

### Option B : Déploiement sur Render

1. Créer une instance **PostgreSQL** sur Render.
2. Créer un **Web Service** pour le Backend (`Node.js`) :
   - Root Directory : `backend`
   - Build Command : `npm install && npx prisma generate`
   - Start Command : `npx prisma db push && npm run seed && npm run dev`
   - Configurer `DATABASE_URL` et `JWT_SECRET`.
3. Créer un **Static Site** pour le Frontend :
   - Root Directory : `frontend`
   - Build Command : `npm install && npm run build`
   - Publish Directory : `dist`
   - Configurer une règle de réécriture (Rewrite Rule) : `/* -> /index.html` (Status 200).

---

## 3. Déploiement sur Serveur Dédié / VPS (Ubuntu + Nginx + Let's Encrypt)

### Étape 1 : Cloner le dépôt et configurer Docker
```bash
git clone <url-du-depot> /opt/mon-panier-senegal
cd /opt/mon-panier-senegal
cp .env.example .env
nano .env # Renseigner votre JWT_SECRET et vos paramètres de production
```

### Étape 2 : Lancer les conteneurs Docker
```bash
docker compose up -d --build
```

### Étape 3 : Configurer le Reverse Proxy Nginx de l'hôte avec HTTPS (Certbot)
```nginx
server {
    server_name panier.ansd.sn;

    location / {
        proxy_pass http://localhost:3000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    location /api/ {
        proxy_pass http://localhost:5000/api/;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
}
```

Obtenir le certificat SSL automatique :
```bash
sudo certbot --nginx -d panier.ansd.sn
```

---

## 4. Comptes de Démonstration Pré-configurés

Pour faciliter la démonstration et le jury du Hackathon ANSD :

| Rôle | Email | Mot de passe | Description |
| :--- | :--- | :--- | :--- |
| **Citoyen (Démo)** | `demo@panier.sn` | `password123` | Compte résident de Dakar avec paniers et alertes pré-enregistrés |
| **Administrateur** | `admin@panier.sn` | `admin123` | Accès superviseur ANSD, métriques et module d'injection |

---

## 5. Checklist de Validation Finale

- [x] Base de données PostgreSQL initialisée avec 24 mois d'historique (5 régions, 6 catégories).
- [x] Endpoints API protégés par Helmet, Rate Limiting, validation Zod et JWT.
- [x] Visualisation Recharts responsive avec comparatif régional vs moyenne nationale.
- [x] Simulateur de budget avec calcul d'impact sur 6 et 12 mois.
- [x] Explorateur de données publiques sans authentification avec export CSV immédiat.
- [x] Suite de tests unitaires et d'intégration validée avec Vitest (`npm test`).
- [x] PWA fonctionnelle avec mise en cache hors ligne et web manifest.
