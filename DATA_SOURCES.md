# 📊 Guide des Sources de Données — Mon Panier Sénégal (ANSD)

Ce document détaille l'architecture des données, la méthodologie de calcul de l'Indice Harmonisé des Prix à la Consommation (IHPC) de l'ANSD, et la procédure pour connecter de vraies données de production.

---

## 1. Méthodologie et Données de Référence ANSD

L'**ANSD** (Agence Nationale de la Statistique et de la Démographie du Sénégal) publie mensuellement l'**IHPC** (base 100 en 2014 ou 2018 selon les séries harmonisées UEMOA).

### Catégories de Dépenses (COICOP)
1. **Alimentation** (Poids prépondérant dans le panier sénégalais : riz brisé, huile d'arachide, mil, poisson thiof, pain, sucre, légumes)
2. **Logement, Eau & Énergie** (Loyers moyens, électricité Senelec, eau Sen'Eau, bouteilles de gaz butane 6kg/12kg)
3. **Transport** (Transports urbains Dakar Dem Dikk, bus Tata, cars rapides, clando, tarifs carburant supercarburant/gasoil)
4. **Santé** (Frais de consultation des centres de santé de district, ordonnances essentielles)
5. **Éducation** (Frais de scolarité, inscriptions annuelles, fournitures et manuels)
6. **Autres biens & services** (Habillement et tissus, forfaits télécommunications Orange/Free/Wave, hygiène et soins personnels)

### Découpage Régional
L'application intègre les indices pour les différentes régions du Sénégal avec leurs disparités historiques de coût :
- **Dakar (DKR)** : Indice pondéré plus élevé lié à la pression locative et aux services urbains.
- **Thiès (THS)** : Zone carrefour péri-urbaine.
- **Saint-Louis (SLS)** : Région nordique avec filière rizicole locale.
- **Kaolack (KLK)** : Bassin arachidier et commercial du centre.
- **Ziguinchor (ZIG)** : Région sud naturelle et agro-forestière.

---

## 2. Format des Fichiers d'Import CSV

Les fichiers d'importation doivent être déposés dans le répertoire `/data/imports/` au format UTF-8 avec séparateur virgule `,`.

### Spécification des Colonnes

| Colonne | Type | Requis | Description | Exemple |
| :--- | :--- | :--- | :--- | :--- |
| `region_code` | Chaîne (3 lettres) | Oui | Code officiel région (DKR, THS, SLS, KLK, ZIG) | `DKR` |
| `categorie_nom` | Chaîne | Oui | Nom exact de la catégorie de dépense | `Alimentation` |
| `annee` | Entier (AAAA) | Oui | Année de mesure statistique | `2026` |
| `mois` | Entier (1-12) | Oui | Mois calendaire | `1` |
| `valeur_indice` | Décimal (2 décimales) | Oui | Valeur de l'indice (base 100) | `108.45` |
| `source` | Chaîne | Non | Libellé institutionnel de la publication | `ANSD - IHPC Mensuel` |

### Exemple de Fichier CSV (`/data/imports/ansd_ipc_2026.csv`)

```csv
region_code,categorie_nom,annee,mois,valeur_indice,source
DKR,Alimentation,2026,1,108.45,ANSD - IHPC Mensuel
DKR,Logement & Énergie,2026,1,105.12,ANSD - IHPC Mensuel
DKR,Transport,2026,1,106.80,ANSD - IHPC Mensuel
THS,Alimentation,2026,1,105.20,ANSD - IHPC Mensuel
```

---

## 3. Exécution de l'Ingestion Automatique

### Commande Locale
```bash
# Depuis la racine du backend ou du projet
npm run ingest
```

### Automatisation via Tâche Cron
Pour une ingestion automatisée à chaque parution mensuelle du bulletin ANSD :
```cron
# Exécution le 10 de chaque mois à 04h00 UTC
0 4 10 * * cd /app && npm run ingest >> /var/log/ansd_ingest.log 2>&1
```

---

## 4. Connexion à l'API Rest ANSD / Open Data

Si l'ANSD expose une API REST publique ou privée (CKAN / Socrata / API UEMOA), configurez les variables d'environnement suivantes dans `.env` :

```env
ANSD_API_URL=https://statistiques-senegal.ansd.sn/api/v1/ihpc
ANSD_API_KEY=votre_cle_api_ansd_securisee
```

Le module d'ingestion interrogera automatiquement le point de terminaison pour synchroniser les nouveaux indices sans aucune manipulation manuelle de fichier.
