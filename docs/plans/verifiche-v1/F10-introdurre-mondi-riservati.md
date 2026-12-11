# F10 — Introdurre i mondi riservati alle verifiche

- **Modello:** Claude Code → Opus · Codex → Sol, effort `medium`. Tocca il contratto del tema, il build, le statistiche, i dati della classifica e il service worker. Ripiego: effort `high`.
- **Revisione incrociata:** sì. Decide che cosa arriva nel sito pubblicato e nella cache del service worker.
- **Dipendenze:** F05 (la prova deve esistere per provare l’accesso al mondo).
- **Consumo stimato:** medio.
- **Incertezza:** media: l’esclusione dal service worker e il funzionamento senza rete durante la prova sono i punti delicati.
- **Punto di ripresa:** campo del manifest e filtri della pagina iniziale e della classifica, anche senza il service worker.

## 1. Obiettivo e risultato atteso

Un campo nel manifest, per esempio `reserved: true` (nome da decidere in fase), che rende un mondo:

- assente dalla pagina iniziale, dal mazzo, dalla classifica e dai suoi dati (`npm run classifica:dati`), dallo zaino e dai progressi;
- assente dalle sezioni ordinarie: le rotte di sandbox, addestramento e catalogo del mondo portano a una pagina che rimanda alle verifiche;
- presente nella pagina del docente, per preparare una prova e consultare traccia, ER, modello logico ed esercizi;
- presente nella prova, con traccia, ER e modello logico consultabili;
- presente nel build, a differenza di un mondo in bozza, ma escluso dalla cache iniziale del service worker; una volta avviata la prova, tutto ciò che serve è già caricato e la prova continua anche se la rete cade.

`check:themes` controlla il mondo riservato come gli altri. Un mondo può essere insieme `draft` e riservato.

## 2. Contesto minimo

- `src/themes/contract.ts` (`draft`), `src/themes/registry.ts`, `scripts/bozze.ts`, `scripts/themeStatsPlugin.ts`, `scripts/classifica-dati.ts`, `scripts/check-themes.ts`.
- `scripts/offlinePlugin.ts` e `src/offline/service-worker.ts`: elenco dei file in cache.
- `src/pages/HomePage.tsx`, `homeLayout.ts`; `src/classifica/`; `src/zaino/`.
- Pagina del docente (F03) e prova (F05).
- `servizi/classifica/`: il servizio non deve accettare punti di un mondo riservato.

## 3. Perimetro

Dentro: contratto, registro, plugin del build, service worker, pagina iniziale, classifica, pagina del docente, rotte del tema, test; README del repo, sezione «Aggiungere un tema».

Fuori: il mondo della musica (F11–F14). Per provare, usa un mondo di prova creato con `npm run nuovo-tema` e rimosso a fine fase, come in F20 di `portale-v2`.

## 4. Attività

1. Campo del manifest e documentazione nel contratto.
2. Filtri in pagina iniziale, classifica, dati della classifica, statistiche, zaino.
3. Rotte del tema per un mondo riservato.
4. Service worker: escludi i file dei mondi riservati dalla cache iniziale; verifica che la prova carichi tutto all’avvio. Una sola strategia, annotata nel passaggio di consegne.
5. Pagina del docente: i mondi riservati compaiono, segnalati come tali.
6. Test per filtri e plugin.

## 5. Criteri di accettazione

Dalla radice del repo:

- `npm test`, `npm run lint`, `npm run build`, `npm run check:themes`, suite end-to-end superati.
- Con un mondo di prova riservato, nella build (`npm run preview`): nessuna locandina, nessuna voce in classifica, sandbox e addestramento non raggiungibili, prova avviabile dalla pagina del docente.
- In Chrome, nella build: prova avviata, rete disattivata dagli strumenti per sviluppatori, prova completata e file scaricato.
- L’elenco dei file nel service worker non contiene i file del mondo riservato.
- Mondo di prova rimosso.

## 6. Passaggio di consegne

Da compilare a fine fase: esito, verifiche, decisioni nuove, scostamenti dal dettaglio, limiti, lavoro residuo, strumento e modello usati.

## Revisione

Da compilare dalla sessione di revisione incrociata.
