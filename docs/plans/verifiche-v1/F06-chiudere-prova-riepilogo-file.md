# F06 — Chiudere la prova: riepilogo, sblocco e file

- **Modello:** Claude Code → Opus · Codex → Sol, effort `medium`. Stati finali, formato del file consegnato al docente e testi per gli studenti. Ripiego: effort `high`.
- **Revisione incrociata:** sì. La fase scrive il file che il docente userà per valutare e chiude il ciclo di vita dei dati della prova.
- **Dipendenze:** F05.
- **Consumo stimato:** medio.
- **Incertezza:** media: il download dei file dentro SEB si verifica solo in F08.
- **Punto di ripresa:** consegna e riepilogo funzionanti, senza sblocco e file.

## 1. Obiettivo e risultato atteso

- **Chiusura:** «Consegna» con conferma, oppure scadenza del tempo. La prova chiusa non si modifica più.
- **Riepilogo:** nome, prova, orari, punteggio alla chiusura, soglia del 6 in punti, esercizi con esito e query, aiuti usati, registro degli eventi con il totale delle uscite e della loro durata.
- **Sblocco:** pulsante con conferma che riprende la prova senza tempo; lo sblocco si registra. Alla nuova consegna il riepilogo mostra il punteggio alla chiusura e quello finale.
- **File:** «Scarica la prova» produce il file definito in `docs/verifiche.md`; lo scaricamento si registra. Il file si può scaricare di nuovo dopo una ricarica e, se F01 lo ha deciso, riaprendo il link.
- Alla chiusura lo schermo intero non è più richiesto e le uscite non si registrano più, salvo dopo uno sblocco.

## 2. Contesto minimo

- `docs/verifiche.md`, sezioni «Stati», «Punteggio», «File della prova»; `docs/design/verifica.md`, schermata 6.
- Motore di F04, componenti di F05.
- `src/sandbox/DatabaseDownload.tsx`: come il sito scarica già un file (anche sotto la Content Security Policy di `scripts/cspPlugin.ts`).

## 3. Perimetro

Dentro: `src/verifica/` (chiusura, riepilogo, sblocco, file) e i test.

Fuori: ricorrezione del docente (F07), QR (F15).

## 4. Attività

1. Consegna e scadenza collegate al motore.
2. Schermata finale secondo la tavola.
3. Sblocco con conferma e secondo punteggio.
4. Costruzione e scaricamento del file, con test sul contenuto e sulla versione.
5. Testi per gli studenti approvati da Marco, secondo le norme di scrittura.
6. Prove end-to-end: consegna, scadenza con una durata breve, sblocco, file scaricato e letto.

## 5. Criteri di accettazione

Dalla radice del repo:

- `npm test`, `npm run lint`, `npm run build` e la suite end-to-end superati.
- Procedura manuale in Chrome con `npm run dev`: prova di un minuto lasciata scadere; riepilogo corretto; ricarica dopo la chiusura con il riepilogo intatto; sblocco, una risposta in più, nuova consegna con due punteggi; file scaricato con tutti i campi, aperto in un editor di testo.
- Con la build (`npm run build` e `npm run preview`): nessuna violazione della Content Security Policy nella console durante lo scaricamento.

## 6. Passaggio di consegne

Da compilare a fine fase: esito, verifiche, decisioni nuove, scostamenti dal dettaglio, limiti, lavoro residuo, strumento e modello usati.

## Revisione

Da compilare dalla sessione di revisione incrociata.
