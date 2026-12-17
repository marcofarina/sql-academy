# SQL Academy

Portale di addestramento a SQL per studenti, diviso in **temi**: ogni tema è un universo narrativo (per esempio Star Wars) con un proprio database interrogabile, i propri esercizi e una propria veste grafica. Il portale accompagna il *Manuale dell’Archivista*, il terzo volume di *Python Doesn’t Byte*, ma nasce prima delle lezioni sul linguaggio SQL: le lezioni di interrogazione del volume non sono ancora scritte.

Repo git indipendente dentro il workspace `~/Developer/github/`, ignorato dal repo del workspace. Creato il 2026-11-16, senza remote.

## Stato

| Data | Fatto |
| --- | --- |
| 2026-11-16 | Repo inizializzato con questo file, `CLAUDE.md`, `.gitignore` e il symlink alle norme. Nessuno stack scelto, nessun piano. |
| 2026-11-16 | Decisioni strutturali prese con Marco e piano `portale-v1` scritto in `docs/plans/portale-v1/` (dieci fasi). Branch `dev` creato. Nessun codice. |
| 2026-11-16 | F01 completata: scheletro Vite, contratto del tema (`src/themes/`), motore SQLite in un worker con watchdog (`src/sql/`), tema segnaposto `themes/star-wars/`. Comandi: `npm run dev`, `build`, `test`, `lint`. |
| 2026-11-16 | F02 completata: tipo `Exercise` e file `themes/<id>/esercizi.ts`, verifica delle risposte (`src/exercises/`), `npm run check:themes`. Tre esercizi segnaposto nel tema `star-wars`. |
| 2026-11-17 | F03 completata: routing `#/<tema>/<sezione>`, elenco dei temi, guscio con sei sezioni, sandbox con editor CodeMirror (`src/sandbox/`), icone RB comuni in `src/assets/icons/` con il componente `src/icons/Icon.tsx`. |
| 2026-11-17 | F04 completata: database Star Wars completo (`schema.sql`, `dati.sql`, con `fazioni.leader_id` verso `personaggi`) e 105 esercizi del prototipo (non 121: errore di conteggio nel piano) in `themes/star-wars/esercizi.ts`, tutti verificati su SQLite. Difetti di schema e incongruenze nel dettaglio della fase. |
| 2026-11-17 | F05 completata: addestramento (percorso, esercizio, sessioni), catalogo «Tutte le query», progressi in `localStorage` (`src/training/`, `src/progress/`). Marco vuole un sistema a punti: brainstorming e nuove fasi del piano ancora da fare. |
| 2026-11-17 | Brainstorming sul sistema a punti con Marco: aggiunte al piano F13–F17 (regole dei punti, interfaccia, progressi nello zaino di PDB, servizio e pagina della classifica). Nessun codice. CTF, gradi e traguardi rinviati a un piano successivo. |
| 2026-11-17 | F06 completata: sezione «Modello logico» generata dal database (`src/logical/`), sezione «Schema ER» con il componente del libro (`src/er/`, dipendenza `roughjs`, carattere Excalifont) e `themes/star-wars/er.ts`; `check:themes` controlla la coerenza fra ER e tabelle. |
| 2026-11-17 | F07 completata: analisi del dominio in `themes/star-wars/analisi.md`, approvata da Marco, e sezione «Analisi» (`src/analysis/`); titoli, consegne e suggerimenti dei 105 esercizi riscritti; pianeta Yavin 4 aggiunto ai dati; ex-088 riscritto sui pianeti. |
| 2026-11-18 | F11 completata: tavole della veste nell’Artifact «Design», approvate da Marco; specifiche `docs/design/neutra.md` (locandine sul tavolo) e `docs/design/star-wars.md` (schema chiaro X-wing e scuro Morte Nera); contrasti con `node docs/design/contrasto.mjs`. |
| 2026-11-18 | F08 completata: contratto della veste (manifest con `motto`, `icons`, `schemes`; `stile.css`, `locandina.css`, `icone/`, `fonts/`), veste Star Wars con schemi chiaro e scuro, pagina iniziale a locandine (`src/pages/HomePage.tsx`), numeri della scheda calcolati al build (`virtual:theme-stats`). Tre scostamenti dalla tavola, confermati da Marco, nel dettaglio della fase. |
| 2026-11-18 | F12 completata: specifica `docs/design/lotr.md` con schema chiaro «la mappa della Contea» e scuro «le porte di Moria», approvati da Marco; sei icone tematiche nella libreria (commit `1f16200` del repo `icone`); due lacune del contratto da risolvere in F09. |
| 2026-11-18 | F09 completata: tema `themes/lotr/` con sette tabelle (`partecipazioni` e `tappe` molti a molti), 20 esercizi, veste chiara e scura; correzione del contratto `icons.sections` (commit `eb8a74d`); guida «Aggiungere un tema» nel `README.md`. |
| 2026-11-18 | Feedback di Marco su F09: rifiniture fatte subito (barra di scorrimento stabile, selettore che scorre, chiavi esterne nel pannello delle tabelle, parole chiave solo a esercizio risolto, decorazioni LOTR più grandi); aggiunte al piano F18–F21 (indicatore animato e icona della sessione, sezione «Traccia», modello logico UML, esercizi LOTR a circa cento), che precedono F10. |
| 2026-11-18 | Obiettivo di Marco: circa 150 esercizi distinti per tema. F21 arricchisce i dati di LOTR prima degli esercizi; nuova F22 porta Star Wars da 105 a circa 150. Entrambe precedono F10. |
| 2026-11-18 | F18 completata: indicatore della sezione unico e animato (`src/pages/SectionIndicator.tsx`, aspetto nelle vesti con `.sections-indicator::after`); icona comune `rocket` per la sessione e campo `icons.session` del contratto (`x-wing`, `tie-fighter`, `hobbit-backpack`); poi `icons.reset` per «Azzera i progressi» (`volcano`, `battle-station-damaged`). |
| 2026-11-18 | F19 completata: la sezione «Analisi» diventa «Traccia» (`#/<tema>/traccia`, `themes/<id>/traccia.md`, `src/trace/`, `loadTrace`); la pagina si apre con il titolo del testo; grassetti su entità, cardinalità e dati mancanti nei due testi, approvati da Marco. |
| 2026-11-18 | F20 completata: sezione «Modello logico» come diagramma UML generato dal database (`src/logical/`), posizioni delle tabelle dichiarate in `themes/<id>/logico.ts` (nuovo file facoltativo del contratto, `Theme.loadLogical`), linee e sovrapposizioni controllate da `check:themes`. |
| 2026-11-18 | F21 completata: LOTR con forze schierate nelle battaglie (`forze_popoli_liberi`, `forze_ombra`, quasi tutte stime), date delle tappe (`tappe.data` al posto di `anno`, dalla cronologia delle Appendici) e tre pugnali dei Tumuli; 140 esercizi su SQLite, con date, testo, `CASE`, `WITH`, `EXISTS` e `UNION`. |
| 2026-11-18 | F22 completata: Star Wars da 105 a 150 esercizi su SQLite (`ex-106`–`ex-150`), con facili in ogni capitolo e sottoquery da 10 a 26 (`EXISTS`, correlate, nel `FROM`, `WITH`, `UNION`); nessun dato nuovo. |
| 2026-11-19 | F13 completata: regole dei punti (`src/points/`), progressi versione 2 (`sql-academy:<tema>:v2`, con epoca di azzeramento), saldo ricavato dai record; aiuti pagati con il saldo, primo aiuto del tema gratuito. Saldo e costi ancora non visibili: F14. |
| 2026-11-19 | F14 completata: saldo nell’intestazione del tema (`src/points/Balance.tsx`, evidenza e annuncio cortese), costi e motivi sui pulsanti d’aiuto, premi in percorso e catalogo, punti nel riepilogo della sessione, saldo sulle locandine; testi in `src/points/labels.ts`. Icone `coin`, `circle-plus`, `circle-minus`, `lock`. |
| 2026-11-19 | F15 completata: progressi nello zaino di PDB, sezione `sql-academy` (`src/zaino/`, client copiato dal libro, stesso codice e stessa cifratura), archivio comune `src/progress/store.ts`, pagina `#/zaino` e collegamento «Zaino»; campo `queryAt` negli esercizi. In PDB, branch `dev`: CORS per `localhost:5173` e privacy policy; deploy del Worker in F10. Icone `backpack`, `right-from-bracket`, `cloud-arrow-up`. |
| 2026-11-19 | F16 completata: servizio della classifica in `servizi/classifica/` (Worker, D1, ricalcolo dei punti, nomi casuali approvati da Marco), `npm run classifica:dati`; provato con `wrangler dev`. Deploy, D1 remoto e dominio `sql-classifica.rainbowbits.cloud` in F10. |
| 2026-11-19 | F17 completata: classifica nel portale (`src/classifica/`): adesione solo con lo zaino, token nella sezione `sql-academy`, invio dei punti con attesa, pagine `#/classifica` e `#/informativa`. Icone `trophy`, `id-badge`, `shield-check`. Casella `privacy@rainbowbits.cloud` da creare prima di F10. |
| 2026-11-19 | Revisione pre-produzione: limite sulle iscrizioni alla classifica, 30 al minuto per IP e 1000 al giorno su tutto il servizio (migrazione `0002_iscrizioni.sql`), contro chi vuole esaurire i nomi o la quota di D1. |
| 2026-11-19 | Codice dello zaino a quattro parole (44 bit, elenco di 2048 approvato da Marco), deciso con Marco e fatto prima in PDB (commit `6fe2e49`, branch `claude/zaino-parole-191479`, non ancora in `dev`); qui ricopiati `src/zaino/parole.ts`, `cifra.ts`, la nuova estrazione su 412 in `sincronizza.ts` e i testi. I codici di 20 caratteri aprono ancora il loro zaino. |
| 2026-11-20 | F10 in corso: repo pubblico `marcofarina/sql-academy`, sito su `http://sql.rainbowbits.cloud/` da `main` (workflow `pubblica.yml`), licenze MIT e CC BY-NC-SA 4.0; zaino di PDB e classifica distribuiti con il CORS di produzione, D1 della classifica creato. Restano certificato HTTPS, procedura manuale e link dal libro. |
| 2026-11-21 | Feedback di Marco sul sito pubblicato: piano `portale-v1` archiviato in `docs/plans/archivio/portale-v1/` con F10 `in corso` (HTTPS già attivo); nuovo piano `portale-v2` in `docs/plans/portale-v2/` (venti fasi): chiusura della pubblicazione, barra comune con stato dello zaino e «Indietro», notifica dell’esito, sessione riprendibile, pagine Zaino e Classifica ridisegnate, scelta di otto mondi nuovi e dei livelli, piè di pagina da predisporre (contenuto da una sessione in `~/Developer/github/`), più dieci idee scelte da Marco (F11–F20: errori in italiano, ripasso, segnalazioni, consegne con un link, database da scaricare, sito senza rete, test end-to-end, controllo degli esercizi, generatore di temi e altre). Nessun codice. |
| 2026-11-21 | Piano `portale-v2` eseguibile anche con Codex: colonne «Claude» e «Codex» nell’indice (Opus ↔ Sol, Sonnet ↔ Terra), modelli senza versione, effort solo indicativo per Marco; F02 e F03 solo Claude. Skill `piani-multisessione` spostata in `~/Developer/github/norms/skills/`, collegata per Claude Code e Codex. |
| 2026-11-21 | F01 di `portale-v2` completata: procedura manuale sul sito pubblicato superata (temi, sandbox, esercizio, zaino su due browser, classifica); branch predefinito del repo ora `main`. F10 del piano archiviato chiusa; resta a Marco il link dal libro. |
| 2026-11-21 | F19 di `portale-v2` completata: `check:themes` segnala come errori ordine ambiguo (`ORDER BY` o `LIMIT` con pareggi), parole chiave assenti dalla query attesa e `WHERE` che non filtra; come avvisi risultati identici, una riga per una consegna al plurale e parole chiave non dichiarate (`src/exercises/quality.ts`). Parole chiave completate in 14 esercizi; riscritti `lotr/ex-140`, `star-wars/ex-060` ed `ex-068`, con gli stessi id. |
| 2026-11-21 | F06 di `portale-v2` completata: sessione riprendibile per tema e area dei progressi (`src/training/sessionStorage.ts`); ripresa, abbandono, azzeramento e isolamento fra temi verificati nel browser. |
| 2026-11-21 | Revisione di F06 fatta da Claude: la sessione salvata ora sparisce anche con «Esci dallo zaino»; schermata della sessione salvata rifinita. Aggiunte al piano e alla skill `piani-multisessione` la revisione incrociata delle fasi a rischio, gli scostamenti nel passaggio di consegne e la riga che identifica strumento e modello nei commit. |
| 2026-11-21 | F02 di `portale-v2` completata: barra comune in una riga sola, stato dello zaino in sei stati (forma, distintivo, parola), notifica dell’esito con «OK» che si riempie in 4 secondi; specifica `docs/design/barra-notifica.md`, tavole nell’Artifact «Design» approvate da Marco, palette `barra-notifica` in `contrasto.mjs`. |
| 2026-11-21 | F04 di `portale-v2` completata: barra comune (`src/pages/SiteLayout.tsx`), ritorno alla pagina precedente, sei stati dello zaino; distintivo «senza rete» con la nuova icona RB `cloud-slash` (commit `014f84a` del repo `icone`). |
| 2026-11-21 | F10 di `portale-v2` completata: piè di pagina comune (`src/footer/`), contenuti provvisori in `src/footer/contenuti.tsx` da sostituire con quelli della sessione trasversale in `~/Developer/github/`. |
| 2026-11-21 | F05 di `portale-v2` completata. La notifica dell’esito mostra premio, saldo e conferma dello zaino (`src/training/ExerciseNotice.tsx`). Dopo una risposta corretta il salvataggio parte subito. |
| 2026-11-21 | Revisione di F05 fatta da Claude: nessun difetto. F03 di `portale-v2` completata: specifica `docs/design/zaino-classifica.md`, tavole approvate da Marco nell’Artifact «Design»; classifica a podio e lista con la colonna dei mondi per livello, zaino con quattro caselle numerate e creazione in tre passi. Nessuna modifica al servizio. |
| 2026-11-21 | F07 di `portale-v2` completata: Zaino con apertura a quattro caselle, codici precedenti e creazione in tre passi. Classifica con podio, lista, posizione personale e selettore dei mondi su desktop e telefono. Flussi verificati in Chrome a 1280 e 375 px con servizi simulati. |
| 2026-11-22 | F11 di `portale-v2` completata: spiegazioni degli errori di SQLite con indizi dallo schema e messaggio originale, nella sandbox e negli esercizi (`src/sandbox/SqlErrorNotice.tsx`). Testi approvati da Marco e verificati nel browser. |
| 2026-11-23 | Revisione di F07 fatta da Claude: nessun difetto; creazione, apertura e uscita dello zaino e uscita dalla classifica ricontrollate nel codice. |
| 2026-11-23 | F08 di `portale-v2` completata: livelli dei mondi (facile, intermedio, complesso) e otto opere nuove scelte da Marco, con abbozzi dei domini, CTF e ordine di costruzione in `docs/mondi.md`. Nessun codice. |
| 2026-11-23 | F13 di `portale-v2` completata: segnalazioni dagli esercizi del percorso e della sessione, via e-mail o GitHub, con query escludibile e revisione del sito. Informativa aggiornata e prove superate in Chrome nei due temi. |
| 2026-11-23 | F12 di `portale-v2` completata: ripasso a intervalli di 1, 3, 7 e 21 giorni, zero punti, scelto da Marco (`src/training/review.ts`); campi `solvedAt`, `reviewStep`, `reviewAt` nei progressi, senza migrazione, uniti nello zaino. Da rivedere su Codex. |
| 2026-11-23 | F14 di `portale-v2` completata: consegna con un link (`#/<tema>/addestramento/consegna/1.<numeri>/<titolo>`, `src/consegna/`), pagina `#/docente` collegata dal piè di pagina, punti normali, avviso prima di sostituire una sessione, riepilogo con data e ora. Scelte di Marco tutte come proposte. Da rivedere su Codex. |
| 2026-11-23 | F16 di `portale-v2` completata: «Riprendi da dove eri» sulla locandina e nel percorso (`src/training/resume.ts`, dall’ultimo `queryAt`), guida al primo ingresso in un riquadro chiudibile (`src/guide/`), segno `sql-academy:guida` per sito cancellato da «Azzera i progressi» e da «Esci dallo zaino», pulsante «Guida» con la nuova icona RB `circle-question` (commit `f2f64b2` del repo `icone`). Da rivedere su Codex. |
| 2026-11-23 | Revisioni di F16, F12 e F14 completate su Codex Sol. Corretto il fuoco della guida, conservata la bozza del ripasso nella sessione e ripristinato l’avvio di una nuova sessione dopo il ripasso. Le consegne con gli stessi esercizi e titoli diversi chiedono conferma prima di sostituirsi. Verifiche automatiche e collaudo locale in Chrome superati. |
| 2026-11-23 | F15 di `portale-v2` completata: download del database iniziale e degli script nella sandbox; immagine di anteprima approvata da Marco e meta Open Graph. File scaricati e verifiche automatiche controllati; verifica dell’anteprima nei servizi di condivisione da fare dopo la pubblicazione. |
| 2026-11-23 | F09 di `portale-v2` completata. Il manifest richiede `level` (`facile`, `intermedio`, `complesso`). Il livello è visibile sulla locandina e nella scheda, con un consiglio per chi comincia sui mondi facili. Star Wars e Il Signore degli Anelli sono intermedi. Verifiche automatiche e prove in Chrome a 1280 e 375 px superate. |

| 2026-11-23 | F20 di `portale-v2` completata: generatore `npm run nuovo-tema -- <id>`, scheletro provvisorio e lista di controllo nel README; tema di prova verificato e rimosso. |

| 2026-11-23 | F18 di `portale-v2` in corso: suite Chromium e verifiche locali superate; resta la verifica del workflow remoto dopo il via di Marco al push. |

| 2026-11-23 | F18 di `portale-v2` completata: workflow remoto su `dev` superato, senza pubblicazione. |
| 2026-11-23 | F17 di `portale-v2` completata: service worker e manifest, SQLite ed esercizi senza rete dopo il primo scaricamento, avviso con «Ricarica» e procedura di ripristino nel README. Verifiche automatiche e collaudo locale con due build in Chromium superati. |
| 2026-11-23 | Revisione di F17 fatta da Claude: nessun difetto. Tutte le fasi di `portale-v2` sono completate; restano la pubblicazione (merge di `dev` in `main`, su richiesta di Marco) e le verifiche sul sito pubblicato. |
| 2026-11-23 | Controllo di sicurezza prima della pubblicazione, chiesto da Marco: nessuna via di iniezione, Worker della classifica con query parametrizzate e limiti; la classifica resta aggirabile perché le soluzioni sono nel bundle. Aggiunta la Content Security Policy al sito costruito (`scripts/cspPlugin.ts`), verificata senza violazioni su tutte le sezioni. |
| 2026-11-24 | Piano `mondi-v1` scritto con Marco in `docs/plans/mondi-v1/` (38 fasi): F01 prepara il portale (campo `draft` per i mondi in bozza, locandine ammucchiate per livello), poi ogni mondo segue una ricetta comune (`ricetta.md`) in quattro tipi di fase; dettaglio completo per Stranger Things. Rosa rivista: facili Stranger Things, Dragon Ball, Sherlock Holmes; intermedi One Piece, Lego, Pokémon; complessi Magic: The Gathering e Clash Royale; Minecraft, Divina Commedia e Mitologia greca escono (`docs/mondi.md`). Nessun codice. |
| 2026-11-24 | Modalità scura della veste neutra: pagina iniziale, Zaino, Classifica, Informativa e Docente seguono `prefers-color-scheme`, con il selettore «Chiaro» / «Scuro» in fondo alla barra (`src/scheme/siteScheme.ts`, `SchemeSwitch.tsx` comune ai temi, chiave `sql-academy:schema` cancellata da «Azzera i progressi» e «Esci dallo zaino»; nuove icone RB `sun` e `moon`, commit `c9165bb` del repo `icone`). Valori in `src/styles.css`, palette `neutra-scura` in `contrasto.mjs`, sezione «Schema scuro» in `docs/design/neutra.md`); colori fissi di Zaino e Classifica sostituiti da variabili. Le pagine dei temi restano con i loro schemi. |
| 2026-11-24 | Pagina iniziale con una locandina «In arrivo» per ciascuno degli otto mondi di `mondi-v1`, con livello e opera (`UPCOMING_WORLDS` in `src/pages/homeLayout.ts`), temi veri in cima alla pila; editor SQL alto cinque righe, tutte cliccabili. |
| 2026-11-24 | `portale-v2` pubblicato: merge di `dev` in `main` (commit `eab0da6`), workflow «Pubblica su GitHub Pages» superato. Verifiche sul sito pubblicato non ancora fatte. |
| 2026-12-01 | Pagina Zaino: sezione «Uno zaino per tutti i siti» (lo zaino è uno solo, le stesse parole lo aprono qui e nel libro; che cosa ci tiene ciascun sito; cambio codice e cancellazione dal libro) e invito a non creare un secondo zaino se se ne ha già uno nel libro. Nel libro (release 0.26.0) la pagina `/zaino` ora usa gli stessi gesti di questa: quattro caselle con suggerimenti e creazione in tre passi con verifica. Pubblicato con il merge di `dev` in `main`. |
| 2026-12-02 | F01 di `mondi-v1` completata: campo `draft` nel manifest (mondo visibile solo con `npm run dev`; `scripts/bozze.ts` restringe i glob del registro nel build, salta le bozze in statistiche e classifica), pagina iniziale con mucchio e mazzo ordinati per livello. Da rivedere con Codex prima di F02. |
| 2026-12-02 | F02 di `mondi-v1` completata: tema `themes/stranger-things/` in bozza (livello facile) con `stagioni`, `episodi`, `personaggi` (5, 42 e 56 righe), ER a L, modello logico e traccia «L’archivio del cineforum», approvati da Marco. Fonti Wikipedia e TVmaze; nessuna data nella storia. Esercizi, veste e icone in F03–F05. |
| 2026-12-02 | F03 di `mondi-v1` completata: veste di Stranger Things approvata da Marco nell’Artifact «Design» e specificata in `docs/design/stranger-things.md`. Chiaro «il club di audiovisivi» (sezioni come tasti di un registratore, VT323), scuro «il Sottosopra» (spore che scendono, filo di lucine con la lampadina che tremola, Permanent Marker), palette rossa e blu; locandina a quaderno con un mago a pastelli originale. Icone tematiche proposte, da fare in F05. |
| 2026-12-02 | F04 di `mondi-v1` completata: 72 esercizi di Stranger Things in `themes/stranger-things/esercizi.ts` (26 una tabella, 18 join, 20 aggregazioni, 8 sottoquery semplici), distribuzione approvata da Marco, query verificate su SQLite e dieci esercizi provati nel browser. Il mondo resta in bozza fino a F05. |
| 2026-12-04 | F05 di `mondi-v1` completata: veste di Stranger Things nei due schemi e locandina a quaderno (`themes/stranger-things/stile.css`, `locandina.css`, caratteri VT323 e Permanent Marker in `fonts/`), sei icone RB nuove (`walkie-talkie`, `christmas-light`, `d20`, `flashlight`, `bicycle`, `cassette-tape`, commit `a42eaeb` del repo `icone`), bozza tolta e dati della classifica rigenerati. Ricetta del piano aggiornata con gli accorgimenti imparati. Da pubblicare. |
| 2026-12-05 | Stranger Things pubblicato: `main` portato a `dev` (commit `396156c`), workflow «Pubblica su GitHub Pages» superato, Worker della classifica ripubblicato. Sul sito: locandina in cima ai facili a 1280 e 375 px, scheda corretta, sei sezioni nei due schemi, classifica del mondo servita. Meta Open Graph e cache completa del service worker controllati. Restano a Marco l’esercizio con lo zaino aperto, l’anteprima nei servizi di condivisione e la prova senza rete, anche su iPhone. |
| 2026-12-06 | F06 di `mondi-v1` completata: tema `themes/dragon-ball/` in bozza (livello facile) con `saghe`, `combattenti`, `trasformazioni` (23, 68 e 37 righe) delle serie *Dragon Ball*, *Z* e *Super*, ER a L, modello logico e traccia «Il registro del club di anime», approvati da Marco. Fonti Wikipedia e Kanzenshuu, nomi del doppiaggio italiano. Veste, esercizi e icone in F07–F09. |
| 2026-12-09 | F07 di `mondi-v1` completata: veste di Dragon Ball approvata da Marco nell’Artifact «Design» e specificata in `docs/design/dragon-ball.md`. Chiaro «l’isola sotto il cielo» (Goku stilizzato su una nuvola gialla porta la sezione attiva, dietro il suo nome, con una coda dall’inizio delle sezioni; Goku da disegnare in F09 dalle reference di Marco), scuro «la notte del drago» (sfera accesa senza stelle, lampo che ogni tanto si accende), carattere Mochiy Pop One da ridurre ai caratteri latini; locandina con cielo, mare e isoletta. Icone tematiche proposte, da fare in F09. |
| 2026-12-09 | F08 di `mondi-v1` completata: 72 esercizi di Dragon Ball in `themes/dragon-ball/esercizi.ts` (26 una tabella, 18 join, 20 aggregazioni, 8 sottoquery semplici), distribuzione approvata da Marco, query verificate su SQLite e dieci esercizi provati nel browser. Il mondo resta in bozza fino a F09. |
| 2026-12-09 | F09 di `mondi-v1` completata: veste di Dragon Ball nei due schemi e locandina (`themes/dragon-ball/stile.css`, `locandina.css`, Mochiy Pop One ridotto ai caratteri latini in `fonts/`), sette icone RB nuove (`flying-cloud`, `star-orb`, `kame-badge` con 亀 per la Sandbox, `palm-island`, `radar`, `fighting-stick`, `capsule`, commit `40e0bb3` del repo `icone`), bozza tolta e dati della classifica rigenerati. Nuvola dell’indicatore senza Goku. Da pubblicare. |
| 2026-12-10 | Dragon Ball pubblicato: `main` portato a `dev` (commit `c4b656f`), workflow «Pubblica su GitHub Pages» superato, Worker della classifica ripubblicato. Restano le prove sul sito pubblicato (locandina, sei sezioni nei due schemi, classifica del mondo). |
| 2026-12-11 | Piano `verifiche-v1` scritto con Marco in `docs/plans/verifiche-v1/` (quindici fasi, F15 facoltativa): modalità verifica senza server né identità registrate, prova a schermo intero con le uscite registrate (il blocco vero non è possibile in una pagina web), esercizi fissi o estratti per studente, tempo facoltativo con sblocco registrato, riepilogo e file della prova ricorretto nella pagina del docente con esportazione CSV, supporto a Safe Exam Browser, mondo riservato «musica in streaming» inventato con veste neutra e circa cento esercizi. Nessun codice. |
| 2026-12-11 | Ritocchi dell’interfaccia, con tavole approvate da Marco nell’Artifact «Design» «SQL Academy — ritocchi dell’interfaccia»: revisionato e portato su `dev` il commit di Codex `4dcbcd7`. Nel menu della sessione la difficoltà si legge da una, due o tre tacche, lo stato sta accanto al numero e «Termina» ha la bandiera a scacchi (`flag-checkered`, già nella libreria). La segnalazione è una finestra modale. Nel percorso le schede sono alte uguali, i risolti hanno il fondo verde, i punti la moneta, e c’è un filtro «Da risolvere». «Traccia ed ER» sostituisce le due sezioni, con lo schema sotto il testo e chiuso all’inizio (`#/<tema>/er` porta alla traccia). Stranger Things ha il solo LED accanto al titolo; «Tutte le query» non lascia più spazio vuoto sotto il piè di pagina. |
| 2026-12-12 | Configurazione e sessione ridisegnate, con le tavole 5 e 6 approvate da Marco nell’Artifact «Design» «SQL Academy — ritocchi dell’interfaccia». La sessione si sceglie per capitolo oppure per parola chiave, mai insieme (`scope` in `SessionConfig`). Le parole chiave sono in gruppi nell’ordine del libro (`src/training/keywordGroups.ts`), senza `SELECT` e `FROM`. Il modulo usa selettori a segmenti, schede, pastiglie e un riepilogo con l’avvio. La barra della sessione ha titolo e conteggio, dieci esercizi per riga e «Termina» a destra. La scheda dell’esercizio contiene «Segnala», suggerimenti e aiuti; «Salta» e «Prossimo esercizio» stanno nella barra sotto l’editor, come «Prossimo nel percorso» fuori dalle sessioni. |
| 2026-12-12 | Ritocchi dell’interfaccia e ridisegno della sessione pubblicati: `main` portato a `dev` (commit `a20b25a`), workflow «Pubblica su GitHub Pages» superato al secondo tentativo. Il primo è caduto sul test «home e sandbox», che a volte clicca una locandina coperta da un’altra perché la pagina iniziale le sparge a caso. Sul sito: configurazione nuova, barra della sessione, «Salta» sotto l’editor e fascia «Aiuti». |
| 2026-12-12 | F01 di `verifiche-v1` completata: specifica della modalità verifica in `docs/verifiche.md` (indirizzo `#/<tema>/verifica/<codice>[/<titolo>]`, impronta, stati, registro delle uscite a episodi, estrazione con seme, salvataggio in `sql-academy:verifica:<impronta>` cancellato anche dopo 30 giorni, punteggio, file JSON, desktop e SEB). Risposte di Marco alle domande aperte nella specifica. Nessun codice. |
| 2026-12-12 | F02 di `verifiche-v1` completata: sette tavole della modalità verifica approvate da Marco nell’Artifact «Design» «SQL Academy — modalità verifica», specifica `docs/design/verifica.md` (pagina del docente a tre schede, barra della prova senza barra comune né piè di pagina, consultazione in un pannello laterale, coperta opaca), palette `verifica` in `contrasto.mjs`. Sette icone da copiare dalla libreria RB, nessuna da disegnare. Nessun codice. |

| 2026-12-12 | F03 di `verifiche-v1` in corso: formato del link, rotta e prima interfaccia docente; verifiche automatiche superate e primi flussi provati in Chrome. Restano l’aderenza alla tavola e il collaudo finale a 1280 px: vedere il dettaglio della fase. |

| 2026-12-13 | F03 di `verifiche-v1` completata: link versionati per prove fisse o con estrazione, rotta e pagina docente a tre schede; verifiche automatiche e collaudo Chrome a 1280 px superati. Svolgimento, SEB e ricorrezione nelle fasi successive. |

| 2026-12-13 | F04 di `verifiche-v1` completata: motore della prova in `src/verifica/`, estrazione con seme, durata, registro, correzione e archivio locale con ripresa e cancellazione. Test, lint e build superati. Revisione con Claude Code Opus prima di F05. |
| 2026-12-13 | Revisione di F04 fatta da Claude: la query si salva anche a prova coperta e i tentativi chiusi restano nel browser se il tema perde un esercizio. Test, lint e build superati. |

| 2026-12-13 | F05 di `verifiche-v1` completata. Istruzioni, prova a schermo intero, editor e consultazione, registro delle uscite, ripresa delle query e dell’esercizio, tempo e chiusura alla scadenza. Collaudi desktop e test automatici superati. Restano segnaposto per quattro icone RB. |

| 2026-12-13 | F06 di `verifiche-v1` completata. Consegna, riepilogo, sblocco e file JSON v1 verificati in Chrome e nella suite automatica. Testi rivisti da Marco. Resta il segnaposto per l’icona RB `lock-open`. |
| 2026-12-13 | Revisione di F06 fatta da Claude: nessun difetto. Test, lint, build ed end-to-end superati. |

| 2026-12-13 | F07 di `verifiche-v1` completata: ricorrezione locale dei file, tabella e CSV; test, Chrome e importazione in Calc superati. Revisione con Claude Code Sonnet prima di F08. |

| 2026-12-13 | Revisione di F07 fatta da Claude: nessun difetto. Test, lint e build superati. |
| 2026-12-13 | F08 di `verifiche-v1` completata: file .seb cifrato, rilevamento, riepilogo e link di uscita. Verifiche automatiche e collaudo di Marco in SEB 3.7.2 su macOS superati. Il log conferma il download del JSON e il link di uscita. Restano da verificare persistenza fra sessioni e download su Windows. |

| 2026-12-13 | F09 di `verifiche-v1` completata. Marco ha approvato la guida per i docenti, le istruzioni della prova e l’informativa sui dati. Test, lint, build, end-to-end e lettura in Chrome nei due schemi superati. Resta la revisione visiva della guida in una sessione dedicata. |

| 2026-12-13 | F10 di `verifiche-v1` completata. I mondi con `reserved: true` sono disponibili nella scheda «Verifica» del docente e nella prova. I loro contenuti si caricano prima dell’avvio e restano fuori dalla cache iniziale. Verifiche automatiche, Chrome con rete disattivata e Worker locale superati. |
| 2026-12-13 | Revisione di F10 fatta da Claude: nessun difetto. Test, lint, build, controllo dei temi, end-to-end e prova riservata senza rete superati. Le istruzioni della prova ora dicono di non ricaricare la pagina se cade la rete, perché i file dei mondi riservati non sono nella cache. |
| 2026-12-14 | F11 di `verifiche-v1` completata. `themes/musica/` è riservato e in bozza. Marco ha approvato il dominio, lo schema e la traccia «L’archivio di Rivafrequenza». Sette tabelle e 2.400 ascolti riproducibili. Verifiche SQLite, test, lint, build, controllo dei temi, classifica e collaudo Chrome superati. |

| 2026-12-14 | F12 di `verifiche-v1` completata. Marco ha approvato la distribuzione dei cento esercizi. In Rivafrequenza sono pronti 27 esercizi su una tabella e 23 sui join, verificati su SQLite. Superati test, lint, build, controllo dei temi e della classifica, e collaudo di dieci esercizi in Chrome. |

| 2026-12-14 | F13 di `verifiche-v1` completata. Rivafrequenza ha cento esercizi, con i nuovi 28 di aggregazione e 22 di sottoquery e viste. Superati i confronti SQLite, i controlli automatici e il collaudo di dieci esercizi in Chrome. |

| 2026-12-14 | F14 di `verifiche-v1` completata: Rivafrequenza fuori dalla bozza e riservata; controlli automatici e collaudo delle prove superati. Prova SEB della fase da ripetere a cura di Marco; nessuna pubblicazione. |
| 2026-12-16 | Ridisegno della modalità verifica (F16 aggiunta a `verifiche-v1`), con le tavole approvate da Marco nell’Artifact «SQL Academy — modalità verifica, revisione». Gruppi di righe, segmenti, stepper e pannelli laterali (`src/verifica/ui.tsx`, `verifica.css` riscritto), un solo colore d’azione, nove icone RB nuove nel progetto al posto dei segnaposto. Specifica `docs/design/verifica.md` e palette `verifica` aggiornate. Verifiche automatiche, end-to-end e collaudo Chromium a 1280 e 375 px superati; nessuna pubblicazione. |
| 2026-12-17 | Aggiunta a `verifiche-v1` la F17, decisa con Marco: firma facoltativa e consigliata del file della prova. Con una password di controllo del docente il link porta una chiave PBKDF2, il file si firma con HMAC-SHA256 e la ricorrezione la verifica. Senza password nessuna firma. La fase controlla anche le icone di tutte le pagine e disegna l’icona della firma. Nessun codice. |
| 2026-12-17 | F17 di `verifiche-v1` completata: firma facoltativa del file della prova. Con la password di controllo il link porta la chiave PBKDF2 (codice versione 2, chiave dopo `~`), il file versione 2 ha la firma HMAC-SHA256, la ricorrezione mostra lo stato della firma e avvisi non bloccanti sugli orari, con le colonne «Firma» e «Avvisi» nel CSV (`src/verifica/signature.ts`, `timeWarnings.ts`). Icona RB `file-contract` già nella libreria. Verifiche automatiche ed end-to-end superate; prova SEB a cura di Marco. |

| 2026-12-17 | Revisione incrociata di F17 con Codex Sol. La ricorrezione carica file di più verifiche con una sola password e offre un CSV per verifica. Corretta l’esportazione durante il controllo delle firme e la gestione degli errori. Verifiche automatiche, Chrome e icone superati. Resta il collaudo nell’app SEB a cura di Marco. |
| 2026-12-17 | Ritocchi chiesti da Marco dopo il collaudo di F17. «Consegna con un link» ha l’impaginazione della verifica, con un catalogo comune (`src/verifica/ExerciseCatalog.tsx`). Nella verifica un selettore «Browser semplice / Safe Exam Browser» sceglie il riquadro a destra; la password di firma (nome unico) sta in quello di SEB e la firma vale solo con SEB. Musica in streaming è il mondo proposto per primo. Nella prova, «Ingrandisci» apre schema ER e modello logico interi e sotto la consegna compaiono le tabelle dell’esercizio. La correzione e il CSV mostrano percentuale e voto indicativo (`src/verifica/grade.ts`: 0 punti → 2, punti del 6 → 6, massimo → 10, al quarto di voto). La guida «Limiti» non descrive più come alterare la prova. Corretti testi, menu a tendina, selettore dello schema e uscite spurie dopo lo schermo intero (Dia, da confermare). |
| 2026-12-17 | Aggiunta a `verifiche-v1` la F18, chiesta da Marco: dalla correzione, un .docx per studente con la prova svolta, le correzioni in rosso, punti, dati e campi «Voto» e «Giudizio». Decisioni da prendere con Marco all’inizio della fase. Nessun codice. |
| 2026-12-17 | F18 di `verifiche-v1` completata: in «Correggi le prove» un documento Word con la prova corretta per studente (icona accanto al nome e pannello del dettaglio) e uno per la classe, uno studente per pagina, con soluzioni a scelta e campi «Voto» e «Giudizio» vuoti (`src/verifica/report.ts`, `reportDocx.ts`). Libreria `docx` (MIT), caricata solo a richiesta e fuori dalla cache del service worker. Verifiche automatiche ed end-to-end superate; resa in Word e LibreOffice e stampa a cura di Marco, con i documenti di prova in `docs/plans/verifiche-v1/F18-prove/`. |

**Prossimo passo** — F15 facoltativa di `verifiche-v1` (QR del riepilogo) se Marco decide di farla, poi pubblicazione su sua richiesta. In alternativa, F10 del piano `mondi-v1` (Sherlock Holmes: dominio, database e traccia, Claude Opus o Codex Sol). Restano da confermare la correzione delle uscite spurie in Dia e le prove di Stranger Things sul sito pubblicato con lo zaino aperto, l’anteprima nei servizi di condivisione e l’uso senza rete.

## Requisiti di Marco

Fissati il 2026-11-16. Valgono finché il piano non li rivede insieme a Marco.

1. Il portale ospita *n* temi. Si parte da uno e lo si porta a termine; l’obiettivo è arrivare almeno a quattro. Aggiungere un tema non deve richiedere modifiche al codice comune oltre alla sua registrazione.
2. Ogni tema ha un database interrogabile. Scelto un tema, lo studente trova:
   - la **sandbox** libera, dove esegue qualunque query sul database del tema;
   - l’**addestramento**, cioè esercizi con verifica della risposta;
   - l’elenco di **tutte le query** del tema;
   - la **traccia**: il testo del problema da cui nasce il database, come nella seconda prova dell’Esame di Stato (prima «analisi»; nome scelto da Marco il 2026-11-18);
   - lo **schema ER**;
   - il **modello logico** (schema relazionale).
3. Ogni tema personalizza anche il template del sito: colori, caratteri, decorazioni.
4. Il codice è modulare: un tema è un’unità aggiungibile, non un ramo del codice.

## Riferimenti

### Il prototipo: `jedi-academy`

`~/Developer/github/jedi-academy` (GitHub privato `marcofarina/jedi-academy`) è un prototipo scritto con un assistente, utile come idea e non come base di codice: questo repo riparte da zero. Contenuto, verificato il 2026-11-16:

- React 19, TypeScript, Vite, Tailwind; motore SQL **AlaSQL** nel browser; pubblicazione statica su GitHub Pages;
- un database Star Wars di sette tabelle (`pianeti`, `fazioni`, `specie`, `personaggi`, `astronavi`, `spade_laser`, `battaglie`) in `src/data/starWarsDatabase.ts`;
- 105 esercizi in `src/data/exercises.ts`, ciascuno con difficoltà (`facile`, `medio`, `difficile`), parole chiave SQL, query attesa, suggerimenti e tabelle coinvolte;
- verifica della risposta confrontando il risultato della query dello studente con quello della query attesa (colonne, numero di righe, ordine solo se richiesto);
- sessioni di addestramento configurabili (5, 10 o 20 esercizi, difficoltà, parole chiave abilitate) con riepilogo finale;
- un visualizzatore dello schema e un tutor opzionale basato su Gemini, che richiede un server.

### Il libro: *Manuale dell’Archivista*

`~/Developer/github/python-doesnt-byte/volumes/archivista/` (repo pubblico). Fatti verificati il 2026-11-16:

- gli esempi del volume sono ambientati a Hogwarts;
- i blocchi SQL del libro girano nel browser con **SQLite** tramite `sql.js` (`src/theme/SQLRunner/`);
- l’indice del volume è in `intro.mdx`: i capitoli 6–9 coprono le interrogazioni (`SELECT` su una tabella, join, aggregazioni, sottoquery e viste), e sono quelli che il portale allena;
- le lezioni scritte finora arrivano al capitolo 3 (modello, schema, chiavi esterne, `NULL`).

## Piano e decisioni

**I piani non sono nel repository.** `docs/plans/` e `docs/verifiche.md` sono nel `.gitignore` (dal 2026-12-12): il repo è pubblico e piani, bozze e specifiche delle verifiche non devono starci. Restano sul disco di Marco e vanno modificati lì, senza commit; non riaggiungerli all’indice. I percorsi `docs/plans/…` e `docs/verifiche.md` citati in questo file valgono per la copia locale. Una sessione nel cloud non li raggiunge.

Il lavoro segue due piani: `docs/plans/mondi-v1/README.md`, che costruisce i mondi nuovi, e `docs/plans/verifiche-v1/README.md`, che aggiunge la modalità verifica per i docenti e un mondo riservato alle verifiche; `docs/plans/portale-v2/README.md`, tutto completato, resta il riferimento per il portale. Ogni piano ha indice delle fasi, prompt di apertura, vincoli, autonomia e strategia dei modelli. Ogni fase si esegue in una sessione propria, con la skill `piani-multisessione`. Le fasi girano su Claude Code o su Codex: l’indice del piano dà il modello per ciascuno, e il prompt dice se una fase è solo per Claude (Artifact «Design», icone nuove). Gli ID delle fasi (F01…) sono propri di ciascun piano: le fasi citate nella tabella «Stato» fino al 2026-11-20 sono del piano archiviato `docs/plans/archivio/portale-v1/README.md`, le cui decisioni condivise restano valide.

Decisioni prese da Marco il 2026-11-16; motivi e dettagli nella sezione «Decisioni condivise» del piano.

| Decisione | Scelta |
| --- | --- |
| Motore SQL nel browser | SQLite via `sql.js`, come il libro |
| Framework, struttura e pubblicazione | React + Vite + TypeScript; sito statico autonomo su GitHub Pages, con link reciproci al libro |
| Formato di un tema | Cartella `themes/<id>/` scoperta al build, senza registro scritto a mano |
| Schema ER e modello logico | Modello logico generato dallo schema SQL; ER dichiarato in un file del tema |
| Primo tema | Star Wars, con gli esercizi del prototipo riverificati su SQLite. Tema di prova: Il Signore degli Anelli. Gli altri otto mondi sono scelti in `docs/mondi.md` (2026-11-23) |
| Addestramento | Percorso per capitolo del libro e difficoltà, più sessioni configurabili |
| Progressi dello studente | `localStorage`, per tema, più lo zaino cifrato di PDB (sezione `sql-academy`, stesso codice del libro); nessun dato personale (2026-11-17) |
| Sistema a punti | Premi 10 / 20 / 30 per difficoltà; suggerimenti e soluzione a pagamento, soluzione solo dopo tutti i suggerimenti; saldo per tema da zero. Dettagli in F13 (2026-11-17) |
| Classifica | Pubblica, generale e per tema; facoltativa; nome casuale non modificabile; controlli di plausibilità sul server; Worker e D1 propri, Cloudflare Workers Free a costo zero (2026-11-17) |
| CTF | Flag da trovare con query, suggerimenti a pagamento, nessuna soluzione: in un piano successivo (2026-11-17) |
| Tutor AI | Escluso |
| Visibilità del repo | Pubblica |
| Studio della veste | Ogni tema ha una propria fase di studio con l’Artifact «Design» prima di essere costruito; specifica in `docs/design/<id>.md` (2026-11-17) |
| Temi tratti da opere protette | Nomi e ambientazioni sì; immagini e font ufficiali no; loghi ed emblemi solo come icone RB stilizzate, non identiche agli originali (2026-11-17) |
| Schemi di un tema | Un tema può avere uno schema chiaro e uno scuro, con un selettore; Star Wars: X-wing e Morte Nera. Pagina iniziale: locandine dei temi su un tavolo. Specifiche in `docs/design/` (2026-11-18) |
| Sessione di esercizi | Riprendibile: salvata nel browser per tema, sopravvive a cambi di pagina e ricariche (2026-11-21) |
| Ripasso | Ripetizione spaziata a 1, 3, 7 e 21 giorni, zero punti, aiuti gratis; soluzione aperta o esercizio saltato fanno fallire il ripasso (2026-11-23) |
| Consegna del docente | Link che porta gli esercizi scelti, nell’ordine scelto; pagina `#/docente` dal piè di pagina; punti normali; riepilogo con data e ora da mostrare, non verificabile; nessun server (2026-11-23) |
| Mondi | Dieci in tutto, divisi in facili (consigliati per cominciare), intermedi e uno o due complessi, candidati alle CTF; la costruzione va in un piano successivo (2026-11-21). Scelti in F08 (2026-11-23), con livelli e abbozzi in `docs/mondi.md`: facili Minecraft, Sherlock Holmes, Stranger Things; intermedi One Piece, Dragon Ball, Divina Commedia; complessi Pokémon e Mitologia greca. Rivisti il 2026-11-24 nel piano `mondi-v1`: facili Stranger Things, Dragon Ball, Sherlock Holmes; intermedi One Piece, Lego, Pokémon; complessi Magic: The Gathering e Clash Royale. Marco può cambiare opera durante la costruzione |

## Norme condivise (workspace)

Le norme di contenuto di Marco sono importate dal workspace tramite il symlink interno `.claude/norms -> ../../norms`. Claude Code espande l’import qui sotto; Codex no: se sei Codex, leggi `.claude/norms/contenuto.md` all’inizio di ogni sessione.

@.claude/norms/contenuto.md

Le altre norme non si importano, perché pesano sul contesto di ogni sessione. Leggile quando servono, da `.claude/norms/`:

| Quando | Norma |
| --- | --- |
| prima di scrivere un piano, una procedura, un README | `scrittura-tecnica.md` |
| prima di scrivere testi per gli studenti: consegne, tracce, suggerimenti | `scrittura-didattica.md` |
| a fine stesura di ogni testo per gli studenti | `scrittura-umana.md` (norma anti-slop) |

Il symlink esiste solo in locale (è in `.gitignore`): una sessione nel cloud non raggiunge le norme e non scrive prosa.

## Convenzioni

- Interfaccia, documentazione e commenti in italiano; identificatori e nomi di file seguono le convenzioni del linguaggio.
- Lavora sul branch `dev`; il merge in `main` lo chiede Marco. Messaggi di commit secondo i *Conventional Commits*, descrizione in italiano: `feat(temi): aggiungi il registro dei temi`.
- Icone: rb-icons. Solo RB Icons, sempre tramite la skill `icone-rb` (repo pubblico: niente Font Awesome Pro). Le icone nuove si disegnano solo su Claude Code: Codex usa quelle già nel progetto e, se ne serve una nuova, si ferma e lascia un segnaposto. Il progetto collauda la skill; procedimento e registro nel piano, sezione «Icone». Comuni in `src/assets/icons/`, di un tema in `themes/<id>/icone/`.
- Nessun push e nessuna pubblicazione senza il via di Marco.
- Piani e specifiche delle verifiche (`docs/plans/`, `docs/verifiche.md`): ignorati da git, mai committati (vedi «Piano e decisioni»).
- Codice: commento in italiano in testa a ogni modulo e su ogni funzione esportata, come nel codice esistente; segui lo stile dei file vicini, senza comprimere più istruzioni su una riga.
- Commit: chiudi il messaggio con la riga che identifica strumento e modello, `Co-Authored-By: Claude <modello> <noreply@anthropic.com>` o `Co-Authored-By: Codex <modello> <noreply@openai.com>`: l’autore Git è sempre Marco.
- Dati nel browser: ogni dato nuovo va cancellato sia da «Azzera i progressi» sia da «Esci dallo zaino» (decisione «Dati nel browser» del piano `portale-v2`).
