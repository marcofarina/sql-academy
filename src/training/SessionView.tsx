/** Configurazione, navigazione e riepilogo delle sessioni di esercizi. */
import { useLayoutEffect, useRef, useState, type Dispatch, type SetStateAction } from 'react';
import { Icon } from '../icons/Icon.tsx';
import { SessionIcon } from './SessionIcon.tsx';
import { useThemeIcons } from '../themes/ThemeIconsContext.ts';
import { exerciseProgress, MAX_QUERY_LENGTH, type ThemeProgress } from '../progress/progress.ts';
import { pointsLabel } from '../points/labels.ts';
import type { ProgressActions } from '../progress/useProgress.ts';
import { formatRoute } from '../routing/route.ts';
import { CHAPTERS, DIFFICULTIES, type Chapter, type Exercise } from '../themes/contract.ts';
import { chapterLabel, DIFFICULTY_LABEL, keywordsOf, plural } from './exercises.ts';
import { ExerciseWorkspace, type WorkspaceEvent } from './ExerciseWorkspace.tsx';
import {
  baselineOf,
  eligibleExercises,
  formatFinishedAt,
  generateSession,
  SESSION_LENGTHS,
  type SessionConfig,
  type SessionLength,
} from './session.ts';
import type { TrainingState } from './useTraining.ts';

/** Ciò che lo studente ha fatto su un esercizio durante la sessione. */
export interface SessionRecord {
  attempts: number;
  hints: number;
  solutionSeen: boolean;
  solved: boolean;
  /** Nel ripasso, l’esito registrato nei progressi; assente se l’esercizio non è stato ripassato. */
  review?: 'riuscito' | 'fallito';
}

/** Una sessione in corso o conclusa. */
export interface ActiveSession {
  exerciseIds: string[];
  index: number;
  records: Record<string, SessionRecord>;
  /** Esercizi lasciati senza risolverli nelle sessioni libere. */
  skippedIds?: string[];
  /** Punti incassati e spesi su ogni esercizio all’avvio: il riepilogo conta la differenza. */
  baseline: Record<string, PointsSnapshot>;
  finished: boolean;
  /** Un ripasso (`src/training/review.ts`) invece di una sessione configurata. */
  review?: true;
  /** Query dell’esercizio corrente del ripasso, conservata nella sola sessione. */
  reviewDraft?: string;
  /** Una consegna del docente (`src/consegna/consegna.ts`): il codice del link e il titolo, se c’è. */
  consegna?: { code: string; title?: string };
  /** Quando la sessione è finita, in millisecondi: il riepilogo della consegna lo mostra. */
  finishedAt?: number;
}

interface PointsSnapshot {
  earned: number;
  spent: number;
}

function snapshot(progress: ThemeProgress, id: string): PointsSnapshot {
  const { pointsEarned, pointsSpent } = exerciseProgress(progress, id);
  return { earned: pointsEarned, spent: pointsSpent };
}

/** I punti guadagnati e spesi su un esercizio da quando è iniziata la sessione. */
function sessionPoints(session: ActiveSession, progress: ThemeProgress, id: string): PointsSnapshot {
  const now = snapshot(progress, id);
  const before = session.baseline[id] ?? { earned: 0, spent: 0 };
  // La differenza non scende sotto zero.
  return { earned: Math.max(0, now.earned - before.earned), spent: Math.max(0, now.spent - before.spent) };
}

const REVIEW_OUTCOME = { riuscito: 'Riuscito', fallito: 'Non riuscito', assente: 'Non ripassato' };

const EMPTY_RECORD: SessionRecord = { attempts: 0, hints: 0, solutionSeen: false, solved: false };

interface SessionViewProps {
  themeId: string;
  training: Extract<TrainingState, { status: 'ready' }>;
  progress: ThemeProgress;
  actions: ProgressActions;
  session: ActiveSession | undefined;
  onSession: Dispatch<SetStateAction<ActiveSession | undefined>>;
}

function ConfigForm({ exercises, onStart }: { exercises: Exercise[]; onStart(config: SessionConfig): void }) {
  const chapters = CHAPTERS.filter((c) => exercises.some((e) => e.chapter === c));
  const keywords = keywordsOf(exercises);
  const [config, setConfig] = useState<SessionConfig>({ length: 5, difficulty: 'bilanciata', chapters, keywords: [] });
  const available = eligibleExercises(exercises, config).length;
  const themeIcons = useThemeIcons();

  const toggle = <T,>(list: T[], item: T) => (list.includes(item) ? list.filter((x) => x !== item) : [...list, item]);

  return (
    <form
      className="session-config"
      onSubmit={(event) => {
        event.preventDefault();
        if (available > 0) onStart(config);
      }}
    >
      <p className="lead">
        La sessione ti propone alcuni esercizi scelti a caso, senza ripetizioni, e alla fine ti mostra un riepilogo.
        Gli esercizi che risolvi qui risultano risolti anche nel percorso.
      </p>
      <fieldset>
        <legend>Quanti esercizi</legend>
        {SESSION_LENGTHS.map((length) => (
          <label key={length}>
            <input
              type="radio"
              name="length"
              checked={config.length === length}
              onChange={() => setConfig({ ...config, length: length as SessionLength })}
            />
            {length}
          </label>
        ))}
      </fieldset>
      <fieldset>
        <legend>Difficoltà</legend>
        {(['bilanciata', ...DIFFICULTIES] as const).map((difficulty) => (
          <label key={difficulty}>
            <input
              type="radio"
              name="difficulty"
              checked={config.difficulty === difficulty}
              onChange={() => setConfig({ ...config, difficulty })}
            />
            {difficulty === 'bilanciata' ? 'Bilanciata' : DIFFICULTY_LABEL[difficulty]}
          </label>
        ))}
      </fieldset>
      <fieldset>
        <legend>Capitoli</legend>
        {chapters.map((chapter: Chapter) => (
          <label key={chapter}>
            <input
              type="checkbox"
              checked={config.chapters.includes(chapter)}
              onChange={() => setConfig({ ...config, chapters: toggle(config.chapters, chapter) })}
            />
            {chapterLabel(chapter)}
          </label>
        ))}
      </fieldset>
      <fieldset>
        <legend>Parole chiave da allenare</legend>
        <p className="hint-text">Se non ne scegli nessuna, valgono tutte. Nella sessione entrano gli esercizi che ne usano almeno una.</p>
        <div className="keyword-choices">
          {keywords.map((keyword) => (
            <label key={keyword}>
              <input
                type="checkbox"
                checked={config.keywords.includes(keyword)}
                onChange={() => setConfig({ ...config, keywords: toggle(config.keywords, keyword) })}
              />
              <code>{keyword}</code>
            </label>
          ))}
        </div>
      </fieldset>
      <p role="status" className={available === 0 ? 'empty-state' : undefined}>
        {available === 0 && themeIcons.empty && <Icon svg={themeIcons.empty} />}
        {available === 0
          ? 'Nessun esercizio corrisponde a questi filtri.'
          : available < config.length
            ? `Solo ${plural(available, 'esercizio corrisponde', 'esercizi corrispondono')} a questi filtri: la sessione ne avrà ${available}.`
            : `Esercizi che corrispondono a questi filtri: ${available}.`}
      </p>
      <div className="toolbar">
        <button type="submit" className="primary" disabled={available === 0}>
          <SessionIcon />
          Avvia la sessione
        </button>
      </div>
    </form>
  );
}

function Summary({
  session,
  progress,
  exercises,
  themeId,
  onNew,
}: {
  session: ActiveSession;
  progress: ThemeProgress;
  exercises: Map<string, Exercise>;
  themeId: string;
  onNew(): void;
}) {
  const records = session.exerciseIds.map((id) => ({
    id,
    ...(session.records[id] ?? EMPTY_RECORD),
    ...sessionPoints(session, progress, id),
  }));
  const solved = records.filter((r) => r.solved).length;
  const remembered = records.filter((r) => r.review === 'riuscito').length;
  const total = (key: 'attempts' | 'hints' | 'earned' | 'spent') => records.reduce((sum, r) => sum + r[key], 0);
  const review = session.review === true;
  const { consegna } = session;
  return (
    <div className="session-summary">
      <h2 tabIndex={-1}>
        <Icon name="flag-checkered" />
        {review ? 'Riepilogo del ripasso' : consegna ? 'Riepilogo della consegna' : 'Riepilogo della sessione'}
      </h2>
      {consegna && (
        <dl className="consegna-meta">
          {consegna.title && (
            <div>
              <dt>Consegna</dt>
              <dd>{consegna.title}</dd>
            </div>
          )}
          {session.finishedAt !== undefined && (
            <div>
              <dt>Conclusa il</dt>
              <dd>{formatFinishedAt(session.finishedAt)}</dd>
            </div>
          )}
          <div>
            <dt>Codice</dt>
            <dd>
              <code>{consegna.code}</code>
            </dd>
          </div>
        </dl>
      )}
      <p className="lead">
        {review
          ? `${remembered === 1 ? 'Riuscito' : 'Riusciti'} ${remembered} su ${plural(records.length, 'ripasso', 'ripassi')}`
          : `${solved === 1 ? 'Risolto' : 'Risolti'} ${solved} su ${plural(records.length, 'esercizio', 'esercizi')}`}
        , con {plural(total('attempts'), 'verifica', 'verifiche')} e{' '}
        {plural(total('hints'), 'suggerimento aperto', 'suggerimenti aperti')}.
        {review && ' Gli esercizi riusciti torneranno più avanti, gli altri fra un giorno.'}
      </p>
      {!review && <p className="session-points">
        <span className="points-gain">
          <Icon name="circle-plus" />
          {pointsLabel(total('earned'))} {total('earned') === 1 ? 'guadagnato' : 'guadagnati'}
        </span>
        <span className="points-spend">
          <Icon name="circle-minus" />
          {pointsLabel(total('spent'))} {total('spent') === 1 ? 'speso' : 'spesi'}
        </span>
      </p>}
      <div className="table-scroll">
        <table>
          <thead>
            <tr>
              <th scope="col">Esercizio</th>
              <th scope="col">Esito</th>
              <th scope="col">Verifiche</th>
              <th scope="col">Suggerimenti</th>
              <th scope="col">Soluzione</th>
              {!review && <th scope="col">Punti guadagnati</th>}
              {!review && <th scope="col">Punti spesi</th>}
            </tr>
          </thead>
          <tbody>
            {records.map((r) => (
              <tr key={r.id}>
                <td>
                  <a href={formatRoute({ page: 'theme', themeId, section: 'addestramento', item: r.id })}>
                    {exercises.get(r.id)?.title ?? r.id}
                  </a>
                </td>
                <td>
                  <span className="status">
                    <Icon name={(review ? r.review === 'riuscito' : r.solved) ? 'circle-check' : 'circle'} />
                    {review ? REVIEW_OUTCOME[r.review ?? 'assente'] : r.solved ? 'Risolto'
                      : session.skippedIds?.includes(r.id) ? 'Saltato' : 'Non risolto'}
                  </span>
                </td>
                <td className="number">{r.attempts}</td>
                <td className="number">{r.hints}</td>
                <td>{r.solutionSeen ? 'vista' : '—'}</td>
                {!review && <td className="number">{r.earned}</td>}
                {!review && <td className="number">{r.spent}</td>}
              </tr>
            ))}
          </tbody>
          {!review && <tfoot>
            <tr>
              <th scope="row" colSpan={5}>
                Totale
              </th>
              <td className="number">{total('earned')}</td>
              <td className="number">{total('spent')}</td>
            </tr>
          </tfoot>}
        </table>
      </div>
      <div className="toolbar">
        {!review && !consegna && (
          <button type="button" className="primary" onClick={onNew}>
            <SessionIcon />
            Nuova sessione
          </button>
        )}
        <a className="button" href={formatRoute({ page: 'theme', themeId, section: 'addestramento' })}>
          <Icon name="circle-arrow-left" />
          Torna al percorso
        </a>
      </div>
    </div>
  );
}

/** La sessione configurabile: configurazione, esercizi e riepilogo. */
export function SessionView({ themeId, training, progress, actions, session, onSession }: SessionViewProps) {
  const byId = new Map(training.exercises.map((e) => [e.id, e]));
  const view = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const target = view.current?.querySelector<HTMLElement>('.session-status, .session-summary h2');
    target?.focus({ preventScroll: true });
    (target?.closest('.session-nav') ?? target)?.scrollIntoView({ block: 'nearest' });
  }, [session?.index, session?.finished]);

  if (!session) {
    return (
      <ConfigForm
        exercises={training.exercises}
        onStart={(config) => {
          const exerciseIds = generateSession(training.exercises, config).map((e) => e.id);
          onSession({
            exerciseIds,
            index: 0,
            records: {},
            baseline: baselineOf(progress, exerciseIds),
            finished: false,
          });
        }}
      />
    );
  }
  if (session.finished) {
    return (
      <div ref={view}>
        <Summary session={session} progress={progress} exercises={byId} themeId={themeId} onNew={() => onSession(undefined)} />
      </div>
    );
  }

  const id = session.exerciseIds[session.index];
  const exercise = byId.get(id)!;
  const last = session.index === session.exerciseIds.length - 1;

  const review = session.review === true;
  const free = !review && !session.consegna;
  // Nelle sessioni salvate prima del menu si poteva solo avanzare.
  const skippedIds = session.skippedIds ?? session.exerciseIds
    .slice(0, session.index)
    .filter((exerciseId) => !session.records[exerciseId]?.solved);
  const current = session.records[id] ?? EMPTY_RECORD;
  const solvedHere = review ? current.review === 'riuscito' : current.solved;
  const outcome = solvedHere ? 'risolto' : free && skippedIds.includes(id) ? 'saltato' : null;
  // Nel ripasso l’esito si registra una volta sola: alla risposta corretta, alla soluzione aperta o al salto.
  const pending = review && current.review === undefined;
  const conclude = (success: boolean): SessionRecord['review'] => {
    actions.recordReview(id, success);
    return success ? 'riuscito' : 'fallito';
  };

  const record = (event: WorkspaceEvent) => {
    const outcome =
      pending && event.kind === 'verify' && event.correct ? conclude(true)
        : pending && event.kind === 'solution' ? conclude(false)
        : undefined;
    onSession((now) => {
      if (!now) return now;
      const before = now.records[id] ?? EMPTY_RECORD;
      const next: SessionRecord =
        event.kind === 'verify'
          ? { ...before, attempts: before.attempts + 1, solved: before.solved || event.correct }
          : event.kind === 'hint'
            ? { ...before, hints: before.hints + 1 }
            : { ...before, solutionSeen: true };
      if (outcome && next.review === undefined) next.review = outcome;
      return { ...now, records: { ...now.records, [id]: next } };
    });
  };
  const move = (index: number) => {
    const skipped = pending ? { [id]: { ...current, review: conclude(false) } } : {};
    const records = { ...session.records, ...skipped };
    const next = { ...session, records };
    if (free) next.skippedIds = current.solved || skippedIds.includes(id) ? skippedIds : [...skippedIds, id];
    onSession(index === session.exerciseIds.length
      ? { ...next, finished: true, finishedAt: Date.now() }
      : { ...next, index, reviewDraft: undefined });
  };
  const nextLabel = last
    ? pending ? 'Salta e vai al riepilogo' : 'Vai al riepilogo'
    : current.solved ? 'Prossimo esercizio' : 'Salta e vai al prossimo';
  const endLabel = free ? 'Termina sessione' : 'Interrompi e vai al riepilogo';

  return (
    <div className="session" ref={view}>
      <ExerciseWorkspace
        key={id}
        exercise={exercise}
        progress={progress}
        training={training}
        actions={actions}
        onEvent={record}
        sessionOutcome={outcome}
        review={review ? {
          draft: session.reviewDraft ?? '',
          hintsRevealed: current.hints,
          solutionSeen: current.solutionSeen,
          onChange: (query) => onSession((now) => now && { ...now, reviewDraft: query.slice(0, MAX_QUERY_LENGTH) }),
        } : undefined}
        navigation={(busy) => (
          <nav className="session-nav" data-free={free} aria-label="Navigazione fra gli esercizi">
            <p className="session-status" tabIndex={-1}>
              {!free && (review ? 'Ripasso · ' : 'Consegna · ')}
              Esercizio {session.index + 1} di {session.exerciseIds.length}
            </p>
            <button type="button" className="primary session-next" aria-label={nextLabel} disabled={busy}
              onClick={() => move(session.index + 1)}>
              <Icon name={last ? 'flag-checkered' : 'circle-arrow-right'} />
              <span className="session-next-label">{nextLabel}</span>
              {free && <span className="session-next-short">{last ? 'Riepilogo' : solvedHere ? 'Prossimo' : 'Salta'}</span>}
            </button>
            {free && (
              <ol className="session-steps">
                {session.exerciseIds.map((exerciseId, index) => {
                  const solved = session.records[exerciseId]?.solved;
                  const skipped = !solved && skippedIds.includes(exerciseId);
                  const active = index === session.index;
                  const state = solved ? 'Risolto' : skipped ? 'Saltato' : active ? 'In corso' : 'Non iniziato';
                  const difficulty = byId.get(exerciseId)!.difficulty;
                  return (
                    <li key={exerciseId}>
                      <button type="button" className="session-step session-tip-trigger" data-state={state}
                        aria-current={active ? 'step' : undefined}
                        aria-label={`Esercizio ${index + 1}, ${DIFFICULTY_LABEL[difficulty].toLowerCase()}, ${state.toLowerCase()}`}
                        disabled={busy} onClick={() => { if (!active) move(index); }}>
                        <span className="session-step-number">
                          {solved && <Icon name="circle-check" />}
                          {skipped && <Icon name="circle-minus" />}
                          {index + 1}
                        </span>
                        {/* Una, due o tre tacche: la difficoltà si legge anche senza colori. */}
                        <span className={`session-step-ticks difficulty-${difficulty}`} aria-hidden="true">
                          {DIFFICULTIES.map((d) => <i key={d} />)}
                        </span>
                        <span className="session-tip" aria-hidden="true">{DIFFICULTY_LABEL[difficulty]} · {state}</span>
                      </button>
                    </li>
                  );
                })}
              </ol>
            )}
            {(!last || pending) && (
              <button type="button" className={free ? 'session-end' : 'link-button session-end'}
                aria-label={endLabel} disabled={busy}
                onClick={() => onSession({ ...session, ...(free ? { skippedIds } : {}), finished: true, finishedAt: Date.now() })}>
                {free ? <><Icon name="flag-checkered" /><span className="session-end-label">Termina</span></> : endLabel}
              </button>
            )}
          </nav>
        )}
      />
    </div>
  );
}
