# F15 — QR del riepilogo (facoltativa)

- **Modello:** Claude Code → Sonnet · Codex → Terra, effort `medium`. Forma decisa; una sola schermata. Ripiego: Opus o Sol.
- **Revisione incrociata:** no.
- **Dipendenze:** F06.
- **Consumo stimato:** basso.
- **Incertezza:** bassa; media se serve una libreria nuova per il QR.
- **Punto di ripresa:** il codice del riepilogo nell’indirizzo, con i test, anche senza il QR.

## 1. Obiettivo e risultato atteso

Nella schermata finale un QR che il docente inquadra con il telefono. Il QR apre una pagina del sito, per esempio `#/docente/esito/<codice>`, che mostra nome, prova, punteggi, soglia, uscite, sblocco e aiuti. Le query non entrano nel QR. La pagina dice che l’esito viene dallo schermo dello studente e non è verificato: per la verifica c’è la ricorrezione dei file (F07).

## 2. Contesto minimo

- Schermata finale (F06); `docs/verifiche.md`.
- Content Security Policy (`scripts/cspPlugin.ts`): il QR si genera nel browser, senza servizi esterni.

## 3. Perimetro

Dentro: codice del riepilogo, pagina dell’esito, QR, test.

Fuori: qualsiasi servizio esterno per generare o leggere il QR.

## 4. Attività

1. Chiedi a Marco se vuole la fase e, se serve una libreria per il QR, quale (piccola, senza dipendenze, licenza compatibile con MIT).
2. Codice del riepilogo versionato, con i test.
3. Pagina dell’esito e QR.

## 5. Criteri di accettazione

Dalla radice del repo:

- `npm test`, `npm run lint`, `npm run build` superati.
- Con la build servita in rete locale: un QR inquadrato con un telefono apre la pagina dell’esito corretta.

## 6. Passaggio di consegne

Da compilare a fine fase: esito, verifiche, decisioni nuove, scostamenti dal dettaglio, limiti, lavoro residuo, strumento e modello usati.
