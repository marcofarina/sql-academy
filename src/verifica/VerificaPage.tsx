/** Carica la configurazione e mostra la modalità verifica fuori dalla navigazione del portale. */
import { useEffect, useState } from 'react';
import { useSandbox } from '../sandbox/useSandbox.ts';
import { createBrowserEngine, engine } from '../sql/browser.ts';
import type { DatabaseSource, SqlEngine } from '../sql/engine.ts';
import type { Exercise, Theme } from '../themes/contract.ts';
import { storageDi } from '../zaino/area.ts';
import { ExamDesktopNotice, ExamHeader, ExamInstructions } from './ExamInstructions.tsx';
import { ExamRoom } from './ExamRoom.tsx';
import { ExamSummary } from './ExamSummary.tsx';
import { isOpen } from './attempt.ts';
import { readWorldLink, themeFromWorld, validateWorldSql, WorldError } from './mondo/index.ts';
import { WORLD_MAX_HASH } from './mondo/format.ts';
import { isSeb } from './seb.ts';
import { splitVerificaLink } from './link.ts';
import { identifyExam, type Exam } from './selection.ts';
import { loadExam, pruneExams, type ExamArchive } from './storage.ts';
import { useExam } from './useExam.ts';
import './verifica.css';

type LoadedExam = {
  exam: Exam;
  exercises: Exercise[];
  source: DatabaseSource;
  hasEr: boolean;
  storage: Storage | null;
  archive: ExamArchive;
};
type Load = { ready: LoadedExam } | { error: string };

function ExamMessage({ title, themeTitle, message, error, detail }: { title: string; themeTitle?: string; message: string; error?: boolean; detail?: string }) {
  return (
    <div className="vui">
      <ExamHeader themeTitle={themeTitle} />
      <main className="exam-page exam-message">
        <p className="exam-kicker">Verifica</p>
        <h1>{title}</h1>
        <p role={error ? 'alert' : 'status'}>{message}</p>
        {detail && <p>{detail}</p>}
      </main>
    </div>
  );
}

function LoadedVerifica({ theme, data, sql = engine }: { theme: Theme; data: LoadedExam; sql?: SqlEngine }) {
  const { exam, exercises, source, storage, archive, hasEr } = data;
  const controller = useExam(exam, exercises, source, storage, archive, sql);
  const schema = useSandbox(theme, sql);
  const title = exam.titolo || theme.manifest.title;
  const themeTitle = theme.manifest.title;
  const attempt = controller.view?.attempt;

  if (archive.conflict) return <ExamMessage title={title} themeTitle={themeTitle} message="Questa impronta è già usata da un’altra prova." error />;
  if (controller.blocked) return <ExamMessage title={title} themeTitle={themeTitle} message={controller.error} error />;
  if (attempt && !isOpen(attempt) && !controller.newAttempt) {
    return <ExamSummary title={title} themeTitle={themeTitle} exam={exam} exercises={exercises} attempt={attempt} controller={controller} />;
  }
  if (!controller.desktop) {
    if (exam.mondo) return <ExamMessage title="Questa prova si fa al computer" message="Apri il file .seb su un computer con Safe Exam Browser." />;
    const { config } = exam;
    const count = config.mode === 'f' ? config.ids.length : Object.values(config.counts).reduce((n, c) => n + c, 0);
    return <ExamDesktopNotice title={title} themeTitle={themeTitle} count={count} minutes={config.minutes}
      started={!!attempt && isOpen(attempt)} />;
  }
  if (!attempt || controller.newAttempt) {
    if (schema.state.status === 'loading') {
      return <ExamMessage title={title} themeTitle={themeTitle} message="Caricamento del database…" />;
    }
    if (schema.state.status === 'failed') {
      return <ExamMessage title={title} themeTitle={themeTitle} message="Il database non si è aperto. Ricarica la pagina per riprovare." error />;
    }
    return <ExamInstructions title={title} themeTitle={themeTitle} config={exam.config} exercises={exercises}
      hasEr={hasEr} world={!!exam.mondo} seb={controller.seb} busy={controller.busy} error={controller.error} onStart={(name) => void controller.enter({ name })} />;
  }
  if (attempt.seb !== controller.seb) {
    return <ExamMessage title={title} themeTitle={themeTitle} message="Riapri la verifica nell’ambiente in cui l’hai cominciata." error />;
  }
  return <ExamRoom theme={theme} title={title} exam={exam} exercises={exercises} source={source} sql={sql} hasEr={hasEr} schema={schema}
    controller={controller} view={controller.view!} />;
}

/** Apre un link della verifica con gli esercizi e il database iniziale del tema. */
export function VerificaPage({ theme, code, title }: { theme: Theme; code: string; title?: string }) {
  const [load, setLoad] = useState<Load>();
  const themeId = theme.manifest.id;
  const themeTitle = theme.manifest.title;

  useEffect(() => {
    const link = splitVerificaLink(code);
    if (!link) return;
    let cancelled = false;
    Promise.all([
      identifyExam(themeId, link.codice, title, window.crypto.subtle)
        .then((exam) => exam && (link.chiave ? { ...exam, chiave: link.chiave } : exam)),
      theme.loadExercises(),
      theme.loadDatabaseScript(),
      // Importa i riferimenti nella pagina prima dell’avvio, anche se non sono nel service worker.
      theme.loadTrace(),
      theme.loadEr(),
      theme.loadLogical(),
    ]).then(([exam, exercises, script, , er]) => {
      if (cancelled || !exam) return;
      const storage = storageDi('local');
      const archive = loadExam(storage, exam, new Set(exercises.map(({ id }) => id)), Date.now());
      setLoad({ ready: { exam, exercises, source: { key: themeId, script }, storage, archive, hasEr: !!er } });
    }).catch(() => {
      if (!cancelled) setLoad({ error: 'Non è stato possibile aprire la prova. Ricarica la pagina per riprovare.' });
    });
    return () => { cancelled = true; };
  }, [theme, themeId, code, title]);

  if (!splitVerificaLink(code)) {
    return <ExamMessage title="Verifica" themeTitle={themeTitle} message="Il link della verifica non è valido. Chiedi al docente un nuovo link." error />;
  }
  if (!load || 'error' in load) {
    return <ExamMessage title={title || 'Verifica'} themeTitle={themeTitle}
      message={load?.error ?? 'Caricamento…'} error={!!load} />;
  }
  return <LoadedVerifica theme={theme} data={load.ready} />;
}

const WORLD_ERROR = 'Non è stato possibile aprire il mondo della verifica. Chiedi al docente un nuovo file .seb.';

/** Verifica l’ambiente prima di leggere qualsiasi segmento del link. */
export function WorldVerificaPage({ hash }: { hash: string }) {
  if (!isSeb(navigator.userAgent)) {
    return <ExamMessage title="Verifica" message="Apri il file .seb della verifica con Safe Exam Browser." />;
  }
  if (hash.length > WORLD_MAX_HASH) {
    return <ExamMessage title="Verifica" message={WORLD_ERROR} detail={`Link oltre il limite di ${WORLD_MAX_HASH} caratteri.`} error />;
  }
  return <WorldExamLoader key={hash} hash={hash} />;
}

function WorldExamLoader({ hash }: { hash: string }) {
  const [load, setLoad] = useState<{ theme: Theme; ready: LoadedExam; sql: SqlEngine } | { error: string }>();

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    let sql: SqlEngine | undefined;
    async function open() {
      const link = await readWorldLink(hash, signal);
      const validation = await validateWorldSql(link.world, signal);
      if (!validation.world) throw new WorldError('Controllo del mondo', validation.problems[0] ?? 'Mondo non valido.');
      const world = validation.world;
      const identity = await identifyExam(world.id, link.codice, link.titolo, window.crypto.subtle);
      if (signal.aborted || window.location.hash !== hash) return;
      if (!identity) throw new WorldError('Codice prova', 'Identità della prova non valida.');
      const exam: Exam = {
        ...identity, chiave: link.chiave ?? undefined, mondo: { impronta: world.impronta, titolo: world.data.titolo },
      };
      const { esercizi: exercises } = world.data;
      const storage = storageDi('local');
      const now = Date.now();
      pruneExams(storage, now, exam);
      const archive = loadExam(storage, exam, new Set(exercises.map(({ id }) => id)), now);
      if (archive.conflict) throw new WorldError('Archivio', 'Questa impronta è già usata da un’altra prova.');
      sql = createBrowserEngine();
      setLoad({ theme: themeFromWorld(world), sql, ready: {
        exam, exercises, storage, archive, hasEr: false,
        source: { key: world.id, script: world.script, boundedResult: true },
      } });
    }
    void open().catch((error: unknown) => {
      if (!signal.aborted && window.location.hash === hash) {
        setLoad({ error: error instanceof WorldError ? error.message.slice(0, 500) : '' });
      }
    });
    return () => {
      controller.abort();
      sql?.dispose();
    };
  }, [hash]);

  if (!load) return <ExamMessage title="Verifica" message="Caricamento…" />;
  if ('error' in load) return <ExamMessage title="Verifica" message={WORLD_ERROR} detail={load.error} error />;
  return <LoadedVerifica theme={load.theme} data={load.ready} sql={load.sql} />;
}
