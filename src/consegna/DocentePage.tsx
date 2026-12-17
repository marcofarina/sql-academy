/**
 * La pagina `#/docente` (F14 del piano `portale-v2`): il docente sceglie un
 * tema e alcuni esercizi, dà un titolo e copia il link della consegna. La
 * pagina non salva nulla: la consegna vive solo nel link.
 */
import { useEffect, useMemo, useState } from 'react';
import { RegradePage } from '../verifica/RegradePage.tsx';
import { TeacherExamGuide } from '../verifica/TeacherExamGuide.tsx';
import { VerificaBuilder } from '../verifica/VerificaBuilder.tsx';
import { ExerciseCatalog, SelectedExercises } from '../verifica/ExerciseCatalog.tsx';
import { Icon } from '../icons/Icon.tsx';
import { CONSEGNA_ITEM, formatRoute } from '../routing/route.ts';
import type { Exercise, Theme } from '../themes/contract.ts';
import { filterCatalog, sortExercises, type CatalogFilters } from '../training/exercises.ts';
import { cleanTitle, CONSEGNA_MAX, encodeConsegna, TITOLO_MAX } from './consegna.ts';

/** Gli esercizi caricati per un tema: `undefined` se il caricamento è fallito. */
type Caricati = { themeId: string; exercises: Exercise[] | undefined };

const EXTRACTION_SIZES = [3, 5, 10] as const;

/** Mescola una copia di `items`. */
function shuffle<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/** L’indirizzo completo della consegna, da incollare dove lo leggono gli studenti. */
function consegnaUrl(themeId: string, ids: string[], title: string): string {
  const clean = cleanTitle(title);
  const hash = formatRoute({
    page: 'theme',
    themeId,
    section: 'addestramento',
    item: CONSEGNA_ITEM,
    consegna: { code: encodeConsegna(ids), ...(clean ? { title: clean } : {}) },
  });
  return `${window.location.origin}${window.location.pathname}${hash}`;
}

/** La pagina per i docenti: scelta del tema e degli esercizi, titolo, link da copiare. */
function ConsegnaPage({ themes }: { themes: Theme[] }) {
  const [themeId, setThemeId] = useState(themes[0]?.manifest.id ?? '');
  const [caricati, setCaricati] = useState<Caricati>();
  const [selected, setSelected] = useState<string[]>([]);
  const [title, setTitle] = useState('');
  const [filters, setFilters] = useState<CatalogFilters>({ text: '' });
  const [catalog, setCatalog] = useState(false);
  const [size, setSize] = useState<number>(5);
  const [copia, setCopia] = useState<{ link: string; ok: boolean }>();

  useEffect(() => {
    document.title = 'Per i docenti · SQL Academy';
  }, []);

  useEffect(() => {
    const theme = themes.find((t) => t.manifest.id === themeId);
    if (!theme) return;
    let cancelled = false;
    theme
      .loadExercises()
      .then((exercises) => !cancelled && setCaricati({ themeId, exercises }))
      .catch(() => !cancelled && setCaricati({ themeId, exercises: undefined }));
    return () => {
      cancelled = true;
    };
  }, [themes, themeId]);

  const chooseTheme = (id: string) => {
    setThemeId(id);
    setSelected([]);
    setFilters({ text: '' });
  };

  const esercizi =
    caricati?.themeId !== themeId ? { status: 'loading' as const }
      : caricati.exercises ? { status: 'ready' as const, exercises: caricati.exercises }
      : { status: 'failed' as const };
  const exercises = esercizi.status === 'ready' ? esercizi.exercises : [];
  const byId = new Map(exercises.map((e) => [e.id, e]));
  const found = filterCatalog(exercises, filters);
  const full = selected.length >= CONSEGNA_MAX;
  const free = found.filter((e) => !selected.includes(e.id));
  const link = selected.length > 0 ? consegnaUrl(themeId, selected, title) : undefined;
  const themeTitle = themes.find((t) => t.manifest.id === themeId)?.manifest.title ?? '';

  const toggle = (id: string) =>
    setSelected((now) => (now.includes(id) ? now.filter((x) => x !== id) : now.length < CONSEGNA_MAX ? [...now, id] : now));
  const extract = () =>
    setSelected((now) => [...now, ...shuffle(free.map((e) => e.id)).slice(0, Math.max(0, CONSEGNA_MAX - now.length)).slice(0, size)]);
  const sort = () => setSelected((now) => sortExercises(now.map((id) => byId.get(id)!)).map((e) => e.id));
  const copy = async () => {
    if (!link) return;
    try {
      await navigator.clipboard.writeText(link);
      setCopia({ link, ok: true });
    } catch {
      (document.getElementById('consegna-link') as HTMLInputElement | null)?.select();
      setCopia({ link, ok: false });
    }
  };

  return (
    <main className="page docente-page">
      <div className="verifica-builder vui">
        <div className="verifica-form">
          <p className="v-note docente-intro">
            Scegli un tema e alcuni esercizi: ottieni un link da condividere con la classe, per esempio in Classroom o nel registro
            elettronico. Chi lo apre trova gli stessi esercizi nello stesso ordine e li svolge con i punti di sempre. Il sito non
            raccoglie i risultati: alla fine ogni studente vede un riepilogo con data e ora, che può mostrarti a schermo.
          </p>

          <section className="v-section" aria-labelledby="consegna-tema">
            <h2 className="v-label" id="consegna-tema">Tema e titolo</h2>
            <div className="v-group">
              <div className="v-row">
                <label htmlFor="consegna-tema-scelta">Tema</label>
                <select id="consegna-tema-scelta" className="v-field" value={themeId} onChange={(event) => chooseTheme(event.target.value)}>
                  {themes.map((t) => (
                    <option key={t.manifest.id} value={t.manifest.id}>
                      {t.manifest.title}
                    </option>
                  ))}
                </select>
              </div>
              <div className="v-row">
                <label htmlFor="consegna-titolo">Titolo</label>
                <input
                  id="consegna-titolo"
                  className="v-field"
                  type="text"
                  maxLength={TITOLO_MAX}
                  placeholder="Facoltativo, per esempio Join, compito per giovedì"
                  value={title}
                  onChange={(event) => setTitle(event.target.value)}
                />
              </div>
            </div>
            <p className="v-note">Ogni consegna riguarda un solo tema: se cambi tema, gli esercizi scelti vengono tolti.</p>
          </section>

          <section className="v-section" aria-labelledby="consegna-scelti">
            <div className="v-label">
              <h2 id="consegna-scelti">Esercizi</h2>
              {selected.length > 1 && (
                <span className="docente-list-actions">
                  <button type="button" className="v-tertiary" onClick={sort}>
                    Ordina per capitolo e difficoltà
                  </button>
                  <button type="button" className="v-tertiary" onClick={() => setSelected([])}>
                    <Icon name="trash-can" /> Togli tutti
                  </button>
                </span>
              )}
            </div>
            {esercizi.status === 'loading' && <p className="v-note" role="status">Caricamento degli esercizi…</p>}
            {esercizi.status === 'failed' && (
              <p className="v-callout" data-tone="error" role="alert">
                <Icon name="triangle-exclamation" /> Gli esercizi di questo tema non si sono caricati. Ricarica la pagina e riprova.
              </p>
            )}
            {esercizi.status === 'ready' && (
              <>
                <SelectedExercises label="Esercizi della consegna" ids={selected} exercises={exercises} max={CONSEGNA_MAX}
                  catalogOpen={catalog} onToggleCatalog={() => setCatalog(!catalog)} onChange={setSelected} />
                {catalog && (
                  <ExerciseCatalog exercises={exercises} filters={filters} onFilters={setFilters}
                    selected={selected} max={CONSEGNA_MAX} onToggle={toggle}>
                    <span className="docente-extract">
                      <label htmlFor="consegna-quanti">Quanti</label>
                      <select id="consegna-quanti" className="v-field" value={size} onChange={(event) => setSize(Number(event.target.value))}>
                        {EXTRACTION_SIZES.map((n) => (
                          <option key={n} value={n}>
                            {n}
                          </option>
                        ))}
                      </select>
                      <button type="button" className="v-secondary" onClick={extract} disabled={full || free.length === 0}>
                        <Icon name="dice" /> Estrai a caso fra questi
                      </button>
                    </span>
                  </ExerciseCatalog>
                )}
                <p className="v-note">Gli studenti li trovano in quest’ordine.</p>
              </>
            )}
          </section>
        </div>

        <aside className="verifica-aside">
          <section className="v-group v-group-strong v-card verifica-link-card" aria-labelledby="consegna-link-titolo">
            <h2 id="consegna-link-titolo"><Icon name="link" /> Link della consegna</h2>
            <dl className="verifica-summary">
              <dt>Tema</dt><dd>{themeTitle}</dd>
              <dt>Titolo</dt><dd>{cleanTitle(title) ?? 'Nessuno'}</dd>
              <dt>Esercizi</dt><dd>{selected.length} di {CONSEGNA_MAX} al massimo</dd>
            </dl>
            {link ? (
              <>
                <label htmlFor="consegna-link" className="v-sr-only">Indirizzo della consegna</label>
                <input id="consegna-link" className="v-field v-mono" type="text" readOnly value={link} onFocus={(e) => e.target.select()} />
                <div className="verifica-link-actions">
                  <button type="button" className="primary" onClick={copy}>
                    <Icon name="copy" /> {copia?.link === link && copia.ok ? 'Link copiato' : 'Copia il link'}
                  </button>
                  <a className="button v-secondary" href={link} target="_blank" rel="noopener">
                    <Icon name="arrow-up-right-from-square" /> Provalo in una scheda nuova
                  </a>
                </div>
                {/* Ogni modifica cambia il link: la conferma vale solo per quello copiato. */}
                <p role="status">{copia?.link === link && !copia.ok ? 'Il browser non ha permesso la copia: il link è selezionato, copialo con la tastiera.' : ''}</p>
              </>
            ) : (
              <>
                <p className="v-callout" role="status"><Icon name="circle-info" /><span>Il link compare quando scegli almeno un esercizio.</span></p>
                <div className="verifica-link-actions">
                  <button type="button" className="primary" disabled><Icon name="copy" /> Copia il link</button>
                </div>
              </>
            )}
          </section>
        </aside>
      </div>
    </main>
  );
}

export function DocentePage({ themes, tab }: { themes: Theme[]; tab?: 'verifica' | 'correggi' }) {
  const ordinaryThemes = useMemo(() => themes.filter((theme) => !theme.manifest.reserved), [themes]);
  return <><header className="page docente-heading"><h1>Pagina del docente</h1><p className="lead">Assegna esercizi, prepara una verifica e correggi i file che ti consegna la classe.</p></header>
    <nav className="page docente-tabs" aria-label="Pagina del docente"><a href="#/docente" aria-current={!tab ? 'page' : undefined}>Consegna con un link</a><a href="#/docente/verifica" aria-current={tab === 'verifica' ? 'page' : undefined}>Crea una verifica</a><a href="#/docente/correggi" aria-current={tab === 'correggi' ? 'page' : undefined}>Correggi le prove</a>
      {tab && <span className="docente-tabs-guide vui"><TeacherExamGuide /></span>}</nav>
    {!tab ? <ConsegnaPage themes={ordinaryThemes} /> : tab === 'verifica' ? (
      <main className="page docente-page">
        <VerificaBuilder themes={themes} />
      </main>
    ) : <RegradePage themes={themes} />}
  </>;
}
