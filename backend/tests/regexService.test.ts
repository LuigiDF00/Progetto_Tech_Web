import {
  compileRegex,
  safeTestRegex,
  evaluateAttempt,
  MAX_REGEX_LENGTH,
  MAX_TEST_STRING_LENGTH
} from '../src/services/regexService';

describe('regexService — Protezione anti-ReDoS e valutazione sicura', () => {
  test('accetta e valuta correttamente regex legittime di uso comune senza falsi positivi', () => {
    const validPatterns = [
      '^[0-9]{4}$',
      '^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}$',
      '^#[0-9a-fA-F]{6}$',
      '^(0[1-9]|[12][0-9]|3[01])/(0[1-9]|1[0-2])/\\d{4}$',
      '^[a-z0-9_-]{3,20}$'
    ];

    for (const pattern of validPatterns) {
      expect(() => compileRegex(pattern)).not.toThrow();
    }

    const result = evaluateAttempt('^#[0-9a-fA-F]{6}$', [
      { string_value: '#ff00aa', is_positive: 1 },
      { string_value: '#00FF00', is_positive: 1 },
      { string_value: '#fff', is_positive: 0 },
      { string_value: '123456', is_positive: 0 }
    ]);

    expect(result).toEqual({
      isSolved: true,
      posPassedCount: 2,
      totalPosCount: 2,
      negPassedCount: 2,
      negMatchedCount: 0,
      totalNegCount: 2
    });
  });

  test('rifiuta regex vuote, troppo lunghe o con sintassi errata', () => {
    expect(() => compileRegex('')).toThrow(/mancante o non valida/i);
    expect(() => compileRegex('   ')).toThrow(/mancante o non valida/i);
    expect(() => compileRegex('a'.repeat(MAX_REGEX_LENGTH + 1))).toThrow(/lunghezza massima/i);
    expect(() => compileRegex('^[0-9')).toThrow(/Sintassi Regex non valida/i);
  });

  test('blocca staticamente pattern vulnerabili a ReDoS con quantificatori annidati o ripetizioni eccessive', () => {
    const redosPatterns = [
      '(a+)+$',
      '([a-zA-Z]+)*$',
      '([0-9]+)+$',
      '(a+){2,}$',
      '(.*a){20}'
    ];

    for (const pattern of redosPatterns) {
      expect(() => compileRegex(pattern)).toThrow(/ReDoS/i);
    }
  });

  test('interrompe tramite timeout vm una regex con backtracking catastrofico a runtime', () => {
    // Anche un pattern con star-height 1 come ^(a|aa)+$ (non bloccato staticamente) viene fermato dal timeout vm
    const evilInput = 'a'.repeat(35) + '!';

    const startedAt = Date.now();
    expect(() => safeTestRegex('^(a|aa)+$', evilInput, 25)).toThrow(/timeout/i);
    const elapsedMs = Date.now() - startedAt;

    expect(elapsedMs).toBeLessThan(500);
  });

  test('rifiuta stringhe di verifica oltre la lunghezza massima consentita', () => {
    const regex = compileRegex('^[a-z]+$');
    expect(() => safeTestRegex(regex, 'a'.repeat(MAX_TEST_STRING_LENGTH + 1))).toThrow(/lunghezza massima/i);
  });
});
