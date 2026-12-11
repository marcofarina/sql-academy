# F05 — Svolgere la prova a schermo intero

- **Modello:** Claude Code → Opus · Codex → Sol, effort `medium`. API del browser con comportamenti diversi fra Chrome, Firefox, Safari ed Edge, e molti testi per gli studenti. Ripiego: effort `high`, oppure dividere la fase fra istruzioni e prova in corso.
- **Revisione incrociata:** no. Il ciclo di vita dei dati è in F04 e F06, già rivisti.
- **Dipendenze:** F02, F03, F04.
- **Consumo stimato:** alto. Interfaccia di più schermate, collaudo manuale in più browser.
- **Incertezza:** alta: le API dello schermo intero e del fuoco hanno eccezioni (dialoghi del browser, scorciatoie, monitor multipli).
- **Punto di ripresa:** istruzioni e avvio dello schermo intero funzionanti, con il registro delle uscite; poi la prova in corso.

## 1. Obiettivo e risultato atteso

Lo studente apre il link e:

1. se lo schermo è stretto o solo touch, vede l’avviso e la prova non parte;
2. legge le istruzioni (le uscite si registrano e compaiono nella pagina finale), scrive nome e cognome, preme il pulsante che avvia lo schermo intero e la prova;
3. svolge gli esercizi: editor, risultato, verifica secondo la correzione scelta, aiuti permessi, traccia, ER e modello logico consultabili; niente sandbox, catalogo, addestramento, barra delle sezioni;
4. se esce dallo schermo intero, perde il fuoco o nasconde la scheda, la prova si copre, l’evento si registra e il contatore cresce; un clic riporta allo schermo intero;
5. se ricarica la pagina, riprende dallo stesso punto, con la ricarica registrata;
6. vede il tempo residuo, se il docente l’ha impostato.

La chiusura (scadenza, consegna, riepilogo, sblocco, file) è di F06: qui basta che la scadenza porti allo stato «chiusa».

## 2. Contesto minimo

- `docs/verifiche.md` e `docs/design/verifica.md`, schermate 2–5.
- Motore di F04 in `src/verifica/`; link e rotta di F03.
- `src/training/ExerciseWorkspace.tsx`, `SessionView.tsx`: editor, verifica e aiuti da riusare. Gli aiuti nella prova non costano punti e non toccano i progressi: separa il comportamento senza duplicare il componente, se possibile.
- `src/er/ErSection.tsx`, `src/logical/LogicalSection.tsx`, `src/trace/TraceSection.tsx`.

## 3. Perimetro

Dentro: `src/verifica/` (componenti), eventuali adattamenti dei componenti di addestramento che non ne cambiano il comportamento, icone nuove proposte in F02.

Fuori: schermata finale e file (F06), SEB (F08), testi definitivi delle guide (F09).

## 4. Attività

1. Collega la rotta al motore: istruzioni, nome, avvio.
2. Gestisci schermo intero, `fullscreenchange`, `visibilitychange`, `blur` e `focus` in un unico punto, che traduce gli eventi del browser in eventi del motore senza doppioni.
3. Prova in corso secondo la tavola, con il contatore delle uscite sempre visibile.
4. Copertura dopo un’uscita, con il ritorno allo schermo intero.
5. Avviso per schermi stretti o solo touch, con il criterio di F01.
6. Icone nuove: su Claude Opus con la skill `icone-rb`, approvate da Marco; altrimenti segnaposto annotati.
7. Testi per gli studenti, scritti secondo `.claude/norms/scrittura-didattica.md` e rivisti con `scrittura-umana.md`; approvati da Marco.
8. Prove end-to-end per avvio, risposta, ripresa dopo ricarica; la suite esistente è quella di F18 di `portale-v2`.

## 5. Criteri di accettazione

Dalla radice del repo:

- `npm test`, `npm run lint`, `npm run build`, `npm run check:themes` e la suite end-to-end superati.
- Procedura manuale con `npm run dev`, in Chrome e in Firefox su macOS a 1280 px, con una prova fissa e una con estrazione:
  - avvio a schermo intero dopo istruzioni e nome;
  - uscita con Esc, con Cmd+Tab e cambiando scheda: ogni volta prova coperta, evento registrato una sola volta, contatore aggiornato;
  - ricarica a metà prova: stessa estrazione, risposte conservate, ricarica registrata;
  - aiuti come configurati; traccia, ER e logico consultabili; sandbox non raggiungibile;
  - finestra stretta a 375 px: avviso e nessun avvio.
- Safari: almeno l’avvio e un’uscita; i limiti trovati vanno nel passaggio di consegne.

## 6. Passaggio di consegne

Da compilare a fine fase: esito, verifiche, decisioni nuove, scostamenti dal dettaglio, comportamenti diversi fra i browser, icone, limiti, lavoro residuo, strumento e modello usati.
