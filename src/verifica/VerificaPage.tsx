import { useEffect, useState } from 'react';
import type { Theme } from '../themes/contract.ts';
import { readVerifica } from './link.ts';

export function VerificaPage({ theme, code, title }: { theme: Theme; code: string; title?: string }) {
  const [result, setResult] = useState<ReturnType<typeof readVerifica>>();
  const [failed, setFailed] = useState(false);
  useEffect(() => { let cancelled = false; theme.loadExercises().then(exercises => { if (!cancelled) setResult(readVerifica(code, title, exercises)); }).catch(() => { if (!cancelled) setFailed(true); }); return () => { cancelled = true; }; }, [theme, code, title]);
  return <main className="page"><h1>{result?.ok && result.title ? result.title : 'Verifica'}</h1><p>{theme.manifest.title}</p>{failed ? <p role="alert">Non è stato possibile caricare gli esercizi.</p> : !result ? <p>Caricamento…</p> : !result.ok ? <p role="alert">{result.reason === 'vuota' ? 'Nessuno degli esercizi della verifica è disponibile in questo tema.' : 'Il link della verifica non è valido: chiedi al docente un nuovo link.'}</p> : <><p>Configurazione della verifica. Lo svolgimento sarà disponibile in una fase successiva.</p>{result.missing > 0 && <p role="alert">Esercizi non più disponibili: {result.missing}.</p>}<pre>{JSON.stringify(result.config, null, 2)}</pre></>}</main>;
}
