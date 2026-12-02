/**
 * Mondi in bozza: un manifest con `draft: true` si vede con `npm run dev` ma
 * non nel sito costruito. Questo modulo trova le cartelle dei temi e, per il
 * build, restringe i glob di `src/themes/registry.ts` ai soli mondi pubblicabili,
 * così nessun file di una bozza finisce nel pacchetto né nel service worker.
 */

import { existsSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import type { Plugin } from 'vite';
import type { ThemeManifest } from '../src/themes/contract.ts';

/** Il manifest di una cartella di tema, letto da Node; `undefined` se la cartella non ne ha uno. */
async function readManifest(themesDir: string, folder: string): Promise<ThemeManifest | undefined> {
  const file = join(themesDir, folder, 'theme.ts');
  if (!existsSync(file)) return undefined;
  return ((await import(pathToFileURL(file).href)) as { default: ThemeManifest }).default;
}

/** Le cartelle di `themesDir` con un manifest, divise in pubblicabili e in bozza, in ordine alfabetico. */
export async function splitThemeFolders(themesDir: string): Promise<{ published: string[]; drafts: string[] }> {
  const folders = readdirSync(themesDir, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .sort();
  const published: string[] = [];
  const drafts: string[] = [];
  for (const folder of folders) {
    const manifest = await readManifest(themesDir, folder);
    if (!manifest) continue;
    (manifest.draft === true ? drafts : published).push(folder);
  }
  return { published, drafts };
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

/** Plugin del build: toglie i mondi in bozza dai glob del registro dei temi. */
export function draftThemesPlugin(themesDir: string): Plugin {
  let published: string[] = [];
  return {
    name: 'sql-academy-bozze',
    apply: 'build',
    enforce: 'pre',
    async buildStart() {
      published = (await splitThemeFolders(themesDir)).published;
    },
    transform(code, id) {
      if (!id.endsWith('/src/themes/registry.ts')) return;
      return { code: restrictGlobs(code, published), map: null };
    },
  };
}
