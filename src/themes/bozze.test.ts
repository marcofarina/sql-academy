/** Filtri dei mondi in bozza o riservati nel build e nei conteggi. */
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, expect, test } from 'vitest';
import { computeThemeStats } from '../../scripts/themeStatsPlugin.ts';
import { folderPattern, restrictGlobs, splitThemeFolders } from '../../scripts/bozze.ts';

const dirs: string[] = [];
afterEach(() => dirs.splice(0).forEach((dir) => rmSync(dir, { recursive: true, force: true })));

/** Una cartella `themes/` finta: ogni tema ha solo un manifest. */
function fakeThemes(manifests: Record<string, string>): string {
  const dir = mkdtempSync(join(tmpdir(), 'bozze-'));
  dirs.push(dir);
  for (const [folder, extra] of Object.entries(manifests)) {
    mkdirSync(join(dir, folder));
    writeFileSync(join(dir, folder, 'theme.ts'), `export default { id: '${folder}', level: 'facile'${extra} };\n`);
  }
  mkdirSync(join(dir, 'senza-manifest'));
  return dir;
}

test('divide le cartelle fra pubblicabili e in bozza', async () => {
  const dir = fakeThemes({ beta: ', draft: true, reserved: true', alfa: '', gamma: ', reserved: true' });
  expect(await splitThemeFolders(dir)).toEqual({ published: ['alfa', 'gamma'], drafts: ['beta'], reserved: ['beta', 'gamma'] });
});

test('i glob del registro si restringono alle sole cartelle pubblicabili', () => {
  const code = "import.meta.glob('../../themes/*/theme.ts'); import.meta.glob('../../themes/*/icone/*.svg');";
  expect(restrictGlobs(code, ['a', 'b'])).toBe(
    "import.meta.glob('../../themes/{a,b}/theme.ts'); import.meta.glob('../../themes/{a,b}/icone/*.svg');",
  );
  expect(restrictGlobs(code, ['a'])).toContain('themes/a/theme.ts');
  expect(folderPattern([])).toBe('__nessun-tema__');
});

test('i conteggi omettono i mondi riservati anche in sviluppo', async () => {
  const dir = fakeThemes({ ordinario: '', riservato: ', reserved: true', bozza: ', draft: true' });
  for (const id of ['ordinario', 'riservato', 'bozza']) {
    writeFileSync(join(dir, id, 'schema.sql'), 'CREATE TABLE brani(id INTEGER PRIMARY KEY);');
    writeFileSync(join(dir, id, 'dati.sql'), 'INSERT INTO brani VALUES (1);');
  }
  expect(Object.keys(await computeThemeStats(dir))).toEqual(['bozza', 'ordinario']);
  expect(Object.keys(await computeThemeStats(dir, true))).toEqual(['ordinario']);
});
