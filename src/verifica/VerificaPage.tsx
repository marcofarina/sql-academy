/** Carica la configurazione e mostra la modalità verifica fuori dalla navigazione del portale. */
import { useEffect, useState } from 'react';
import { useSandbox } from '../sandbox/useSandbox.ts';
import type { DatabaseSource } from '../sql/engine.ts';
import type { Exercise, Theme } from '../themes/contract.ts';
import { storageDi } from '../zaino/area.ts';
import { ExamDesktopNotice, ExamHeader, ExamInstructions } from './ExamInstructions.tsx';
import { ExamRoom } from './ExamRoom.tsx';
import { ExamSummary } from './ExamSummary.tsx';
import { isOpen } from './attempt.ts';
import { splitVerificaLink } from './link.ts';
import { identifyExam, type Exam } from './selection.ts';
import { loadExam, type ExamArchive } from './storage.ts';
import { useExam } from './useExam.ts';
import './verifica.css';

type LoadedExam = {
  exam: Exam;
  exercises: Exercise[];
  source: DatabaseSource;
  storage: Storage | null;
  archive: ExamArchive;
};
type Load = { ready: LoadedExam } | { error: string };

function ExamMessage({ title, themeTitle, message, error }: { title: string; themeTitle: string; message: string; error?: boolean }) {
  return (
    <div className="vui">
      <ExamHeader themeTitle={themeTitle} />
      <main className="exam-page exam-message">
        <p className="exam-kicker">Verifica</p>
        <h1>{title}</h1>
        <p role={error ? 'alert' : 'status'}>{message}</p>
      </main>
    </div>
  );
}

function LoadedVerifica({ theme, data }: { theme: Theme; data: LoadedExam }) {
  const { exam, exercises, source, storage, archive } = data;
  const controller = useExam(exam, exercises, source, storage, archive);
  const schema = useSandbox(theme);
  const title = exam.titolo || `Verifica di ${theme.manifest.title}`;
  const themeTitle = theme.manifest.title;
  const attempt = controller.view?.attempt;

  if (controller.blocked) return <ExamMessage title={title} themeTitle={themeTitle} message={controller.error} error />;
  if (attempt && !isOpen(attempt) && !controller.newAttempt) {
    return <ExamSummary title={title} themeTitle={themeTitle} exam={exam} exercises={exercises} attempt={attempt} controller={controller} />;
  }
  if (!controller.desktop) {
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
      seb={controller.seb} busy={controller.busy} error={controller.error} onStart={(name) => void controller.enter({ name })} />;
  }
  if (attempt.seb !== controller.seb) {
    return <ExamMessage title={title} themeTitle={themeTitle} message="Riapri la verifica nell’ambiente in cui l’hai cominciata." error />;
  }
  return <ExamRoom theme={theme} title={title} exam={exam} exercises={exercises} source={source} schema={schema}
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
    ]).then(([exam, exercises, script]) => {
      if (cancelled || !exam) return;
      const storage = storageDi('local');
      const archive = loadExam(storage, exam, new Set(exercises.map(({ id }) => id)), Date.now());
      setLoad({ ready: { exam, exercises, source: { key: themeId, script }, storage, archive } });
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
