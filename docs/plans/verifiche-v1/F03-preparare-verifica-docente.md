# F03 — Preparare la verifica nella pagina del docente

- **Modello:** Claude Code → Sonnet · Codex → Terra, effort `medium`. Formato del link e interfaccia sono decisi in F01 e F02. Ripiego: Opus o Sol.
- **Revisione incrociata:** no.
- **Dipendenze:** F01, F02.
- **Consumo stimato:** medio. Un modulo puro con i test, una sezione della pagina del docente.
- **Incertezza:** bassa.
- **Punto di ripresa:** il modulo del link con i test verdi, anche senza l’interfaccia.

## 1. Obiettivo e risultato atteso

- Un modulo puro, `src/verifica/link.ts` (nome indicativo), che scrive e legge il codice della prova secondo `docs/verifiche.md`, con i test. Rifiuta codici malformati, di versione sconosciuta o con esercizi assenti dal tema.
- Nella pagina `#/docente` una sezione «Verifica», accanto alla consegna, che costruisce la prova e mostra il link da copiare, come nelle tavole di F02. Il file `.seb` arriva in F08.
- La rotta della prova esiste e, per ora, mostra la configurazione letta dal link: lo svolgimento è di F05.

## 2. Contesto minimo

- `docs/verifiche.md`, sezione «Indirizzo della prova»; `docs/design/verifica.md`, schermata 1.
- `src/consegna/consegna.ts`, `DocentePage.tsx`: stesso schema, da riusare dove possibile senza toccarne il comportamento.
- `src/routing/route.ts` e i suoi test.
- `src/training/session.ts`: filtri per capitolo, difficoltà e parole chiave.

## 3. Perimetro

Dentro: modulo del link, rotta, sezione della pagina del docente, test.

Fuori: svolgimento della prova (F05), SEB (F08), mondi riservati nella scelta del tema (F10: per ora la pagina elenca i mondi visibili, ma il codice di scelta del tema non deve presupporre che siano tutti).

## 4. Attività

1. Scrivi il modulo del link e i test: andata e ritorno, versione, limiti, valori fuori intervallo, esercizi ripetuti, filtri dell’estrazione che non lasciano esercizi a sufficienza (il docente lo deve vedere prima di copiare il link).
2. Aggiungi la rotta della prova a `route.ts`, con i test.
3. Costruisci la sezione «Verifica» della pagina del docente secondo la tavola. Per l’estrazione mostra quanti esercizi sono disponibili per ogni difficoltà con i filtri scelti.
4. Testi provvisori, da rivedere in F09.

## 5. Criteri di accettazione

Dalla radice del repo:

- `npm test`, `npm run lint`, `npm run build`, `npm run check:themes` superati.
- In Chrome a 1280 px, con `npm run dev`: preparare una prova fissa e una con estrazione, copiare i link, aprirli in una scheda nuova e vedere la configurazione letta. Un link modificato a mano mostra un errore comprensibile.

## 6. Passaggio di consegne

Da compilare a fine fase: esito, verifiche, decisioni nuove, scostamenti dal dettaglio, limiti, lavoro residuo, strumento e modello usati.
