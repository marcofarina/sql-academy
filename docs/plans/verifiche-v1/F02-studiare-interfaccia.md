# F02 — Studiare l’interfaccia della verifica

- **Modello:** solo Claude Code → Opus, effort `medium`. L’Artifact «Design» esiste solo su Claude. Se la fase si apre su Codex, si ferma.
- **Revisione incrociata:** no.
- **Dipendenze:** F01 (stati della prova e contenuto del riepilogo).
- **Consumo stimato:** medio. Una tavola per schermata, uno o due giri di approvazione, come le tavole di barra e notifica (F02 di `portale-v2`).
- **Incertezza:** media. Le tavole possono richiedere più giri.
- **Punto di ripresa:** l’Artifact con le tavole già approvate; la specifica si scrive solo dopo l’approvazione di tutte.

## 1. Obiettivo e risultato atteso

Tavole approvate da Marco nell’Artifact «Design» e specifica `docs/design/verifica.md` per tutte le schermate della modalità, nella veste neutra, schema chiaro e scuro, a 1280 px:

1. pagina del docente: preparazione della prova (fissa o con estrazione, durata, aiuti, correzione, soglia), link pronto da copiare, file `.seb` da scaricare;
2. istruzioni per lo studente e campo del nome, con il pulsante che avvia lo schermo intero;
3. prova in corso: esercizio, editor, risultato, navigazione fra gli esercizi, tempo residuo, contatore delle uscite, accesso a traccia, ER e modello logico;
4. prova coperta dopo un’uscita;
5. avviso «serve un computer» su schermi stretti;
6. schermata finale: punteggio alla chiusura e finale, soglia del 6, esercizi, aiuti, registro degli eventi, «Scarica la prova», pulsante di sblocco con la sua conferma;
7. pagina del docente: ricorrezione, con la tabella della classe e l’esportazione CSV.

## 2. Contesto minimo

- `docs/verifiche.md` (F01).
- `docs/design/neutra.md`, compresa la sezione «Schema scuro»; `docs/design/barra-notifica.md` e `docs/design/zaino-classifica.md` come esempi di specifica di schermate comuni.
- `src/consegna/DocentePage.tsx` e `src/training/SessionView.tsx`, `ExerciseWorkspace.tsx`: ciò che esiste e va riusato.
- Palette e controllo dei contrasti: `docs/design/contrasto.mjs`.

## 3. Perimetro

Dentro: l’Artifact, `docs/design/verifica.md`, la palette in `contrasto.mjs` se servono colori nuovi.

Fuori: codice del portale; icone nuove (solo nomi proposti e segnaposto, si disegnano in F05).

## 4. Attività

1. Disegna le tavole con l’Artifact di tipo «Design» (guide con intent "design"), riusando componenti e colori della veste neutra. Durante la prova la barra comune e il piè di pagina non servono: proponi che cosa resta.
2. Mostra le tavole a Marco e correggi finché non le approva.
3. Scrivi `docs/design/verifica.md`: misure, colori, stati, testi provvisori, icone (esistenti o nuove proposte), comportamento a schermo intero e nello schema scuro.
4. Controlla i contrasti dei colori nuovi con `node docs/design/contrasto.mjs`.

## 5. Criteri di accettazione

- Le sette schermate sono approvate da Marco (data nel passaggio di consegne).
- `docs/design/verifica.md` esiste e le descrive tutte.
- `node docs/design/contrasto.mjs` non segnala contrasti insufficienti.

## 6. Passaggio di consegne

Da compilare a fine fase: esito, verifiche, decisioni nuove, scostamenti dal dettaglio, icone nuove proposte, limiti, lavoro residuo, strumento e modello usati.
