# Piano «verifiche-v1»

Modalità verifica di SQL Academy: il docente prepara con un link una prova svolta a schermo intero, con le uscite registrate e la correzione automatica; supporto a Safe Exam Browser; un mondo nuovo, una piattaforma di musica in streaming inventata, riservato alle verifiche.

## Indice

| ID | Stato | Prompt | Successiva | Fase | Dipendenze | Claude | Codex | Effort | Consumo stimato | Completata il | Dettaglio |
| --- | :-: | :-: | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| F01 | ⬜ | [▶](#prompt-f01) | [F02](#prompt-f02) | Specificare regole e formati della verifica | — | Opus | Sol | `medium` | medio | | [F01](F01-specificare-regole-formati.md) |
| F02 | ⬜ | [▶](#prompt-f02) | [F03](#prompt-f03) | Studiare l’interfaccia della verifica | F01 | Opus | — | `medium` | medio | | [F02](F02-studiare-interfaccia.md) |
| F03 | ⬜ | [▶](#prompt-f03) | [F04](#prompt-f04) | Preparare la verifica nella pagina del docente | F01, F02 | Sonnet | Terra | `medium` | medio | | [F03](F03-preparare-verifica-docente.md) |
| F04 | ⬜ | [▶](#prompt-f04) | revisione di F04, poi [F05](#prompt-f05) | Costruire il motore della prova | F01 | Opus | Sol | `medium` | medio | | [F04](F04-costruire-motore-prova.md) |
| F05 | ⬜ | [▶](#prompt-f05) | [F06](#prompt-f06) | Svolgere la prova a schermo intero | F02, F03, F04 | Opus | Sol | `medium` | alto | | [F05](F05-svolgere-prova-schermo-intero.md) |
| F06 | ⬜ | [▶](#prompt-f06) | revisione di F06, poi [F07](#prompt-f07) | Chiudere la prova: riepilogo, sblocco e file | F05 | Opus | Sol | `medium` | medio | | [F06](F06-chiudere-prova-riepilogo-file.md) |
| F07 | ⬜ | [▶](#prompt-f07) | revisione di F07, poi [F08](#prompt-f08) | Ricorreggere le prove nella pagina del docente | F06 | Sonnet | Terra | `medium` | medio | | [F07](F07-ricorreggere-prove-docente.md) |
| F08 | ⬜ | [▶](#prompt-f08) | [F09](#prompt-f09) | Supportare Safe Exam Browser | F06 | Opus | Sol | `medium` | medio | | [F08](F08-supportare-safe-exam-browser.md) |
| F09 | ⬜ | [▶](#prompt-f09) | [F10](#prompt-f10) | Scrivere guide e istruzioni, aggiornare l’informativa | F07, F08 | Opus | Sol | `medium` | medio | | [F09](F09-scrivere-guide-informativa.md) |
| F10 | ⬜ | [▶](#prompt-f10) | revisione di F10, poi [F11](#prompt-f11) | Introdurre i mondi riservati alle verifiche | F05 | Opus | Sol | `medium` | medio | | [F10](F10-introdurre-mondi-riservati.md) |
| F11 | ⬜ | [▶](#prompt-f11) | [F12](#prompt-f12) | Musica in streaming: dominio, database e traccia | F01 | Opus | Sol | `medium` | medio-alto | | [F11](mondo-musica.md) |
| F12 | ⬜ | [▶](#prompt-f12) | [F13](#prompt-f13) | Musica in streaming: esercizi su una tabella e join | F11 | Opus | Sol | `medium` | alto | | [F12](mondo-musica.md) |
| F13 | ⬜ | [▶](#prompt-f13) | [F14](#prompt-f14) | Musica in streaming: esercizi su aggregazioni e sottoquery | F12 | Opus | Sol | `medium` | alto | | [F13](mondo-musica.md) |
| F14 | ⬜ | [▶](#prompt-f14) | [F15](#prompt-f15) | Musica in streaming: uscita dalla bozza e collaudo della verifica | F09, F10, F13 | Sonnet | Terra | `medium` | medio | | [F14](mondo-musica.md) |
| F15 | ⬜ | [▶](#prompt-f15) | — (fine del piano) | QR del riepilogo (facoltativa) | F06 | Sonnet | Terra | `medium` | basso | | [F15](F15-qr-riepilogo.md) |

Legenda: ⬜ `da fare`, 🔄 `in corso`, ⛔ `bloccata`, ✅ `completata`. Nel testo del piano gli stati si nominano con le parole.

Le colonne «Claude» e «Codex» danno la famiglia del modello per ciascuno strumento, senza versione; `—` vuol dire che la fase gira solo sull’altro. L’effort è un’indicazione per Marco, che lo imposta all’apertura: nessuno dei due modelli lo legge. Data di completamento nel formato `YYYY-MM-DD HH:mm`, fuso `Europe/Rome`.

Le stime di consumo sono qualitative: nessuna misura garantisce che una fase rientri in una finestra di cinque ore.

Ordine consigliato: l’ordine degli ID. Il mondo (F11–F13) dipende solo da F01: se Marco lo chiede, avanza in parallelo alle fasi del portale, perché resta in bozza (`draft: true`) fino a F14. F15 è facoltativa: Marco decide se farla dopo F14.

## Prompt di apertura

Tutti i prompt condividono la stessa chiusura. I percorsi sono relativi alla radice del repo. Ogni prompt vale sia per Claude Code sia per Codex, salvo F02, solo Claude.

### Messaggio di chiusura

Regola della skill `piani-multisessione` (Marco, 2026-11-21), ripetuta qui per lo strumento che non ha la skill. L’ultimo messaggio di una sessione di fase contiene, in quest’ordine:

1. una frase che dice chiaramente che la fase è terminata (o perché non lo è) e che indice, dettaglio e `AGENTS.md` sono aggiornati, con esito, verifiche e hash del commit di chiusura;
2. la prossima fase consigliata, con lo strumento e il modello per ciascuno dei due (o «solo Claude»), scelta così: se la fase appena chiusa è segnata per la revisione incrociata, la sua revisione; altrimenti la fase della colonna «Successiva», se non è `completata` e ha tutte le dipendenze `completata`, oppure la prima dell’ordine consigliato che lo è;
3. il prompt di apertura di quella fase in un blocco di codice `text`, copiato da questa sezione così com’è; per una revisione, il prompt della fase con la riga «ID e obiettivo» sostituita da `ID e obiettivo: revisione di F0X, eseguita con <strumento>.` e l’ultimo paragrafo da `Segui «Revisione incrociata» della skill piani-multisessione. Correggi solo i difetti; per le scelte discutibili chiedi a Marco.`, sull’altro strumento con lo stesso livello di modello.

Se la fase è rimasta `in corso` o `bloccata`, il prompt suggerito è quello della stessa fase, per riprenderla. Se il piano è concluso, dillo e non suggerire prompt.

### Prompt F01

```text
Modello: Claude Code → Opus · Codex → Sol
Effort consigliato: medium (lo imposta Marco; il modello non lo verifica)

Controllo iniziale: se sei Claude, verifica di girare su Opus; se sei Codex, su Sol (leggi `model` in ~/.codex/config.toml: è il predefinito, vale salvo una scelta diversa di Marco all’apertura). Ignora il numero di versione. Se il modello non coincide, fermati e dimmelo prima di qualsiasi lavoro; se non puoi saperlo, dichiaralo e procedi.

Piano: docs/plans/verifiche-v1/README.md
Fase: docs/plans/verifiche-v1/F01-specificare-regole-formati.md
ID e obiettivo: F01 — Specificare regole e formati della verifica.

La fase scrive solo documentazione, niente codice. Porta a Marco le domande aperte elencate nel dettaglio prima di chiudere la specifica.

Verifica le istruzioni del repository, le dipendenze della fase e lo stato del lavoro esistente. Esegui solo questa fase. Al termine esegui i criteri di accettazione, aggiorna indice e dettaglio, crea il commit di chiusura e riporta esito, verifiche e hash del commit. Chiudi come indica «Messaggio di chiusura» nell’indice del piano: fase terminata e annotata, prossima fase consigliata e il suo prompt di apertura in un blocco di codice.
```

[↑ Torna all’inizio](#indice)

### Prompt F02

```text
Modello: solo Claude Code → Opus (la fase usa l’Artifact «Design»). Se sei Codex, fermati e dimmelo prima di qualsiasi lavoro.
Effort consigliato: medium (lo imposta Marco; il modello non lo verifica)

Controllo iniziale: verifica di girare su Opus, ignorando il numero di versione. Se non coincide, fermati e dimmelo prima di qualsiasi lavoro; se non puoi saperlo, dichiaralo e procedi.

Piano: docs/plans/verifiche-v1/README.md
Fase: docs/plans/verifiche-v1/F02-studiare-interfaccia.md
ID e obiettivo: F02 — Studiare l’interfaccia della verifica.

Le tavole si disegnano con l’Artifact di tipo «Design» (guide con intent "design"); mostra a Marco le tavole e attendi l’approvazione prima di scrivere la specifica. Nelle tavole usa solo icone RB già nel progetto: per quelle nuove scrivi il nome proposto e lascia un segnaposto.

Verifica le istruzioni del repository, le dipendenze della fase e lo stato del lavoro esistente. Esegui solo questa fase. Al termine esegui i criteri di accettazione, aggiorna indice e dettaglio, crea il commit di chiusura e riporta esito, verifiche e hash del commit. Chiudi come indica «Messaggio di chiusura» nell’indice del piano: fase terminata e annotata, prossima fase consigliata e il suo prompt di apertura in un blocco di codice.
```

[↑ Torna all’inizio](#indice)

### Prompt F03

```text
Modello: Claude Code → Sonnet · Codex → Terra
Effort consigliato: medium (lo imposta Marco; il modello non lo verifica)

Controllo iniziale: se sei Claude, verifica di girare su Sonnet; se sei Codex, su Terra (leggi `model` in ~/.codex/config.toml: è il predefinito, vale salvo una scelta diversa di Marco all’apertura). Ignora il numero di versione. Se il modello non coincide, fermati e dimmelo prima di qualsiasi lavoro; se non puoi saperlo, dichiaralo e procedi.

Piano: docs/plans/verifiche-v1/README.md
Fase: docs/plans/verifiche-v1/F03-preparare-verifica-docente.md
ID e obiettivo: F03 — Preparare la verifica nella pagina del docente.

Le icone nuove si disegnano solo su Claude Code con Opus: se ne serve una che non è nel progetto, lascia un segnaposto e annotalo nel passaggio di consegne.

Verifica le istruzioni del repository, le dipendenze della fase e lo stato del lavoro esistente. Esegui solo questa fase. Al termine esegui i criteri di accettazione, aggiorna indice e dettaglio, crea il commit di chiusura e riporta esito, verifiche e hash del commit. Chiudi come indica «Messaggio di chiusura» nell’indice del piano: fase terminata e annotata, prossima fase consigliata e il suo prompt di apertura in un blocco di codice.
```

[↑ Torna all’inizio](#indice)

### Prompt F04

```text
Modello: Claude Code → Opus · Codex → Sol
Effort consigliato: medium (lo imposta Marco; il modello non lo verifica)

Controllo iniziale: se sei Claude, verifica di girare su Opus; se sei Codex, su Sol (leggi `model` in ~/.codex/config.toml: è il predefinito, vale salvo una scelta diversa di Marco all’apertura). Ignora il numero di versione. Se il modello non coincide, fermati e dimmelo prima di qualsiasi lavoro; se non puoi saperlo, dichiaralo e procedi.

Piano: docs/plans/verifiche-v1/README.md
Fase: docs/plans/verifiche-v1/F04-costruire-motore-prova.md
ID e obiettivo: F04 — Costruire il motore della prova.

La fase tocca dati salvati nel browser: alla chiusura la rivede l’altro strumento.

Verifica le istruzioni del repository, le dipendenze della fase e lo stato del lavoro esistente. Esegui solo questa fase. Al termine esegui i criteri di accettazione, aggiorna indice e dettaglio, crea il commit di chiusura e riporta esito, verifiche e hash del commit. Chiudi come indica «Messaggio di chiusura» nell’indice del piano: fase terminata e annotata, prossima fase consigliata e il suo prompt di apertura in un blocco di codice.
```

[↑ Torna all’inizio](#indice)

### Prompt F05

```text
Modello: Claude Code → Opus · Codex → Sol
Effort consigliato: medium (lo imposta Marco; il modello non lo verifica)

Controllo iniziale: se sei Claude, verifica di girare su Opus; se sei Codex, su Sol (leggi `model` in ~/.codex/config.toml: è il predefinito, vale salvo una scelta diversa di Marco all’apertura). Ignora il numero di versione. Se il modello non coincide, fermati e dimmelo prima di qualsiasi lavoro; se non puoi saperlo, dichiaralo e procedi.

Piano: docs/plans/verifiche-v1/README.md
Fase: docs/plans/verifiche-v1/F05-svolgere-prova-schermo-intero.md
ID e obiettivo: F05 — Svolgere la prova a schermo intero.

Le icone nuove si disegnano solo su Claude Code con Opus, con la skill `icone-rb`: se sei Codex, usa quelle già nel progetto, lascia un segnaposto per le altre e annotalo nel passaggio di consegne. La fase scrive testi per gli studenti: lavora in locale, dove `.claude/norms/` è raggiungibile.

Verifica le istruzioni del repository, le dipendenze della fase e lo stato del lavoro esistente. Esegui solo questa fase. Al termine esegui i criteri di accettazione, aggiorna indice e dettaglio, crea il commit di chiusura e riporta esito, verifiche e hash del commit. Chiudi come indica «Messaggio di chiusura» nell’indice del piano: fase terminata e annotata, prossima fase consigliata e il suo prompt di apertura in un blocco di codice.
```

[↑ Torna all’inizio](#indice)

### Prompt F06

```text
Modello: Claude Code → Opus · Codex → Sol
Effort consigliato: medium (lo imposta Marco; il modello non lo verifica)

Controllo iniziale: se sei Claude, verifica di girare su Opus; se sei Codex, su Sol (leggi `model` in ~/.codex/config.toml: è il predefinito, vale salvo una scelta diversa di Marco all’apertura). Ignora il numero di versione. Se il modello non coincide, fermati e dimmelo prima di qualsiasi lavoro; se non puoi saperlo, dichiaralo e procedi.

Piano: docs/plans/verifiche-v1/README.md
Fase: docs/plans/verifiche-v1/F06-chiudere-prova-riepilogo-file.md
ID e obiettivo: F06 — Chiudere la prova: riepilogo, sblocco e file.

La fase tocca dati salvati nel browser e il file consegnato al docente: alla chiusura la rivede l’altro strumento. Le icone nuove si disegnano solo su Claude Code con Opus: se sei Codex, lascia un segnaposto. La fase scrive testi per gli studenti: lavora in locale, dove `.claude/norms/` è raggiungibile.

Verifica le istruzioni del repository, le dipendenze della fase e lo stato del lavoro esistente. Esegui solo questa fase. Al termine esegui i criteri di accettazione, aggiorna indice e dettaglio, crea il commit di chiusura e riporta esito, verifiche e hash del commit. Chiudi come indica «Messaggio di chiusura» nell’indice del piano: fase terminata e annotata, prossima fase consigliata e il suo prompt di apertura in un blocco di codice.
```

[↑ Torna all’inizio](#indice)

### Prompt F07

```text
Modello: Claude Code → Sonnet · Codex → Terra
Effort consigliato: medium (lo imposta Marco; il modello non lo verifica)

Controllo iniziale: se sei Claude, verifica di girare su Sonnet; se sei Codex, su Terra (leggi `model` in ~/.codex/config.toml: è il predefinito, vale salvo una scelta diversa di Marco all’apertura). Ignora il numero di versione. Se il modello non coincide, fermati e dimmelo prima di qualsiasi lavoro; se non puoi saperlo, dichiaralo e procedi.

Piano: docs/plans/verifiche-v1/README.md
Fase: docs/plans/verifiche-v1/F07-ricorreggere-prove-docente.md
ID e obiettivo: F07 — Ricorreggere le prove nella pagina del docente.

La fase legge file che arrivano dagli studenti, quindi non fidati: alla chiusura la rivede l’altro strumento. Le icone nuove si disegnano solo su Claude Code con Opus: se ne serve una che non è nel progetto, lascia un segnaposto.

Verifica le istruzioni del repository, le dipendenze della fase e lo stato del lavoro esistente. Esegui solo questa fase. Al termine esegui i criteri di accettazione, aggiorna indice e dettaglio, crea il commit di chiusura e riporta esito, verifiche e hash del commit. Chiudi come indica «Messaggio di chiusura» nell’indice del piano: fase terminata e annotata, prossima fase consigliata e il suo prompt di apertura in un blocco di codice.
```

[↑ Torna all’inizio](#indice)

### Prompt F08

```text
Modello: Claude Code → Opus · Codex → Sol
Effort consigliato: medium (lo imposta Marco; il modello non lo verifica)

Controllo iniziale: se sei Claude, verifica di girare su Opus; se sei Codex, su Sol (leggi `model` in ~/.codex/config.toml: è il predefinito, vale salvo una scelta diversa di Marco all’apertura). Ignora il numero di versione. Se il modello non coincide, fermati e dimmelo prima di qualsiasi lavoro; se non puoi saperlo, dichiaralo e procedi.

Piano: docs/plans/verifiche-v1/README.md
Fase: docs/plans/verifiche-v1/F08-supportare-safe-exam-browser.md
ID e obiettivo: F08 — Supportare Safe Exam Browser.

Ogni affermazione su SEB viene dalla documentazione ufficiale, con l’URL annotato nel dettaglio: niente a memoria. Se una prova richiede SEB installato e non puoi eseguirla, dichiaralo e lascia a Marco una procedura precisa.

Verifica le istruzioni del repository, le dipendenze della fase e lo stato del lavoro esistente. Esegui solo questa fase. Al termine esegui i criteri di accettazione, aggiorna indice e dettaglio, crea il commit di chiusura e riporta esito, verifiche e hash del commit. Chiudi come indica «Messaggio di chiusura» nell’indice del piano: fase terminata e annotata, prossima fase consigliata e il suo prompt di apertura in un blocco di codice.
```

[↑ Torna all’inizio](#indice)

### Prompt F09

```text
Modello: Claude Code → Opus · Codex → Sol
Effort consigliato: medium (lo imposta Marco; il modello non lo verifica)

Controllo iniziale: se sei Claude, verifica di girare su Opus; se sei Codex, su Sol (leggi `model` in ~/.codex/config.toml: è il predefinito, vale salvo una scelta diversa di Marco all’apertura). Ignora il numero di versione. Se il modello non coincide, fermati e dimmelo prima di qualsiasi lavoro; se non puoi saperlo, dichiaralo e procedi.

Piano: docs/plans/verifiche-v1/README.md
Fase: docs/plans/verifiche-v1/F09-scrivere-guide-informativa.md
ID e obiettivo: F09 — Scrivere guide e istruzioni, aggiornare l’informativa.

La fase scrive testi per docenti e studenti: lavora in locale, dove `.claude/norms/` è raggiungibile. Fai approvare a Marco i testi prima di chiudere.

Verifica le istruzioni del repository, le dipendenze della fase e lo stato del lavoro esistente. Esegui solo questa fase. Al termine esegui i criteri di accettazione, aggiorna indice e dettaglio, crea il commit di chiusura e riporta esito, verifiche e hash del commit. Chiudi come indica «Messaggio di chiusura» nell’indice del piano: fase terminata e annotata, prossima fase consigliata e il suo prompt di apertura in un blocco di codice.
```

[↑ Torna all’inizio](#indice)

### Prompt F10

```text
Modello: Claude Code → Opus · Codex → Sol
Effort consigliato: medium (lo imposta Marco; il modello non lo verifica)

Controllo iniziale: se sei Claude, verifica di girare su Opus; se sei Codex, su Sol (leggi `model` in ~/.codex/config.toml: è il predefinito, vale salvo una scelta diversa di Marco all’apertura). Ignora il numero di versione. Se il modello non coincide, fermati e dimmelo prima di qualsiasi lavoro; se non puoi saperlo, dichiaralo e procedi.

Piano: docs/plans/verifiche-v1/README.md
Fase: docs/plans/verifiche-v1/F10-introdurre-mondi-riservati.md
ID e obiettivo: F10 — Introdurre i mondi riservati alle verifiche.

La fase cambia che cosa arriva nel sito pubblicato e nel service worker: niente push e niente pubblicazione; alla chiusura la rivede l’altro strumento.

Verifica le istruzioni del repository, le dipendenze della fase e lo stato del lavoro esistente. Esegui solo questa fase. Al termine esegui i criteri di accettazione, aggiorna indice e dettaglio, crea il commit di chiusura e riporta esito, verifiche e hash del commit. Chiudi come indica «Messaggio di chiusura» nell’indice del piano: fase terminata e annotata, prossima fase consigliata e il suo prompt di apertura in un blocco di codice.
```

[↑ Torna all’inizio](#indice)

### Prompt F11

```text
Modello: Claude Code → Opus · Codex → Sol
Effort consigliato: medium (lo imposta Marco; il modello non lo verifica)

Controllo iniziale: se sei Claude, verifica di girare su Opus; se sei Codex, su Sol (leggi `model` in ~/.codex/config.toml: è il predefinito, vale salvo una scelta diversa di Marco all’apertura). Ignora il numero di versione. Se il modello non coincide, fermati e dimmelo prima di qualsiasi lavoro; se non puoi saperlo, dichiaralo e procedi.

Piano: docs/plans/verifiche-v1/README.md
Ricetta: docs/plans/mondi-v1/ricetta.md, tipo A
Fase: docs/plans/verifiche-v1/mondo-musica.md, sezione «F11»
ID e obiettivo: F11 — Musica in streaming: dominio, database e traccia.

La fase scrive testi per gli studenti: lavora in locale, dove `.claude/norms/` è raggiungibile. Fai approvare a Marco dominio e schema prima di scrivere i dati, e la traccia prima di chiudere.

Verifica le istruzioni del repository, le dipendenze della fase e lo stato del lavoro esistente. Esegui solo questa fase. Al termine esegui i criteri di accettazione, aggiorna indice e dettaglio, crea il commit di chiusura e riporta esito, verifiche e hash del commit. Chiudi come indica «Messaggio di chiusura» nell’indice del piano: fase terminata e annotata, prossima fase consigliata e il suo prompt di apertura in un blocco di codice.
```

[↑ Torna all’inizio](#indice)

### Prompt F12

```text
Modello: Claude Code → Opus · Codex → Sol
Effort consigliato: medium (lo imposta Marco; il modello non lo verifica)

Controllo iniziale: se sei Claude, verifica di girare su Opus; se sei Codex, su Sol (leggi `model` in ~/.codex/config.toml: è il predefinito, vale salvo una scelta diversa di Marco all’apertura). Ignora il numero di versione. Se il modello non coincide, fermati e dimmelo prima di qualsiasi lavoro; se non puoi saperlo, dichiaralo e procedi.

Piano: docs/plans/verifiche-v1/README.md
Ricetta: docs/plans/mondi-v1/ricetta.md, tipo B (B1)
Fase: docs/plans/verifiche-v1/mondo-musica.md, sezione «F12»
ID e obiettivo: F12 — Musica in streaming: esercizi su una tabella e join.

La fase scrive testi per gli studenti: lavora in locale, dove `.claude/norms/` è raggiungibile. Fai approvare a Marco la distribuzione degli esercizi prima di scriverli.

Verifica le istruzioni del repository, le dipendenze della fase e lo stato del lavoro esistente. Esegui solo questa fase. Al termine esegui i criteri di accettazione, aggiorna indice e dettaglio, crea il commit di chiusura e riporta esito, verifiche e hash del commit. Chiudi come indica «Messaggio di chiusura» nell’indice del piano: fase terminata e annotata, prossima fase consigliata e il suo prompt di apertura in un blocco di codice.
```

[↑ Torna all’inizio](#indice)

### Prompt F13

```text
Modello: Claude Code → Opus · Codex → Sol
Effort consigliato: medium (lo imposta Marco; il modello non lo verifica)

Controllo iniziale: se sei Claude, verifica di girare su Opus; se sei Codex, su Sol (leggi `model` in ~/.codex/config.toml: è il predefinito, vale salvo una scelta diversa di Marco all’apertura). Ignora il numero di versione. Se il modello non coincide, fermati e dimmelo prima di qualsiasi lavoro; se non puoi saperlo, dichiaralo e procedi.

Piano: docs/plans/verifiche-v1/README.md
Ricetta: docs/plans/mondi-v1/ricetta.md, tipo B (B2)
Fase: docs/plans/verifiche-v1/mondo-musica.md, sezione «F13»
ID e obiettivo: F13 — Musica in streaming: esercizi su aggregazioni e sottoquery.

La fase scrive testi per gli studenti: lavora in locale, dove `.claude/norms/` è raggiungibile.

Verifica le istruzioni del repository, le dipendenze della fase e lo stato del lavoro esistente. Esegui solo questa fase. Al termine esegui i criteri di accettazione, aggiorna indice e dettaglio, crea il commit di chiusura e riporta esito, verifiche e hash del commit. Chiudi come indica «Messaggio di chiusura» nell’indice del piano: fase terminata e annotata, prossima fase consigliata e il suo prompt di apertura in un blocco di codice.
```

[↑ Torna all’inizio](#indice)

### Prompt F14

```text
Modello: Claude Code → Sonnet · Codex → Terra
Effort consigliato: medium (lo imposta Marco; il modello non lo verifica)

Controllo iniziale: se sei Claude, verifica di girare su Sonnet; se sei Codex, su Terra (leggi `model` in ~/.codex/config.toml: è il predefinito, vale salvo una scelta diversa di Marco all’apertura). Ignora il numero di versione. Se il modello non coincide, fermati e dimmelo prima di qualsiasi lavoro; se non puoi saperlo, dichiaralo e procedi.

Piano: docs/plans/verifiche-v1/README.md
Fase: docs/plans/verifiche-v1/mondo-musica.md, sezione «F14»
ID e obiettivo: F14 — Musica in streaming: uscita dalla bozza e collaudo della verifica.

La fase cambia che cosa arriva nel sito pubblicato: niente push e niente pubblicazione.

Verifica le istruzioni del repository, le dipendenze della fase e lo stato del lavoro esistente. Esegui solo questa fase. Al termine esegui i criteri di accettazione, aggiorna indice e dettaglio, crea il commit di chiusura e riporta esito, verifiche e hash del commit. Chiudi come indica «Messaggio di chiusura» nell’indice del piano: fase terminata e annotata, prossima fase consigliata e il suo prompt di apertura in un blocco di codice.
```

[↑ Torna all’inizio](#indice)

### Prompt F15

```text
Modello: Claude Code → Sonnet · Codex → Terra
Effort consigliato: medium (lo imposta Marco; il modello non lo verifica)

Controllo iniziale: se sei Claude, verifica di girare su Sonnet; se sei Codex, su Terra (leggi `model` in ~/.codex/config.toml: è il predefinito, vale salvo una scelta diversa di Marco all’apertura). Ignora il numero di versione. Se il modello non coincide, fermati e dimmelo prima di qualsiasi lavoro; se non puoi saperlo, dichiaralo e procedi.

Piano: docs/plans/verifiche-v1/README.md
Fase: docs/plans/verifiche-v1/F15-qr-riepilogo.md
ID e obiettivo: F15 — QR del riepilogo (facoltativa).

Prima di cominciare chiedi a Marco se vuole davvero questa fase: è facoltativa. Una libreria nuova per il QR richiede il suo via.

Verifica le istruzioni del repository, le dipendenze della fase e lo stato del lavoro esistente. Esegui solo questa fase. Al termine esegui i criteri di accettazione, aggiorna indice e dettaglio, crea il commit di chiusura e riporta esito, verifiche e hash del commit. Chiudi come indica «Messaggio di chiusura» nell’indice del piano: fase terminata e annotata, prossima fase consigliata e il suo prompt di apertura in un blocco di codice.
```

[↑ Torna all’inizio](#indice)

## Obiettivo

Dare ai docenti uno strumento per verifiche e interrogazioni su SQL, senza server e senza identità registrate. Il docente prepara la prova nella pagina `#/docente` e la distribuisce con un link. Lo studente la svolge a schermo intero; il sito registra ogni uscita e la mostra nel riepilogo. La correzione è automatica. Il docente legge l’esito sullo schermo oppure ricorregge sul proprio computer i file consegnati dagli studenti.

Il piano è finito quando:

- un docente prepara una prova con esercizi fissi o con un’estrazione casuale per studente, e la distribuisce con un link;
- uno studente la svolge a schermo intero su desktop, con le uscite registrate, e alla fine scarica il file della prova;
- il docente ricorregge i file della classe ed esporta un CSV;
- la prova funziona anche dentro Safe Exam Browser, con il file `.seb` generato dalla pagina del docente;
- il mondo della musica in streaming, con circa cento esercizi, è disponibile solo nelle verifiche;
- guida per i docenti, istruzioni per gli studenti e informativa dicono con chiarezza che cosa la modalità non impedisce.

Fuori dal piano: server per le verifiche, identità registrate, codice di sblocco del docente, esercizi scritti dai docenti (escluso da Marco il 2026-12-11), funzionamento su telefoni e tablet, blocco reale fuori da SEB.

## Vincoli

Restano quelli dei piani precedenti ([`portale-v2`](../portale-v2/README.md#vincoli) e [`mondi-v1`](../mondi-v1/README.md#vincoli)): sito statico senza dati personali raccolti (studenti minorenni), solo RB Icons, dialetto SQLite, nessun push e nessuna pubblicazione senza il via di Marco, lavoro su `dev`, nessuna migrazione distruttiva dei progressi.

In più:

- **La prova non tocca addestramento, saldo, progressi, zaino e classifica.** Ha un proprio spazio nel browser, cancellato sia da «Azzera i progressi» sia da «Esci dallo zaino» (decisione «Dati nel browser» di `portale-v2`).
- **Il nome dello studente** resta nel suo browser e nel file della prova che consegna lui stesso: nessun invio, nessun server.
- **Niente promesse false.** Ogni testo per docenti e studenti dice che le uscite si registrano, non che si impediscono. Il blocco reale esiste solo dentro SEB.
- **Il formato del link e del file è versionato** come quello della consegna (`src/consegna/consegna.ts`): una volta pubblicato, la versione 1 si legge per sempre.
- Le funzioni di verifica del browser (schermo intero, fuoco, visibilità) non si possono provare tutte in modo automatico: dove non bastano i test, il dettaglio dà una procedura manuale in Chrome.

## Autonomia concordata

**Ampia** (Marco, 2026-12-11): ogni fase decide da sola entro gli obiettivi e le decisioni di questo piano, e registra nel passaggio di consegne le scelte significative. Restano da chiedere a Marco: le domande aperte elencate in F01, i testi per studenti e docenti (F05, F06, F09), le tavole dell’interfaccia (F02), dominio, schema, traccia e distribuzione degli esercizi del mondo (F11, F12). Si chiede sempre prima di cambiare requisiti o ampliare il perimetro.

## Strategia dei modelli

Ogni fase gira su Claude Code o su Codex, a scelta di Marco. Regole generali nella skill `piani-multisessione`: Fable ↔ Astra, Opus ↔ Sol, Sonnet ↔ Terra, Haiku ↔ Luna. Modelli senza versione; l’effort è solo un’indicazione per Marco.

- **Fable escluso** su Claude; budget ampio su entrambi gli strumenti (Marco, 2026-12-11). Nessuna fase richiede il livello più alto.
- **Opus o Sol, `medium`**, dove si decide la forma o serve giudizio: specifica (F01), motore con macchina a stati e salvataggio (F04), interazione con le API del browser (F05, F06), ricerca e integrazione di SEB (F08), testi per docenti e studenti (F09), build e service worker (F10), mondo (F11–F13).
- **Solo Claude, Opus `medium`**, per F02: l’Artifact «Design» esiste solo su Claude.
- **Sonnet o Terra, `medium`**, dove la forma è già decisa: configurazione nella pagina del docente (F03), ricorrezione (F07), uscita dalla bozza e collaudo (F14), QR (F15).
- **Icone nuove solo su Claude Opus** (Marco, 2026-11-21): una fase su Codex o su Sonnet lascia un segnaposto e lo annota; la prima sessione Claude Opus successiva lo disegna con la skill `icone-rb`.
- **Subagent**: le ricerche su SEB (F08) e la lettura di pagine lunghe vanno al livello più economico (Haiku, Luna), con la richiesta di riportare testo e URL; il giudizio resta al modello principale.
- **Revisione incrociata**: F04 e F06 (dati della prova nel browser e nel file), F07 (file non fidati), F10 (che cosa arriva nel sito pubblicato e nel service worker).
- Se una fase non riesce: prima rendi verificabile il lavoro (test, `npm run check:themes`, suite end-to-end), poi alza l’effort a `high`, poi dividi la fase.

## Decisioni condivise

Le decisioni dei piani precedenti restano valide. Qui le nuove, prese con Marco il 2026-12-11.

| Decisione | Scelta | Motivo |
| --- | --- | --- |
| Server | Nessuno: link, browser e file | Marco preferisce spiegare bene i limiti ai docenti piuttosto che costruire un sistema blindato |
| Identità | Nessuna registrata. Lo studente scrive nome e cognome all’inizio; restano nel browser e nel file | Il docente deve sapere di chi è un file; nessun dato personale raccolto dal sito |
| Composizione della prova | Esercizi fissi, uguali per tutti e nell’ordine scelto; oppure estrazione casuale per studente, con quanti esercizi per difficoltà, capitoli e parole chiave scelti dal docente. Gli esercizi estratti restano scritti nel file | Massima flessibilità per il docente, nei limiti del sito |
| Schermo intero | Richiesto all’avvio. Uscita dallo schermo intero, perdita del fuoco, scheda nascosta e ricarica si registrano con l’ora e la durata; la prova si copre finché lo studente non torna a schermo intero con un clic; contatore delle uscite sempre visibile | Il browser non permette di impedire l’uscita: la si rende visibile |
| Codice del docente | Nessuno | Registro degli eventi e SEB ne tolgono l’utilità |
| Istruzioni iniziali | Prima di cominciare, lo studente legge che le uscite si registrano e compaiono nella pagina finale | Chiesto da Marco |
| Tempo | Conto alla rovescia facoltativo, scelto dal docente. Alla scadenza la prova si chiude e non si modifica più | Chiesto da Marco |
| Sblocco | Nella schermata finale un pulsante permette di riprendere senza tempo; lo sblocco si registra. Il riepilogo mostra il punteggio alla chiusura e quello finale | Chiesto da Marco: il docente decide che cosa farne |
| Aiuti | Il docente sceglie: nessuno, solo il primo suggerimento, tutti i suggerimenti. Niente soluzione. Gli aiuti usati compaiono nel riepilogo, senza costo in punti | Chiesto da Marco |
| Consultazione | Traccia, schema ER e modello logico sì; sandbox, catalogo e addestramento no | Chiesto da Marco |
| Correzione | Il docente sceglie: esito subito dopo ogni verifica, oppure solo alla fine | Chiesto da Marco |
| Punteggio | Premi per difficoltà dell’addestramento (10, 20, 30); il riepilogo dà il totale e quanti punti valgono 6/10, con la soglia scelta dal docente. Nessun voto calcolato | Il voto lo decide il docente |
| Consegna dell’esito | Riepilogo sullo schermo; file della prova da scaricare, che il docente carica in `#/docente` per ricorreggerlo (si rieseguono le query, il punteggio del file non conta) ed esportare un CSV della classe. QR del riepilogo facoltativo (F15) | Il file si consegna anche su Classroom; la ricorrezione rende inutile modificare il punteggio |
| Safe Exam Browser | Supportato: la pagina del docente genera il file `.seb` della prova; il portale riconosce SEB e non chiede lo schermo intero | Blocco reale gratuito per le scuole che possono installarlo |
| Dispositivi | Solo desktop: su schermi stretti o solo touch la prova non parte e lo dice | Lo schermo intero e l’editor non reggono sui telefoni |
| Mondi delle verifiche | Tutti i mondi sono usabili nelle verifiche; in più un mondo riservato, che compare solo nelle verifiche e nella pagina del docente | Un database mai visto misura la comprensione, non la memoria |
| Mondo riservato | Piattaforma di musica in streaming inventata, senza marchi reali; veste neutra; livello intermedio; circa cento esercizi | Dominio noto a quasi tutti gli studenti; senza veste propria costa quattro fasi invece di sei |
| Esercizi del mondo riservato | Nel repository pubblico come gli altri | Rischio calcolato, accettato da Marco: con l’estrazione casuale conoscere gli esercizi serve a poco; la guida lo dice |
| Esercizi scritti dai docenti | Esclusi | Scelta di Marco |
| Nome del piano | `verifiche-v1` | — |

## Aggiornamenti di stato

| Data | Nota |
| --- | --- |
| 2026-12-11 | Piano scritto con Marco (Claude Code, Opus) dopo un’intervista sulla fattibilità: niente blocco reale dello schermo intero fuori da SEB, uscite registrate, niente server. Quindici fasi, F15 facoltativa. Nessuna fase avviata. |
