import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { test, expect } from '@playwright/test';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const timestamp = Date.now();

const authorUser = {
  username: `author_${timestamp}`,
  first_name: 'Mario',
  last_name: 'Rossi',
  email: `author_${timestamp}@example.com`,
  password: 'Password123!'
};

const solverUser = {
  username: `solver_${timestamp}`,
  first_name: 'Giulia',
  last_name: 'Bianchi',
  email: `solver_${timestamp}@example.com`,
  password: 'Password123!'
};

const testRiddle = {
  title: `Enigma Numerico ${timestamp}`,
  description: 'Scopri la regex che accetta solo esattamente tre cifre numeriche.',
  secret_regex: '^[0-9]{3}$',
  public_pos_example: '123',
  public_neg_example: 'abc',
  pos_control: ['456', '789', '000'],
  neg_control: ['12', '1234', 'a12']
};

// PNG 1x1 valido per test upload avatar reale
const SAMPLE_PNG_BUFFER = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
  'base64'
);

let uploadedAvatarUrl = '';

async function registerUser(page, user) {
  await page.goto('/');
  await page.getByRole('button', { name: 'Registrati' }).first().click();

  await page.locator('.modal-container input[name="username"]').fill(user.username);
  await page.locator('.modal-container input[name="first_name"]').fill(user.first_name);
  await page.locator('.modal-container input[name="last_name"]').fill(user.last_name);
  await page.locator('.modal-container input[name="email"]').fill(user.email);
  await page.locator('.modal-container input[name="password"]').fill(user.password);

  await page.locator('.modal-container button[type="submit"]').click();
  await expect(page.getByTitle('Disconnetti')).toBeVisible();
}

async function loginUser(page, username, password) {
  await page.goto('/');

  if (await page.getByTitle('Disconnetti').isVisible().catch(() => false)) {
    return;
  }

  await page.getByRole('button', { name: 'Accedi' }).first().click();
  await page.locator('.modal-container input[name="emailOrUsername"]').fill(username);
  await page.locator('.modal-container input[name="password"]').fill(password);
  await page.locator('.modal-container button[type="submit"]').click();
  await expect(page.getByTitle('Disconnetti')).toBeVisible();
}

async function openRiddleFromGallery(page, title) {
  await page.goto('/riddles');
  await expect(page.getByRole('heading', { name: /GALLERIA SFIDE/i })).toBeVisible();

  const searchInput = page.locator('input[placeholder*="Cerca per titolo"]');
  if (!(await searchInput.isVisible().catch(() => false))) {
    await page.getByRole('button', { name: /^FILTRI$/i }).click();
  }
  await searchInput.fill(title);

  const card = page.locator('.riddle-card').filter({ hasText: title }).first();
  await expect(card).toBeVisible();
  await card.getByRole('link').click();
  await page.waitForURL(/\/riddles\/\d+/);
}

test.describe.serial('RegexRiddle Full End-to-End Test Suite', () => {
  test.afterAll(() => {
    if (uploadedAvatarUrl && uploadedAvatarUrl.startsWith('/uploads/avatars/')) {
      const avatarFilePath = path.resolve(__dirname, '../../backend', uploadedAvatarUrl.slice(1));
      if (fs.existsSync(avatarFilePath)) {
        fs.unlinkSync(avatarFilePath);
      }
    }
  });

  test('Test 1: Caricamento Landing Page e verifica titolo/componenti', async ({ page }) => {
    await page.goto('/');
    await expect(page).toHaveTitle(/RegexRiddle/i);
    await expect(page.getByText(/REGULATED EXPRESSION/i).first()).toBeVisible();
    await expect(page.getByText(/CHALLENGE MATRIX/i).first()).toBeVisible();
    await expect(page.getByRole('link', { name: /ESPLORA LE SFIDE/i }).first()).toBeVisible();
    await expect(page.getByRole('link', { name: /MANUALE DI SISTEMA/i }).first()).toBeVisible();
  });

  test('Test 2: Consultazione Pagina "Come Funziona" (Regole)', async ({ page }) => {
    await page.goto('/rules');
    await expect(page.getByRole('heading', { name: /MANUALE REGEXRIDDLE/i })).toBeVisible();
    await expect(page.getByRole('heading', { name: /L'OBIETTIVO DEL GIOCO/i })).toBeVisible();
    await expect(page.getByRole('heading', { name: /COME CREARE UNA SFIDA/i })).toBeVisible();
    await expect(page.getByRole('heading', { name: /ALGORITMO CLASSIFICA GLOBAL HIGH SCORES/i })).toBeVisible();
  });

  test('Test 3: Registrazione Nuovo Utente (Autore)', async ({ page }) => {
    await registerUser(page, authorUser);
    await expect(page.locator('.navbar').getByText(authorUser.username)).toBeVisible();
  });

  test('Test 4: Logout e Re-Login', async ({ page }) => {
    await loginUser(page, authorUser.username, authorUser.password);

    await page.getByTitle('Disconnetti').click();
    await expect(page.getByRole('button', { name: 'Accedi' }).first()).toBeVisible();

    await page.getByRole('button', { name: 'Accedi' }).first().click();
    await page.locator('.modal-container input[name="emailOrUsername"]').fill(authorUser.username);
    await page.locator('.modal-container input[name="password"]').fill(authorUser.password);
    await page.locator('.modal-container button[type="submit"]').click();

    await expect(page.getByTitle('Disconnetti')).toBeVisible();
  });

  test('Test 5: Profilo Utente, Modifica Dati e Upload Avatar Reale', async ({ page }) => {
    await loginUser(page, authorUser.username, authorUser.password);
    await page.goto('/profile');

    await expect(page.getByText(`@${authorUser.username}`).first()).toBeVisible();
    await expect(page.getByRole('heading', { name: /CARICA AVATAR CYBERWARE/i })).toBeVisible();
    await expect(page.getByRole('heading', { name: /PERSONALIZZA PROFILO OPERATORE/i })).toBeVisible();

    // Modifica nome, cognome e bio
    const updatedBio = 'Esperto di automi finiti e test E2E Playwright.';
    await page.locator('input[placeholder="Il tuo nome"]').fill('Marco');
    await page.locator('input[placeholder="Il tuo cognome"]').fill('Neri');
    await page.locator('textarea[placeholder*="esperienza"]').fill(updatedBio);
    await page.getByRole('button', { name: /SALVA MODIFICHE PROFILO/i }).click();

    await expect(page.getByText('DATI PROFILO AGGIORNATI CON SUCCESSO!')).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Marco Neri' })).toBeVisible();
    await expect(page.locator('p', { hasText: updatedBio })).toBeVisible();

    // Upload avatar PNG reale
    await page.locator('input[type="file"]').setInputFiles({
      name: 'avatar-e2e.png',
      mimeType: 'image/png',
      buffer: SAMPLE_PNG_BUFFER
    });
    await page.getByRole('button', { name: /SALVA NUOVO AVATAR/i }).click();
    await expect(page.getByText('AVATAR AGGIORNATO CON SUCCESSO!')).toBeVisible();

    const avatarImg = page.locator('img[src*="/uploads/avatars/"]').first();
    await expect(avatarImg).toBeVisible();
    uploadedAvatarUrl = (await avatarImg.getAttribute('src')) || '';
    expect(uploadedAvatarUrl).toMatch(/^\/uploads\/avatars\//);

    // Verifica persistenza dopo reload e caricamento effettivo dell'immagine
    await page.reload();
    await expect(page.getByRole('heading', { name: 'Marco Neri' })).toBeVisible();
    await expect(page.locator('p', { hasText: updatedBio })).toBeVisible();
    const reloadedAvatar = page.locator('img[src*="/uploads/avatars/"]').first();
    await expect(reloadedAvatar).toBeVisible();
    const loadedWidth = await reloadedAvatar.evaluate((img) => img.naturalWidth);
    expect(loadedWidth).toBeGreaterThan(0);
  });

  test('Test 6: Creazione Nuovo Enigma e Verifica Blocco Auto-Risoluzione', async ({ page }) => {
    await loginUser(page, authorUser.username, authorUser.password);
    await page.goto('/create');

    await page.locator('input[placeholder*="IPv4"]').fill(testRiddle.title);
    await page.locator('textarea[placeholder*="Spiega"]').fill(testRiddle.description);
    await page.locator('input[placeholder*="0-9"]').first().fill(testRiddle.secret_regex);
    await page.locator('input[placeholder*="123-45"]').fill(testRiddle.public_pos_example);
    await page.locator('input[placeholder*="12-345"]').fill(testRiddle.public_neg_example);

    // Aggiungi il 3° slot positivo e negativo tramite pulsante ADD
    await page.locator('.crt-terminal-pos').getByRole('button', { name: /ADD/i }).click();
    await page.locator('.crt-terminal-neg').getByRole('button', { name: /ADD/i }).click();

    const posInputs = await page.locator('input[placeholder*="Positiva #"]').all();
    expect(posInputs.length).toBe(testRiddle.pos_control.length);
    for (let i = 0; i < testRiddle.pos_control.length; i++) {
      await posInputs[i].fill(testRiddle.pos_control[i]);
    }

    const negInputs = await page.locator('input[placeholder*="Negativa #"]').all();
    expect(negInputs.length).toBe(testRiddle.neg_control.length);
    for (let i = 0; i < testRiddle.neg_control.length; i++) {
      await negInputs[i].fill(testRiddle.neg_control[i]);
    }

    await page.getByRole('button', { name: /PUBBLICA ENIGMA IN RETE/i }).click();
    await page.waitForURL(/\/riddles\/\d+/);

    await expect(page.getByRole('heading', { name: testRiddle.title })).toBeVisible();
    await expect(page.getByText('TUO ENIGMA').first()).toBeVisible();
    await expect(page.getByText(/ENIGMA CREATO DA TE:/i)).toBeVisible();
    await expect(page.getByRole('button', { name: /INVIA RISPOSTA/i })).toHaveCount(0);
  });

  test('Test 7: Galleria Sfide e Ricerca Enigma (titolo, username e nome/cognome)', async ({ page }) => {
    await page.goto('/riddles');
    await expect(page.getByRole('heading', { name: /GALLERIA SFIDE/i })).toBeVisible();

    await page.getByRole('button', { name: /^FILTRI$/i }).click();
    const searchInput = page.locator('input[placeholder*="Cerca per titolo"]');

    // Ricerca per titolo
    await searchInput.fill(testRiddle.title);
    const card = page.locator('.riddle-card').filter({ hasText: testRiddle.title }).first();
    await expect(card).toBeVisible();
    await expect(card.getByText(`✓ ${testRiddle.public_pos_example}`)).toBeVisible();
    await expect(card.getByText(`✗ ${testRiddle.public_neg_example}`)).toBeVisible();

    // Ricerca per username autore (comportamento esistente)
    await searchInput.fill(authorUser.username);
    await expect(card).toBeVisible();

    // Ricerca per nome e cognome autore (aggiunta)
    await searchInput.fill('Marco Neri');
    await expect(card).toBeVisible();
  });

  test('Test 8: Secondo Utente Risolutore — Tentativo Errato e Verifica Feedback Negativo', async ({ page }) => {
    await registerUser(page, solverUser);
    await openRiddleFromGallery(page, testRiddle.title);

    await expect(page.getByRole('button', { name: /INVIA RISPOSTA/i })).toBeVisible();

    await page.locator('form input.code-input').fill('^.*$');
    await page.getByRole('button', { name: /INVIA RISPOSTA/i }).click();

    await expect(page.getByText(/Soluzione non ancora corretta/i).first()).toBeVisible();
    await expect(page.getByText('POSITIVI SUPERATI (soddisfatti)')).toBeVisible();
    await expect(page.getByText('3 / 3').first()).toBeVisible();
    await expect(page.getByText('NEGATIVI SUPERATI (scartati)')).toBeVisible();
    await expect(page.getByText('0 / 3').first()).toBeVisible();
    await expect(page.getByText(/Soddisfatte \(matchate\) dalla regex:.*3.*su 3/i)).toBeVisible();
    await expect(page.getByText('FAILED').first()).toBeVisible();
  });

  test('Test 9: Invio Soluzione Regex Corretta e Schermata Vittoria', async ({ page }) => {
    await loginUser(page, solverUser.username, solverUser.password);
    await openRiddleFromGallery(page, testRiddle.title);

    await expect(page.getByRole('button', { name: /INVIA RISPOSTA/i })).toBeVisible();

    await page.locator('form input.code-input').fill(testRiddle.secret_regex);
    await page.getByRole('button', { name: /INVIA RISPOSTA/i }).click();

    await expect(page.getByText(/Complimenti! La tua Regex soddisfa tutte le stringhe di controllo/i).first()).toBeVisible();
    await expect(page.getByText('RISOLTO CON SUCCESSO').first()).toBeVisible();
    await expect(page.getByText('SOLVED').first()).toBeVisible();
  });

  test('Test 10: Consulta Classifica Globale (Podio Hologram e Tabella)', async ({ page }) => {
    await page.goto('/leaderboard');
    await expect(page.getByRole('heading', { name: /CLASSIFICA GIOCATORI/i })).toBeVisible();

    const goldSlot = page.locator('.podium-holo-gold');
    await expect(goldSlot).toBeVisible();
    await expect(goldSlot.getByText(solverUser.username)).toBeVisible();
    await expect(goldSlot.getByText('#1')).toBeVisible();
    await expect(goldSlot.getByText('2.0 avg')).toBeVisible();

    const solverRow = page.locator('table.cyber-table tbody tr').filter({ hasText: solverUser.username });
    await expect(solverRow).toBeVisible();
    await expect(solverRow.locator('td').nth(2)).toHaveText('1');
    await expect(solverRow.locator('td').nth(3)).toHaveText('2.0');

    // L'autore non ha risolto alcun enigma, quindi non deve comparire in classifica
    await expect(page.locator('table.cyber-table tbody tr').filter({ hasText: authorUser.username })).toHaveCount(0);
  });

  test('Test 11: Responsività Layout su Mobile Viewport (375x667)', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 667 });

    for (const route of ['/', '/riddles', '/leaderboard']) {
      await page.goto(route);
      await expect(page.locator('.brand-logo')).toBeVisible();

      const hasHorizontalOverflow = await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth
      );
      expect(hasHorizontalOverflow, `Overflow orizzontale rilevato su ${route}`).toBe(false);
    }

    // Verifica apertura e chiusura del menu hamburger mobile
    const hamburger = page.locator('.navbar-toggle');
    await expect(hamburger).toBeVisible();
    await hamburger.click();
    await expect(page.locator('.navbar-collapse.open')).toBeVisible();
    await expect(page.locator('.navbar-collapse.open').getByRole('link', { name: /GALLERIA SFIDE/i })).toBeVisible();
    await hamburger.click();
    await expect(page.locator('.navbar-collapse.open')).toHaveCount(0);
  });

  test('Test 12: Protezione Anti-ReDoS in UI durante Creazione Enigma', async ({ page }) => {
    await loginUser(page, authorUser.username, authorUser.password);
    await page.goto('/create');

    await page.locator('input[placeholder*="IPv4"]').fill(`Enigma ReDoS ${timestamp}`);
    await page.locator('textarea[placeholder*="Spiega"]').fill('Test verifica blocco regex vulnerabile a backtracking.');
    await page.locator('input[placeholder*="0-9"]').first().fill('(a+)+$');
    await page.locator('input[placeholder*="123-45"]').fill('aaa');
    await page.locator('input[placeholder*="12-345"]').fill('bbb');

    const posInputs = await page.locator('input[placeholder*="Positiva #"]').all();
    await posInputs[0].fill('aa');
    await posInputs[1].fill('aaaa');

    const negInputs = await page.locator('input[placeholder*="Negativa #"]').all();
    await negInputs[0].fill('b');
    await negInputs[1].fill('cc');

    await page.getByRole('button', { name: /PUBBLICA ENIGMA IN RETE/i }).click();

    const alertBanner = page.locator('[role="alert"]');
    await expect(alertBanner).toBeVisible();
    await expect(alertBanner).toContainText(/ReDoS|backtracking/i);
    await expect(page).toHaveURL(/\/create$/);
  });
});
