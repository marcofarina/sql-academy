/**
 * Mondi in bozza: un manifest con `draft: true` si vede con `npm run dev` ma
 * non nel sito costruito. Questo modulo trova le cartelle dei temi e, per il
 * build, restringe i glob di `src/themes/registry.ts` ai soli mondi pubblicabili,
 * così nessun file di una bozza finisce nel pacchetto né nel service worker.
 */

import { existsSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import type { Plugin } from 'vite';
import type { ThemeManifest } from '../src/themes/contract.ts';

/** Il manifest di una cartella di tema, letto da Node; `undefined` se la cartella non ne ha uno. */
async function readManifest(themesDir: string, folder: string): Promise<ThemeManifest | undefined> {
  const file = join(themesDir, folder, 'theme.ts');
  if (!existsSync(file)) return undefined;
  // Rileggi il manifest quando Vite ricalcola le statistiche in sviluppo.
  const url = pathToFileURL(file);
  url.searchParams.set('t', String(statSync(file).mtimeMs));
  return ((await import(url.href)) as { default: ThemeManifest }).default;
}

/** Le cartelle con un manifest, in ordine alfabetico. Un mondo riservato può essere anche in bozza. */
export async function splitThemeFolders(themesDir: string): Promise<{
  published: string[]; drafts: string[]; reserved: string[];
}> {
  const folders = readdirSync(themesDir, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .sort();
  const published: string[] = [];
  const drafts: string[] = [];
  const reserved: string[] = [];
  for (const folder of folders) {
    const manifest = await readManifest(themesDir, folder);
    if (!manifest) continue;
    (manifest.draft === true ? drafts : published).push(folder);
    if (manifest.reserved === true) reserved.push(folder);
  }
  return { published, drafts, reserved };
}

/** Il segmento di glob che riconosce solo le cartelle date: un nome, un gruppo `{a,b}` o nessuna cartella. */
export function folderPattern(folders: string[]): string {
  if (folders.length === 0) return '__nessun-tema__';
  return folders.length === 1 ? folders[0] : `{${folders.join(',')}}`;
}

/** Sostituisce `themes/*` con le sole cartelle date in ogni glob del codice del registro. */
export function restrictGlobs(code: string, folders: string[]): string {
  return code.replaceAll('themes/*/', `themes/${folderPattern(folders)}/`);
}

/** Esclude le bozze dal build e carica la veste solo per i mondi ordinari. */
export function draftThemesPlugin(themesDir: string): Plugin {
  let published: string[] = [];
  let ordinary: string[] = [];
  return {
    name: 'sql-academy-bozze',
    apply: 'build',
    enforce: 'pre',
    async buildStart() {
      const folders = await splitThemeFolders(themesDir);
      published = folders.published;
      ordinary = published.filter((folder) => !folders.reserved.includes(folder));
    },
    transform(code, id) {
      if (!id.endsWith('/src/themes/registry.ts')) return;
      const withOrdinaryStyle = code.replace(
        /themes\/\*\/(?=icone\/|stile\.css|locandina\.css)/g,
        `themes/${folderPattern(ordinary)}/`,
      );
      return { code: restrictGlobs(withOrdinaryStyle, published), map: null };
    },
  };
}
