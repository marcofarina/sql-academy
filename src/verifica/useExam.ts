/** Collega gli eventi del browser al tentativo salvato e controlla la scadenza. */
import { useEffect, useEffectEvent, useRef, useState, useSyncExternalStore } from 'react';
import { isCovered, isOpen, remainingTime, type AttemptView, type ExitSignal } from './attempt.ts';
import { examFile, examFileName } from './examFile.ts';
import { sqlGrader, type AttemptAction } from './grading.ts';
import { isSeb } from './seb.ts';
import type { Exam } from './selection.ts';
import { applyExamAction, beginExamAttempt, currentAttemptIndex, saveExamAction, type ExamArchive } from './storage.ts';
import type { Exercise } from '../themes/contract.ts';
import type { DatabaseSource, SqlEngine } from '../sql/engine.ts';

type LocalAction = Parameters<typeof saveExamAction>[5];
type Active = { archive: ExamArchive; index: number; view: AttemptView };
const POINTER = '(any-pointer: fine)';
/**
 * Su macOS il passaggio a schermo intero è animato e alcuni browser (Dia, per
 * esempio) tolgono il fuoco alla finestra per un attimo: i segnali di questo
 * intervallo si ricontrollano alla fine, invece di diventare un’uscita.
 */
const SETTLE_MS = 2000;

function subscribeDesktop(update: () => void) {
  const pointer = window.matchMedia(POINTER);
  pointer.addEventListener('change', update);
  window.addEventListener('resize', update);
  return () => {
    pointer.removeEventListener('change', update);
    window.removeEventListener('resize', update);
  };
}

function supportsExam() {
  return window.screen.width >= 1024 && window.screen.height >= 600 &&
    window.matchMedia(POINTER).matches && (isSeb(navigator.userAgent) || document.fullscreenEnabled);
}

function hasFullscreen() {
  return document.fullscreenElement === document.documentElement;
}

function readyToWork(seb: boolean) {
  return (seb || hasFullscreen()) && !document.hidden && document.hasFocus();
}

/** Espone lo stato corrente e le azioni della prova, con un solo ascoltatore per segnale. */
export function useExam(exam: Exam, exercises: readonly Exercise[], source: DatabaseSource, storage: Storage | null, archive: ExamArchive, sql: SqlEngine) {
  const seb = isSeb(navigator.userAgent);
  const desktop = useSyncExternalStore(subscribeDesktop, supportsExam);
  const index = currentAttemptIndex(archive);
  const saved = archive.attempts[index];
  const [current, setCurrent] = useState<Active | undefined>(() => saved ? {
    archive, index, view: { attempt: saved, copertaDaRicarica: isOpen(saved) && !saved.seb },
  } : undefined);
  const active = useRef(current);
  const view = current?.view;
  const [newAttempt, setNewAttempt] = useState(false);
  const [now, setNow] = useState(() => Date.now());
  const [busy, setBusy] = useState(false);
  const [closing, setClosing] = useState(false);
  const [error, setError] = useState('');
  const [blocked, setBlocked] = useState(false);
  const unavailable = useRef(false);
  const live = useRef(false);
  const initializing = useRef(false);
  const resumed = useRef(false);
  const finishing = useRef(false);
  const requesting = useRef(false);
  const ownsFullscreen = useRef(false);
  const settleUntil = useRef(0);
  const settleCheck = useRef<number | undefined>(undefined);

  function publish(next: Active) {
    active.current = next;
    setCurrent(next);
  }

  function fail(message: string) {
    unavailable.current = true;
    setError(message);
    setBlocked(true);
  }

  async function finish(current: Active, at: number, action: AttemptAction) {
    if (finishing.current || unavailable.current) return;
    finishing.current = true;
    setClosing(true);
    try {
      const result = await applyExamAction(storage, exam, current.archive, current.index, current.view,
        action, at, exercises, sqlGrader(sql, source));
      if (!live.current || unavailable.current) return;
      if (!result) {
        fail('L’archivio della prova è cambiato. Ricarica la pagina per aprire il tentativo salvato.');
        return;
      }
      publish({ ...result, index: current.index });
      if (ownsFullscreen.current && hasFullscreen()) await document.exitFullscreen().catch(() => {});
    } catch {
      if (live.current) fail('La correzione si è interrotta. Ricarica la pagina per riprovare con le risposte salvate.');
    } finally {
      finishing.current = false;
      if (live.current) setClosing(false);
    }
  }

  function dispatch(action: LocalAction, at = Date.now()) {
    const current = active.current;
    if (!desktop || !current || current.view.attempt.seb !== seb || !isOpen(current.view.attempt) || unavailable.current || finishing.current) return;
    if (remainingTime(current.view.attempt, exam.config, at) === 0) {
      void finish(current, at, { tipo: action.tipo === 'ricarica' ? 'ricarica' : 'scadenza' });
      return;
    }
    const result = saveExamAction(storage, exam, current.archive, current.index, current.view, action, at, exercises);
    if (!result) {
      fail('Il browser non ha salvato l’ultima modifica. Ricarica la pagina per aprire il tentativo salvato.');
      return;
    }
    if (result.view !== current.view) publish({ ...result, index: current.index });
  }

  function signal(segnale: ExitSignal) {
    const attempt = active.current?.view.attempt;
    if (!attempt || initializing.current) return;
    const wait = settleUntil.current - Date.now();
    if (wait > 0) {
      // Durante l’assestamento conta solo lo stato alla fine dell’intervallo.
      if (settleCheck.current === undefined) {
        settleCheck.current = window.setTimeout(() => {
          settleCheck.current = undefined;
          if (!seb && !hasFullscreen()) signal('schermo-intero');
          else if (document.hidden) signal('scheda');
          else if (!document.hasFocus()) signal('fuoco');
        }, wait + 50);
      }
      return;
    }
    dispatch({ tipo: 'uscita', segnale, esercizio: attempt.esercizioCorrente ?? attempt.esercizi[0] });
  }

  const onSignal = useEffectEvent(signal);
  const pulse = useEffectEvent((heartbeat: boolean) => {
    const at = Date.now();
    const current = active.current;
    if (!current || !isOpen(current.view.attempt)) return;
    setNow(at);
    if (heartbeat || remainingTime(current.view.attempt, exam.config, at) === 0) dispatch({ tipo: 'segno' }, at);
  });
  const onResume = useEffectEvent(() => {
    if (desktop && !resumed.current && active.current && isOpen(active.current.view.attempt)) {
      resumed.current = true;
      dispatch({ tipo: seb ? 'segno' : 'ricarica' });
    }
  });
  const onStorage = useEffectEvent((event: StorageEvent) => {
    if (event.storageArea !== storage || (event.key !== null && event.key !== `sql-academy:verifica:${exam.impronta}`)) return;
    fail('La prova è stata modificata in un’altra scheda. Ricarica la pagina per aprire il tentativo salvato.');
  });

  useEffect(() => {
    live.current = true;
    const fullscreen = () => { if (!hasFullscreen()) onSignal('schermo-intero'); };
    const visibility = () => {
      if (document.hidden) onSignal('scheda');
      else pulse(false);
    };
    const blur = () => onSignal('fuoco');
    const focus = () => pulse(false);
    const pagehide = () => pulse(true);
    document.addEventListener('fullscreenchange', fullscreen);
    document.addEventListener('visibilitychange', visibility);
    window.addEventListener('blur', blur);
    window.addEventListener('focus', focus);
    window.addEventListener('pagehide', pagehide);
    window.addEventListener('storage', onStorage);
    const timer = window.setInterval(() => pulse(false), 1000);
    const heartbeat = window.setInterval(() => pulse(true), 10_000);
    return () => {
      live.current = false;
      document.removeEventListener('fullscreenchange', fullscreen);
      document.removeEventListener('visibilitychange', visibility);
      window.removeEventListener('blur', blur);
      window.removeEventListener('focus', focus);
      window.removeEventListener('pagehide', pagehide);
      window.removeEventListener('storage', onStorage);
      window.clearInterval(timer);
      window.clearInterval(heartbeat);
      window.clearTimeout(settleCheck.current);
      if (ownsFullscreen.current && hasFullscreen()) void document.exitFullscreen().catch(() => {});
    };
  }, []);

  useEffect(() => { onResume(); }, [desktop]);
  useEffect(() => {
    if ((blocked || !desktop) && ownsFullscreen.current && hasFullscreen()) {
      void document.exitFullscreen().catch(() => {});
    }
  }, [blocked, desktop]);

  async function enter(start?: { name: string } | { unlock: true }) {
    if (!desktop || requesting.current || unavailable.current || finishing.current) return;
    const previous = active.current;
    if (start && 'unlock' in start && (previous?.view.attempt.stato !== 'chiusa' || previous.view.attempt.seb !== seb)) return;
    requesting.current = true;
    initializing.current = !!start;
    setBusy(true);
    setError('');
    try {
      if (!seb && !hasFullscreen()) {
        await document.documentElement.requestFullscreen();
        ownsFullscreen.current = true;
        settleUntil.current = Date.now() + SETTLE_MS;
      }
      if (!live.current || unavailable.current) {
        if (ownsFullscreen.current && hasFullscreen()) await document.exitFullscreen().catch(() => {});
        return;
      }
      if (!readyToWork(seb)) {
        setError('Torna nella finestra della prova e premi di nuovo il pulsante.');
        if (start && ownsFullscreen.current && hasFullscreen()) await document.exitFullscreen().catch(() => {});
        return;
      }
      const at = Date.now();
      setNow(at);
      if (start && 'name' in start) {
        const seed = exam.config.mode === 'e' ? crypto.getRandomValues(new Uint32Array(1))[0] : null;
        const attempt = beginExamAttempt(storage, exam, previous?.archive ?? archive, exercises,
          { name: start.name, seb, seed, userAgent: (exam.mondo ? navigator.userAgent.slice(0, 2000) : navigator.userAgent) }, at);
        if (!attempt) {
          fail('Il browser non ha salvato il tentativo. Ricarica la pagina per riprovare.');
          if (ownsFullscreen.current && hasFullscreen()) await document.exitFullscreen().catch(() => {});
          return;
        }
        setNewAttempt(false);
        publish(attempt);
      } else if (start && previous) {
        const result = saveExamAction(storage, exam, previous.archive, previous.index, previous.view, { tipo: 'sblocco' }, at, exercises);
        if (!result) {
          fail('Il browser non ha salvato lo sblocco. Ricarica la pagina per riprovare.');
          return;
        }
        publish({ ...result, index: previous.index });
      } else {
        dispatch({ tipo: 'rientro' }, at);
      }
    } catch {
      if (live.current) setError(seb ? 'Impossibile aprire la prova. Premi di nuovo il pulsante per riprovare.'
        : 'Il browser non ha aperto lo schermo intero. Premi di nuovo il pulsante per riprovare.');
    } finally {
      initializing.current = false;
      requesting.current = false;
      if (live.current) setBusy(false);
    }
  }

  function submit() {
    const current = active.current;
    if (!current || !isOpen(current.view.attempt) || isCovered(current.view)) return;
    void finish(current, Date.now(), { tipo: 'consegna' });
  }

  async function download(index: number) {
    const current = active.current;
    const attempt = current?.archive.attempts[index];
    if (!current || !attempt || isOpen(attempt) || unavailable.current || requesting.current) return;
    setError('');
    try {
      const result = saveExamAction(storage, exam, current.archive, index, { attempt, copertaDaRicarica: false },
        { tipo: 'scaricamento' }, Date.now(), exercises);
      if (!result) {
        fail('Il browser non ha salvato il registro. Ricarica la pagina per scaricare il file.');
        return;
      }
      publish({ archive: result.archive, index: current.index, view: index === current.index ? result.view : current.view });
      const json = (await examFile(result.view.attempt, exam, exercises, window.location, navigator.userAgent, window.crypto.subtle))!;
      if (!live.current || unavailable.current) return;
      const url = URL.createObjectURL(new Blob([json], { type: 'application/json;charset=utf-8' }));
      const link = document.createElement('a');
      link.href = url;
      link.download = examFileName(exam, attempt);
      setTimeout(() => URL.revokeObjectURL(url), 60_000);
      link.click();
    } catch {
      setError('Il download si è interrotto. Premi di nuovo «Scarica il file della prova».');
    }
  }

  return {
    view, desktop, seb, now, busy, closing, blocked, error, dispatch, enter, submit, download,
    newAttempt, prepareNewAttempt: () => { setError(''); setNewAttempt(true); },
    archive: current?.archive ?? archive, activeIndex: current?.index ?? -1,
    covered: view ? isCovered(view) : false,
  };
}
