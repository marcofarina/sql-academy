/** Collega gli eventi del browser al tentativo salvato e controlla la scadenza. */
import { useEffect, useEffectEvent, useRef, useState, useSyncExternalStore } from 'react';
import { isCovered, isOpen, remainingTime, type AttemptView, type ExitSignal } from './attempt.ts';
import { sqlGrader } from './grading.ts';
import type { Exam } from './selection.ts';
import { applyExamAction, beginExamAttempt, currentAttemptIndex, saveExamAction, type ExamArchive } from './storage.ts';
import type { Exercise } from '../themes/contract.ts';
import { engine } from '../sql/browser.ts';
import type { DatabaseSource } from '../sql/engine.ts';

type LocalAction = Parameters<typeof saveExamAction>[5];
type Active = { archive: ExamArchive; index: number; view: AttemptView };
const POINTER = '(any-pointer: fine)';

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
    window.matchMedia(POINTER).matches && document.fullscreenEnabled;
}

function hasFullscreen() {
  return document.fullscreenElement === document.documentElement;
}

function readyToWork() {
  return hasFullscreen() && !document.hidden && document.hasFocus();
}

/** Espone lo stato corrente e le azioni della prova, con un solo ascoltatore per segnale. */
export function useExam(exam: Exam, exercises: readonly Exercise[], source: DatabaseSource, storage: Storage | null, archive: ExamArchive) {
  const desktop = useSyncExternalStore(subscribeDesktop, supportsExam);
  const index = currentAttemptIndex(archive);
  const saved = archive.attempts[index];
  const [view, setView] = useState<AttemptView | undefined>(() => saved && {
    attempt: saved, copertaDaRicarica: isOpen(saved),
  });
  const active = useRef<Active | undefined>(saved ? {
    archive, index, view: { attempt: saved, copertaDaRicarica: isOpen(saved) },
  } : undefined);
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

  function publish(next: Active) {
    active.current = next;
    setView(next.view);
  }

  function fail(message: string) {
    unavailable.current = true;
    setError(message);
    setBlocked(true);
  }

  async function expire(current: Active, at: number, afterReload = false) {
    if (finishing.current || unavailable.current) return;
    finishing.current = true;
    setClosing(true);
    try {
      const result = await applyExamAction(storage, exam, current.archive, current.index, current.view,
        { tipo: afterReload ? 'ricarica' : 'scadenza' }, at, exercises, sqlGrader(engine, source));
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
    if (!desktop || !current || !isOpen(current.view.attempt) || unavailable.current || finishing.current) return;
    if (remainingTime(current.view.attempt, exam.config, at) === 0) {
      void expire(current, at, action.tipo === 'ricarica');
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
      dispatch({ tipo: 'ricarica' });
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
      if (ownsFullscreen.current && hasFullscreen()) void document.exitFullscreen().catch(() => {});
    };
  }, []);

  useEffect(() => { onResume(); }, [desktop]);
  useEffect(() => {
    if ((blocked || !desktop) && ownsFullscreen.current && hasFullscreen()) {
      void document.exitFullscreen().catch(() => {});
    }
  }, [blocked, desktop]);

  async function enter(start?: { name: string }) {
    if (!desktop || requesting.current || unavailable.current || finishing.current) return;
    requesting.current = true;
    initializing.current = !!start;
    setBusy(true);
    setError('');
    try {
      if (!hasFullscreen()) {
        await document.documentElement.requestFullscreen();
        ownsFullscreen.current = true;
      }
      if (!live.current) {
        if (ownsFullscreen.current && hasFullscreen()) await document.exitFullscreen().catch(() => {});
        return;
      }
      if (!readyToWork()) {
        setError('Torna nella finestra della prova e premi di nuovo il pulsante.');
        return;
      }
      const at = Date.now();
      setNow(at);
      if (start) {
        const seed = exam.config.mode === 'e' ? crypto.getRandomValues(new Uint32Array(1))[0] : null;
        const attempt = beginExamAttempt(storage, exam, archive, exercises, { name: start.name, seb: false, seed }, at);
        if (!attempt) {
          fail('Il browser non ha salvato il tentativo. Ricarica la pagina per riprovare.');
          if (hasFullscreen()) await document.exitFullscreen().catch(() => {});
          return;
        }
        publish(attempt);
      } else {
        dispatch({ tipo: 'rientro' }, at);
      }
    } catch {
      if (live.current) setError('Il browser non ha aperto lo schermo intero. Premi di nuovo il pulsante per riprovare.');
    } finally {
      initializing.current = false;
      requesting.current = false;
      if (live.current) setBusy(false);
    }
  }

  return { view, desktop, now, busy, closing, blocked, error, dispatch, enter, covered: view ? isCovered(view) : false };
}
