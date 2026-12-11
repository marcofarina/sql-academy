# F07 — Ricorreggere le prove nella pagina del docente

- **Modello:** Claude Code → Sonnet · Codex → Terra, effort `medium`. Formato del file e interfaccia sono decisi; la verifica delle risposte esiste già. Ripiego: Opus o Sol.
- **Revisione incrociata:** sì. La fase legge file non fidati, scritti o modificati dagli studenti.
- **Dipendenze:** F06.
- **Consumo stimato:** medio.
- **Incertezza:** bassa.
- **Punto di ripresa:** lettura e validazione dei file con i test, anche senza la tabella.

## 1. Obiettivo e risultato atteso

Nella pagina `#/docente` una sezione «Correggi le prove»:

- il docente trascina o sceglie più file della prova;
- la pagina li valida (versione, forma, dimensione massima, esercizi esistenti nel tema) e scarta con un messaggio chiaro quelli non validi;
- per ogni file riesegue le query finali sul database del tema con `verifyAnswer` e ricalcola il punteggio, ignorando quello scritto nel file; se il punteggio scritto è diverso, lo segnala;
- segnala i file di una prova diversa da quella attesa (identificativo diverso) e i doppioni;
- mostra la tabella della classe: nome, punteggio alla chiusura, punteggio finale, soglia, uscite e durata, sblocco, aiuti, orari di inizio e fine; con il dettaglio di ogni studente;
- esporta un CSV della tabella, leggibile da Excel e Fogli Google in italiano.

Nessun file lascia il computer del docente.

## 2. Contesto minimo

- `docs/verifiche.md`, sezione «File della prova»; `docs/design/verifica.md`, schermata 7.
- `src/exercises/verify.ts` e il motore SQL in un worker con watchdog (`src/sql/`): una query lenta o ostile in un file non deve bloccare la pagina.
- `src/consegna/DocentePage.tsx`.

## 3. Perimetro

Dentro: lettura dei file, ricorrezione, tabella, CSV, test.

Fuori: salvataggio delle correzioni (la pagina non salva nulla), invio ad altri servizi.

## 4. Attività

1. Validazione dei file come dati non fidati: niente `eval`, niente HTML interpretato, limiti di dimensione e di numero di esercizi.
2. Ricorrezione in sequenza, con l’avanzamento visibile.
3. Tabella e dettaglio secondo la tavola.
4. CSV con separatore e codifica adatti a Excel in italiano (decidi e annota), con le celle che cominciano con `=`, `+`, `-`, `@` neutralizzate contro l’iniezione di formule.
5. Test: file valido, malformato, di un’altra versione, di un’altra prova, con punteggio falsificato, con una query che supera il watchdog, CSV con nomi che contengono virgolette, punti e virgola e formule.

## 5. Criteri di accettazione

Dalla radice del repo:

- `npm test`, `npm run lint`, `npm run build` superati.
- Procedura manuale in Chrome: tre file prodotti con F06 (uno modificato a mano nel punteggio, uno nel nome con `=1+1`), caricati insieme; tabella corretta, punteggio falsificato segnalato, CSV aperto in un foglio di calcolo senza formule eseguite.

## 6. Passaggio di consegne

Da compilare a fine fase: esito, verifiche, decisioni nuove, scostamenti dal dettaglio, limiti, lavoro residuo, strumento e modello usati.

## Revisione

Da compilare dalla sessione di revisione incrociata.
