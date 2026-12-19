/** La pagina corrente e la sua provenienza nella navigazione della scheda. */
import { useEffect, useState, useSyncExternalStore } from 'react';
import { WORLD_EXAM_PAGE } from '../verifica/mondo/examLink.ts';
import { canonicalHash, parseRoute, type Route } from './route.ts';

let allowNavigation: ((next: Route) => boolean) | undefined;

/** Chiede conferma prima che un cambio di hash smonti la pagina corrente. */
export function guardHashRoute(allow: (next: Route) => boolean): () => void {
  allowNavigation = allow;
  return () => { allowNavigation = undefined; };
}

function subscribe(onChange: () => void): () => void {
  const update = (event: HashChangeEvent) => {
    if (event.oldURL && allowNavigation && !allowNavigation(parseRoute(getHash()))) {
      // Conserva la destinazione nell’elenco, così Indietro si può riprovare.
      history.pushState(null, '', event.oldURL);
    }
    onChange();
  };
  window.addEventListener('hashchange', update);
  return () => window.removeEventListener('hashchange', update);
}

const getHash = () => window.location.hash;

/** Segue la rotta e ricorda l’indirizzo precedente fino alla prossima ricarica. */
export function useHashRoute(): { route: Route; hash: string; previousHash: string | null } {
  const hash = useSyncExternalStore(subscribe, getHash);
  const canonical = canonicalHash(hash);
  const route = parseRoute(canonical ?? hash);
  const address = route.page === WORLD_EXAM_PAGE ? '#/verifica-docente' : canonical ?? (hash || '#/');
  const [navigation, setNavigation] = useState<{ address: string; previousHash: string | null }>(
    () => ({ address, previousHash: null }),
  );
  const stessaClassifica = route.page === 'classifica' && parseRoute(navigation.address).page === 'classifica';
  const previousHash = navigation.address === address || stessaClassifica
    ? navigation.previousHash : navigation.address === '#/verifica-docente' ? null : navigation.address;
  // Correggere l’hash di questa stessa pagina non conta come una visita.
  if (navigation.address !== address) setNavigation({ address, previousHash });

  useEffect(() => {
    if (canonical) {
      history.replaceState(null, '', canonical);
      window.dispatchEvent(new HashChangeEvent('hashchange'));
    }
  }, [canonical]);

  return { route, hash, previousHash };
}
