# 📖 Documentazione Tecnica: Come Funziona WebTech's RegexRiddle

Questo documento illustra nel dettaglio l'architettura full-stack in **TypeScript**, il modello relazionale dei dati, le difese di sicurezza (in particolare la protezione anti-ReDoS), gli algoritmi di dominio e i flussi End-to-End di **WebTech's RegexRiddle** (Traccia 4.D — Tecnologie Web UniNA 2025/2026).

---

## 1. Visione Generale del Progetto

**RegexRiddle** è una piattaforma web di sfide logiche incentrata sulla deduzione e verifica di **Espressioni Regolari (RegEx)**:

1. **L'Autore** (utente registrato) crea un enigma definendo una **regex segreta**, un esempio pubblico positivo, un esempio pubblico negativo e fino a 10 stringhe di controllo positive e 10 negative segrete.
2. **I Giocatori** consultano titolo, descrizione e i soli due esempi pubblici; né la `secret_regex` né le `ControlString` vengono mai inviate al client.
3. **Il Giocatore autenticato** (diverso dall'autore dell'enigma) invia una regex proposta tramite la console di risoluzione.
4. **Il Motore del Server** (`regexService.ts`) valida sintassi e sicurezza della regex proposta, la esegue in sandbox sulle stringhe di controllo segrete e restituisce il feedback dettagliato in tempo reale.

---

## 2. Logica di Dominio & Regole di Gioco

### 2.1 Componenti di un Enigma (`Riddle`)
Ogni enigma memorizzato nel database contiene:
- **Titolo & Descrizione** (`title`, `description`): testo esplicativo pubblico.
- **Regex Segreta** (`secret_regex`): espressione regolare definita dall'autore, validata lato server in fase di creazione e mai restituita nelle risposte API.
- **Esempio Positivo Pubblico** (`public_pos_example`): stringa visibile a tutti che deve soddisfare la `secret_regex`.
- **Esempio Negativo Pubblico** (`public_neg_example`): stringa visibile a tutti che non deve soddisfare la `secret_regex`.
- **Stringhe di Controllo Segrete** (`ControlString`):
  - Da 1 a 10 stringhe **Positive** (`is_positive = 1`, devono matchare la `secret_regex`).
  - Da 1 a 10 stringhe **Negative** (`is_positive = 0`, non devono matchare la `secret_regex`).
  - L'inserimento di `Riddle` e `ControlString` avviene in una **transazione atomica Sequelize**, garantendo coerenza completa in caso di errore.

---

### 2.2 Motore di Valutazione e Difesa Anti-ReDoS (`regexService.ts`)

Quando un utente invia una regex proposta $R_{\text{prop}}$ verso `POST /api/riddles/:id/attempt`:

1. **Controllo anti auto-risoluzione**:
   Il controller verifica che `riddle.author_id !== req.user.id`; in caso contrario restituisce `403 Forbidden`.
2. **Validazione sintattica e difesa anti-ReDoS multi-livello**:
   - **Limite di lunghezza**: pattern regex limitato a 200 caratteri e stringhe di test limitate a 500 caratteri.
   - **Analisi statica (`safe-regex2`)**: rifiuta pattern con quantificatori annidati potenzialmente soggetti a *catastrophic backtracking* (es. `(a+)+$`), restituendo `400 Bad Request`.
   - **Compilazione sicura**: verifica della sintassi tramite `new RegExp(pattern)`.
   - **Esecuzione in sandbox (`node:vm`)**: ogni test sulla stringa avviene in un contesto isolato con **timeout di 50 ms**, prevenendo il blocco dell'event loop di Node.js anche contro pattern patologici non catturati staticamente.
3. **Valutazione sulle stringhe di controllo segrete**:
   - **Positive superate**:
     $$\text{pos\_passed\_count} = \sum_{i=1}^{N_{\text{pos}}} \mathbb{I}\!\left(R_{\text{prop}}.\text{test}(S_{\text{pos}, i}) = \text{true}\right)$$
   - **Negative scartate correttamente** e **negative soddisfatte erroneamente**:
     $$\text{neg\_passed\_count} = \sum_{j=1}^{N_{\text{neg}}} \mathbb{I}\!\left(R_{\text{prop}}.\text{test}(S_{\text{neg}, j}) = \text{false}\right), \qquad \text{neg\_matched\_count} = N_{\text{neg}} - \text{neg\_passed\_count}$$
4. **Criterio di risoluzione (`is_solved`)**:
   L'enigma risulta risolto se e solo se:
   $$\text{pos\_passed\_count} = N_{\text{pos}} \quad \land \quad \text{neg\_passed\_count} = N_{\text{neg}}$$

---

### 2.3 Algoritmo della Classifica Globale (`leaderboardService.ts`)

La classifica globale include tutti gli utenti con almeno 1 enigma risolto e li ordina secondo due criteri lessicografici:

1. **Priorità 1 — Enigmi distinti risolti (`riddles_solved`, decrescente)**.
2. **Priorità 2 — Minor numero medio di tentativi (`avg_attempts`, crescente)**.

La funzione condivisa `computeAttemptMetrics` (usata sia per la classifica sia per il profilo utente) raggruppa i tentativi per `riddle_id` in ordine cronologico (`created_at ASC, id ASC`) e, per ogni enigma effettivamente risolto, conta esclusivamente i tentativi effettuati **fino alla prima risoluzione inclusa** (ignorando eventuali tentativi su enigmi ancora non risolti o rieseguiti dopo aver già risolto la sfida):

$$\text{avg\_attempts} = \frac{\sum_{r \in \text{Risolti}} \text{tentativi\_fino\_alla\_prima\_risoluzione}(r)}{|\text{Risolti}|}$$

---

## 3. Architettura Back-end (`Node.js + Express + Sequelize + TypeScript`)

Il back-end adotta una struttura modulare a livelli (**Routes → Middlewares → Controllers → Services → Models**) tipizzata al 100% in TypeScript:

```text
backend/src/
├── config/
│   └── env.ts                  # Gestione .env, fail-fast JWT_SECRET in produzione, parsing CORS/rate-limit
├── controllers/
│   ├── authController.ts       # /api/auth (register, login, me)
│   ├── riddleController.ts     # /api/riddles (lista, dettaglio, creazione, invio tentativo)
│   ├── userController.ts       # /api/users (profilo autenticato, update profilo, stats pubbliche, avatar)
│   └── leaderboardController.ts# /api/leaderboard (classifica globale)
├── db/
│   ├── database.ts             # Configurazione Sequelize / SQLite (file locale o :memory: in NODE_ENV=test)
│   └── seed.ts                 # Script di seeding con validazione automatica tramite regexService
├── middlewares/
│   ├── authMiddleware.ts       # Verifica Bearer JWT (authenticateToken e optionalAuth)
│   ├── errorHandler.ts         # Gestione centralizzata errori HTTP, Multer (400/413) e CORS (403)
│   ├── rateLimitMiddleware.ts  # Protezione brute-force su auth e flood sui tentativi
│   └── uploadMiddleware.ts     # Upload avatar Multer con allowlist MIME/estensioni e limite 2 MB
├── models/
│   ├── User.ts
│   ├── Riddle.ts
│   ├── ControlString.ts
│   ├── Attempt.ts
│   └── index.ts                # Associazioni relazionali Sequelize
├── routes/                     # Definizione router REST Express
├── services/
│   ├── regexService.ts         # Validazione regex, anti-ReDoS e valutazione tentativi
│   └── leaderboardService.ts   # Calcolo metriche utente e ordinamento classifica
├── types/
│   └── express.d.ts            # Estensione tipo Express.Request con req.user
├── app.ts                      # Configurazione Express (helmet, CORS, JSON 50kb, static /uploads, rotte)
└── server.ts                   # Connessione DB, sync modelli e avvio server HTTP
```

### 3.1 Modello Relazionale dei Dati (ER)

```mermaid
erDiagram
    USERS ||--o{ RIDDLES : "crea"
    USERS ||--o{ ATTEMPTS : "effettua"
    RIDDLES ||--o{ CONTROL_STRINGS : "contiene"
    RIDDLES ||--o{ ATTEMPTS : "riceve"

    USERS {
        int id PK
        string username
        string email
        string first_name
        string last_name
        text bio
        string password_hash
        string avatar_url
    }

    RIDDLES {
        int id PK
        int author_id FK
        string title
        text description
        string secret_regex
        string public_pos_example
        string public_neg_example
    }

    CONTROL_STRINGS {
        int id PK
        int riddle_id FK
        string string_value
        int is_positive
    }

    ATTEMPTS {
        int id PK
        int user_id FK
        int riddle_id FK
        string proposed_regex
        int pos_passed_count
        int neg_passed_count
        int total_pos_count
        int total_neg_count
        int is_solved
    }
```

---

## 4. Architettura Front-end (`React 18 + Vite + TypeScript`)

Il front-end è una **Single Page Application (SPA)** completamente responsive, sviluppata con React 18, TypeScript e Vanilla CSS 3:

```text
frontend/src/
├── components/
│   ├── AuthModal.tsx           # Modale Login / Registrazione con validazione client/server
│   ├── Navbar.tsx              # Barra di navigazione responsive con menu hamburger mobile
│   ├── Footer.tsx              # Footer applicativo
│   └── PixelIcons.tsx          # Icone SVG pixel art personalizzate
├── context/
│   └── AuthContext.tsx         # Gestione stato utente, token JWT in localStorage e refresh sessione
├── pages/
│   ├── HomePage.tsx            # Landing page pubblica con preview sfide e accesso rapido
│   ├── RulesPage.tsx           # Manuale interattivo sulle regole del gioco e della classifica
│   ├── RiddlesPage.tsx         # Galleria sfide con filtri stato e ricerca (titolo/descrizione/username/nome autore)
│   ├── RiddleDetailPage.tsx    # Console tentativi, barre di progresso, feedback dettagliato e storico
│   ├── CreateRiddlePage.tsx    # Form creazione enigma + gestione dinamica stringhe di controllo segrete
│   ├── LeaderboardPage.tsx     # Podio grafico Hologram Stage Top 3 + classifica globale completa
│   └── ProfilePage.tsx         # Modifica nome/cognome/bio, upload avatar con anteprima live e metriche
├── services/
│   └── api.ts                  # Client HTTP Fetch nativo tipizzato con gestione Bearer token
├── types/
│   └── index.ts                # Interfacce TypeScript (User, Riddle, Attempt, LeaderboardEntry)
├── App.tsx                     # Configurazione React Router v6 e guardie rotte autenticate
├── index.css                   # Design System Cyberpunk HUD (variabili CSS, CRT scanlines, media queries)
└── main.tsx                    # Entry point React
```

### 4.1 Design System & Responsività
- **Palette & Tipografia**: font `Orbitron` (titoli HUD), `JetBrains Mono` (regex, codice e stringhe di test) e `Press Start 2P` (trofei e badge arcade).
- **Hologram Stage Podium**: podio tridimensionale a tre gradini (`#2`, `#1`, `#3`) con avatar circolari, badge trofeo e layout adattivo a 3 colonne anche su viewport mobile `375×667`.
- **Zero Overflow Orizzontale**: breakpoint CSS dedicati (`≤ 992px`, `≤ 900px`, `≤ 768px`, `≤ 640px`), griglie fluide e menu hamburger mobile, verificati tramite test E2E su tutte le viste principali.

---

## 5. Flusso Dati End-to-End di un Tentativo

```mermaid
sequenceDiagram
    autonumber
    actor Utente as Giocatore
    participant Client as Frontend (React + Vite)
    participant Server as Backend (Express TS)
    participant Engine as RegexService (safe-regex2 + vm)
    participant DB as SQLite (Sequelize)

    Utente->>Client: Inserisce Regex proposta (es. ^[0-9]{4}$)
    Client->>Server: POST /api/riddles/:id/attempt (Bearer JWT)
    Server->>Server: AuthMiddleware + AttemptRateLimiter
    Server->>DB: Recupera Riddle e ControlStrings segrete
    Server->>Server: Verifica riddle.author_id != req.user.id (altrimenti 403)
    Server->>Engine: Validazione sintattica, anti-ReDoS e test in sandbox vm (50 ms)
    Engine-->>Server: pos_passed, neg_passed, neg_matched, is_solved
    Server->>DB: Inserisce record in ATTEMPTS
    Server-->>Client: JSON con risultato dettagliato (senza mai esporre secret_regex / ControlStrings)
    Client-->>Utente: Aggiorna barre di progresso, feedback e storico tentativi
```

---

## 6. Comandi di Sviluppo, Build e Verifica

| Comando | Directory | Descrizione |
| :--- | :--- | :--- |
| `npm run seed` | `backend/` | Inizializza il database SQLite locale con i dati demo validati |
| `npm run dev` | `backend/` | Avvia il back-end in modalità sviluppo con hot-reload (`tsx watch`) |
| `npm run build` | `backend/` | Compila il back-end TypeScript in `backend/dist/` |
| `npm start` | `backend/` | Avvia il back-end compilato (`node dist/server.js`) |
| `npm test` | `backend/` | Esegue i **31 test automatici** Jest + Supertest su SQLite `:memory:` |
| `npm run dev` | `frontend/` | Avvia il front-end Vite con HMR e proxy su `/api` e `/uploads` |
| `npm run build` | `frontend/` | Verifica TypeScript (`tsc`) e genera il bundle statico di produzione in `frontend/dist/` |
| `npm run test:e2e` | `frontend/` | Esegue i **12 test End-to-End** Playwright in ambiente isolato (`5050`/`5174`, `NODE_ENV=test`) |
