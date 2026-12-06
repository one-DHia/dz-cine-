# DZ CINE OMEGA

**DZ CINE OMEGA** is a multilingual web platform for discovering and streaming **Movies, TV Series, and Anime**, featuring a dark Black & Gold UI, a Node.js/Express backend with Supabase caching and TMDB fallback, Netlify serverless functions, and an accompanying Telegram bot.

## Features

- **Unified Catalog**: Browse Movies, TV Series, and Anime from a single interface.
- **Multilingual Experience**: Interface and metadata available in **5 languages** (French, English, Arabic, Spanish, and Portuguese).
- **Dark & Gold UI**: Responsive dark theme with Cinema Mode for distraction-free viewing.
- **Fast Search & Details**: Search titles with synopsis, ratings, release dates, and posters backed by Supabase and TMDB.
- **Security Hardening**: Built-in CSP headers, CORS allowlist, input sanitization, and API rate limiting (`60 req/min` per IP).
- **Telegram Bot**: Companion Telegraf bot (`bot.js`) for searching movies via TMDB directly from Telegram.
- **Automated Translation Pipeline**: Includes `translator_robot.py` and a GitHub Actions workflow (`.github/workflows/robot.yml`) to keep multilingual metadata synced in Supabase.

## Tech Stack

- **Frontend**: HTML5, CSS3, Vanilla JavaScript
- **Backend**: Node.js, Express 5, Axios, Cheerio
- **Serverless**: Netlify Functions (`netlify/functions/data.js`, `details.js`, `sources.js`)
- **Database & Cache**: Supabase (PostgreSQL REST API) + TMDB API fallback
- **Bot & Automation**: Telegraf, Puppeteer (`puppeteer-extra` + stealth plugin), Python (`translator_robot.py`)

## Project Structure

```text
dz-cine-/
├── index.html                   # Single-page frontend (Black & Gold UI)
├── server.js                    # Express API server with security headers, CORS & rate limiting
├── bot.js                       # Telegram bot (Telegraf + TMDB search)
├── database.sql                 # Supabase database schema
├── translator_robot.py          # Automated multilingual metadata sync script
├── netlify.toml                 # Netlify deployment configuration
├── netlify/functions/           # Serverless endpoints (data, details, sources)
└── .github/workflows/robot.yml  # Scheduled automation workflow
```

## Getting Started

### Prerequisites

- Node.js 18+
- A [TMDB API key](https://www.themoviedb.org/settings/api)
- *(Optional)* A Supabase project for cached translations and logging
- *(Optional)* A Telegram Bot Token if running `bot.js`

### Installation

```bash
git clone https://github.com/one-DHia/dz-cine-.git
cd dz-cine-
npm install
```

### Environment Variables

Create a `.env` file in the root directory:

```env
TMDB_KEY=your_tmdb_api_key
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_KEY=your_supabase_service_key
ALLOWED_ORIGINS=http://localhost:3000
TELEGRAM_BOT_TOKEN=your_telegram_bot_token
```

### Running Locally

```bash
# Start the Express web server
npm start

# Run the Telegram bot
node bot.js
```

## License

This project is licensed under the **ISC** License.
