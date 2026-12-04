# 💎 DZ CINE OMEGA

![Node.js](https://img.shields.io/badge/Node.js-Express%205-339933?logo=nodedotjs&logoColor=white)
![Python](https://img.shields.io/badge/Python-3.11-3776AB?logo=python&logoColor=white)
![Supabase](https://img.shields.io/badge/Database-Supabase-3ECF8E?logo=supabase&logoColor=white)
![Netlify](https://img.shields.io/badge/Deploy-Netlify%20Functions-00C7B7?logo=netlify&logoColor=white)
![GitHub Actions](https://img.shields.io/badge/CI%2FCD-GitHub%20Actions-2088FF?logo=githubactions&logoColor=white)
![License](https://img.shields.io/badge/License-ISC-C9A84C)

**DZ CINE OMEGA** est une plateforme web de découverte et de streaming de **Films, Séries et Animés** dotée d'une interface sombre premium (Noir & Or), d'un support multilingue en **5 langues** (`FR`, `EN`, `AR`, `ES`, `PT`) et d'une architecture hybride **Supabase + TMDB + Netlify Functions**, accompagnée d'un robot Python de traduction automatique et d'un bot Telegram.

---

## ✨ Fonctionnalités

- **🎬 Catalogue complet** : Films, Séries TV et Animés japonais (filtre genre animation + langue originale `ja`).
- **🌍 Multilingue (5 langues)** : Français, Anglais, Arabe, Espagnol et Portugais.
- **🎨 Interface Premium** : Thème sombre Noir & Or (`index.html`), mode cinéma, chargement fluide et design responsive.
- **⚡ Double source de données** : Lecture prioritaire depuis **Supabase** (traductions pré-remplies) avec **fallback automatique sur TMDB** en cas de recherche ou d'indisponibilité.
- **☁️ Déploiement Serverless & Express** : Compatible avec **Netlify Functions** (`netlify/functions/`) et un serveur **Node.js / Express** (`server.js`).
- **🤖 Robot de traduction automatisé** : Script Python (`translator_robot.py`) exécuté 2×/jour via **GitHub Actions** pour scanner TMDB, traduire les fiches en 5 langues et alimenter Supabase, avec alertes Telegram.
- **📱 Bot Telegram** : Recherche de films depuis Telegram (`bot.js`) via Telegraf et Puppeteer Stealth.
- **🔒 Sécurité intégrée** : En-têtes HTTP sécurisés (CSP, `X-Frame-Options`, `X-Content-Type-Options`), CORS configurable, rate limiting par IP (`60 req/min`) et Row Level Security (RLS) sur Supabase.

---

## 🏗️ Architecture

```mermaid
graph LR
  A[GitHub Actions - Cron 2x/jour] --> B[translator_robot.py]
  B --> C[TMDB API]
  B --> D[Google Translate]
  B --> E[(Supabase)]
  A -.-> F[Telegram - Alertes]
  U[Utilisateur] --> W[index.html]
  W --> API[Express / Netlify Functions]
  API --> E
  API --> C
```

---

## 📁 Structure du projet

```text
dz-cine-/
├── index.html                  # Interface catalogue principale (Noir & Or)
├── server.js                   # Serveur Express local (API, sécurité, rate limit)
├── bot.js                      # Bot Telegram (Telegraf + Puppeteer Stealth)
├── translator_robot.py         # Robot Python de scan TMDB & traduction vers Supabase
├── database.sql                # Schéma SQL Supabase (tables, index, RLS, triggers)
├── netlify.toml                # Configuration Netlify & redirections API
├── netlify/
│   └── functions/
│       ├── data.js             # Endpoint serverless /api/data
│       ├── details.js          # Endpoint serverless /api/details
│       └── sources.js          # Endpoint serverless /api/sources
├── .github/
│   └── workflows/
│       └── robot.yml           # Cron GitHub Actions (06h00 & 18h00 UTC) + alertes Telegram
├── package.json                # Dépendances et scripts Node.js
└── walkthrough.md              # Notes d'architecture et suivi de version
```

---

## 🚀 Installation & Configuration

### Prérequis

- **Node.js** (v18+) et **npm**
- **Python 3.11+** (pour le robot de traduction)
- Un compte **[TMDB](https://www.themoviedb.org/)** (clé API)
- Un projet **[Supabase](https://supabase.com/)** (optionnel mais recommandé pour le cache multilingue)

### 1. Cloner le dépôt

```bash
git clone https://github.com/one-DHia/dz-cine-.git
cd dz-cine-
```

### 2. Installer les dépendances

**Node.js :**
```bash
npm install
```

**Python (pour le robot de traduction) :**
```bash
pip install requests python-dotenv
```

### 3. Configurer les variables d'environnement

Créez un fichier `.env` à la racine du projet :

```env
# API TMDB
TMDB_KEY=votre_cle_api_tmdb

# Supabase
SUPABASE_URL=https://votre-projet.supabase.co
SUPABASE_ANON_KEY=votre_cle_anon_supabase
SUPABASE_SERVICE_KEY=votre_cle_service_role_supabase

# Serveur Express
PORT=3000
ALLOWED_ORIGINS=http://localhost:3000

# Bot Telegram & Alertes GitHub Actions
TELEGRAM_BOT_TOKEN=votre_token_bot_telegram
TELEGRAM_CHAT_ID=votre_chat_id_telegram
```

### 4. Initialiser la base de données Supabase

1. Ouvrez votre projet dans le tableau de bord **Supabase**.
2. Accédez à **SQL Editor**.
3. Copiez et exécutez le contenu de [`database.sql`](./database.sql) pour créer les tables (`profiles`, `translations`, `source_status`, `robot_logs`), les index, les politiques RLS et les triggers.

---

## ▶️ Utilisation

### Lancer le serveur local (Express)

```bash
npm start
```

Le serveur démarre sur `http://localhost:3000` (catalogue accessible sur `/home`).

### Déployer sur Netlify

Le fichier `netlify.toml` est déjà configuré :
- Publie la racine (`.`) avec `/` redirigé vers `index.html`.
- Déploie automatiquement les fonctions serverless dans `netlify/functions/` (`/api/data`, `/api/details`, `/api/sources`).
- Ajoutez vos variables d'environnement (`TMDB_KEY`, `SUPABASE_URL`, `SUPABASE_ANON_KEY`) dans les paramètres de votre site Netlify.

### Lancer le robot de traduction manuellement

```bash
python translator_robot.py
```

Le robot parcourt les pages populaires de TMDB (films, séries, animés), traduit les titres et synopsis en 5 langues et les enregistre dans Supabase.

### Lancer le bot Telegram

```bash
node bot.js
```

---

## 📡 Endpoints API

| Méthode | Endpoint | Paramètres | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/data` | `type` (`movie`\|`tv`\|`anime`), `lang` (`fr`\|`en`\|`ar`\|`es`\|`pt`), `page`, `q` | Liste ou recherche de contenus (Supabase puis fallback TMDB) |
| `GET` | `/api/details` | `id`, `type`, `lang` | Détails complets d'un contenu (casting, saisons, bandes-annonces YouTube) |
| `GET` | `/api/sources` | — | Statut de disponibilité des sources vidéo |

---

## ⚙️ Automatisation (GitHub Actions)

Le workflow [`.github/workflows/robot.yml`](./.github/workflows/robot.yml) exécute automatiquement `translator_robot.py` tous les jours à **06h00** et **18h00 UTC** (ainsi que manuellement via `workflow_dispatch`).

Ajoutez les secrets suivants dans **Settings → Secrets and variables → Actions** de votre dépôt GitHub :

- `TMDB_KEY`
- `SUPABASE_URL`
- `SUPABASE_SERVICE_KEY`
- `TELEGRAM_BOT_TOKEN`
- `TELEGRAM_CHAT_ID`

---

## 📄 Licence

Ce projet est distribué sous licence **ISC**.
