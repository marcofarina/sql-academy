/**
 * Routing con hash: `#/` è l’elenco dei temi, `#/<tema>/<sezione>` una sezione
 * di un tema. GitHub Pages non riscrive gli URL, quindi il percorso sta nell’hash.
 *
 * `#/zaino` è la pagina dello zaino (F15), `#/classifica` quella della
 * classifica (`#/classifica/<tema>` per un mondo) e `#/informativa` quella dei dati: nessun tema può usare
 * questi nomi come `id`.
 *
 * `#/<tema>/er`, la vecchia sezione dello schema ER, porta alla traccia: dal
 * 2026-12-11 lo schema sta accanto al testo.
 *
 * Solo l’addestramento ha un elemento in più: `#/<tema>/addestramento/<id>` apre
 * un esercizio, `#/<tema>/addestramento/sessione` la sessione configurabile,
 * `#/<tema>/addestramento/consegna/<codice>[/<titolo>]` una consegna del docente
 * (formato in `src/consegna/consegna.ts`). `#/docente` è la pagina che la crea.
 */

import { formatWorldHash, isWorldExamHash, WORLD_EXAM_PAGE } from '../verifica/mondo/examLink.ts';

export const SECTIONS = [
  { id: 'sandbox', label: 'Sandbox', icon: 'terminal-window' },
  { id: 'addestramento', label: 'Addestramento', icon: 'bullseye' },
  { id: 'query', label: 'Tutte le query', icon: 'list' },
  { id: 'traccia', label: 'Traccia ed ER', icon: 'file-lines' },
  { id: 'logico', label: 'Modello logico', icon: 'table' },
] as const;

export type SectionId = (typeof SECTIONS)[number]['id'];

export const DEFAULT_SECTION: SectionId = 'sandbox';

/** La sezione dello schema ER, unita alla traccia: i link vecchi restano validi. */
const LEGACY_ER_SECTION = 'er';

/** L’elemento dell’addestramento che apre la sessione; nessun esercizio può avere questo `id`. */
export const SESSION_ITEM = 'sessione';

/** L’elemento dell’addestramento che apre una consegna; nessun esercizio può avere questo `id`. */
export const CONSEGNA_ITEM = 'consegna';

export type ThemeRoute = {
  page: 'theme';
  themeId: string;
  section: SectionId;
  /** Solo nell’addestramento: l’`id` di un esercizio, `SESSION_ITEM` o `CONSEGNA_ITEM`. */
  item?: string;
  /** Solo con `CONSEGNA_ITEM`: codice e titolo della consegna, come li porta l’indirizzo. */
  consegna?: { code: string; title?: string };
};

/** La pagina dello zaino; il suo nome è riservato e nessun tema può usarlo come `id`. */
export const ZAINO_PAGE = 'zaino';

/** Le pagine del portale fuori dai temi: i loro nomi sono riservati (F15, F17, F14 di `portale-v2`). */
export const PORTAL_PAGES = [ZAINO_PAGE, 'classifica', 'informativa', 'docente'] as const;

export type PortalPage = (typeof PORTAL_PAGES)[number];

/** Riserva anche la rotta di avvio e gli ID sintetici dei mondi del docente. */
export function isReservedThemeId(id: string): boolean {
  return isPortalPage(id) || id === WORLD_EXAM_PAGE || /^docente-[0-9a-f]{64}$/.test(id);
}

function isPortalPage(value: string): value is PortalPage {
  return (PORTAL_PAGES as readonly string[]).includes(value);
}

/** Una pagina del portale; distribuita su ogni nome, così `route.page` restringe il tipo. */
export type PortalRoute = { page: 'zaino' | 'informativa' } | { page: 'docente'; tab?: 'verifica' | 'correggi' } | { page: 'classifica'; themeId?: string };

export type VerificaRoute = { page: 'verifica'; themeId: string; code: string; title?: string };
type WorldVerificaRoute = { page: typeof WORLD_EXAM_PAGE };
export type Route = { page: 'home' } | PortalRoute | ThemeRoute | VerificaRoute | WorldVerificaRoute | { page: 'not-found' };

function isSection(value: string): value is SectionId {
  return SECTIONS.some((section) => section.id === value);
}

/** Interpreta l’hash della pagina. Non controlla che il tema esista: lo fa chi ha il registro. */
export function parseRoute(hash: string): Route {
  if (isWorldExamHash(hash)) return { page: WORLD_EXAM_PAGE };
  let parts: string[];
  try {
    parts = hash.replace(/^#/, '').split('/').filter(Boolean).map(decodeURIComponent);
  } catch {
    return { page: 'not-found' };
  }
  if (parts.length === 0) return { page: 'home' };
  if (parts.length === 1 && isPortalPage(parts[0])) return { page: parts[0] };
  if (parts[0] === 'docente' && parts.length === 2 && (parts[1] === 'verifica' || parts[1] === 'correggi')) return { page: 'docente', tab: parts[1] };
  if (parts[0] === 'classifica' && parts.length === 2) return { page: 'classifica', themeId: parts[1] };
  if (isReservedThemeId(parts[0])) return { page: 'not-found' };
  if (parts[1] === 'verifica' && (parts.length === 3 || parts.length === 4)) return { page: 'verifica', themeId: parts[0], code: parts[2], ...(parts[3] === undefined ? {} : { title: parts[3] }) };
  const [themeId, given = DEFAULT_SECTION, ...rest] = parts;
  const section = given === LEGACY_ER_SECTION && rest.length === 0 ? 'traccia' : given;
  if (!isSection(section)) return { page: 'not-found' };
  if (rest.length === 0) return { page: 'theme', themeId, section };
  if (rest.length === 1 && section === 'addestramento') return { page: 'theme', themeId, section, item: rest[0] };
  if ((rest.length === 2 || rest.length === 3) && section === 'addestramento' && rest[0] === CONSEGNA_ITEM) {
    const [, code, title] = rest;
    return { page: 'theme', themeId, section, item: CONSEGNA_ITEM, consegna: title === undefined ? { code } : { code, title } };
  }
  return { page: 'not-found' };
}

/** Scrive l’indirizzo di una pagina o di una sezione del portale. */
export function formatRoute(route: { page: 'home' } | PortalRoute | ThemeRoute | VerificaRoute | (WorldVerificaRoute & { segment: string; suffix: string })): string {
  if (route.page === WORLD_EXAM_PAGE) return formatWorldHash(route.segment, route.suffix);
  if (route.page === 'home') return '#/';
  if (route.page === 'docente' && route.tab) return `#/docente/${route.tab}`;
  if (route.page === 'verifica') return `#/${encodeURIComponent(route.themeId)}/verifica/${encodeURIComponent(route.code)}${route.title === undefined ? '' : `/${encodeURIComponent(route.title)}`}`;
  if (route.page === 'classifica' && route.themeId) return `#/classifica/${encodeURIComponent(route.themeId)}`;
  if (route.page !== 'theme') return `#/${route.page}`;
  const base = `#/${encodeURIComponent(route.themeId)}/${route.section}`;
  if (route.item === undefined) return base;
  const item = `${base}/${encodeURIComponent(route.item)}`;
  if (route.item !== CONSEGNA_ITEM || !route.consegna) return item;
  const { code, title } = route.consegna;
  return `${item}/${encodeURIComponent(code)}${title === undefined ? '' : `/${encodeURIComponent(title)}`}`;
}

/** L’hash canonico della stessa pagina, se diverso da quello dato: `#/star-wars` → `#/star-wars/sandbox`. */
export function canonicalHash(hash: string): string | undefined {
  const route = parseRoute(hash);
  if (route.page === 'not-found' || route.page === WORLD_EXAM_PAGE) return undefined;
  const canonical = formatRoute(route);
  return canonical === hash || (route.page === 'home' && hash === '') ? undefined : canonical;
}

/** Il ritorno nomina la pagina visitata e ne conserva l’indirizzo completo. */
export function returnLink(hash: string | null, themeTitle: (id: string) => string | undefined) {
  if (hash === null) return { href: '#/', label: 'Tutti i temi' };
  const route = parseRoute(hash);
  if (route.page === 'home' || route.page === WORLD_EXAM_PAGE) return { href: '#/', label: 'Tutti i temi' };

  let label = 'Torna alla pagina non trovata';
  if (route.page === 'theme') {
    const title = themeTitle(route.themeId);
    if (title) label = `Torna a ${title}`;
  } else if (route.page === 'zaino') {
    label = 'Torna allo zaino';
  } else if (route.page === 'classifica') {
    label = 'Torna alla classifica';
  } else if (route.page === 'informativa') {
    label = 'Torna all’informativa';
  } else if (route.page === 'docente') {
    label = 'Torna alla pagina per i docenti';
  } else if (route.page === 'verifica') {
    label = 'Torna alla verifica';
  }
  return { href: hash, label };
}
