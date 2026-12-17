/** Emette il service worker e l’elenco verificabile dei file della build. */
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import ts from 'typescript';
import type { Plugin, Rolldown } from 'vite';
import { splitThemeFolders } from './bozze.ts';

const WORKER = 'service-worker.js';

function filePaths(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    if (entry.isDirectory()) {
      return filePaths(join(dir, entry.name)).map((path) => `${entry.name}/${path}`);
    }
    return entry.isFile() ? [entry.name] : [];
  });
}

// I manifest contengono l’indice dei temi per le rotte e il selettore del docente.
const THEME_CONTENT = /\/themes\/([^/]+)\/(?!theme\.ts(?:$|\?))[^?]+/;

/** Trova i file dei mondi riservati nel bundle e verifica che si carichino a richiesta. */
export function reservedBundleFiles(bundle: Rolldown.OutputBundle, reserved: string[]): Set<string> {
  const chunks = Object.values(bundle).filter((output) => output.type === 'chunk');
  const exclusive = new Set<string>();
  const sharedAssets = new Set<string>();
  for (const chunk of chunks) {
    const folders = chunk.moduleIds.flatMap((id) => THEME_CONTENT.exec(id)?.[1] ?? []);
    const assets = [...(chunk.viteMetadata?.importedAssets ?? []), ...(chunk.viteMetadata?.importedCss ?? [])];
    if (folders.some((folder) => reserved.includes(folder))) {
      if (chunk.isEntry || folders.some((folder) => !reserved.includes(folder))) {
        throw new Error(`Contenuti di una verifica nel bundle ordinario: ${chunk.fileName}`);
      }
      exclusive.add(chunk.fileName);
      for (const asset of assets) exclusive.add(asset);
    } else {
      for (const asset of assets) sharedAssets.add(asset);
    }
  }
  for (const asset of sharedAssets) exclusive.delete(asset);
  for (const chunk of chunks) {
    if (!exclusive.has(chunk.fileName) && chunk.imports.some((file) => exclusive.has(file))) {
      throw new Error(`Import statico di un mondo riservato da ${chunk.fileName}`);
    }
  }
  return exclusive;
}

// Librerie che servono solo al docente: si scaricano alla prima richiesta, mai con la cache iniziale.
const TEACHER_ONLY = /\/node_modules\/docx\//;

/** Trova i pezzi delle librerie del docente e verifica che si carichino solo a richiesta. */
export function teacherOnlyFiles(bundle: Rolldown.OutputBundle): Set<string> {
  const chunks = Object.values(bundle).filter((output) => output.type === 'chunk');
  const files = new Set(chunks.filter((chunk) => chunk.moduleIds.some((id) => TEACHER_ONLY.test(id))).map((chunk) => chunk.fileName));
  for (const chunk of chunks) {
    if (files.has(chunk.fileName) && chunk.isEntry) throw new Error(`Libreria del docente nel bundle principale: ${chunk.fileName}`);
    if (!files.has(chunk.fileName) && chunk.imports.some((file) => files.has(file))) {
      throw new Error(`Import statico di una libreria del docente da ${chunk.fileName}`);
    }
  }
  return files;
}

/** Inserisce nel worker le impronte dei file, compresi quelli copiati da `public/`. */
export function offlinePlugin(themesDir: string): Plugin {
  return {
    name: 'sql-academy-offline',
    apply: 'build',
    writeBundle: {
      order: 'post',
      async handler({ dir }, bundle) {
        if (!dir || this.environment.name !== 'client') return;
        const { reserved } = await splitThemeFolders(themesDir);
        const excluded = new Set([...reservedBundleFiles(bundle, reserved), ...teacherOnlyFiles(bundle)]);
        const source = readFileSync(new URL('../src/offline/service-worker.ts', import.meta.url), 'utf8');
        const script = ts.transpileModule(source, {
          compilerOptions: { module: ts.ModuleKind.None, target: ts.ScriptTarget.ES2022 },
        }).outputText;
        const files = filePaths(dir).filter((path) => path !== WORKER && !excluded.has(path)).sort().map((path) => {
          const integrity = createHash('sha256').update(readFileSync(join(dir, path))).digest('base64');
          return [`./${path.split('/').map(encodeURIComponent).join('/')}`, `sha256-${integrity}`];
        });
        const version = createHash('sha256').update(JSON.stringify(files)).update(script).digest('hex');
        writeFileSync(join(dir, WORKER), `const build = ${JSON.stringify({ version, files })};\n${script}`);
      },
    },
  };
}
