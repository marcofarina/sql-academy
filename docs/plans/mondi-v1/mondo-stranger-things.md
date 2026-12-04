# Mondo — Stranger Things

- **Livello:** facile. **Id proposto:** `stranger-things` (confermato da Marco in F02).
- **Fasi:** F02 (A), F03 (C), F04 (B), F05 (D).
- **Stato del dettaglio:** completo. È il primo mondo del piano: porta nel portale il livello facile, che oggi manca, e collauda la ricetta, che F05 corregge alla fine.

La procedura di ogni fase è in [`ricetta.md`](ricetta.md), tipo indicato in testa alla fase. Qui ciò che vale solo per Stranger Things.

## Il mondo

Da `docs/mondi.md`: notorietà altissima fra i ragazzi, con la quinta e ultima stagione uscita a fine 2025; episodi con date e durate.

### Abbozzo del dominio

| Tabella | Contenuto | Chiave esterna |
| --- | --- | --- |
| `stagioni` | numero, anno di uscita, anno dell’ambientazione | — |
| `episodi` | numero nella stagione, titolo italiano e originale, durata in minuti, data di uscita, data nella storia, regia | `stagione_id` → `stagioni` |
| `personaggi` | nome, età al debutto, ruolo (ragazzo, adulto di Hawkins, laboratorio, creatura…), potere sì o no | `episodio_id` → `episodi`: l’episodio del debutto |

Tre tabelle, due chiavi esterne, solo uno a molti: il livello facile di `docs/mondi.md`. Le creature restano personaggi con un ruolo proprio, per non superare le chiavi esterne del livello.

### Decisioni da sottoporre a Marco in F02

1. **Date.** Le date di uscita sono poche: una per le prime tre stagioni, due per la quarta (due volumi), tre per la quinta (tre parti). Proposta: aggiungere la data nella storia di ogni episodio (il giorno in cui si svolge, dalle cronologie dei wiki dei fan), che dà decine di date diverse per gli esercizi con `strftime` e gli intervalli. Dove la data nella storia non è certa, `NULL`.
2. **Titoli.** Titolo italiano di Netflix («Capitolo uno: …») e titolo originale in due colonne: reggono gli esercizi su `LIKE` e sulla lunghezza dei testi.
3. **Personaggi.** Quanti e quali: proposta 40–60, i ricorrenti più le creature. Età al debutto nella storia, non quella degli attori. Nessuna colonna sulla morte dei personaggi: evita dati e consegne su scene violente.
4. **Una quarta tabella.** Il livello ammette tre o quattro tabelle con una o due chiavi esterne, già usate. Una quarta tabella senza chiave esterna (per esempio i luoghi di Hawkins, collegati da una colonna di testo) non serve agli esercizi di join: proposta di restare a tre, salvo che Marco la voglia.
5. **Persone reali.** Registi e sceneggiatori sono persone reali, pubbliche: solo il nome nei titoli di coda, come colonna di testo. Niente attori.

### Fonti

Consultate il 2026-12-02 da subagent Haiku; i file di lavoro, con l’URL di ogni riga, sono rimasti nella cartella temporanea della sessione. Opera: le cinque stagioni di Netflix (2016–2026, 42 episodi).

- Titoli originali, regia e sceneggiatura: Wikipedia inglese, [List of Stranger Things episodes](https://en.wikipedia.org/wiki/List_of_Stranger_Things_episodes) e le pagine «Stranger Things season 1»…«season 5».
- Titoli italiani e date di uscita in Italia: Wikipedia italiana, «Episodi di Stranger Things (prima stagione)»…«(quinta stagione)»; titoli della stagione 1 confrontati con la [scheda di Netflix Italia](https://www.netflix.com/it/title/80057281); date della stagione 5 da [Il Post](https://www.ilpost.it/2025/06/01/stranger-things-quinta-stagione-data/) e [Sky TG24](https://tg24.sky.it/spettacolo/serie-tv/2025/12/23/uscita-stranger-things-episodi-titoli-durata).
- Durate: API di TVmaze, [serie ed episodi](https://api.tvmaze.com/singlesearch/shows?q=stranger%20things&embed=episodes), una sola fonte per tutti i 42 episodi.
- Debutti dei personaggi: il primo episodio fra il cast ospite di TVmaze (`https://api.tvmaze.com/episodes/<id>/guestcast`, 42 episodi) e le trame degli episodi su Wikipedia inglese; per i protagonisti, la scheda della voce Wikipedia (Mike, Dustin, Will, Undici, Max, Nancy, Steve, Joyce, Hopper, Robin, Billy).
- Anni di nascita: schede delle voci Wikipedia di Mike, Dustin, Will e Undici (1971).
- Classificazione: Netflix Italia 16+; negli Stati Uniti TV-MA, prima TV-14 ([Dexerto](https://dexerto.com/tv-movies/netflix-makes-big-change-to-stranger-things-age-rating-before-season-5-2992995)).
- Il wiki Fandom risponde HTTP 402 a ogni richiesta: non è stato usato, e nemmeno i suoi mirror.

### Rischi

- Classificata TV-14 negli Stati Uniti per horror e violenza; la classificazione italiana è da verificare in F02. Dati, traccia ed esercizi non descrivono scene violente né morti.
- Titolare Netflix: nomi e ambientazioni sì; niente immagini, logo, né il carattere dei titoli di testa (ITC Benguiat) o sue imitazioni.
- Marchi citati nella serie (merendine, bibite, negozi): non entrano nei dati né nelle icone.

### Numeri attesi

- Esercizi: 60–80 (livello facile). Indicazione per la proposta di F04: circa 25 `una-tabella`, 18–20 `join`, 20 `aggregazioni`, 6–8 `sottoquery-viste` semplici (`IN` con sottoquery, confronto con una media); in prevalenza facili e medi, pochi difficili.
- Capitoli del libro: 6–8 completi, 9 solo nelle sottoquery semplici; niente viste né `WITH`.
- Con tre tabelle i join sono pochi: la proposta di F04 compensa con date, durate e testi.

### Idee per la veste

Non vincolanti, per la prima proposta di F03:

- schema chiaro «anni Ottanta» (carta da quaderno, luci colorate) e scuro «il Sottosopra» (spore, rami, rosso cupo);
- caratteri con licenza libera da verificare, lontani da ITC Benguiat: per esempio VT323 o Press Start 2P (dichiarati SIL OFL su Google Fonts) per i titoli, affiancati a un carattere leggibile per i testi lunghi;
- icone tematiche candidate: bicicletta, walkie-talkie, lampadine colorate, dado a venti facce, bussola.

## F02 — Stranger Things: dominio, database e traccia

- **Ricetta:** tipo A.
- **Modello / effort:** Claude Code Opus · Codex Sol; `medium`. Si decide la forma del database e si scrive la traccia per gli studenti.
- **Dipendenze:** F01 (campo `draft`, scheletro in bozza).
- **Consumo stimato:** medio. Ricerca dei dati delegata ai subagent; tre tabelle con circa 100 righe in tutto.
- **Incertezza:** media sulle date nella storia: le cronologie dei fan non coprono ogni episodio.
- **Punto di ripresa:** dominio e schema approvati da Marco, prima di `dati.sql`.

Specifico di questa fase:

- Sottoponi a Marco le cinque decisioni di «Decisioni da sottoporre», insieme al dominio.
- Raccogli i dati con uno o più subagent per tabella; ogni riga porta l’URL della pagina da cui viene, in un file di lavoro nella cartella temporanea della sessione. Nel file del mondo vanno solo le pagine e la data.
- La traccia presenta la serie a chi non l’ha vista in tre o quattro frasi, prima del dominio, senza anticipare i finali.

### Passaggio di consegne

#### Decisioni ed esito

Completata il 2026-12-02. `themes/stranger-things/` in bozza: manifest, `schema.sql`, `dati.sql` (5 stagioni, 42 episodi, 56 personaggi), `er.ts`, `logico.ts`, `traccia.md` («L’archivio del cineforum»), `esercizi.ts` vuoto; `stile.css` e `locandina.css` restano i segnaposto del generatore, per F05.

Decisioni di Marco (2026-12-02):

- **Dominio e schema approvati** come proposti: `id` `stranger-things`; `stagioni` (`numero`, `anno_storia`, `periodo`), `episodi` (titolo italiano e originale, `durata`, `data_uscita`, `regia`, `sceneggiatura`), `personaggi` (`nome`, `cognome` NULL, `anno_nascita` NULL, `gruppo` con sette valori, `poteri`, `episodio_id` del debutto). Le cinque decisioni: niente data nella storia; due colonne di titolo; circa 50 personaggi con debutto verificato, `anno_nascita` al posto dell’età; tre tabelle; registi e sceneggiatori solo come testo.
- Motto: proposti due, Marco non ha scelto; usato il primo («Nel Sottosopra le righe si capovolgono: una SELECT le rimette dritte.»).
- **Traccia approvata** senza modifiche.

Numeri utili per F04: 27 episodi senza debutti (`LEFT JOIN`); 13 personaggi senza cognome, 51 senza anno di nascita; debutti per stagione 25, 12, 7, 9, 3; 8 date di uscita diverse fra il 2016 e il 2026; regie e sceneggiature ripetute (Duffer Brothers, Shawn Levy…) per i raggruppamenti; titoli con «Capitolo …» (il primo episodio è «Capitolo primo», gli altri «Capitolo uno») per `LIKE`.

#### Scostamenti dal dettaglio

- **Nessuna data nella storia.** Nessuna fonte accessibile collega un giorno a un episodio: le date restano quelle di uscita, più `anno_storia` e `periodo` nelle stagioni (approvato da Marco).
- **`anno_nascita` al posto dell’età al debutto**, con molti NULL voluti (approvato).
- **Due colonne in più**: `periodo` in `stagioni` e `sceneggiatura` in `episodi` (approvate).
- **Gruppi**: ragazzi, liceali, adulti, laboratorio, militari, creature, altri; i russi stanno in «altri». Il personaggio di Vecna è una riga sola, Henry Creel.
- **Schema ER a L** invece che in fila: in fila gli attributi di `personaggio` uscivano dal riquadro a 1280 px.
- Ricetta: la consultazione del wiki Fandom prevista dal file del mondo non è stata possibile (HTTP 402); sostituita da Wikipedia e TVmaze.

#### Verifiche

Superate:

- `sqlite3 :memory: … PRAGMA foreign_key_check;`: nessun output, uscita 0.
- `npm run check:themes`: uscita 0 (stranger-things: 0 esercizi, ER su 3 tabelle, 2 linee nel modello logico, 0 problemi).
- `npm test` (307 test), `npm run lint`, `npm run build`: nessun errore.
- `node scripts/classifica-dati.ts --controlla`: uscita 0, mondo escluso.
- Procedura manuale nel browser integrato dell’app con `npm run dev`: locandina vera sul tavolo; «Traccia», «Schema ER», «Modello logico» e «Sandbox» a 1280 e a 375 px, senza scorrimento orizzontale della pagina (i diagrammi scorrono nel loro riquadro); nella sandbox i conteggi delle tre tabelle danno 5, 42 e 56.
- Con `npm run build` e l’anteprima: sul tavolo solo la locandina «In arrivo», `#/stranger-things/sandbox` dà «Pagina non trovata», nessun dato del mondo nel pacchetto.

Non eseguite: nessuna.

#### Limiti e lavoro residuo

- Titoli italiani delle stagioni 2–5 solo da Wikipedia italiana. Dubbi: 3×05 «L’esercito del Mind Flayer» e 3×06 «L’arma» (Movieplayer: «L’origine», «Il compleanno»), 5×04 «Lo stregone» (Multiplayer: «Il mago»). Da confrontare con Netflix Italia se Marco ha accesso.
- Durate da una sola fonte (TVmaze); per 5×01–5×04 la stampa dà tre minuti in meno. La traccia lo dice.
- Debutti: dove cast di TVmaze e trame divergono si è tenuto il primo episodio in cui il personaggio compare; Suzie al 3×08 perché nel 3×01 è solo nominata; Jonathan, Karen e Brenner al 1×01 perché nel cast principale della stagione 1. Mind Flayer al 2×01 (la «creatura d’ombra» delle visioni di Will), Dart al 2×03.
- `poteri = 1` per Will rivela un fatto della stagione 5: la traccia dice solo «se nel corso della serie mostra dei poteri».
- Classificazione italiana 16+, più alta di quanto previsto dai «Rischi»: dati e traccia non contengono violenza né morti; F04 deve mantenere la regola.

#### Strumento e modello

Claude Code, Opus (modello principale); ricerche delegate a cinque subagent Haiku. Consumo reale non misurato.

## F03 — Stranger Things: studio della veste

- **Ricetta:** tipo C.
- **Modello / effort:** solo Claude Code Opus; `medium`. Usa l’Artifact «Design».
- **Dipendenze:** F02 (tabelle vere da mostrare nella sandbox delle tavole).
- **Consumo stimato:** medio. Pesano le iterazioni con Marco sulle tavole.
- **Incertezza:** media. Cresce se lo schema scuro chiede decorazioni animate che il contratto non prevede.
- **Punto di ripresa:** direzione scelta da Marco fra le due proposte, prima di rifinirla.

Specifico di questa fase:

- È la prima veste di un mondo facile: la locandina deve far capire a colpo d’occhio che è un mondo da cui cominciare, senza testi oltre a quelli di F09 di `portale-v2`.
- Lo schema scuro resta leggibile e non spaventa: atmosfera, non horror.

### Passaggio di consegne

#### Decisioni ed esito

Completata il 2026-12-02. Specifica in `docs/design/stranger-things.md`, palette `stranger-things-chiaro` e `stranger-things-scuro` in `docs/design/contrasto.mjs`. Tavole nell’Artifact «Design» [SQL Academy — veste Stranger Things](https://claude.ai/artifact/8eNRTd5AfxbGHTSr3GdTfN), privato.

Decisioni di Marco (2026-12-02):

- **Due schemi**, con il selettore.
- **Direzione:** fra le due proposte (A «quaderno di Hawkins / Sottosopra», B «club di audiovisivi / schermo ambra») Marco ha scelto il chiaro di B, da rendere più «club anni Ottanta», lo scuro di A e la locandina di A. Palette rossa e blu, come le locandine della serie. Nello scuro spore che cadono visibili sullo sfondo e lampadina accesa che tremola ogni tanto, non di continuo. Sulla locandina il mago disegnato a pastelli da Will.
- **Tavole approvate** il 2026-12-02, pagina «Veste scelta»: `V-chiaro-1280`, `V-scuro-1280`, `V-chiaro-375`, `V-scuro-375`, `V-stati-chiaro`, `V-stati-scuro`, `V-locandina`.

Icone tematiche proposte per F05 (da confermare con Marco): `walkie-talkie` (emblema chiaro), `christmas-light` (emblema scuro), `bicycle` (sessione), `cassette-tape` (azzeramento), `d20` (risolto o sezione Sandbox), `flashlight` (stati vuoti).

Lacune del contratto: nessuna. Lampadine, tasti premuti e spore usano selettori già permessi (`.sections a`, `a[aria-current="page"]`, `.sections-indicator::after`, `.theme[…]::before`).

#### Scostamenti dal dettaglio

- **Una direzione per schema invece di due direzioni complete:** Marco ha combinato le proposte (chiaro da B, scuro e locandina da A).
- **Mago a pastelli originale.** La ricerca (subagent Haiku) non ha trovato una descrizione affidabile del disegno di Will, e la regola sulle opere protette esclude di riprodurlo: il mago della locandina è un disegno da bambino originale che richiama l’idea. Annotato nella specifica.
- **Permanent Marker è sotto Apache 2.0**, non SIL OFL: licenza libera equivalente, ammessa dalla ricetta.
- **Tre caratteri di titolo in un tema:** VT323 per il chiaro, Permanent Marker per lo scuro, per la locandina e per l’etichetta del risultato nel chiaro, che lega i due schemi.
- Ricetta, attività 1: gli screenshot di pagina iniziale e di un tema esistente sono stati fatti nel browser integrato con `npm run dev`, non allegati.
- I design system dell’account (Atmospheric, Marginalia, Oracolo, Turn One Ready) non sono stati usati: il sito ha il proprio sistema di variabili.

#### Verifiche

Superate:

- `node docs/design/contrasto.mjs stranger-things-chiaro` e `… stranger-things-scuro`: uscita 0, tutte le coppie sopra soglia (la più stretta: testo del pulsante primario scuro, 4,62:1).
- `node docs/design/contrasto.mjs` su tutte le palette: uscita 0.
- Licenze dei caratteri verificate sui file del repository `google/fonts`.
- La specifica ha tutte le sezioni del modello `docs/design/lotr.md`.

Non eseguite: `npm test`, `lint` e `build` non servono, perché la fase non tocca codice. L’unico file eseguibile cambiato è `contrasto.mjs`, provato con i comandi sopra.

#### Limiti e lavoro residuo

- Le tavole non mostrano le altre cinque sezioni; F05 le rivede nei due schemi.
- Le spore con tre velocità potrebbero chiedere due pseudo-elementi; prestazioni da provare su telefono (vedi «Punti aperti per F05» nella specifica).
- Le tavole sono file `.dc.html` nell’Artifact, non nel repository: il link nella specifica è l’unico riferimento.

#### Strumento e modello

Claude Code, Opus (modello principale); ricerca dei riferimenti delegata a un subagent Haiku. Consumo reale non misurato.

## F04 — Stranger Things: esercizi

- **Ricetta:** tipo B, in una sola fase (mondo facile).
- **Modello / effort:** Claude Code Opus · Codex Sol; `medium`. Testi per gli studenti e giudizio sul risultato di ogni query, come F21 e F22 del piano archiviato.
- **Dipendenze:** F02.
- **Consumo stimato:** alto. 60–80 esercizi con consegna, due suggerimenti e query eseguita e controllata; probabilmente più di una sessione, ripresa dal capitolo in corso.
- **Incertezza:** media. Cresce se tre tabelle con due chiavi esterne non bastano a 18 join distinti: in quel caso proponi a Marco di fermarti più in basso nella forbice.
- **Punto di ripresa:** distribuzione approvata; poi ogni capitolo completato, con il suo commit intermedio.

Specifico di questa fase:

- Primo mondo facile: le consegne si leggono senza aver visto la serie; quando serve un fatto della serie, la consegna rimanda alla «Traccia».
- Riporta nel passaggio di consegne quante sessioni sono servite e, se noto, il consumo osservato: F05 lo usa per tarare le fasi B degli altri mondi.

### Passaggio di consegne

#### Decisioni ed esito

Completata il 2026-12-02. `themes/stranger-things/esercizi.ts` contiene 72 esercizi, da `ex-001` a `ex-072`, ognuno con la query attesa eseguita su SQLite e il risultato confrontato con la consegna.

Distribuzione approvata da Marco il 2026-12-02 così come proposta, contata con uno script sul file:

| Capitolo | Facile | Medio | Difficile | Totale |
| --- | --- | --- | --- | --- |
| `una-tabella` | 12 | 10 | 4 | 26 |
| `join` | 7 | 8 | 3 | 18 |
| `aggregazioni` | 7 | 9 | 4 | 20 |
| `sottoquery-viste` | 2 | 4 | 2 | 8 |
| Totale | 28 | 31 | 13 | 72 |

Parole chiave coperte: `SELECT`, `WHERE` con `AND` e `OR`, `ORDER BY` e `DESC`, `DISTINCT`, `LIMIT`, `IS NULL`, `IS NOT NULL`, `BETWEEN`, `IN` con elenco e con sottoquery, `NOT IN`, `LIKE`, `NOT LIKE`, `LENGTH`, `AS`, concatenazione con `||`, `STRFTIME`; `JOIN` fra due e tre tabelle, `LEFT JOIN` con `IS NULL`; `COUNT`, `COUNT(DISTINCT …)`, `SUM`, `AVG`, `MIN`, `MAX`, `ROUND`, `GROUP BY`, `HAVING`; sottoquery scalari e annidate senza correlazione. Esclusi per il livello facile, come approvato: viste, `WITH`, `UNION`, `EXISTS`, sottoquery correlate o nel `FROM`, `CASE`, autojoin, prodotto cartesiano, indici.

Ogni id fisso sta nella consegna, con la tabella che lo definisce, solo nei capitoli `una-tabella` e `aggregazioni`; dai join in poi si filtra con il numero della stagione, con il titolo o con il nome. Nessuna consegna richiede di aver visto la serie: i fatti necessari sono nei dati o nella consegna, e la «Traccia» non è servita.

Commit intermedi: `288bfe6` (una tabella), `a246f6a` (join), `351982a` (aggregazioni), `0e97935` (sottoquery).

Nessuna riga aggiunta a `dati.sql`.

#### Scostamenti dal dettaglio

- Ricetta, passo 2: gli esercizi `ex-066` ed `ex-067` chiedono nella consegna di non usare `ORDER BY` o `JOIN`, per allenare la sottoquery. La verifica controlla solo il risultato e accetta anche le altre soluzioni.
- `ex-043` filtrava la stagione con un id fisso; corretto prima del commit con un `JOIN` su `stagioni.numero`, come chiede la ricetta dal capitolo dei join.
- Passata finale di `scrittura-umana.md`: tolti quattro «vi» di luogo (`ex-043`, `ex-051`, `ex-056`, `ex-062`), riscritte la consegna di `ex-053` e due suggerimenti.

#### Verifiche

Superate:

- Script nella cartella temporanea della sessione che esegue ogni query attesa con `sqlite3` e stampa consegna e risultato, capitolo per capitolo: tutti i 72 risultati controllati sulla consegna, almeno una riga ciascuno.
- `npm run check:themes`: uscita 0; stranger-things 72 esercizi, 0 problemi, 0 avvisi.
- `npm test` (307 test), `npm run lint`, `npm run build`: uscita 0.
- `node scripts/classifica-dati.ts --controlla`: uscita 0 (mondo in bozza escluso).
- Procedura manuale nel browser integrato dell’app con `npm run dev`, dieci esercizi: `ex-002` ed `ex-019` (una tabella), `ex-029` ed `ex-035` (join), `ex-048`, `ex-055` ed `ex-062` (aggregazioni), `ex-065`, `ex-068` ed `ex-072` (sottoquery). Per ognuno una risposta sbagliata è stata respinta con «Non ancora» e una giusta, scritta in modo diverso dalla query attesa, accettata con «Esercizio risolto». Su `ex-026` il primo suggerimento si apre gratis, perché è il primo aiuto del tema, e il secondo mostra il costo di 8 punti.

Non eseguite: nessuna.

#### Limiti e lavoro residuo

- Con tre tabelle in catena i join si ripetono nella forma: personaggi con episodi, episodi con stagioni, la catena intera e il `LEFT JOIN` per gli episodi senza debutti. La varietà viene da date, durate e testi, come previsto nei «Numeri attesi».
- `ex-041` ed `ex-071` restituiscono gli stessi 13 personaggi con due tecniche diverse (soglia fissa di 70 minuti contro la media, 64,6 minuti); le colonne sono diverse e `check:themes` non li segnala.
- Le prove nel browser hanno lasciato punti e progressi di prova nel `localStorage` del browser integrato, su `localhost:5173`.

#### Strumento e modello

Claude Code, Opus. Una sola sessione, senza subagent. Consumo reale non misurato.

## F05 — Stranger Things: veste, icone e uscita dalla bozza

- **Ricetta:** tipo D.
- **Modello / effort:** Claude Code Opus · Codex Sol; `medium`. Le icone nuove solo su Claude Opus.
- **Dipendenze:** F03, F04.
- **Consumo stimato:** medio. Icone tematiche nuove e confronto con le tavole; in più la revisione della ricetta.
- **Incertezza:** media. Cresce con il numero di icone da disegnare.
- **Punto di ripresa:** veste applicata e confrontata con le tavole, prima delle icone.

Specifico di questa fase, dopo la ricetta:

- È il primo mondo facile pubblicato: controlla sul tavolo e nel mazzo che Stranger Things stia sopra Star Wars e Il Signore degli Anelli (F01).
- **Revisione della ricetta.** Rileggi i passaggi di consegne di F02–F05, con gli scostamenti, e correggi `ricetta.md`: passi mancanti o inutili, stime di consumo, criteri che non hanno colto un difetto. Poi aggiorna i file dei mondi successivi dove la lezione li tocca (per esempio le stime di consumo delle fasi B). Elenca le modifiche nel passaggio di consegne, con il motivo.

### Passaggio di consegne

#### Decisioni ed esito

Fase completata il 2026-12-04. Stranger Things ha la veste della specifica nei due schemi, la locandina a quaderno e sei icone tematiche nuove. `draft` è tolto dal manifest e i dati della classifica sono rigenerati (lotr 140, star-wars 150, stranger-things 72 esercizi).

Decisioni di Marco:

- tutte e sei le icone proposte in F03 si creano, e il d20 compare accanto a «Risolto»;
- d20 ridisegnato due volte, la seconda dalla proiezione vera dell’icosaedro vista di faccia, con un’unica scala verticale;
- cassetta con una bobina più grande dell’altra e un nastro per bobina, che scende dal lato esterno in diagonale verso l’esterno;
- le sei icone approvate tutte insieme sul foglio a 128 px.

Manifest: `icons` con `solved: 'd20'`, `empty: 'flashlight'`, `session: 'bicycle'`, `reset: 'cassette-tape'`; emblema `walkie-talkie` nello schema chiaro e `christmas-light` nello scuro. Le icone sono nel commit `a42eaeb` del repo `icone`, su `dev`, e in copia in `themes/stranger-things/icone/`.

Dopo la chiusura, il 2026-12-05, Marco ha chiesto un demogorgone da una sua reference: la prima versione sembrava una stella di Natale, la seconda (cinque petali separati attorno a due mascelle dentate) è approvata. `demogorgon` (commit `fa6bffb` del repo `icone`) è ora l’emblema dello schema scuro; `christmas-light` resta nella libreria ma esce dal tema, mentre le lucine restano come decorazione nel CSS.

Revisione della ricetta (`ricetta.md`) e dei mondi successivi:

- regole comuni: le wiki di Fandom rispondono HTTP 402, bastano Wikipedia e TVmaze (F02 lo ha scoperto a metà ricerca);
- tipo C, nuovo passo 3: disegnare la barra comune di oggi e la riga del saldo sulla locandina, provare a 375 px i titoli lunghi, sapere che i pulsanti secondari sono `button:not(.primary)`. Le tavole di F03 avevano una barra superata e la locandina senza saldo: in F05 il mago è stato spostato e due misure dei titoli ridotte;
- tipo D, «Accorgimenti»: `#` nei data URI da scrivere `%23`, SVG delle tavole letti dall’Artifact, foglio delle icone a 128, 24 e 16 px con l’uso, solidi dalla proiezione vera, service worker da sganciare in `preview`, `confirm()` nel riquadro del browser, suite e2e che non prova i mondi nuovi. Ciascuno è costato tempo in questa fase;
- indice del piano: la nota sui consumi riporta quelli reali di Stranger Things, ogni fase in una sessione;
- `mondo-dragon-ball.md` e `mondo-sherlock-holmes.md`, fase B: la stima «probabilmente più di una sessione» lascia il posto al dato di F04 (72 esercizi in una sessione).

La guida «Aggiungere un tema» del `README.md` non aveva passi sbagliati: non è cambiata.

#### Scostamenti dal dettaglio

- I file di licenza dei caratteri si chiamano `VT323-OFL.txt` e `PermanentMarker-LICENSE.txt`, non `OFL.txt` e `LICENSE.txt`: nella stessa cartella `fonts/` i due nomi generici non distinguono i caratteri.
- Locandina: il mago è più piccolo e più in alto della tavola (84 × 130 px in 138, 40 invece di 104 × 160 in 118, 96), perché la riga del saldo, assente dalla tavola, gli si sovrapponeva.
- A 375 px i titoli e il nome del tema sono più piccoli della specifica (chiaro 44 e 32 px, scuro 38 e 24 px): «Addestramento» con le misure della specifica era largo 366 px in 343 disponibili.
- Spore: un solo pseudo-elemento fisso con quattro strati radiali, invece di uno per strato; le velocità della specifica sono approssimate a 10, 13 e 3 px/s.
- Schema chiaro: griglia dell’altoparlante e LED stanno nello stesso `::after` con una maschera; l’ombra interna della griglia è resa con un gradiente.
- Schema scuro: la lampadina accesa è l’indicatore della sezione, che il guscio sposta con la sua animazione.
- Barra comune e intestazione seguono il guscio di oggi, non la barra della tavola (che aveva «Tutti i temi»).

#### Verifiche

Superate:

- `npm run check:themes`: uscita 0, Stranger Things con 72 esercizi, nessun problema né avviso;
- `npm run classifica:dati` e `node scripts/classifica-dati.ts --controlla`: uscita 0, il mondo è nel file;
- `node docs/design/contrasto.mjs stranger-things-chiaro` e `stranger-things-scuro`: uscita 0;
- `npm test` (308 test), `npm run lint`, `npm run build` (i caratteri entrano in `dist`): nessun errore;
- `npm run test:e2e`: 7 superati (la suite non prova il mondo nuovo, vedi limiti);
- `python3 tools/validate.py` nel repo `icone`: nessun errore, solo avvisi di copertura che non bloccano.

Procedura manuale con `npm run build && npm run preview`:

1. A 375 px il mazzo comincia da Stranger Things («1 di 10»). A 1280 px, con `npm run dev`, Stranger Things sta in cima al mucchio, sopra Star Wars e Il Signore degli Anelli. La scheda dice «Livello facile · Consigliato per cominciare», 3 tabelle con 103 righe e 72 esercizi (28 facili, 31 medi, 13 difficili).
2. Le sei sezioni funzionano nei due schemi a 1280 px. A 375 px ci sono schermate della sandbox nei due schemi e dell’addestramento nel chiaro, e la larghezza dei titoli è misurata in tutte le sezioni e nei due schemi. Nessun errore in console e nessuna violazione della CSP.
3. `ex-001` risolto dà 10 punti, il saldo passa a 10 e il d20 compare accanto a «Risolto». Il saldo di Star Wars resta 0. «Azzera i progressi» di Stranger Things azzera solo quel mondo (epoca 1) e lascia intatto Star Wars, con il suo `ex-001` risolto.

Non eseguite: la prova su un telefono vero (spore, prestazioni, `prefers-reduced-motion`); il confronto puntuale a 375 px di tutte le sezioni con le tavole, oltre a quelle elencate.

#### Limiti e lavoro residuo

- `npm run test:e2e` non prova Stranger Things: estendere la suite tocca `e2e/portale.spec.ts`, un file comune, e va deciso con Marco.
- Spore e lampadina sono animazioni continue: con riduzione del movimento si fermano, ma le prestazioni su un telefono vero non sono misurate.
- Nei browser di prova (`localhost:4180` e `localhost:5173`) restano progressi di test nel `localStorage`.
- **Promemoria per Marco:** pubblicare (merge di `dev` in `main`) e ripubblicare il servizio della classifica, senza cui gli esercizi di Stranger Things non entrano in classifica; poi la prova sul sito pubblicato.

#### Strumento e modello

Claude Code, Opus 5.5.
