/** Preparazione di una verifica e consultazione del mondo riservato. */
import { useEffect, useState } from 'react';
import { SebDownload } from './SebDownload.tsx';
import { cleanTitle } from '../consegna/consegna.ts';
import { ErSection } from '../er/ErSection.tsx';
import { LogicalSection } from '../logical/LogicalSection.tsx';
import { useSandbox } from '../sandbox/useSandbox.ts';
import { TraceText } from '../trace/TraceSection.tsx';
import { Icon } from '../icons/Icon.tsx';
import { formatRoute } from '../routing/route.ts';
import { CHAPTERS, DIFFICULTIES, type Chapter, type Difficulty, type Exercise, type Theme } from '../themes/contract.ts';
import { CHAPTER_INFO, chapterLabel, DIFFICULTY_LABEL, filterCatalog, keywordsOf, type CatalogFilters } from '../training/exercises.ts';
import { keywordGroups } from '../training/keywordGroups.ts';
import { availability, decodeVerifica, encodeVerifica, enough, VERIFICA_MAX, type Scope, type Verifica } from './link.ts';

const DIFFICULTY_PLURAL: Record<Difficulty, string> = { facile: 'Facili', medio: 'Medi', difficile: 'Difficili' };
const numeric = (value: string): number => value === '' ? -1 : Number(value);

function Ticks({ difficulty }: { difficulty: Difficulty }) {
  return <span aria-label={DIFFICULTY_LABEL[difficulty]}><span className={`difficulty-ticks difficulty-${difficulty}`} aria-hidden="true"><i /><i /><i /></span><span className="visually-hidden">{DIFFICULTY_LABEL[difficulty]}</span></span>;
}

function ThemeReferences({ theme }: { theme: Theme }) {
  const [reference, setReference] = useState('');
  return <section className="zaino-scheda">
    <h2>Consulta il mondo</h2>
    <div className="verifica-segments" aria-label="Consulta il mondo">
      {['Traccia', 'Schema ER', 'Modello logico'].map((label) => (
        <button key={label} type="button" aria-expanded={reference === label}
          onClick={() => setReference(reference === label ? '' : label)}>{label}</button>
      ))}
    </div>
    {reference === 'Traccia' && <TraceText theme={theme} />}
    {reference === 'Schema ER' && <ErSection theme={theme} />}
    {reference === 'Modello logico' && <ThemeLogicalReference theme={theme} />}
  </section>;
}

function ThemeLogicalReference({ theme }: { theme: Theme }) {
  const controller = useSandbox(theme);
  return <LogicalSection theme={theme} controller={controller} />;
}

/** Permette al docente di preparare una prova anche su un mondo riservato. */
export function VerificaBuilder({ themes }: { themes: Theme[] }) {
  const [themeId, setThemeId] = useState(themes[0]?.manifest.id ?? '');
  const theme = themes.find((item) => item.manifest.id === themeId);
  const [loaded, setLoaded] = useState<{ id: string; exercises?: Exercise[] }>();
  const [title, setTitle] = useState('');
  const [ids, setIds] = useState<string[]>([]);
  const [mode, setMode] = useState<'f' | 'e'>('f');
  const [scope, setScope] = useState<Scope>({ type: 'capitolo', chapters: [...CHAPTERS] });
  const [countInputs, setCountInputs] = useState<Record<Difficulty, string>>({ facile: '0', medio: '0', difficile: '0' });
  const [minutesInput, setMinutesInput] = useState('50');
  const [timed, setTimed] = useState(false);
  const [hints, setHints] = useState<'n' | 'p' | 't'>('n');
  const [feedback, setFeedback] = useState<'s' | 'f'>('f');
  const [thresholdInput, setThresholdInput] = useState('60');
  const [catalog, setCatalog] = useState(false);
  const [filters, setFilters] = useState<CatalogFilters>({ text: '' });
  const [copied, setCopied] = useState('');

  useEffect(() => {
    if (!theme) return;
    let cancelled = false;
    theme.loadExercises().then(exercises => { if (!cancelled) setLoaded({ id: themeId, exercises }); })
      .catch(() => { if (!cancelled) setLoaded({ id: themeId }); });
    return () => { cancelled = true; };
  }, [themeId, theme]);

  const exercises = loaded?.id === themeId ? loaded.exercises ?? [] : [];
  const ready = loaded?.id === themeId && !!loaded.exercises;
  const counts = Object.fromEntries(DIFFICULTIES.map(d => [d, numeric(countInputs[d])])) as Record<Difficulty, number>;
  const minutes = numeric(minutesInput);
  const threshold = numeric(thresholdInput);
  const base = { minutes: timed ? minutes : 0, hints, feedback, threshold };
  const config: Verifica = mode === 'f' ? { ...base, mode, ids } : { ...base, mode, counts, scope };
  const code = encodeVerifica(config);
  const randomConfig = config.mode === 'e' ? config : undefined;
  const available = availability(exercises, scope);
  const total = DIFFICULTIES.reduce((sum, d) => sum + Math.max(0, counts[d]), 0);
  const countsValid = DIFFICULTIES.every(d => Number.isInteger(counts[d]) && counts[d] >= 0 && counts[d] <= 30) && total >= 1 && total <= 30;
  const scopeValid = scope.type === 'capitolo' ? scope.chapters.length > 0 : scope.keywords.length > 0;
  const invalid = !ready ? 'Attendi il caricamento degli esercizi.'
    : timed && (!Number.isInteger(minutes) || minutes < 1 || minutes > 240) ? 'Inserisci un tempo da 1 a 240 minuti.'
    : !Number.isInteger(threshold) || threshold < 1 || threshold > 100 ? 'Inserisci una soglia da 1 a 100%.'
    : mode === 'f' && ids.length === 0 ? 'Scegli almeno un esercizio.'
    : mode === 'e' && !countsValid ? 'Scegli da 1 a 30 esercizi in tutto.'
    : mode === 'e' && !scopeValid ? 'Scegli almeno un capitolo o una parola chiave.'
    : randomConfig && !enough(exercises, randomConfig) ? 'Non ci sono abbastanza esercizi per ogni difficoltà scelta.'
    : !decodeVerifica(code) ? 'La configurazione non può essere scritta nel link.' : '';
  const clean = cleanTitle(title);
  const link = !invalid ? `${window.location.origin}${window.location.pathname}${formatRoute({ page: 'verifica', themeId, code, ...(clean ? { title: clean } : {}) })}` : '';
  const max = mode === 'f' ? ids.reduce((n, id) => n + (DIFFICULTIES.indexOf(exercises.find(e => e.id === id)?.difficulty ?? 'facile') + 1) * 10, 0)
    : DIFFICULTIES.reduce((n, d, i) => n + Math.max(0, Number.isFinite(counts[d]) ? counts[d] : 0) * (i + 1) * 10, 0);
  const target = threshold >= 1 && threshold <= 100 ? Math.ceil(max * threshold / 100) : undefined;
  const move = (index: number, offset: number) => setIds(current => {
    const result = [...current]; const other = index + offset;
    if (other >= 0 && other < result.length) [result[index], result[other]] = [result[other], result[index]];
    return result;
  });
  const changeTheme = (id: string) => {
    setThemeId(id); setIds([]); setScope({ type: 'capitolo', chapters: [...CHAPTERS] }); setFilters({ text: '' });
  };
  const results = filterCatalog(exercises, filters);

  return <div className="verifica-grid"><div>
    <section className="zaino-scheda"><h2>Tema e titolo</h2><div className="catalog-filters">
      <label>Tema<select value={themeId} onChange={e => changeTheme(e.target.value)}>{themes.map(t => <option key={t.manifest.id} value={t.manifest.id}>{t.manifest.title}{t.manifest.reserved ? ' (riservato alle verifiche)' : ''}</option>)}</select></label>
      <label className="docente-title">Titolo, facoltativo<input maxLength={80} value={title} onChange={e => setTitle(e.target.value)} /></label>
    </div>{loaded?.id === themeId && !loaded.exercises && <p role="alert">Gli esercizi non si sono caricati. Ricarica la pagina.</p>}</section>
    {theme?.manifest.reserved && <ThemeReferences key={themeId} theme={theme} />}
    <section className="zaino-scheda"><h2>Esercizi</h2><div className="verifica-segments" aria-label="Composizione della prova">
      <button type="button" aria-pressed={mode === 'f'} onClick={() => setMode('f')}>Uguali per tutti</button>
      <button type="button" aria-pressed={mode === 'e'} onClick={() => setMode('e')}>Estratti per ogni studente</button>
    </div>{mode === 'f' ? <>
      <p>Gli studenti li trovano in quest’ordine. Da 1 a 30 esercizi.</p>
      <ol className="verifica-selected">{ids.map((id, i) => { const exercise = exercises.find(e => e.id === id); return <li key={id}>
        <div><strong>{exercise?.title ?? id}</strong><small>{id}{exercise && ` · ${chapterLabel(exercise.chapter)}`}</small></div>
        {exercise && <Ticks difficulty={exercise.difficulty} />}
        <div className="verifica-actions"><button type="button" aria-label={`Sposta su ${exercise?.title ?? id}`} disabled={i === 0} onClick={() => move(i, -1)}>Su</button><button type="button" aria-label={`Sposta giù ${exercise?.title ?? id}`} disabled={i === ids.length - 1} onClick={() => move(i, 1)}>Giù</button><button type="button" aria-label={`Togli ${exercise?.title ?? id}`} onClick={() => setIds(ids.filter(x => x !== id))}>Togli</button></div>
      </li>; })}</ol>
      <button type="button" aria-expanded={catalog} onClick={() => setCatalog(!catalog)}><Icon name="list" /> Aggiungi dal catalogo</button>
      {catalog && <div className="verifica-catalog-area"><div className="catalog-filters">
        <label>Cerca<input type="search" value={filters.text} onChange={e => setFilters({ ...filters, text: e.target.value })} /></label>
        <label>Capitolo<select value={filters.chapter ?? ''} onChange={e => setFilters({ ...filters, chapter: (e.target.value || undefined) as Chapter | undefined })}><option value="">Tutti</option>{CHAPTERS.map(c => <option key={c} value={c}>{chapterLabel(c)}</option>)}</select></label>
        <label>Difficoltà<select value={filters.difficulty ?? ''} onChange={e => setFilters({ ...filters, difficulty: (e.target.value || undefined) as Difficulty | undefined })}><option value="">Tutte</option>{DIFFICULTIES.map(d => <option key={d} value={d}>{DIFFICULTY_LABEL[d]}</option>)}</select></label>
        <label>Parola chiave<select value={filters.keyword ?? ''} onChange={e => setFilters({ ...filters, keyword: e.target.value || undefined })}><option value="">Tutte</option>{keywordsOf(exercises).map(k => <option key={k} value={k}>{k}</option>)}</select></label>
      </div><p>{results.length} esercizi trovati.</p><div className="verifica-catalog">{results.map(e => <label key={e.id}><input type="checkbox" checked={ids.includes(e.id)} disabled={!ids.includes(e.id) && ids.length >= VERIFICA_MAX} onChange={() => setIds(ids.includes(e.id) ? ids.filter(x => x !== e.id) : [...ids, e.id])} /><span><strong>{e.title}</strong><small>{e.id} · {chapterLabel(e.chapter)} · {DIFFICULTY_LABEL[e.difficulty]}</small></span></label>)}</div></div>}
    </> : <>
      <p>Il sito estrae gli esercizi all’inizio di ogni tentativo. Da 1 a 30 in tutto.</p>
      <div className="verifica-counts">{DIFFICULTIES.map(d => <label key={d}><strong>{DIFFICULTY_PLURAL[d]} <Ticks difficulty={d} /></strong><input type="number" min="0" max="30" value={countInputs[d]} onChange={e => setCountInputs({ ...countInputs, [d]: e.target.value })} /><small>{available[d]} disponibili {scope.type === 'capitolo' ? 'nei capitoli scelti' : 'con le parole scelte'}</small></label>)}</div>
      <h3>Da dove estrarre</h3><div className="verifica-segments"><button type="button" aria-pressed={scope.type === 'capitolo'} onClick={() => setScope({ type: 'capitolo', chapters: [...CHAPTERS] })}>Per capitolo</button><button type="button" aria-pressed={scope.type === 'parola-chiave'} onClick={() => setScope({ type: 'parola-chiave', keywords: [] })}>Per parola chiave</button></div>
      {scope.type === 'capitolo' ? <div className="verifica-chapters">{CHAPTERS.map(c => <label className="verifica-choice" key={c}><input type="checkbox" checked={scope.chapters.includes(c)} onChange={() => setScope({ type: 'capitolo', chapters: CHAPTERS.filter(x => x === c ? !scope.chapters.includes(x) : scope.chapters.includes(x)) })} /><span><strong>{CHAPTER_INFO[c].title}</strong><small>Capitolo {CHAPTER_INFO[c].number}</small></span></label>)}</div>
        : keywordGroups(exercises).map(g => <fieldset className="verifica-keywords" key={g.title}><legend>{g.title}</legend>{g.keywords.filter(k => /^[a-z0-9_]+$/.test(k.toLowerCase().replaceAll(' ', '_'))).map(k => <label className="verifica-choice" key={k}><input type="checkbox" checked={scope.keywords.includes(k)} onChange={() => setScope({ type: 'parola-chiave', keywords: scope.keywords.includes(k) ? scope.keywords.filter(x => x !== k) : [...scope.keywords, k] })} /> {k}</label>)}</fieldset>)}
    </>}</section>
    <section className="zaino-scheda"><h2>Regole della prova</h2><div className="verifica-rules">
      <div><strong>Tempo</strong><div><div className="verifica-segments"><button type="button" aria-pressed={!timed} onClick={() => setTimed(false)}>Senza tempo</button><button type="button" aria-pressed={timed} onClick={() => setTimed(true)}>Con tempo</button></div>{timed && <label>Minuti<input type="number" min="1" max="240" value={minutesInput} onChange={e => setMinutesInput(e.target.value)} /></label>}</div></div>
      <div><strong>Aiuti</strong><div className="verifica-segments">{([['n', 'Nessuno'], ['p', 'Solo il primo suggerimento'], ['t', 'Tutti i suggerimenti']] as const).map(([v, label]) => <button key={v} type="button" aria-pressed={hints === v} onClick={() => setHints(v)}>{label}</button>)}</div></div>
      <div><strong>Esito</strong><div className="verifica-segments">{([['s', 'Dopo ogni verifica'], ['f', 'Solo alla fine']] as const).map(([v, label]) => <button key={v} type="button" aria-pressed={feedback === v} onClick={() => setFeedback(v)}>{label}</button>)}</div></div>
      <div><label htmlFor="verifica-soglia"><strong>Soglia del 6</strong></label><div><input id="verifica-soglia" type="number" min="1" max="100" value={thresholdInput} onChange={e => setThresholdInput(e.target.value)} /> % del massimo · <strong>massimo {max} punti{target === undefined ? '' : `, il 6 vale ${target}`}</strong></div></div>
    </div><p>Gli aiuti disponibili sono i suggerimenti. Il riepilogo mostra quelli usati, senza scalare punti. La soglia indica quanti punti valgono 6/10.</p></section>
  </div><aside><section className="zaino-scheda verifica-link-card"><h2><Icon name="link" /> Link della verifica</h2><dl><dt>Esercizi</dt><dd>{mode === 'f' ? `${ids.length} uguali per tutti` : `${total} estratti per studente`}</dd><dt>Tempo</dt><dd>{timed ? `${minutesInput || '—'} minuti` : 'Senza tempo'}</dd><dt>Aiuti</dt><dd>{hints === 'n' ? 'Nessuno' : hints === 'p' ? 'Solo il primo suggerimento' : 'Tutti i suggerimenti'}</dd><dt>Esito</dt><dd>{feedback === 's' ? 'Dopo ogni verifica' : 'Solo alla fine'}</dd><dt>Punti</dt><dd>{max} massimo{target === undefined ? '' : `; il 6 vale ${target} (${threshold}%)`}</dd></dl>
    <label htmlFor="verifica-link">Indirizzo</label><input id="verifica-link" readOnly value={link || invalid} onFocus={e => e.currentTarget.select()} />
    <div className="toolbar"><button type="button" className="primary" disabled={!link} onClick={async () => { try { await navigator.clipboard.writeText(link); setCopied(link); } catch { (document.getElementById('verifica-link') as HTMLInputElement | null)?.select(); setCopied('errore'); } }}><Icon name="copy" /> Copia il link</button>{link && <a className="button" href={link} target="_blank" rel="noopener"><Icon name="circle-arrow-right" /> Prova la verifica</a>}</div>
    <p role="status">{copied === link && link ? 'Link copiato.' : copied === 'errore' ? 'Il link è selezionato: copialo con la tastiera.' : ''}</p><p className="hint-text">«Prova la verifica» la apre in una scheda nuova: il tuo tentativo resta nel tuo browser e puoi cancellarlo con «Azzera i progressi».</p>
    </section><SebDownload key={link} link={link} />
    <div className="notice notice-warning"><Icon name="triangle-exclamation" /><p>Nel browser normale gli studenti possono uscire dallo schermo intero. Il sito registra le uscite e le mostra nel riepilogo.</p></div>
  </aside></div>;
}
