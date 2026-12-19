/** Preparazione di una verifica e consultazione del mondo scelto. */
import { useEffect, useState } from 'react';
import { SebDownload } from './SebDownload.tsx';
import { cleanTitle } from '../consegna/consegna.ts';
import { ErSection } from '../er/ErSection.tsx';
import { LogicalSection } from '../logical/LogicalSection.tsx';
import { useSandbox } from '../sandbox/useSandbox.ts';
import { TraceText } from '../trace/TraceSection.tsx';
import { Icon } from '../icons/Icon.tsx';
import { formatRoute } from '../routing/route.ts';
import { CHAPTERS, DIFFICULTIES, type Difficulty, type Exercise, type Theme } from '../themes/contract.ts';
import { CHAPTER_INFO, type CatalogFilters } from '../training/exercises.ts';
import { keywordGroups } from '../training/keywordGroups.ts';
import { decodeVerifica, eligible, encodeVerifica, VERIFICA_MAX, type Scope, type Verifica } from './link.ts';
import { deriveKey, normalizePassword, passwordLongEnough } from './signature.ts';
import { FEEDBACK_LABEL } from './examLabels.ts';
import { ExerciseCatalog, SelectedExercises } from './ExerciseCatalog.tsx';
import { PasswordField } from './PasswordField.tsx';
import { TeacherWorldUpload, type PreparedWorld } from './TeacherWorldUpload.tsx';
import { worldExamSuffix } from './mondo/examLink.ts';
import { WORLD_MAX_GZIP_BYTES } from './mondo/format.ts';
import { Segments, Stepper, Ticks } from './ui.tsx';
import './verifica.css';

const DIFFICULTY_PLURAL: Record<Difficulty, string> = { facile: 'Facili', medio: 'Medi', difficile: 'Difficili' };
const DIFFICULTY_COUNT: Record<Difficulty, [string, string]> = {
  facile: ['facile', 'facili'], medio: ['medio', 'medi'], difficile: ['difficile', 'difficili'],
};
const HINT_OPTIONS = [['n', 'Nessuno'], ['p', 'Il primo'], ['t', 'Tutti']] as const;
const HINT_SUMMARY = { n: 'Nessuno', p: 'Solo il primo', t: 'Tutti' } as const;
const FEEDBACK_OPTIONS = [['f', FEEDBACK_LABEL.f], ['s', FEEDBACK_LABEL.s], ['t', FEEDBACK_LABEL.t]] as const;
const TARGET_OPTIONS = [['browser', 'Browser semplice'], ['seb', 'Safe Exam Browser']] as const;
const REFERENCE_OPTIONS = [['', 'Chiusa'], ['trace', 'Traccia'], ['er', 'Schema ER'], ['logical', 'Modello logico']] as const;
type ReferenceKey = typeof REFERENCE_OPTIONS[number][0];

const numeric = (value: string): number => value === '' ? -1 : Number(value);
const MAX_MINUTES = 240;
const FILE_WORLD = '#file';
const EMPTY_COUNTS = { facile: '0', medio: '0', difficile: '0' };
const bytes = new Intl.NumberFormat('it-IT');

/** Stima orientativa: 3, 5 o 7 minuti per difficoltà, più un minuto per ogni capitolo oltre il primo. */
function exerciseMinutes(exercise: Exercise): number {
  return 3 + 2 * DIFFICULTIES.indexOf(exercise.difficulty) + CHAPTERS.indexOf(exercise.chapter);
}

function ThemeReferences({ theme, fromFile }: { theme: Theme; fromFile: boolean }) {
  const [reference, setReference] = useState<ReferenceKey>('');
  return (
    <div className="verifica-references">
      <div className="v-label" style={{ margin: '0 0 12px' }}>
        <h3>Consulta il mondo</h3>
        <Segments label="Consulta il mondo" value={reference}
          options={fromFile ? REFERENCE_OPTIONS.filter(([item]) => item !== 'er') : REFERENCE_OPTIONS} onChange={setReference} />
      </div>
      {reference === 'trace' && <TraceText theme={theme} />}
      {reference === 'er' && <ErSection theme={theme} />}
      {reference === 'logical' && <ThemeLogicalReference theme={theme} />}
    </div>
  );
}

function ThemeLogicalReference({ theme }: { theme: Theme }) {
  const controller = useSandbox(theme);
  return <LogicalSection theme={theme} controller={controller} />;
}

/** Permette al docente di preparare una prova su un mondo del sito o su un file locale. */
export function VerificaBuilder({ themes: allThemes }: { themes: Theme[] }) {
  // Il mondo riservato alle verifiche viene per primo ed è la scelta iniziale.
  const reservedThemes = allThemes.filter(item => item.manifest.reserved);
  const siteThemes = allThemes.filter(item => !item.manifest.reserved);
  const reserved = reservedThemes[0];
  const [choice, setChoice] = useState((reserved ?? siteThemes[0])?.manifest.id ?? FILE_WORLD);
  const [world, setWorld] = useState<PreparedWorld>();
  const fromFile = choice === FILE_WORLD;
  const theme = fromFile ? world?.theme : allThemes.find(item => item.manifest.id === choice);
  const themeId = theme?.manifest.id ?? '';
  const [loaded, setLoaded] = useState<{ id: string; exercises?: Exercise[] }>();
  const [title, setTitle] = useState('');
  const [ids, setIds] = useState<string[]>([]);
  const [mode, setMode] = useState<'f' | 'e'>('f');
  const [scope, setScope] = useState<Scope>({ type: 'capitolo', chapters: [...CHAPTERS] });
  const [countInputs, setCountInputs] = useState<Record<Difficulty, string>>(EMPTY_COUNTS);
  const [manualMinutes, setManualMinutes] = useState<string>();
  const [timed, setTimed] = useState(false);
  const [hints, setHints] = useState<'n' | 'p' | 't'>('n');
  const [feedback, setFeedback] = useState<Verifica['feedback']>('f');
  const [resume, setResume] = useState(false);
  const [thresholdInput, setThresholdInput] = useState('60');
  const [catalog, setCatalog] = useState(false);
  const [filters, setFilters] = useState<CatalogFilters>({ text: '' });
  const [copied, setCopied] = useState('');
  const [sitePlace, setPlace] = useState<'browser' | 'seb'>('browser');
  const place = fromFile ? 'seb' : sitePlace;
  const [password, setPassword] = useState('');
  const [derived, setDerived] = useState<{ input: string; key: string | null }>();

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
  const total = DIFFICULTIES.reduce((sum, d) => sum + Math.max(0, counts[d]), 0);
  const countsValid = DIFFICULTIES.every(d => Number.isInteger(counts[d]) && counts[d] >= 0 && counts[d] <= 30) && total >= 1 && total <= 30;
  const scopeValid = scope.type === 'capitolo' ? scope.chapters.length > 0 : scope.keywords.length > 0;
  const pool = eligible(exercises, scope);
  const pools = DIFFICULTIES.map(d => pool.filter(e => e.difficulty === d));
  const enoughExercises = DIFFICULTIES.every((d, i) => counts[d] <= pools[i].length);
  const fixedMinutes = exercises.filter(e => ids.includes(e.id)).reduce((sum, e) => sum + exerciseMinutes(e), 0);
  // Nell’estrazione ogni esercizio di una difficoltà ha la stessa probabilità di uscire.
  const estimatedMinutes = mode === 'f' ? fixedMinutes : countsValid && enoughExercises
    ? Math.round(DIFFICULTIES.reduce((sum, d, i) => {
      const candidates = pools[i];
      if (counts[d] === 0) return sum;
      const average = candidates.reduce((subtotal, e) => subtotal + exerciseMinutes(e), 0) / candidates.length;
      return sum + counts[d] * average;
    }, 0)) : 0;
  const suggestedMinutes = estimatedMinutes ? String(Math.min(MAX_MINUTES, estimatedMinutes)) : '';
  const minutesInput = manualMinutes ?? suggestedMinutes;
  const minutes = numeric(minutesInput);
  const minutesValid = Number.isInteger(minutes) && minutes >= 1 && minutes <= MAX_MINUTES;
  const timeWarning = timed && minutesValid && estimatedMinutes > 0
    ? minutes < estimatedMinutes * 0.75 ? 'Il tempo scelto potrebbe essere troppo breve.'
      : minutes > estimatedMinutes * 1.25 ? 'Il tempo scelto potrebbe essere troppo lungo.' : ''
    : '';
  const threshold = numeric(thresholdInput);
  const secret = normalizePassword(password);
  // La firma ha senso solo in SEB: nel browser semplice lo studente vede il link con la chiave.
  const signing = place === 'seb' && secret !== '';
  const base = { minutes: timed ? minutes : 0, hints, feedback, threshold, ...(signing ? { signed: true as const } : {}), ...(resume ? { resume: true as const } : {}) };
  const config: Verifica = mode === 'f' ? { ...base, mode, ids } : { ...base, mode, counts, scope };
  const code = encodeVerifica(config);
  const invalid = fromFile && !world ? 'Carica un mondo valido per preparare la prova.'
    : !ready ? 'Attendi il caricamento degli esercizi.'
    : timed && minutesInput !== '' && !minutesValid ? `Scegli un tempo da 1 a ${MAX_MINUTES} minuti.`
    : !Number.isInteger(threshold) || threshold < 1 || threshold > 100 ? 'Scegli una soglia da 1 a 100 %.'
    : mode === 'f' && ids.length === 0 ? 'Aggiungi almeno un esercizio.'
    : mode === 'e' && !countsValid ? 'Scegli da 1 a 30 esercizi in tutto.'
    : mode === 'e' && !scopeValid ? 'Scegli almeno un capitolo o una parola chiave.'
    : mode === 'e' && !enoughExercises ? 'Non ci sono abbastanza esercizi per ogni difficoltà scelta.'
    : timed && !minutesValid ? `Scegli un tempo da 1 a ${MAX_MINUTES} minuti.`
    : !decodeVerifica(code) ? 'La configurazione non può essere scritta nel link.'
    : signing && !passwordLongEnough(password) ? 'La password di firma deve avere almeno dieci caratteri.' : '';
  const clean = cleanTitle(title) ?? '';
  // La chiave si ricava dalla password e dall’identità della prova: cambia con mondo, codice e titolo.
  const keyInput = signing && !invalid ? [themeId, code, clean, secret].join('\n') : '';
  const key = keyInput && derived?.input === keyInput ? derived.key : undefined;
  const pending = keyInput !== '' && key === undefined;
  let link = '';
  let linkError = '';
  if (!invalid && (!signing || key)) {
    try {
      const hash = world ? formatRoute({ page: 'verifica-docente', segment: world.segment,
          suffix: worldExamSuffix(config, exercises, clean, key || undefined) })
        : formatRoute({ page: 'verifica', themeId, code: signing ? `${code}~${key}` : code, ...(clean ? { title: clean } : {}) });
      link = `${window.location.origin}${window.location.pathname}${hash}`;
    } catch (error) {
      linkError = error instanceof Error ? error.message : String(error);
    }
  }
  const max = mode === 'f' ? ids.reduce((n, id) => n + (DIFFICULTIES.indexOf(exercises.find(e => e.id === id)?.difficulty ?? 'facile') + 1) * 10, 0)
    : DIFFICULTIES.reduce((n, d, i) => n + Math.max(0, Number.isFinite(counts[d]) ? counts[d] : 0) * (i + 1) * 10, 0);
  const target = threshold >= 1 && threshold <= 100 ? Math.ceil(max * threshold / 100) : undefined;
  function resetSelection() {
    setIds([]);
    setScope({ type: 'capitolo', chapters: [...CHAPTERS] });
    setFilters({ text: '' });
  }
  function resetWorld() {
    setWorld(undefined);
    setLoaded(undefined);
    setDerived(undefined);
    setCountInputs(EMPTY_COUNTS);
    setCatalog(false);
    resetSelection();
  }
  function changeTheme(id: string) {
    setChoice(id);
    if (fromFile || id === FILE_WORLD) {
      resetWorld();
      setPassword('');
    } else {
      resetSelection();
    }
  }
  const toggle = (id: string) => setIds(ids.includes(id) ? ids.filter(x => x !== id) : [...ids, id]);
  function setKeywords(keywords: string[], checked: boolean) {
    setScope(previous => previous.type === 'parola-chiave' ? {
      type: previous.type,
      keywords: checked ? [...new Set([...previous.keywords, ...keywords])] : previous.keywords.filter(k => !keywords.includes(k)),
    } : previous);
  }
  const breakdown = DIFFICULTIES.flatMap(d => counts[d] > 0 ? [`${counts[d]} ${DIFFICULTY_COUNT[d][counts[d] === 1 ? 0 : 1]}`] : []).join(', ');
  const exercisesSummary = mode === 'f' ? `${ids.length}, uguali per tutti` : `${Math.max(0, total)} per studente${breakdown ? `: ${breakdown}` : ''}`;
  const pointsSummary = `${max} in tutto${target === undefined ? '' : `, il 6 vale ${target}`}`;

  useEffect(() => {
    if (!keyInput || derived?.input === keyInput) return;
    let cancelled = false;
    const timer = setTimeout(() => {
      deriveKey(secret, { tema: themeId, codice: code, titolo: clean }, window.crypto.subtle)
        .then(result => { if (!cancelled) setDerived({ input: keyInput, key: result }); })
        .catch(() => { if (!cancelled) setDerived({ input: keyInput, key: null }); });
    }, 300);
    return () => { cancelled = true; clearTimeout(timer); };
  }, [keyInput, derived, secret, themeId, code, clean]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(link);
      setCopied(link);
    } catch {
      (document.getElementById('verifica-link') as HTMLInputElement | null)?.select();
      setCopied('errore');
    }
  }

  return (
    <div className="verifica-builder vui">
      <div className="verifica-form">
        <section className="v-section" aria-labelledby="verifica-mondo">
          <h2 className="v-label" id="verifica-mondo">Mondo e titolo</h2>
          <div className="v-group">
            <div className="v-row">
              <label htmlFor="verifica-tema">Mondo</label>
              <select id="verifica-tema" className="v-field" value={choice} onChange={e => changeTheme(e.target.value)}>
                {reservedThemes.map(item => <option key={item.manifest.id} value={item.manifest.id}>{item.manifest.title} · solo per le verifiche</option>)}
                <option value={FILE_WORLD}>Un mondo tuo</option>
                {siteThemes.map(item => <option key={item.manifest.id} value={item.manifest.id}>{item.manifest.title}</option>)}
              </select>
            </div>
            {fromFile && <TeacherWorldUpload onStart={resetWorld} onReady={setWorld} />}
            <div className="v-row">
              <label htmlFor="verifica-titolo">Titolo</label>
              <input id="verifica-titolo" className="v-field" maxLength={80} value={title} placeholder="Facoltativo, per esempio Join e gruppi"
                onChange={e => setTitle(e.target.value)} />
            </div>
            {theme?.manifest.reserved && <ThemeReferences key={themeId} theme={theme} fromFile={fromFile} />}
          </div>
          {loaded?.id === themeId && !loaded.exercises && <p className="v-callout" data-tone="error" role="alert">
            <Icon name="triangle-exclamation" /> Gli esercizi non si sono caricati. Ricarica la pagina.</p>}
          {reserved && !fromFile && <p className="v-note">{reserved.manifest.title} è il mondo riservato alle verifiche.</p>}
        </section>

        {(!fromFile || ready) && <section className="v-section" aria-labelledby="verifica-esercizi">
          <div className="v-label">
            <h2 id="verifica-esercizi">Esercizi</h2>
            <Segments label="Composizione della prova" value={mode} onChange={setMode}
              options={[['f', 'Uguali per tutti'], ['e', 'Casuali per ogni studente']]} />
          </div>
          {mode === 'f' ? <>
            <SelectedExercises label="Esercizi della prova" ids={ids} exercises={exercises} max={VERIFICA_MAX}
              catalogOpen={catalog} onToggleCatalog={() => setCatalog(!catalog)} onChange={setIds} />
            {catalog && <ExerciseCatalog exercises={exercises} filters={filters} onFilters={setFilters}
              selected={ids} max={VERIFICA_MAX} onToggle={toggle} />}
            <p className="v-note">Gli studenti li trovano in quest’ordine.</p>
          </> : <>
            <div className="v-group">
              {DIFFICULTIES.map((d, i) => (
                <div className="v-row" key={d}>
                  <Ticks difficulty={d} />
                  <div className="v-row-main">
                    <span className="v-row-title">{DIFFICULTY_PLURAL[d]}</span>
                    <span className="v-row-meta">{pools[i].length} disponibili {scope.type === 'capitolo' ? 'nei capitoli scelti' : 'con le parole scelte'}</span>
                  </div>
                  <Stepper label={DIFFICULTY_PLURAL[d]} value={countInputs[d]} min={0} max={30}
                    onChange={value => setCountInputs({ ...countInputs, [d]: value })} />
                </div>
              ))}
            </div>
            {fromFile && DIFFICULTIES.map((difficulty, index) => counts[difficulty] > 0 && counts[difficulty] === pools[index].length &&
              <p key={difficulty} className="v-callout" data-tone="warning" role="status">
                <Icon name="triangle-exclamation" />
                Tutti riceveranno gli stessi esercizi {DIFFICULTY_COUNT[difficulty][1]}, perché li hai selezionati tutti.
              </p>)}
            <div className="v-label" style={{ marginTop: 14 }}>
              <h3>Da dove estrarre</h3>
              <Segments label="Da dove estrarre" value={scope.type}
                options={[['capitolo', 'Per capitolo'], ['parola-chiave', 'Per parola chiave']]}
                onChange={type => setScope(type === 'capitolo' ? { type, chapters: [...CHAPTERS] } : { type, keywords: [] })} />
            </div>
            {scope.type === 'capitolo' ? (
              <fieldset className="v-group">
                <legend className="v-sr-only">Capitoli</legend>
                {CHAPTERS.map(c => {
                  const chapterExercises = exercises.filter(e => e.chapter === c);
                  const keywords = keywordGroups(chapterExercises).flatMap(group => group.keywords);
                  return (
                    <label className="v-row" key={c} style={{ cursor: 'pointer' }}>
                      <input type="checkbox" checked={scope.chapters.includes(c)}
                        onChange={() => setScope({ type: 'capitolo', chapters: CHAPTERS.filter(x => x === c ? !scope.chapters.includes(x) : scope.chapters.includes(x)) })} />
                      <span className="v-row-main"><strong>{CHAPTER_INFO[c].title}</strong> <span style={{ color: 'var(--color-muted)' }}>· capitolo {CHAPTER_INFO[c].number}</span>
                        {keywords.length > 0 && <span className="v-row-meta">{keywords.join(', ')}</span>}
                      </span>
                    </label>
                  );
                })}
              </fieldset>
            ) : (
              <div className="v-group">
                {keywordGroups(exercises).map(g => {
                  const keywords = g.keywords.filter(k => /^[a-z0-9_]+$/.test(k.toLowerCase().replaceAll(' ', '_')));
                  if (!keywords.length) return null;
                  const allChecked = keywords.every(k => scope.keywords.includes(k));
                  const someChecked = keywords.some(k => scope.keywords.includes(k));
                  return (
                    <fieldset className="verifica-keywords" key={g.title}>
                      <legend>{g.title}</legend>
                      <div className="verifica-keyword-list">
                        <button type="button" className="v-tertiary" disabled={allChecked} onClick={() => setKeywords(keywords, true)}>
                          Seleziona tutto<span className="v-sr-only"> · {g.title}</span>
                        </button>
                        <button type="button" className="v-tertiary" disabled={!someChecked} onClick={() => setKeywords(keywords, false)}>
                          Deseleziona tutto<span className="v-sr-only"> · {g.title}</span>
                        </button>
                      </div>
                      <div className="verifica-keyword-list">
                        {keywords.map(k => (
                          <label key={k}>
                            <input type="checkbox" checked={scope.keywords.includes(k)}
                              onChange={event => setKeywords([k], event.target.checked)} />
                            {k}
                          </label>
                        ))}
                      </div>
                    </fieldset>
                  );
                })}
              </div>
            )}
            <p className="v-note">Il sito estrae gli esercizi quando lo studente preme «Comincia». Due studenti possono avere esercizi in comune.</p>
          </>}
        </section>}

        <section className="v-section" aria-labelledby="verifica-regole">
          <h2 className="v-label" id="verifica-regole">Regole della prova</h2>
          <div className="v-group">
            <div className="v-row">
              <div className="v-row-main">
                <span className="v-row-title" id="verifica-tempo">Tempo limite</span>
                <span className="v-row-meta">Alla scadenza la prova si chiude da sola.</span>
                {timed && <span className="v-row-meta">
                  {estimatedMinutes > 0 ? `Durata stimata: ${estimatedMinutes} min.` : 'La stima compare quando scegli gli esercizi.'}
                  {estimatedMinutes > MAX_MINUTES && ` Puoi impostare al massimo ${MAX_MINUTES} min.`}
                </span>}
                {timed && suggestedMinutes && manualMinutes !== undefined && manualMinutes !== suggestedMinutes &&
                  <button type="button" className="v-tertiary" onClick={() => setManualMinutes(undefined)}>
                    {estimatedMinutes > MAX_MINUTES ? 'Usa il massimo' : 'Usa la stima'}
                  </button>}
              </div>
              {timed && <Stepper label="Minuti" value={minutesInput} min={1} max={MAX_MINUTES} step={5} unit="min" onChange={setManualMinutes} />}
              <button type="button" className="v-switch" role="switch" aria-checked={timed} aria-labelledby="verifica-tempo"
                onClick={() => setTimed(!timed)} />
            </div>
            {timeWarning && <p className="v-callout v-row-rule" data-tone="warning" role="status"><Icon name="triangle-exclamation" />{timeWarning}</p>}
            <div className="v-row">
              <div className="v-row-main v-row-title">Suggerimenti</div>
              <Segments label="Suggerimenti" value={hints} options={HINT_OPTIONS} onChange={setHints} />
            </div>
            <div className="v-row">
              <div className="v-row-main">
                <span className="v-row-title">Esito</span>
                {feedback === 't' && <span className="v-row-meta">La tabella attesa compare alla prima verifica senza esito corretto. In correzione vedi quante volte lo studente ha premuto «Verifica» per ogni esercizio.</span>}
              </div>
              <Segments label="Esito" value={feedback} options={FEEDBACK_OPTIONS} onChange={setFeedback} />
            </div>
            <div className="v-row">
              <div className="v-row-main"><span className="v-row-title" id="verifica-ripresa">Ripresa dopo la consegna</span>
                <span className="v-row-meta">Lo studente può riaprire la prova una volta, senza limite di tempo, quando glielo chiedi tu. Serve per rivedere la prova con lo studente alla fine e integrare il voto con una parte orale. Il riepilogo conserva il punteggio della consegna e quello finale.</span></div>
              <button type="button" className="v-switch" role="switch" aria-checked={resume} aria-labelledby="verifica-ripresa"
                onClick={() => setResume(!resume)} />
            </div>
            <div className="v-row">
              <div className="v-row-main">
                <span className="v-row-title">Soglia del 6</span>
                <span className="v-row-meta">{target === undefined ? 'Scegli una percentuale del massimo.' : <>Il 6 vale <strong style={{ color: 'var(--color-text)' }}>{target} punti su {max}</strong>.</>}</span>
              </div>
              <Stepper label="Soglia del 6" value={thresholdInput} min={1} max={100} step={5} unit="%" onChange={setThresholdInput} />
            </div>
          </div>
          <p className="v-note">Durante la prova la query che risolve l’esercizio non viene mostrata. I suggerimenti non tolgono punti, ma nel riepilogo viene mostrato se sono stati usati. Il sito non assegna voti: calcola solo i punti totali ottenuti e la soglia della sufficienza.</p>
        </section>
      </div>

      <aside className="verifica-aside">
        {!fromFile && <div className="verifica-target">
          <Segments label="Dove si svolge la prova" value={place} options={TARGET_OPTIONS} onChange={setPlace} />
        </div>}
        <section className="v-group v-group-strong v-card verifica-link-card" aria-labelledby="verifica-link-title">
          <h2 id="verifica-link-title">{place === 'seb' ? <><Icon name="shield-check" /> Safe Exam Browser</> : <><Icon name="link" /> Link della verifica</>}</h2>
          {fromFile && <p>Le verifiche con un mondo caricato da file si svolgono solo in Safe Exam Browser.</p>}
          {world && <p>Dimensione del mondo compresso <strong>{bytes.format(Math.floor(world.segment.length * 3 / 4))} byte</strong> su {bytes.format(WORLD_MAX_GZIP_BYTES)} byte.</p>}
          <dl className="verifica-summary">
            <dt>Esercizi</dt><dd>{exercisesSummary}</dd>
            <dt>Tempo</dt><dd>{timed ? `${minutesInput || '—'} minuti` : 'Senza limite'}</dd>
            <dt>Suggerimenti</dt><dd>{HINT_SUMMARY[hints]}</dd>
            <dt>Esito</dt><dd>{FEEDBACK_LABEL[feedback]}</dd>
            <dt>Ripresa</dt><dd>{resume ? 'Una volta, con il docente' : 'No'}</dd>
            <dt>Punti</dt><dd>{pointsSummary}</dd>
            {place === 'seb' && <><dt>Firma</dt><dd>{signing ? 'Con la password di firma' : 'Nessuna'}</dd></>}
          </dl>
          {!link && <>
            <p className="v-callout" role="status"><Icon name="circle-info" /><span>{pending ? 'Preparazione della firma…' : key === null ? 'Il browser non ha preparato la firma.' : <>{place === 'seb' ? 'Il file si scarica' : 'Il link compare'} quando la prova è completa. <strong>{invalid || linkError}</strong></>}</span></p>
            {key === null && <button type="button" className="v-secondary" onClick={() => setDerived(undefined)}>Riprova</button>}
          </>}
          {place === 'seb' && <div className="verifica-seb-form">
            <PasswordField id="verifica-password" label="Password di firma" autoComplete="new-password" value={password}
              placeholder="Facoltativa, consigliata"
              help="Con questa password il sito firma i file della prova. Quando correggi, la stessa password permette al sito di controllare che nessun file sia stato modificato dopo la consegna. Il sito non salva la password e non può recuperarla."
              onChange={e => {
                setDerived(undefined);
                setPassword(e.target.value);
              }} />
          </div>}
          {place === 'seb' ? <>
            <SebDownload key={link} link={link} />
            {!fromFile && link && <a className="button v-tertiary verifica-try" href={link} target="_blank" rel="noopener"><Icon name="arrow-up-right-from-square" /> Prova la verifica</a>}
          </> : link ? <>
            <label htmlFor="verifica-link" className="v-sr-only">Indirizzo della verifica</label>
            <input id="verifica-link" className="v-field v-mono" readOnly value={link} onFocus={e => e.currentTarget.select()} />
            <div className="verifica-link-actions">
              <button type="button" className="primary" onClick={() => void copy()}><Icon name="copy" /> {copied === link ? 'Link copiato' : 'Copia il link'}</button>
              <a className="button v-secondary" href={link} target="_blank" rel="noopener"><Icon name="arrow-up-right-from-square" /> Prova la verifica</a>
            </div>
            <p role="status">{copied === 'errore' ? 'Il link è selezionato: copialo con la tastiera.' : ''}</p>
            <p>«Prova la verifica» la apre in una scheda nuova. Il tuo tentativo resta in questo browser e si cancella con «Azzera i progressi».</p>
          </> : (
            <div className="verifica-link-actions">
              <button type="button" className="primary" disabled><Icon name="copy" /> Copia il link</button>
            </div>
          )}
        </section>
        {place === 'browser' && <p className="v-note v-note-icon"><Icon name="circle-info" /><span>Fuori da SEB il sito <strong>registra</strong> le uscite dallo schermo intero, i cambi di finestra e le ricariche, ma non le impedisce.</span></p>}
      </aside>
    </div>
  );
}
