# 📋 Scaletta di Lavoro — Progetto WebTech's RegexRiddle

> **Riferimento traccia**: `TRACCIA.md` (Sezione **4.D — WebTech's RegexRiddle**, Tecnologie Web 2025/2026 — Prof. Luigi Libero Lucio Starace, UniNA).  
> **Scadenza validità tracce**: 31 marzo 2027.

---

## 🛠️ Regole di Lavoro & Workflow Git

- **Branch per funzionalità/fix**: ogni attività viene sviluppata su un branch dedicato (`feat/<nome>`, `fix/<nome>`, `test/<nome>`, `docs/<nome>`, `chore/<nome>`); `main` resta sempre stabile e funzionante.
- **Commit atomici (target ~50–150 righe)**: ogni commit rappresenta una singola unità logica coerente che compila senza errori.
- **Conventional Commits in italiano**: `feat(scope): ...`, `fix(scope): ...`, `test(scope): ...`, `refactor(scope): ...`, `docs: ...`, `chore: ...`.
- **Definition of Done (DoD) prima del merge**: build pulita (`npm run build`), test/verifiche pertinenti superati e `git diff` pulito.
- **Merge & Tag**: merge su `main` con `--no-ff`, eliminazione del branch locale unito (`git branch -d`) e tag alla chiusura di ogni fase (`v0.1-phase1-...` fino a `v1.0-delivery`).
- **File di lavoro locali**: `Progetti - Tecnologie Web - 25-26.pdf` è in `.gitignore`; `TRACCIA.md` e `SCALETTA_PROGETTO.md` sono tracciati temporaneamente per sincronizzare il lavoro tra PC fisso e portatile e vanno rimossi da Git (`git rm`) e rimessi in `.gitignore` in **Fase 5** prima della consegna finale.

---

## 📊 Riepilogo Stato Avanzamento

| Fase | Ambito | Stato | Note principali |
| :--- | :--- | :---: | :--- |
| **Fase 1** | Architettura & Requisiti Generali (Sez. 3) | ✅ Completata | Full-stack REST + SPA + Responsive verificata su Desktop/Tablet/Mobile (`v0.1-phase1-responsive`) |
| **Fase 2** | Funzionalità Traccia 4.D RegexRiddle | ✅ Completata | Auto-risoluzione bloccata, profilo personalizzabile, feedback negativo chiaro, media classifica corretta (`v0.2-phase2-core`) |
| **Fase 3** | Sicurezza & Qualità Tecnica (Sez. 3, 8) | ✅ Completata | Anti-ReDoS (`safe-regex2` + timeout `vm`), `helmet`, CORS, rate limiting, `.env.example`, hardening upload/errorHandler/privacy (`v0.3-phase3-security`) |
| **Fase 4** | Dati Demo & Test E2E (Sez. 3, 7) | 🔴 Da sistemare | 11 test E2E scritti ma **disallineati** dalla UI Cyberpunk; `seed.ts` ha esempi sporchi |
| **Fase 5** | Documentazione & Consegna ZIP (Sez. 5) | ⬜ Da fare | Aggiornare `README.md`, creare PDF 1 pagina, impacchettare ZIP pulito, inviare su Filesender |
| **Fase 6** | Scritto & Discussione Orale (Sez. 6–9) | ⬜ Da fare | Superamento scritto, prenotazione WebDocenti, demo live e ripasso codice |

Legenda: `[x]` Completato e verificato nel codice · `[ ]` Da fare / da correggere / da verificare

---

## Fase 1 — Architettura & Requisiti Generali (Sez. 3)

- [x] **Back-end API REST con framework web** (senza CMS): `Node.js + Express + TypeScript + Sequelize + SQLite` nella directory dedicata `backend/`.
- [x] **Front-end Single Page Application con framework web**: `React 18 + TypeScript + Vite + React Router v6` nella directory dedicata `frontend/`.
- [x] **Separazione netta in due directory** (`backend/` e `frontend/`) con rispettivi `package.json`.
- [x] **Layout responsive** tramite media query CSS (`≤ 992px`, `≤ 900px`, `≤ 768px`, `≤ 640px`), classi `.grid-2`/`.grid-3`/`.table-responsive` e menu hamburger mobile in `Navbar.tsx` (risolto anche conflitto Git in `index.css`).
- [x] **Verifica responsive completa su tutte le viste**: tutte e 7 le pagine (`/`, `/rules`, `/riddles`, `/riddles/1`, `/leaderboard`, `/create`, `/profile`) verificate con Playwright su Desktop (`1280×800`), Tablet (`768×1024`) e Mobile (`375×667`) con **0 overflow orizzontale** e menu hamburger funzionante.

---

## Fase 2 — Requisiti Funzionali Traccia 4.D (`RegexRiddle`)

### 2.1 Utenti non registrati (Guest)
- [x] **Landing page** accessibile a tutti (`frontend/src/pages/HomePage.tsx`, rotta `/`).
- [x] **Pagina dedicata al funzionamento del gioco** accessibile a tutti (`frontend/src/pages/RulesPage.tsx`, rotta `/rules`).
- [x] **Verifica permessi guest**: `/riddles`, `/riddles/:id` e `/leaderboard` consultabili in sola lettura per i non registrati; nascosti CTA/filtri personali in UI e verificati i `401` su tutte le azioni riservate (`POST /api/riddles`, `POST /api/riddles/:id/attempt`, `PUT /api/users/profile`).

### 2.2 Autenticazione & Personalizzazione Account
- [x] **Registrazione, Login, Logout e persistenza sessione** con JWT (`backend/src/controllers/authController.ts`, `frontend/src/context/AuthContext.tsx`, `frontend/src/components/AuthModal.tsx`).
- [x] **Pagina profilo utente** con statistiche personali (`frontend/src/pages/ProfilePage.tsx`, `GET /api/users/profile`).
- [x] **Upload immagine avatar** con anteprima live (`POST /api/users/avatar`, `backend/src/middlewares/uploadMiddleware.ts`).
- [x] **Allineare i campi di registrazione**: aggiunti `first_name` e `last_name` (e `bio`) al modello `User` e a `authController.ts`; `AuthModal.tsx` invia i campi al backend che li persiste e li restituisce in `register`/`login`/`me`.
- [x] **Potenziare la personalizzazione account**: aggiunto endpoint `PUT /api/users/profile` e form di modifica di `first_name`, `last_name` e `bio` (con contatore caratteri e anteprima in header) in `ProfilePage.tsx`, oltre all'upload avatar.

### 2.3 Creazione di Nuovi Enigmi
- [x] **Creazione riservata agli utenti autenticati** (`frontend/src/pages/CreateRiddlePage.tsx`, `POST /api/riddles` protetta da `authenticateToken`).
- [x] **Regex segreta + 1 esempio positivo pubblico + 1 esempio negativo pubblico** con validazione sintattica e semantica lato server.
- [x] **Fino a 10 stringhe di controllo positive e 10 negative segrete**, salvate nella tabella `ControlString` in transazione atomica e verificate rispetto alla regex segreta al momento della creazione.
- [x] **Segretezza garantita**: `secret_regex` e `ControlString` non vengono mai restituiti nelle risposte API (`getAllRiddles`, `getRiddleById`).

### 2.4 Risoluzione Sfide & Feedback Tentativi
- [x] **Galleria sfide** con ricerca/filtri (`frontend/src/pages/RiddlesPage.tsx`).
- [x] **Invio regex proposta** da parte degli utenti autenticati (`frontend/src/pages/RiddleDetailPage.tsx`, `POST /api/riddles/:id/attempt`).
- [x] **Validazione lato server** della regex proposta sulle stringhe di controllo segrete (`backend/src/services/regexService.ts`).
- [x] **Feedback dopo ogni tentativo**: conteggio stringhe di controllo positive e negative superate, barre di avanzamento, esito risoluzione e storico dei tentativi dell'utente.
- [x] **Bloccare l'auto-risoluzione dei propri enigmi**: aggiunto controllo `riddle.author_id === req.user.id` (`403 Forbidden`) in `riddleController.ts`, aggiornata la UI (`RiddleDetailPage.tsx`, `RiddlesPage.tsx`, `HomePage.tsx`) con stato `TUO ENIGMA` e blocco form, e aggiunti test API dedicati.
- [x] **Chiarire l'etichetta del feedback negativo**: esposto `neg_matched_count` in `regexService.ts` e `riddleController.ts`; etichette esplicite in `RiddleDetailPage.tsx` (sia nel feedback live sia nello storico) con numero di controlli superati/scartati e numero di negativi soddisfatti/matchati dalla regex.

### 2.5 Classifica Globale (Leaderboard)
- [x] **Pagina classifica globale** con podio Top 3 e tabella completa (`frontend/src/pages/LeaderboardPage.tsx`, `GET /api/leaderboard`).
- [x] **Ordinamento conforme alla traccia**: (1) maggior numero di enigmi distinti risolti, (2) minor numero medio di tentativi (`backend/src/services/leaderboardService.ts`).
- [x] **Verificare la formula della media tentativi (`leaderboardService.ts`)**: estratto helper condiviso `computeAttemptMetrics` che calcola la media dei tentativi cronologici *fino alla prima risoluzione* sui soli enigmi risolti (`null` se `0` risolti); la classifica globale include solo utenti con almeno 1 enigma risolto (verificato con unit test dedicati in `backend/tests/leaderboard.test.ts`).

---

## Fase 3 — Sicurezza & Qualità Tecnica (Sez. 3 & 8)

- [x] **Hashing password** con `bcryptjs` (cost factor 10).
- [x] **Autenticazione JWT** con verifica Bearer token su tutte le rotte protette.
- [x] **Prevenzione SQL Injection** tramite Sequelize ORM.
- [x] **Validazione upload file** in Multer con allowlist esatta estensioni/MIME (`image/jpeg`, `image/png`, `image/gif`, `image/webp`), limite 2 MB e codici HTTP dedicati (`400`/`413`) in `errorHandler.ts`.
- [x] **Protezione anti-ReDoS robusta** (`backend/src/services/regexService.ts`, `riddleController.ts`): difesa multi-livello con limite lunghezza (200 char regex / 500 char stringhe di verifica), analisi statica `safe-regex2` contro quantificatori annidati e sandbox runtime `node:vm` con timeout 50 ms; verificata con test unitari (`backend/tests/regexService.test.ts`) e test API (`400` su creazione e tentativi).
- [x] **Hardening Express & configurazione ambiente**: header `helmet` (con `Cross-Origin-Resource-Policy: cross-origin` per `/uploads/avatars`), CORS configurabile via `CORS_ORIGIN`, limite payload `50kb`, rate limiting su login/register e tentativi (`rateLimitMiddleware.ts`, disabilitato in `NODE_ENV=test`), gestione sicura di `JWT_SECRET` in `backend/src/config/env.ts` (fail-fast in produzione se < 32 caratteri) con `backend/.env.example`, mascheramento errori `500` in produzione e rimozione `email` dal profilo pubblico `GET /api/users/profile/:id` (verificato con `backend/tests/security.test.ts`).
- [x] **Compilazione TypeScript pulita**: risolti gli errori `tsc` in `backend/` (`riddleController.ts`, `userController.ts`, `leaderboardService.ts`, `User.ts`) e verificato `npm run build` pulito in entrambe le directory (`backend/` e `frontend/`).
- [x] **Rifinitura feedback UI su errori di validazione e sicurezza**:
  - `CreateRiddlePage.tsx`: banner di errore (`role="alert"`) posizionato sopra il pulsante di invio con `scrollIntoView` automatico (così errori ReDoS/validazione sono immediatamente visibili senza risalire) e corretto refuso `REGULAR EXPR.`.
  - `ProfilePage.tsx`: anteprima avatar creata solo per MIME immagine consentiti (`JPEG`/`PNG`/`GIF`/`WEBP`), `accept` allineato al backend, pulizia `previewUrl` su upload rifiutato e `URL.revokeObjectURL` in cleanup (risolta icona immagine rotta su file non validi).

---

## Fase 4 — Dati di Esempio & Test Automatici (Sez. 3 & 7)

### 4.1 Dati di esempio per la demo (Sez. 7)
- [x] Script di seeding automatizzato (`backend/src/db/seed.ts`, eseguibile con `npm run seed`).
- [ ] **Pulire e arricchire i dati demo in `backend/src/db/seed.ts`** *(priorità alta)*:
  - Attualmente `public_pos_example` nei 3 enigmi seedati contiene valori multi-riga incoerenti con le rispettive regex (es. `'11234\n12336...'` per `^[0-9]{4}$`, `'luigiemail.com'` nell'esempio positivo delle email, `'#RRGGBB'` nei colori HEX!).
  - Correggere tutti gli esempi pubblici rendendoli validi e coerenti con le regex segrete, e aggiungere magari 1–2 enigmi in più + qualche tentativo misto (fallito/risolto) per una classifica realistica alla demo.

### 4.2 Test Backend (API / Integrazione)
- [x] **12 test automatici Jest + Supertest** in `backend/tests/api.test.ts` (health, auth, validazione creazione enigma, tentativi errati/corretti, classifica).
- [x] **Aggiornare `backend/tests/api.test.ts` e suite backend**: suite Jest + Supertest estesa a **31/31 test verdi** su 4 file (`api.test.ts`, `leaderboard.test.ts`, `regexService.test.ts`, `security.test.ts`), isolata su SQLite `:memory:` in `NODE_ENV=test` (non sovrascrive più `regexriddle.db`), coprendo auto-risoluzione `403`, `neg_matched_count`, profilo, formula classifica, `401` guest, anti-ReDoS, `helmet`, CORS, rate limiting, upload e privacy.

### 4.3 Test End-to-End Automatici (Requisito obbligatorio: ≥ 10 test E2E)
- [x] **Setup Playwright** configurato in `frontend/playwright.config.js` con 11 test scritti in `frontend/tests/e2e.spec.js`.
- [ ] **Allineare `frontend/tests/e2e.spec.js` alla nuova UI Cyberpunk** *(priorità alta — al momento i test falliscono!)*:
  - Test 1: aggiornare testi attesi (`'Metti alla prova le tue abilità'` → testi attuali di `HomePage.tsx`, link `'Esplora Enigmi'` → `'ESPLORA LE SFIDE'`).
  - Test 2: aggiornare testi attesi di `RulesPage.tsx` (`'MANUALE REGEXRIDDLE'`, `'L\'OBIETTIVO DEL GIOCO'`, `'COME CREARE UNA SFIDA'`).
  - Test 5: aggiornare testo atteso di `ProfilePage.tsx` (`'CARICA AVATAR CYBERWARE'`) e valutare un test reale di upload avatar.
  - Test 6–9: verificare selettori di `CreateRiddlePage.tsx`, `RiddlesPage.tsx` (`.riddle-card` invece di `.glass-card`), `RiddleDetailPage.tsx` (bottone `'INVIA RISPOSTA'` invece di `'Invia'`, badge `'RISOLTO CON SUCCESSO'` invece di `'Enigma Risolto!'`). Se si blocca l'auto-risoluzione, usare un secondo utente per i Test 8 e 9.
  - Test 10: verificare titolo attuale di `LeaderboardPage.tsx`.
  - Test 11: verificare responsive mobile (es. assenza overflow orizzontale + visibilità elementi chiave).
- [ ] **Eseguire tutta la suite Playwright** (`npm run test:e2e`) e confermare almeno **10/10 test E2E verdi** senza flaky failure.

---

## Fase 5 — Documentazione & Consegna Finale (Sez. 5)

### 5.1 Documentazione nel progetto
- [x] `README.md` presente nella root con stack, requisiti e guida avvio.
- [x] `COME_FUNZIONA.md` presente come guida tecnica di studio.
- [x] `.gitignore` configurato per escludere `node_modules/`, `.env`, `dist/`, `*.db`.
- [ ] **Aggiornare `README.md`**:
  - Correggere l'albero delle directory (`src/config/` → `src/db/`, `src/middleware/` → `src/middlewares/`).
  - Documentare esplicitamente come eseguire sia i test backend (`cd backend && npm test`) sia i **test E2E Playwright** (`cd frontend && npm run test:e2e`).
  - Documentare eventuali variabili d'ambiente (`.env.example`) e le credenziali degli account demo del seed.
- [ ] **Creare il PDF di presentazione (MAX 1 PAGINA)** contenente obbligatoriamente:
  - Nome e Cognome
  - Matricola
  - Traccia scelta (`4.D — WebTech's RegexRiddle`)
  - Tecnologie utilizzate per Back-end e Front-end
- [ ] *(Opzionale / consigliato se non si usa il proprio portatile in discussione)* Aggiungere `Dockerfile` e `docker-compose.yml` per esecuzione containerizzata.

### 5.2 Preparazione & Verifica Archivio ZIP
- [ ] **Creare l'archivio ZIP pulito** nominato esattamente:
  ```text
  ${matricola}-${nome}-${cognome}.zip
  ```
  *(esempio dalla traccia: `N86001234-mario-rossi.zip`)*
- [ ] **Verificare il contenuto dello ZIP prima dell'invio**:
  - [ ] Contiene il PDF di max 1 pagina.
  - [ ] Contiene `backend/` e `frontend/` come due directory distinte con i sorgenti e i `package.json`.
  - [ ] Contiene `README.md` aggiornato.
  - [ ] **NON contiene `node_modules/`** da nessuna parte (pena rifiuto della consegna!).
  - [ ] **NON contiene altri file compressi** (`.zip`, `.rar`, `.tar.gz`).
  - [ ] **Rimuovere i file di pianificazione temporanei da GitHub** (`TRACCIA.md` e `SCALETTA_PROGETTO.md`) e reinserirli in `.gitignore` prima di esportare lo ZIP finale.
  - [ ] Escludere file di lavoro superflui/pesanti (`screenshots/`, `frontend/test-results/`, `TRACCIA.md`, `SCALETTA_PROGETTO.md`, `.git/`, eventuali `.db` sporchi o `.env` privati).
- [ ] **Smoke test "a freddo" dello ZIP**: estrarre lo ZIP in una cartella temporanea vuota, seguire passo passo il `README.md` (`npm install`, `npm run seed`, avvio backend + frontend, test backend + E2E) per avere la certezza che funzioni tutto al primo colpo.

### 5.3 Invio su Filesender UniNA
- [ ] Accedere a `https://filesender.unina.it/` e inviare l'archivio ZIP:
  - **Destinatario**: `luigiliberolucio.starace@unina.it`
  - **Oggetto**: ``[TECWEB] Consegna progetto 25/26 - ${matricola} ${nome} ${cognome}``
  - **Corpo del messaggio**: indicare chiaramente la traccia svolta (`4.D WebTech's RegexRiddle`)
  - **Data di scadenza**: selezionare la più lontana possibile (**1 mese** dalla data di invio)
  - **Allegato**: `${matricola}-${nome}-${cognome}.zip`
- [ ] **Attendere email di conferma ricezione** dal docente (se non arriva entro 1 settimana, contattare il docente via email indicando la data di invio).

---

## Fase 6 — Esame Scritto & Discussione del Progetto (Sez. 1, 2, 6–10)

- [ ] **Superare la prova scritta** (o entrambe le prove intercorso) — condizione obbligatoria per accedere alla discussione.
- [ ] **Prenotarsi alla sessione di discussione** tramite avviso su WebDocenti.
- [ ] **Preparare la demo live sul portatile**:
  - Database popolato con dati demo puliti (`npm run seed`).
  - Backend e frontend già testati e pronti all'avvio senza intoppi (oppure segnalare via email al docente se si usa il suo portatile).
- [ ] **Preparare la presentazione orale e il ripasso del codice** (Sez. 8–9, valutazione + anti-plagio):
  - Struttura cartelle `backend/` e `frontend/` e ruolo di ogni layer (routes, middlewares, controllers, services, models).
  - Flusso autenticazione JWT + hashing Bcrypt + protezione rotte.
  - Come viene garantita la segretezza di `secret_regex` e `ControlString`.
  - Come avviene la validazione in creazione (transazione SQLite) e valutazione dei tentativi (`regexService.ts`).
  - Come funziona l'algoritmo della classifica (`leaderboardService.ts`).
  - Come sono strutturati i test Jest/Supertest e i test E2E Playwright.
  - Motivazioni tecniche delle scelte fatte (TypeScript, Sequelize + SQLite, React + Vite, Multer, ecc.).
