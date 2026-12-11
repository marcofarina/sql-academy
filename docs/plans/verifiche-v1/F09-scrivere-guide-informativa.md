# F09 — Scrivere guide e istruzioni, aggiornare l’informativa

- **Modello:** Claude Code → Opus · Codex → Sol, effort `medium`. Testi per docenti e studenti che devono dire con precisione che cosa la modalità fa e non fa. Ripiego: effort `high`.
- **Revisione incrociata:** no.
- **Dipendenze:** F07, F08.
- **Consumo stimato:** medio.
- **Incertezza:** bassa.
- **Punto di ripresa:** la guida per i docenti approvata, anche senza l’informativa.

## 1. Obiettivo e risultato atteso

- **Guida per i docenti** nella pagina `#/docente`: come preparare una prova, fissa o con estrazione; che cosa vede lo studente; come raccogliere gli esiti (schermo, file, ricorrezione, CSV); come usare SEB; e una sezione chiara sui limiti: lo studente può uscire dallo schermo intero (si registra), può usare un altro dispositivo, le soluzioni e gli esercizi del mondo riservato sono nel codice pubblico, il file si può modificare prima della consegna (la ricorrezione ignora il punteggio, ma non il resto), cancellare i dati del sito fa ricominciare la prova con un orario diverso. Consigli pratici: raccogliere i file a fine ora, guardare il contatore delle uscite, preferire l’estrazione casuale.
- **Istruzioni per gli studenti** all’inizio della prova, rilette e definitive.
- **Informativa** (`#/informativa`): nome e cognome nella prova, solo nel browser e nel file consegnato dallo studente; nessun invio.
- Testi provvisori di F03–F08 rivisti.

## 2. Contesto minimo

- `docs/verifiche.md`; passaggi di consegne di F05–F08 (limiti trovati nei browser e in SEB).
- `src/classifica/InformativaPage.tsx`, `src/consegna/DocentePage.tsx`.
- `.claude/norms/scrittura-didattica.md`, `scrittura-tecnica.md`, `scrittura-umana.md`.

## 3. Perimetro

Dentro: testi delle pagine del docente, della prova e dell’informativa.

Fuori: cambi di comportamento. Se un testo rivela un comportamento sbagliato, annotalo e chiedi a Marco.

## 4. Attività

1. Scrivi la guida per i docenti e mostrala a Marco.
2. Rivedi le istruzioni per gli studenti e i testi delle schermate della prova.
3. Aggiorna l’informativa.
4. Applica `scrittura-umana.md` a tutto.

## 5. Criteri di accettazione

- Testi approvati da Marco, con la data.
- `npm test`, `npm run lint`, `npm run build` superati dalla radice del repo.
- In Chrome con `npm run dev`: la guida, le istruzioni e l’informativa si leggono a 1280 px nei due schemi.

## 6. Passaggio di consegne

Da compilare a fine fase: esito, verifiche, decisioni nuove, scostamenti dal dettaglio, limiti, lavoro residuo, strumento e modello usati.
