import vm from 'node:vm';
import safeRegex from 'safe-regex2';

export const MAX_REGEX_LENGTH = 200;
export const MAX_TEST_STRING_LENGTH = 500;
export const REGEX_EXECUTION_TIMEOUT_MS = 50;

const SAFE_TEST_SCRIPT = new vm.Script('new RegExp(source, flags).test(input)');

export interface ControlStringInput {
  string_value: string;
  is_positive: number;
}

export interface EvaluationResult {
  isSolved: boolean;
  posPassedCount: number;
  totalPosCount: number;
  negPassedCount: number;
  negMatchedCount: number;
  totalNegCount: number;
}

/**
 * Valida sintassi, lunghezza e sicurezza anti-ReDoS (analisi statica) di una Regex.
 */
export function compileRegex(regexPattern: string): RegExp {
  if (!regexPattern || typeof regexPattern !== 'string' || regexPattern.trim().length === 0) {
    throw new Error('Espressione regolare mancante o non valida.');
  }

  if (regexPattern.length > MAX_REGEX_LENGTH) {
    throw new Error(`L'espressione regolare supera la lunghezza massima consentita di ${MAX_REGEX_LENGTH} caratteri.`);
  }

  let compiled: RegExp;
  try {
    compiled = new RegExp(regexPattern);
  } catch (err: any) {
    throw new Error(`Sintassi Regex non valida: ${err.message}`);
  }

  // Livello 1 anti-ReDoS: analisi statica (star-height / quantificatori annidati)
  if (!safeRegex(compiled)) {
    throw new Error(
      "L'espressione regolare è potenzialmente vulnerabile ad attacchi ReDoS (backtracking eccessivo). Semplifica i quantificatori annidati."
    );
  }

  return compiled;
}

/**
 * Esegue RegExp.prototype.test in una sandbox vm isolata con timeout controllato
 * (Livello 2 anti-ReDoS contro backtracking non rilevato staticamente).
 */
export function safeTestRegex(
  regexOrPattern: RegExp | string,
  input: string,
  timeoutMs: number = REGEX_EXECUTION_TIMEOUT_MS
): boolean {
  if (typeof input !== 'string') {
    throw new Error('La stringa di verifica non è valida.');
  }

  if (input.length > MAX_TEST_STRING_LENGTH) {
    throw new Error(`La stringa di verifica supera la lunghezza massima consentita di ${MAX_TEST_STRING_LENGTH} caratteri.`);
  }

  const compiled = typeof regexOrPattern === 'string' ? compileRegex(regexOrPattern) : regexOrPattern;

  try {
    const context = {
      source: compiled.source,
      flags: compiled.flags,
      input
    };
    return Boolean(SAFE_TEST_SCRIPT.runInNewContext(context, { timeout: timeoutMs }));
  } catch (err: any) {
    if (err && (err.code === 'ERR_SCRIPT_EXECUTION_TIMEOUT' || /timed out/i.test(String(err.message)))) {
      throw new Error("Valutazione della Regex interrotta per timeout (possibile ReDoS). Semplifica l'espressione regolare.");
    }
    throw new Error(`Errore durante la valutazione della Regex: ${err?.message || 'errore sconosciuto'}`);
  }
}

/**
 * Valuta un tentativo rispetto a un insieme di stringhe di controllo
 */
export function evaluateAttempt(proposedRegexPattern: string, controlStrings: ControlStringInput[]): EvaluationResult {
  const compiledRegex = compileRegex(proposedRegexPattern);

  const posStrings = controlStrings.filter(cs => cs.is_positive === 1);
  const negStrings = controlStrings.filter(cs => cs.is_positive === 0);

  let posPassedCount = 0;
  for (const cs of posStrings) {
    if (safeTestRegex(compiledRegex, cs.string_value)) {
      posPassedCount++;
    }
  }

  let negPassedCount = 0;
  for (const cs of negStrings) {
    if (!safeTestRegex(compiledRegex, cs.string_value)) {
      negPassedCount++;
    }
  }

  const isSolved = (posPassedCount === posStrings.length) && (negPassedCount === negStrings.length);

  return {
    isSolved,
    posPassedCount,
    totalPosCount: posStrings.length,
    negPassedCount,
    negMatchedCount: negStrings.length - negPassedCount,
    totalNegCount: negStrings.length
  };
}

export default {
  MAX_REGEX_LENGTH,
  MAX_TEST_STRING_LENGTH,
  REGEX_EXECUTION_TIMEOUT_MS,
  compileRegex,
  safeTestRegex,
  evaluateAttempt
};
