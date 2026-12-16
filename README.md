# ⚡ WebTech's RegexRiddle — Cyberpunk Regex Challenge Platform

**WebTech's RegexRiddle** è un'applicazione web full-stack sviluppata per la **Traccia 4.D** dell'esame di **Tecnologie Web (A.A. 2025/2026)** presso l'**Università degli Studi di Napoli Federico II** (Corso di Laurea in Informatica).

Il progetto adotta un'architettura moderna **Back-end REST API (`Node.js + Express + TypeScript + Sequelize + SQLite`)** e **Front-end Single Page Application (`React 18 + TypeScript + Vite`)**, con interfaccia **responsive** in stile **Cyberpunk 2077 / Retro Arcade HUD**.

---

## 🌟 Funzionalità Principali

- 🔐 **Autenticazione & Gestione Utenti**: Registrazione (username, email, nome, cognome, password), login sicuro tramite **JWT (JSON Web Token)** e password cifrate con **Bcrypt** (`bcryptjs`, cost factor 10).
- 🖼️ **Profilo & Personalizzazione Account**: Modifica di nome, cognome e bio (`PUT /api/users/profile`), upload avatar tramite **Multer** (allowlist `JPEG`, `PNG`, `GIF`, `WEBP`, limite 2 MB) con anteprima live e riepilogo delle statistiche personali.
- 🧩 **Creazione Enigmi Regolati**:
  - Definizione di una **Regex segreta** (nota solo al server, mai esposta nelle API).
  - Impostazione di **1 esempio pubblico positivo** e **1 esempio pubblico negativo** visibili a tutti.
  - Inserimento fino a **10 stringhe di controllo positive** e **10 negative segrete**, salvate in transazione atomica e validate lato server rispetto alla regex segreta.
- 🕹️ **Risoluzione Sfide & Feedback in Tempo Reale**:
  - Galleria sfide con ricerca per titolo, descrizione, username o nome/cognome dell'autore e filtri per stato.
  - Valutazione lato server della regex proposta su tutte le stringhe di controllo segrete, con conteggio esplicito di controlli positivi superati, controlli negativi scartati e stringhe negative soddisfatte erroneamente (`neg_matched_count`).
  - Blocco dell'auto-risoluzione dei propri enigmi (`403 Forbidden` lato API e badge `TUO ENIGMA` in UI).
- 🛡️ **Sicurezza Applicativa**:
  - Difesa **anti-ReDoS multi-livello**: limite lunghezza pattern/stringhe, analisi statica con `safe-regex2` e valutazione in sandbox `node:vm` con timeout di 50 ms.
  - Hardening Express con `helmet`, politica CORS configurabile, limite payload JSON (`50kb`), rate limiting dedicato su login/registrazione e tentativi (`express-rate-limit`), mascheramento errori `500` in produzione e rimozione dell'email dal profilo pubblico.
- 🏆 **Classifica Globale (Leaderboard)**:
  - Podio grafico a gradini **Hologram Stage** Top 3 (Oro, Argento, Bronzo) e tabella completa responsive.
  - Ordinamento conforme alla traccia:
    1. Maggior numero di enigmi distinti risolti (`riddles_solved`).
    2. Minor numero medio di tentativi cronologici fino alla prima risoluzione (`avg_attempts`).
- 📖 **Accesso Guest & Manuale di Sistema**: Landing page (`/`), guida interattiva al funzionamento del gioco (`/rules`), galleria sfide e classifica consultabili anche dagli utenti non registrati.

---

## 🛠️ Stack Tecnologico

### Back-end (`backend/`)
- **Runtime & Linguaggio**: Node.js + TypeScript 5
- **Framework Web**: Express.js 4
- **Database & ORM**: SQLite (`sqlite3` / `better-sqlite3`) + Sequelize ORM 6
- **Autenticazione & Sicurezza**: `jsonwebtoken` (JWT), `bcryptjs`, `helmet`, `cors`, `express-rate-limit`, `safe-regex2`, sandbox `node:vm`
- **Upload File**: Multer 1.4
- **Testing**: Jest 29 + Supertest 7 (`ts-jest`, SQLite `:memory:`)

### Front-end (`frontend/`)
- **Libreria UI & Linguaggio**: React 18 + TypeScript 5
- **Build Tool & Dev Server**: Vite 5 (con proxy `/api` e `/uploads` verso il back-end)
- **Routing**: React Router DOM v6
- **HTTP Client**: Fetch API nativa tipizzata (`src/services/api.ts`)
- **Design System**: Vanilla CSS 3 responsive (Cyberpunk HUD, neon glow, CRT scanlines, media query Desktop/Tablet/Mobile)
- **Iconografia**: Lucide React + icone SVG pixel personalizzate
- **Testing End-to-End**: Playwright (`@playwright/test`, Chromium headless)

---

## 📁 Struttura della Repository

```text
Progetto_Tech_Web/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   │   └── env.ts                  # Validazione e gestione centralizzata variabili d'ambiente
│   │   ├── controllers/
│   │   │   ├── authController.ts       # Registrazione, login e profilo sessione (/api/auth)
│   │   │   ├── riddleController.ts     # CRUD enigmi e invio/storico tentativi (/api/riddles)
│   │   │   ├── userController.ts       # Profilo personale, stats pubbliche e upload avatar (/api/users)
│   │   │   └── leaderboardController.ts# Endpoint classifica globale (/api/leaderboard)
│   │   ├── db/
│   │   │   ├── database.ts             # Istanza Sequelize / SQLite (file locale o :memory: in test)
│   │   │   └── seed.ts                 # Seeding dati demo validati tramite regexService
│   │   ├── middlewares/
│   │   │   ├── authMiddleware.ts       # Verifica Bearer JWT (obbligatoria e opzionale)
│   │   │   ├── errorHandler.ts         # Gestione centralizzata errori HTTP/Multer/CORS
│   │   │   ├── rateLimitMiddleware.ts  # Rate limiting su autenticazione e tentativi
│   │   │   └── uploadMiddleware.ts     # Validazione MIME/estensione e salvataggio avatar Multer
│   │   ├── models/                     # Modelli Sequelize (User, Riddle, ControlString, Attempt, index)
│   │   ├── routes/                     # Router Express REST (/api/auth, /api/riddles, /api/users, /api/leaderboard)
│   │   ├── services/
│   │   │   ├── regexService.ts         # Validazione sintattica, difesa anti-ReDoS e motore tentativi
│   │   │   └── leaderboardService.ts   # Calcolo metriche e ordinamento classifica globale
│   │   ├── types/
│   │   │   └── express.d.ts            # Estensione tipizzata di Express.Request (req.user)
│   │   ├── app.ts                      # Configurazione applicazione Express (middleware e rotte)
│   │   └── server.ts                   # Bootstrap database e avvio server HTTP
│   ├── tests/
│   │   ├── api.test.ts                 # Test integrazione API REST (auth, enigmi, tentativi, 401/403)
│   │   ├── leaderboard.test.ts         # Unit test formula media tentativi e ordinamento classifica
│   │   ├── regexService.test.ts        # Unit test validazione regex e protezione anti-ReDoS
│   │   └── security.test.ts            # Test sicurezza (helmet, CORS, rate limit, upload, privacy)
│   ├── .env.example                    # Template variabili d'ambiente del back-end
│   ├── Dockerfile                      # Build multi-stage container back-end (Node 20)
│   ├── jest.config.js
│   ├── package.json
│   └── tsconfig.json
│
├── frontend/
│   ├── src/
│   │   ├── components/                 # AuthModal, Navbar (con menu mobile), Footer, PixelIcons
│   │   ├── context/
│   │   │   └── AuthContext.tsx         # Stato globale autenticazione e persistenza JWT
│   │   ├── pages/                      # Home, Rules, Riddles, RiddleDetail, CreateRiddle, Leaderboard, Profile
│   │   ├── services/
│   │   │   └── api.ts                  # Client HTTP Fetch tipizzato con gestione Bearer token
│   │   ├── types/
│   │   │   └── index.ts                # Interfacce TypeScript condivise
│   │   ├── App.tsx                     # Router SPA principale e rotte protette
│   │   ├── index.css                   # Design System Cyberpunk HUD + layout responsive
│   │   └── main.tsx                    # Entry point React
│   ├── tests/
│   │   └── e2e.spec.js                 # Suite di 12 test End-to-End Playwright
│   ├── Dockerfile                      # Build multi-stage container front-end (Vite + Nginx)
│   ├── nginx.conf                      # Configurazione Nginx SPA fallback + reverse proxy /api e /uploads
│   ├── index.html
│   ├── playwright.config.js            # Configurazione Playwright con server isolati in NODE_ENV=test
│   ├── vite.config.js                  # Configurazione Vite + proxy /api e /uploads
│   ├── package.json
│   └── tsconfig.json
│
├── docker-compose.yml                  # Orchestrazione container back-end + front-end con volumi persistenti
├── N86004546-luigi-de-falchi.pdf       # Scheda di presentazione del progetto (1 pagina)
├── COME_FUNZIONA.md                    # Documentazione tecnica approfondita su architettura e algoritmi
└── README.md                           # Guida all'installazione, configurazione ed esecuzione
```

---

## 🚀 Prerequisiti e Installazione Locale

### Prerequisiti
- **Node.js** `>= 18.x` (consigliato Node 20 LTS)
- **npm** `>= 9.x`

> 💡 **Nota per Windows / PowerShell**: se PowerShell blocca gli script `.ps1` (*ExecutionPolicy*), usa `npm.cmd` e `npx.cmd` al posto di `npm` / `npx` (es. `npm.cmd run dev`), oppure esegui nel terminale corrente `Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass`.

---

### 1. Configurazione Variabili d'Ambiente (`backend/.env`)

In modalità sviluppo (`NODE_ENV=development`), il back-end dispone di valori di fallback sicuri per l'avvio immediato. Per personalizzare la configurazione — e **obbligatoriamente in produzione** — copia il template `backend/.env.example` in `backend/.env`:

```bash
cp backend/.env.example backend/.env
```
*(su Windows PowerShell: `Copy-Item backend\.env.example backend\.env`)*

| Variabile | Default | Descrizione |
| :--- | :--- | :--- |
| `PORT` | `5000` | Porta HTTP del server Express |
| `NODE_ENV` | `development` | Ambiente di esecuzione (`development`, `test`, `production`) |
| `JWT_SECRET` | *(fallback dev)* | Chiave segreta per firmare i token JWT (**obbligatoria e ≥ 32 caratteri in produzione**) |
| `JWT_EXPIRES_IN` | `7d` | Durata validità dei token JWT (es. `12h`, `1d`, `7d`) |
| `DB_PATH` | `./data/regexriddle.db` | Percorso del file SQLite (`:memory:` automatico quando `NODE_ENV=test`) |
| `CORS_ORIGIN` | `http://localhost:5173,http://127.0.0.1:5173` | Origini CORS consentite (separate da virgola) |
| `RATE_LIMIT_AUTH_WINDOW_MS` | `900000` | Finestra temporale rate limiting login/registrazione (ms, default 15 min) |
| `RATE_LIMIT_AUTH_MAX` | `20` | Numero massimo richieste auth per finestra temporale |
| `RATE_LIMIT_ATTEMPT_WINDOW_MS` | `60000` | Finestra temporale rate limiting tentativi di risoluzione (ms, default 1 min) |
| `RATE_LIMIT_ATTEMPT_MAX` | `30` | Numero massimo tentativi di risoluzione per finestra temporale |

---

### 2. Avvio del Back-end

1. Entra nella directory `backend` e installa le dipendenze:
   ```bash
   cd backend
   npm install
   ```
2. Inizializza il database SQLite con i dati demo validati:
   ```bash
   npm run seed
   ```
3. Avvia il server in modalità sviluppo (porta `5000` con hot-reload):
   ```bash
   npm run dev
   ```
   *In alternativa, per compilare e avviare in modalità produzione:*
   ```bash
   npm run build
   npm start
   ```
   Verifica rapida dello stato del server: `http://localhost:5000/api/health`.

---

### 3. Avvio del Front-end

1. Apri un secondo terminale, entra nella directory `frontend` e installa le dipendenze:
   ```bash
   cd frontend
   npm install
   ```
2. Avvia il server di sviluppo Vite (porta `5173`, con proxy automatico su `/api` e `/uploads` verso `http://localhost:5000`):
   ```bash
   npm run dev
   ```
3. Apri il browser su **`http://localhost:5173`**.

*(Per generare il bundle di produzione del front-end: `npm run build`, anteprima locale con `npm run preview`.)*

---

## 🐳 Avvio Rapido con Docker (Opzionale)

Se preferisci eseguire back-end e front-end in container isolati senza installare Node.js localmente (requisito: **Docker** + **Docker Compose**):

1. Dalla root del progetto, costruisci e avvia entrambi i servizi:
   ```bash
   docker compose up --build
   ```
2. Al primo avvio il container `backend` popola automaticamente il database SQLite con i dati demo (`dist/db/seed.js`) su un volume Docker persistente, mentre il container `frontend` (Nginx) espone la SPA su **`http://localhost:5173`** facendo reverse proxy su `/api` e `/uploads`.
3. Per arrestare i container:
   ```bash
   docker compose down
   ```
   *(aggiungi `-v` per rimuovere anche i volumi di database e avatar e ripartire da uno stato pulito; per rieseguire il seed a caldo: `docker compose exec backend node dist/db/seed.js`).*

---

## 👥 Dati Demo e Credenziali (`npm run seed`)

Lo script `npm run seed` popola il database SQLite (`backend/data/regexriddle.db`) con:
- **4 profili completi** (con nome, cognome e bio),
- **5 enigmi** (`SOLO NUMERI DI 4 CIFRE`, `MATCH EMAIL`, `HEX COLOR CODES`, `DATA ISO (YYYY-MM-DD)`, `TARGA ITALIANA`), ciascuno validato automaticamente da `regexService`,
- **14 tentativi misti** (falliti e risolti) che generano un podio realistico con tie-breaker sulla media dei tentativi.

Tutti gli account demo condividono la password **`Password123!`**:

| Username | Email | Nome e Cognome | Stato iniziale in classifica |
| :--- | :--- | :--- | :--- |
| `luigi_code` | `luigi@regexriddle.it` | Luigi Bianchi | `#1` — 3 risolti, media `1.33` |
| `peach_script` | `peach@regexriddle.it` | Chiara Esposito | `#2` — 2 risolti, media `1.50` |
| `gigi` | `gigi@regexriddle.it` | Gigi Verdi | `#3` — 2 risolti, media `2.00` |
| `mario_dev` | `mario@regexriddle.it` | Mario Rossi | `#4` — 1 risolto, media `1.00` |

---

## 🧪 Esecuzione dei Test Automatici

### 1. Test Back-end — Jest + Supertest (31 test su 4 suite)

Coprono API REST (`api.test.ts`), formula e ordinamento classifica (`leaderboard.test.ts`), validazione regex e difesa anti-ReDoS (`regexService.test.ts`), sicurezza Express/CORS/rate-limit/upload/privacy (`security.test.ts`).
I test girano in isolamento su **SQLite `:memory:`** (`NODE_ENV=test`) e non modificano mai il database locale `backend/data/regexriddle.db`.

```bash
cd backend
npm test
```

### 2. Test End-to-End — Playwright (12 test automatici)

Coprono l'intero ciclo di vita utente nel browser Chromium: landing page e pagina regole per guest, registrazione, logout/login reali, modifica profilo e upload avatar PNG reale, creazione enigma con stringhe di controllo segrete, blocco auto-risoluzione, ricerca per titolo/autore in galleria, risoluzione da parte di un secondo utente con verifica feedback dettagliato (`neg_matched_count`) e aggiornamento classifica, responsività mobile `375×667` senza overflow orizzontale e protezione anti-ReDoS in UI.

1. Alla prima esecuzione (se Chromium di Playwright non è ancora presente sulla macchina), installa il browser:
   ```bash
   cd frontend
   npx playwright install chromium
   ```
2. Esegui la suite completa:
   ```bash
   npm run test:e2e
   ```

> **Isolamento automatico**: `playwright.config.js` avvia automaticamente un'istanza dedicata di back-end (`NODE_ENV=test`, SQLite `:memory:`, rate limiting disabilitato) sulla porta `5050` e del front-end Vite sulla porta `5174`. Non è necessario avviare manualmente i server prima di lanciare `npm run test:e2e`, né i dati demo locali vengono alterati.

---

## 📘 Documentazione Tecnica

Per un approfondimento su modello dati ER, motore anti-ReDoS, algoritmo di valutazione dei tentativi, formula della classifica e flussi end-to-end, consulta:
👉 **[COME_FUNZIONA.md](./COME_FUNZIONA.md)**

---

## 👨‍💻 Autore e Riferimenti Accademici

- **Studente**: Luigi De Falchi
- **Matricola**: `N86004546`
- **Traccia**: `4.D — WebTech's RegexRiddle`
- **Insegnamento**: Tecnologie Web (A.A. 2025/2026) — Corso di Laurea in Informatica
- **Ateneo**: Università degli Studi di Napoli Federico II
