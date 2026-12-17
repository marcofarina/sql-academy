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
import { CHAPTER_INFO, DIFFICULTY_LABEL, filterCatalog, keywordsOf, type CatalogFilters } from '../training/exercises.ts';
import { keywordGroups } from '../training/keywordGroups.ts';
import { availability, decodeVerifica, encodeVerifica, enough, VERIFICA_MAX, type Scope, type Verifica } from './link.ts';
import { deriveKey, normalizePassword, passwordLongEnough } from './signature.ts';
import { Segments, Stepper, Ticks } from './ui.tsx';
import './verifica.css';

const DIFFICULTY_PLURAL: Record<Difficulty, string> = { facile: 'Facili', medio: 'Medi', difficile: 'Difficili' };
const DIFFICULTY_COUNT: Record<Difficulty, [string, string]> = {
  facile: ['facile', 'facili'], medio: ['medio', 'medi'], difficile: ['difficile', 'difficili'],
};
const HINT_OPTIONS = [['n', 'Nessuno'], ['p', 'Il primo'], ['t', 'Tutti']] as const;
const HINT_SUMMARY = { n: 'Nessuno', p: 'Solo il primo', t: 'Tutti' } as const;
const FEEDBACK_OPTIONS = [['s', 'Dopo ogni verifica'], ['f', 'Solo alla fine']] as const;
const REFERENCE_OPTIONS = [['', 'Chiusa'], ['trace', 'Traccia'], ['er', 'Schema ER'], ['logical', 'Modello logico']] as const;
type ReferenceKey = typeof REFERENCE_OPTIONS[number][0];

const numeric = (value: string): number => value === '' ? -1 : Number(value);

function ThemeReferences({ theme }: { theme: Theme }) {
  const [reference, setReference] = useState<ReferenceKey>('');
  return (
    <div className="verifica-references">
      <div className="v-label" style={{ margin: '0 0 12px' }}>
        <h3>Consulta il mondo</h3>
        <Segments label="Consulta il mondo" value={reference} options={REFERENCE_OPTIONS} onChange={setReference} />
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

function exerciseMeta(exercise: Exercise) {
  return `${exercise.id} · capitolo ${CHAPTER_INFO[exercise.chapter].number} · ${DIFFICULTY_LABEL[exercise.difficulty].toLowerCase()}`;
}

/** Permette al docente di preparare una prova anche su un mondo riservato. */
export function VerificaBuilder({ themes }: { themes: Theme[] }) {
  const [themeId, setThemeId] = useState(themes[0]?.manifest.id ?? '');
  const theme = themes.find((item) => item.manifest.id === themeId);
  const reserved = themes.find((item) => item.manifest.reserved);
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
  const [sebOpen, setSebOpen] = useState(false);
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
  const minutes = numeric(minutesInput);
  const threshold = numeric(thresholdInput);
  const secret = normalizePassword(password);
  const signing = secret !== '';
  const base = { minutes: timed ? minutes : 0, hints, feedback, threshold, ...(signing ? { signed: true as const } : {}) };
  const config: Verifica = mode === 'f' ? { ...base, mode, ids } : { ...base, mode, counts, scope };
  const code = encodeVerifica(config);
  const randomConfig = config.mode === 'e' ? config : undefined;
  const available = availability(exercises, scope);
  const total = DIFFICULTIES.reduce((sum, d) => sum + Math.max(0, counts[d]), 0);
  const countsValid = DIFFICULTIES.every(d => Number.isInteger(counts[d]) && counts[d] >= 0 && counts[d] <= 30) && total >= 1 && total <= 30;
  const scopeValid = scope.type === 'capitolo' ? scope.chapters.length > 0 : scope.keywords.length > 0;
  const invalid = !ready ? 'Attendi il caricamento degli esercizi.'
    : timed && (!Number.isInteger(minutes) || minutes < 1 || minutes > 240) ? 'Scegli un tempo da 1 a 240 minuti.'
    : !Number.isInteger(threshold) || threshold < 1 || threshold > 100 ? 'Scegli una soglia da 1 a 100 %.'
    : mode === 'f' && ids.length === 0 ? 'Aggiungi almeno un esercizio.'
    : mode === 'e' && !countsValid ? 'Scegli da 1 a 30 esercizi in tutto.'
    : mode === 'e' && !scopeValid ? 'Scegli almeno un capitolo o una parola chiave.'
    : randomConfig && !enough(exercises, randomConfig) ? 'Non ci sono abbastanza esercizi per ogni difficoltà scelta.'
    : !decodeVerifica(code) ? 'La configurazione non può essere scritta nel link.'
    : signing && !passwordLongEnough(password) ? 'La password di controllo deve avere almeno dieci caratteri.' : '';
  const clean = cleanTitle(title) ?? '';
  // La chiave si ricava dalla password e dall’identità della prova: cambia con mondo, codice e titolo.
  const keyInput = signing && !invalid ? [themeId, code, clean, secret].join('\n') : '';
  const key = keyInput && derived?.input === keyInput ? derived.key : undefined;
  const pending = keyInput !== '' && key === undefined;
  const linkCode = signing ? `${code}~${key}` : code;
  const link = !invalid && (!signing || key) ? `${window.location.origin}${window.location.pathname}${formatRoute({ page: 'verifica', themeId, code: linkCode, ...(clean ? { title: clean } : {}) })}` : '';
  const max = mode === 'f' ? ids.reduce((n, id) => n + (DIFFICULTIES.indexOf(exercises.find(e => e.id === id)?.difficulty ?? 'facile') + 1) * 10, 0)
    : DIFFICULTIES.reduce((n, d, i) => n + Math.max(0, Number.isFinite(counts[d]) ? counts[d] : 0) * (i + 1) * 10, 0);
  const target = threshold >= 1 && threshold <= 100 ? Math.ceil(max * threshold / 100) : undefined;
  const move = (index: number, offset: number) => setIds(current => {
    const result = [...current];
    const other = index + offset;
    if (other >= 0 && other < result.length) [result[index], result[other]] = [result[other], result[index]];
    return result;
  });
  const changeTheme = (id: string) => {
    setThemeId(id);
    setIds([]);
    setScope({ type: 'capitolo', chapters: [...CHAPTERS] });
    setFilters({ text: '' });
  };
  const toggle = (id: string) => setIds(ids.includes(id) ? ids.filter(x => x !== id) : [...ids, id]);
  const results = filterCatalog(exercises, filters);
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
              <select id="verifica-tema" className="v-field" value={themeId} onChange={e => changeTheme(e.target.value)}>
                {themes.map(t => <option key={t.manifest.id} value={t.manifest.id}>{t.manifest.title}{t.manifest.reserved ? ' · solo per le verifiche' : ''}</option>)}
              </select>
            </div>
            <div className="v-row">
              <label htmlFor="verifica-titolo">Titolo</label>
              <input id="verifica-titolo" className="v-field" maxLength={80} value={title} placeholder="Facoltativo, per esempio Join e gruppi"
                onChange={e => setTitle(e.target.value)} />
            </div>
            {theme?.manifest.reserved && <ThemeReferences key={themeId} theme={theme} />}
          </div>
          {loaded?.id === themeId && !loaded.exercises && <p className="v-callout" data-tone="error" role="alert">
            <Icon name="triangle-exclamation" /> Gli esercizi non si sono caricati. Ricarica la pagina.</p>}
          {reserved && <p className="v-note">{reserved.manifest.title} è il mondo riservato alle verifiche: gli studenti non l’hanno mai visto.</p>}
        </section>

        <section className="v-section" aria-labelledby="verifica-esercizi">
          <div className="v-label">
            <h2 id="verifica-esercizi">Esercizi</h2>
            <Segments label="Composizione della prova" value={mode} onChange={setMode}
              options={[['f', 'Uguali per tutti'], ['e', 'Estratti per ogni studente']]} />
          </div>
          {mode === 'f' ? <>
            <ol className="v-group" aria-label="Esercizi della prova">
              {ids.map((id, i) => {
                const exercise = exercises.find(e => e.id === id);
                const name = exercise?.title ?? id;
                return (
                  <li className="v-row verifica-exercise" key={id}>
                    <span className="display" aria-hidden="true">{i + 1}</span>
                    <div className="v-row-main">
                      <span className="v-row-title">{name}</span>
                      {exercise && <span className="v-row-meta">{exerciseMeta(exercise)}</span>}
                    </div>
                    {exercise && <Ticks difficulty={exercise.difficulty} />}
                    <span className="verifica-exercise-actions">
                      <button type="button" className="v-icon-button v-up" aria-label={`Sposta su ${name}`} disabled={i === 0}
                        onClick={() => move(i, -1)}><Icon name="circle-chevron-down" /></button>
                      <button type="button" className="v-icon-button" aria-label={`Sposta giù ${name}`} disabled={i === ids.length - 1}
                        onClick={() => move(i, 1)}><Icon name="circle-chevron-down" /></button>
                      <button type="button" className="v-icon-button" aria-label={`Togli ${name}`}
                        onClick={() => setIds(ids.filter(x => x !== id))}><Icon name="circle-xmark" /></button>
                    </span>
                  </li>
                );
              })}
              <li className="v-row">
                <button type="button" className="v-tertiary" style={{ paddingInline: 0 }} aria-expanded={catalog}
                  onClick={() => setCatalog(!catalog)}><Icon name={catalog ? 'circle-minus' : 'circle-plus'} /> Aggiungi dal catalogo</button>
                <span className="v-row-main" />
                <span className="v-row-meta">{ids.length} di {VERIFICA_MAX}</span>
              </li>
            </ol>
            {catalog && (
              <div className="v-group verifica-catalog-panel">
                <div className="verifica-catalog-filters">
                  <label>Cerca<input className="v-field" type="search" value={filters.text}
                    onChange={e => setFilters({ ...filters, text: e.target.value })} /></label>
                  <label>Capitolo<select className="v-field" value={filters.chapter ?? ''}
                    onChange={e => setFilters({ ...filters, chapter: (e.target.value || undefined) as Chapter | undefined })}>
                    <option value="">Tutti</option>
                    {CHAPTERS.map(c => <option key={c} value={c}>{CHAPTER_INFO[c].number} · {CHAPTER_INFO[c].title}</option>)}
                  </select></label>
                  <label>Difficoltà<select className="v-field" value={filters.difficulty ?? ''}
                    onChange={e => setFilters({ ...filters, difficulty: (e.target.value || undefined) as Difficulty | undefined })}>
                    <option value="">Tutte</option>
                    {DIFFICULTIES.map(d => <option key={d} value={d}>{DIFFICULTY_LABEL[d]}</option>)}
                  </select></label>
                  <label>Parola chiave<select className="v-field" value={filters.keyword ?? ''}
                    onChange={e => setFilters({ ...filters, keyword: e.target.value || undefined })}>
                    <option value="">Tutte</option>
                    {keywordsOf(exercises).map(k => <option key={k} value={k}>{k}</option>)}
                  </select></label>
                </div>
                <p className="v-note" style={{ margin: '0 20px 12px' }} role="status">{results.length} esercizi trovati</p>
                <div className="verifica-catalog">
                  {results.map(e => (
                    <label className="v-row" key={e.id}>
                      <input type="checkbox" checked={ids.includes(e.id)} disabled={!ids.includes(e.id) && ids.length >= VERIFICA_MAX}
                        onChange={() => toggle(e.id)} />
                      <span className="v-row-main"><span className="v-row-title">{e.title}</span><span className="v-row-meta">{exerciseMeta(e)}</span></span>
                      <Ticks difficulty={e.difficulty} />
                    </label>
                  ))}
                </div>
              </div>
            )}
            <p className="v-note">Gli studenti li trovano in quest’ordine.</p>
          </> : <>
            <div className="v-group">
              {DIFFICULTIES.map(d => (
                <div className="v-row" key={d}>
                  <Ticks difficulty={d} />
                  <div className="v-row-main">
                    <span className="v-row-title">{DIFFICULTY_PLURAL[d]}</span>
                    <span className="v-row-meta">{available[d]} disponibili {scope.type === 'capitolo' ? 'nei capitoli scelti' : 'con le parole scelte'}</span>
                  </div>
                  <Stepper label={DIFFICULTY_PLURAL[d]} value={countInputs[d]} min={0} max={30}
                    onChange={value => setCountInputs({ ...countInputs, [d]: value })} />
                </div>
              ))}
            </div>
            <div className="v-label" style={{ marginTop: 14 }}>
              <h3>Da dove estrarre</h3>
              <Segments label="Da dove estrarre" value={scope.type}
                options={[['capitolo', 'Per capitolo'], ['parola-chiave', 'Per parola chiave']]}
                onChange={type => setScope(type === 'capitolo' ? { type, chapters: [...CHAPTERS] } : { type, keywords: [] })} />
            </div>
            {scope.type === 'capitolo' ? (
              <fieldset className="v-group">
                <legend className="v-sr-only">Capitoli</legend>
                {CHAPTERS.map(c => (
                  <label className="v-row" key={c} style={{ cursor: 'pointer' }}>
                    <input type="checkbox" checked={scope.chapters.includes(c)}
                      onChange={() => setScope({ type: 'capitolo', chapters: CHAPTERS.filter(x => x === c ? !scope.chapters.includes(x) : scope.chapters.includes(x)) })} />
                    <span className="v-row-main"><strong>{CHAPTER_INFO[c].title}</strong> <span style={{ color: 'var(--color-muted)' }}>· capitolo {CHAPTER_INFO[c].number}</span></span>
                  </label>
                ))}
              </fieldset>
            ) : (
              <div className="v-group">
                {keywordGroups(exercises).map(g => (
                  <fieldset className="verifica-keywords" key={g.title}>
                    <legend>{g.title}</legend>
                    <div className="verifica-keyword-list">
                      {g.keywords.filter(k => /^[a-z0-9_]+$/.test(k.toLowerCase().replaceAll(' ', '_'))).map(k => (
                        <label key={k}>
                          <input type="checkbox" checked={scope.keywords.includes(k)}
                            onChange={() => setScope({ type: 'parola-chiave', keywords: scope.keywords.includes(k) ? scope.keywords.filter(x => x !== k) : [...scope.keywords, k] })} />
                          {k}
                        </label>
                      ))}
                    </div>
                  </fieldset>
                ))}
              </div>
            )}
            <p className="v-note">Il sito estrae gli esercizi quando lo studente preme «Comincia». Due studenti possono avere esercizi in comune.</p>
          </>}
        </section>

        <section className="v-section" aria-labelledby="verifica-regole">
          <h2 className="v-label" id="verifica-regole">Regole della prova</h2>
          <div className="v-group">
            <div className="v-row">
              <div className="v-row-main"><span className="v-row-title" id="verifica-tempo">Tempo limite</span><span className="v-row-meta">Alla scadenza la prova si chiude da sola.</span></div>
              {timed && <Stepper label="Minuti" value={minutesInput} min={1} max={240} step={5} unit="min" onChange={setMinutesInput} />}
              <button type="button" className="v-switch" role="switch" aria-checked={timed} aria-labelledby="verifica-tempo"
                onClick={() => setTimed(!timed)} />
            </div>
            <div className="v-row">
              <div className="v-row-main v-row-title">Suggerimenti</div>
              <Segments label="Suggerimenti" value={hints} options={HINT_OPTIONS} onChange={setHints} />
            </div>
            <div className="v-row">
              <div className="v-row-main v-row-title">Esito</div>
              <Segments label="Esito" value={feedback} options={FEEDBACK_OPTIONS} onChange={setFeedback} />
            </div>
            <div className="v-row">
              <div className="v-row-main">
                <span className="v-row-title">Soglia del 6</span>
                <span className="v-row-meta">{target === undefined ? 'Scegli una percentuale del massimo.' : <>Il 6 vale <strong style={{ color: 'var(--color-text)' }}>{target} punti su {max}</strong>.</>}</span>
              </div>
              <Stepper label="Soglia del 6" value={thresholdInput} min={1} max={100} step={5} unit="%" onChange={setThresholdInput} />
            </div>
          </div>
          <p className="v-note">Durante la prova non c’è mai la soluzione. I suggerimenti non tolgono punti, ma il riepilogo li mostra. Il sito non dà voti: dice quanti punti valgono il 6.</p>
        </section>

        <section className="v-section" aria-labelledby="verifica-firma">
          <h2 className="v-label" id="verifica-firma">Firma dei file</h2>
          <div className="v-group">
            <div className="v-row v-row-wide">
              <label htmlFor="verifica-password">Password di controllo</label>
              <input id="verifica-password" className="v-field" type="password" autoComplete="new-password" value={password}
                placeholder="Facoltativa, consigliata" aria-describedby="verifica-password-help" onChange={e => {
                  setDerived(undefined);
                  setPassword(e.target.value);
                }} />
            </div>
          </div>
          <div className="v-note" id="verifica-password-help">
            <p className="v-note-icon"><Icon name="file-contract" /><span>Se svolgi la prova con Safe Exam Browser e imposti una password di firma, i file consegnati dagli studenti vengono firmati crittograficamente. In fase di correzione delle prove, inserendo la propria password, il sito verifica la firma digitale e avvisa se il file è stato modificato dopo il termine della prova.</span></p>
            <p>Il sito non salva le password e non è in grado di recuperarle. Se la password viene dimenticata, la prova può essere corretta ugualmente, ma senza la verifica della firma digitale.</p>
          </div>
        </section>
      </div>

      <aside className="verifica-aside">
        <section className="v-group v-group-strong v-card verifica-link-card" aria-labelledby="verifica-link-title">
          <h2 id="verifica-link-title"><Icon name="link" /> Link della verifica</h2>
          <dl className="verifica-summary">
            <dt>Esercizi</dt><dd>{exercisesSummary}</dd>
            <dt>Tempo</dt><dd>{timed ? `${minutesInput || '—'} minuti` : 'Senza limite'}</dd>
            <dt>Suggerimenti</dt><dd>{HINT_SUMMARY[hints]}</dd>
            <dt>Esito</dt><dd>{feedback === 's' ? 'Dopo ogni verifica' : 'Solo alla fine'}</dd>
            <dt>Punti</dt><dd>{pointsSummary}</dd>
            <dt>Firma</dt><dd>{signing ? 'Con la password di controllo' : 'Nessuna'}</dd>
          </dl>
          {link ? <>
            <label htmlFor="verifica-link" className="v-sr-only">Indirizzo della verifica</label>
            <input id="verifica-link" className="v-field v-mono" readOnly value={link} onFocus={e => e.currentTarget.select()} />
            <div className="verifica-link-actions">
              <button type="button" className="primary" onClick={() => void copy()}><Icon name="copy" /> {copied === link ? 'Link copiato' : 'Copia il link'}</button>
              <a className="button v-secondary" href={link} target="_blank" rel="noopener"><Icon name="arrow-up-right-from-square" /> Prova la verifica</a>
            </div>
            <p role="status">{copied === 'errore' ? 'Il link è selezionato: copialo con la tastiera.' : ''}</p>
            <p>«Prova la verifica» la apre in una scheda nuova. Il tuo tentativo resta in questo browser e si cancella con «Azzera i progressi».</p>
          </> : <>
            <p className="v-callout" role="status"><Icon name="circle-info" /><span>{pending ? 'Preparazione della firma…' : key === null ? 'Il browser non ha preparato la firma.' : <>Il link compare quando la prova è completa. <strong>{invalid}</strong></>}</span></p>
            {key === null && <button type="button" className="v-secondary" onClick={() => setDerived(undefined)}>Riprova</button>}
            <div className="verifica-link-actions">
              <button type="button" className="primary" disabled><Icon name="copy" /> Copia il link</button>
            </div>
          </>}
        </section>
        <SebDownload key={link} link={link} open={sebOpen} onToggle={() => setSebOpen(!sebOpen)} />
        <p className="v-note v-note-icon"><Icon name="circle-info" /><span>Fuori da SEB il sito <strong>registra</strong> le uscite dallo schermo intero, i cambi di finestra e le ricariche, ma non le impedisce.</span></p>
      </aside>
    </div>
  );
}
