/** Riconosce frammenti di query con possibili valori copiati dal risultato. */
import { fixedIdComparisons, maskSql } from '../exercises/quality.ts';
import type { Exercise } from '../themes/contract.ts';

const quotedSql = /--[^\n]*|\/\*[\s\S]*?(?:\*\/|$)|"(?:[^"]|"")*"|`[^`]*(?:``[^`]*)*`|\[[^\]]*\]|'((?:[^']|'')*)'/g;
const escape = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const normalize = (text: string) => text.normalize('NFC').replaceAll('’', "'").toLowerCase();

function strings(sql: string) {
  return Array.from(sql.matchAll(quotedSql)).flatMap(match => {
    const value = match[1]?.replaceAll("''", "'").trim();
    return value ? [{ value: normalize(value), fragment: match[0] }] : [];
  });
}

/** Frammenti da controllare durante la correzione. La presenza di valori fissi non cambia i punti. */
export function copiedValues({ prompt, expectedQuery }: Pick<Exercise, 'prompt' | 'expectedQuery'>, query: string): string[] {
  const code = maskSql(query);
  const statement = /\b(?:SELECT|VALUES)\b/i.exec(code);
  if (!statement) return [];
  const fragments = new Set<string>();
  const expectedIds = new Set(fixedIdComparisons(expectedQuery).flatMap(match => match.ids));
  for (const { ids, fragment } of fixedIdComparisons(query)) {
    if (ids.some(id => !expectedIds.has(id) && !new RegExp(`(?<![\\d.])${id}(?!\\d|\\.\\d)`).test(prompt))) {
      fragments.add(fragment);
    }
  }
  const expectedValues = new Set(strings(expectedQuery).map(item => item.value));
  const task = normalize(prompt);
  for (const { value, fragment } of strings(query)) {
    // I caratteri jolly alle estremità di LIKE non fanno parte del testo cercato.
    const written = value.replace(/^%+|%+$/g, '');
    if (written && !expectedValues.has(value) &&
      !new RegExp(`(?<![\\p{L}\\p{N}_])${escape(written)}(?![\\p{L}\\p{N}_])`, 'u').test(task)) {
      fragments.add(fragment);
    }
  }
  if (!/\bFROM\b/i.test(code) && /\bFROM\b/i.test(maskSql(expectedQuery))) {
    // Basta l’inizio della SELECT o di VALUES per identificare la costruzione del risultato.
    fragments.add(query.slice(statement.index, statement.index + 80).trim());
  }
  return [...fragments];
}
