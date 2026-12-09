# Mondo — Dragon Ball

- **Livello:** facile. **Id:** `dragon-ball` (confermato da Marco in F06, 2026-12-06).
- **Fasi:** F06 (A), F07 (C), F08 (B), F09 (D).
- **Stato del dettaglio:** abbozzo, da rifinire in F05 con ciò che Stranger Things ha insegnato e, all’apertura della fase A, con Marco.

La procedura di ogni fase è in [`ricetta.md`](ricetta.md), tipo indicato in testa alla fase. Qui ciò che vale solo per questo mondo.

## Il mondo

Da `docs/mondi.md`: molto noto in Italia, con Dragon Ball Super fra i fumetti più venduti nel 2025. Nato intermedio in F08 di `portale-v2`, passato a facile da Marco il 2026-11-24: il dominio si riduce a tre o quattro tabelle.

### Abbozzo del dominio

| Tabella | Contenuto | Chiave esterna |
| --- | --- | --- |
| `saghe` | serie (Dragon Ball, Z, Super…), ordine, episodi | — |
| `combattenti` | nome, razza, pianeta d’origine (colonne di testo) | `saga_id` → `saghe`: saga del debutto |
| `trasformazioni` | nome, ordine | `combattente_id` → `combattenti` |

Tre tabelle, due chiavi esterne, solo uno a molti. Rispetto all’abbozzo intermedio escono tornei e partecipazioni (molti a molti), razze e pianeti come tabelle, il maestro come autoassociazione: restano idee per un eventuale mondo intermedio, non per questo.

### Rischi

- I livelli di potenza sono incoerenti fra le fonti: non usarli come dato.
- Toei e Shueisha: politica sui progetti dei fan da verificare in A.
- Quale serie: Dragon Ball, Z, Super, o tutte? Da decidere in A con Marco, perché cambia saghe e combattenti.
- Violenza da fumetto: nessun dato sugli esiti dei combattimenti.

### Numeri attesi

60–80 esercizi; capitoli 6–8 completi, 9 solo con sottoquery semplici.

### Idee per la veste

Non vincolanti: chiaro «il cielo sopra l’isola del Genio», scuro «lo spazio»; nessuna sfera del drago identica all’originale.

### Fonti

Consultate il 2026-12-06 da subagent Haiku; i file di lavoro, con l’URL di ogni riga, sono rimasti nella cartella temporanea della sessione. Opera: le serie televisive *Dragon Ball* (1986, 153 episodi), *Dragon Ball Z* (1989, 291) e *Dragon Ball Super* (2015, 131), numerazione giapponese.

- Saghe di *Dragon Ball* e *Dragon Ball Super*, con le date d’inizio: Wikipedia inglese, [List of Dragon Ball episodes](https://en.wikipedia.org/wiki/List_of_Dragon_Ball_episodes) e [List of Dragon Ball Super episodes](https://en.wikipedia.org/wiki/List_of_Dragon_Ball_Super_episodes); inizi confrontati con [Kanzenshuu, Dragon Ball story arcs](https://www.kanzenshuu.com/wiki/Dragon_Ball_story_arcs).
- Saghe di *Dragon Ball Z*: [guida agli episodi di Kanzenshuu](https://kanzenshuu.com/episode/dbz) e Wikipedia giapponese, «ドラゴンボールZ»; nomi italiani da Wikipedia italiana, «Episodi di Dragon Ball Z». Le date sono state controllate fra loro: cadono tutte di mercoledì (di domenica per *Super*) e fra due inizi passano almeno tante settimane quanti episodi.
- Debutti dei combattenti: campo «Anime Debut» delle pagine dei personaggi di Kanzenshuu (`https://www.kanzenshuu.com/wiki/<Nome>`), ridotto alla saga.
- Nomi italiani: Wikipedia italiana, «Personaggi di Dragon Ball» e voci dei singoli personaggi, dove danno il nome del doppiaggio; gli altri seguono il doppiaggio Mediaset e *Dragon Ball Super*, approvati da Marco senza una fonte scritta (vedi «Limiti»).
- Trasformazioni: [Kanzenshuu, Dragon Ball Transformations](https://www.kanzenshuu.com/wiki/Dragon_Ball_Transformations) e i riassunti di [List of Dragon Ball Super episodes](https://en.wikipedia.org/wiki/List_of_Dragon_Ball_Super_episodes).
- Politica di Toei e Shueisha sui progetti dei fan: nessuna pagina ufficiale trovata; Shueisha Games ha solo [linee guida per i giochi](https://shueisha-games.com/en/guideline/posting_guidelines/). Il mondo usa solo nomi, come deciso per le opere protette.
- Fandom non è stato usato (HTTP 402).

## F06 — Dragon Ball: dominio, database e traccia

- **Ricetta:** tipo A.
- **Modello / effort:** Claude Code Opus · Codex Sol; `medium`. Si decide la forma del database e si scrive la traccia per gli studenti.
- **Dipendenze:** F05.
- **Consumo stimato:** medio. Ricerca dei dati delegata ai subagent; tre o quattro tabelle.
- **Punto di ripresa:** dominio e schema approvati da Marco, prima di `dati.sql`.

Specifico di questa fase:

- Proponi a Marco una colonna numerica che regga le aggregazioni al posto dei livelli di potenza (per esempio episodi della saga, ordine delle trasformazioni, anno di debutto).

### Passaggio di consegne

#### Decisioni ed esito

Completata il 2026-12-06. `themes/dragon-ball/` in bozza: manifest, `schema.sql`, `dati.sql` (23 saghe, 68 combattenti, 37 trasformazioni), `er.ts`, `logico.ts`, `traccia.md` («Il registro del club di anime»), `esercizi.ts` vuoto; `stile.css` e `locandina.css` restano i segnaposto del generatore, per F09.

Decisioni di Marco (2026-12-06):

- **Serie:** *Dragon Ball*, *Z* e *Super*; fuori GT (continuità alternativa), Kai (rifacimento di Z) e Daima.
- **Dominio e schema approvati** come proposti: `id` `dragon-ball`; `saghe` (`serie` con tre valori, `numero`, `nome`, `episodio_inizio`, `episodio_fine`, `data_inizio`), `combattenti` (`nome`, `razza` con sette valori, `pianeta` NULL, `schieramento` al debutto, `saga_id` del debutto), `trasformazioni` (`combattente_id`, `nome`, `ordine`, `capelli` NULL). Colonne numeriche al posto della potenza: episodi della saga (`episodio_fine - episodio_inizio + 1`), data d’inizio, ordine delle trasformazioni.
- Motto: «Oltre il Super Saiyan c’è sempre un altro JOIN.»
- **Nomi italiani** non confermati da una fonte approvati così (vedi «Limiti»).
- **Traccia approvata** senza modifiche; dopo l’approvazione la passata di `scrittura-umana.md` ha riscritto una frase con un «vi» di luogo.

Numeri utili per F08: debutti per serie 24, 31 e 13; quattro saghe senza debutti (22° Torneo Tenkaichi, Freezer, Garlic Jr., Golden Freezer), utili per `LEFT JOIN` e `IS NULL`; Freezer debutta nella saga di Namecc, non in quella col suo nome. 55 combattenti senza trasformazioni, 13 con almeno una (Goku 8, Vegeta 6, Freezer 5). Pianeta NULL per 28 combattenti; capelli NULL per 15 trasformazioni. Schieramento: 44 avversari, 17 alleati, 7 neutrali. Razze: 19 terrestri, 17 altro, 10 Saiyan, 9 divinità, 6 cyborg, 4 namecciani, 3 razza di Freezer. Nomi con parti comuni per `LIKE`: «Piccolo» (due combattenti), «Torneo» (cinque saghe), «Super Saiyan» (18 trasformazioni). Date d’inizio dal 1986 al 2017, utili per `strftime`.

#### Scostamenti dal dettaglio

- **Serie come colonna di `saghe`**: l’abbozzo metteva una riga per serie; ora una riga per saga (Saiyan, Namecc, Cell…), con la serie fra tre valori. Approvato.
- **Colonne nuove**: `pianeta` e `schieramento` in `combattenti`, `capelli` in `trasformazioni`; `episodio_inizio`, `episodio_fine` e `data_inizio` in `saghe`. Approvate.
- **Razze**: «cyborg» per C-16…C-20, il Dottor Gelo e Cell, come nel doppiaggio italiano («Saga dei cyborg»); i terrestri comprendono gli animali parlanti (Oolong, Puar, Shu); «razza di Freezer» per Freezer, Re Cold e Frost; Zarbon, Dodoria e la squadra Ginew in «altro».
- **Trasformazioni**: forme oltre quella con cui il combattente debutta (Freezer da «Seconda forma», Cell da «Forma semiperfetta», Majin Bu da «Super Bu»); escluse le forme solo del manga o dei film (Ultra Ego, Black Freezer, Gohan Beast), le fusioni (Gotenks, Vegeth, Gogeta, Zamasu fuso) e la tecnica Kaiohken. Black Goku non è fra i combattenti.
- **Nomi delle saghe** scritti per questo mondo dove Wikipedia italiana non ne dà (*Dragon Ball* e *Super*); per *Dragon Ball* le saghe 7 e 9 prendono il nome dal torneo (Kanzenshuu) invece che da Tenshinhan e Piccolo (Wikipedia inglese).
- Ricetta: la lezione `leggere-un-dominio.mdx` del libro non è più in `volumes/archivista/`; modello della traccia preso da quella di Stranger Things.

#### Verifiche

Superate:

- `sqlite3 :memory: … PRAGMA foreign_key_check;`: nessun output, uscita 0.
- `npm run check:themes`: uscita 0 (dragon-ball: 0 esercizi, ER su 3 tabelle, 2 linee nel modello logico, 0 problemi).
- `npm test` (308 test), `npm run lint`, `npm run build`: nessun errore.
- `node scripts/classifica-dati.ts --controlla`: uscita 0, mondo escluso.
- Procedura manuale nel browser integrato dell’app con `npm run dev`: locandina vera sul tavolo (la «In arrivo» di Dragon Ball sparisce); «Traccia», «Schema ER», «Modello logico» e «Sandbox» a 1280 e a 375 px, senza scorrimento orizzontale della pagina; nella sandbox i conteggi delle tre tabelle danno 23, 68 e 37.
- Con `npm run build` e l’anteprima: Dragon Ball solo come locandina «In arrivo», `#/dragon-ball/sandbox` dà «Pagina non trovata», nessun dato del mondo nel pacchetto.

Non eseguite: nessuna.

#### Limiti e lavoro residuo

- **Nomi italiani senza fonte scritta**, approvati da Marco: Muten, Lunch, Taobaibai, Baba, Radish, Re Kaioh, Capitano Ginew, Jeeth, Butta, Darbula, Zeno, Beerus. Wikipedia italiana dà per molti personaggi di *Dragon Ball* i nomi del primo doppiaggio (Iamko, Riff, Al Satan, Jirobay): il mondo segue quello Mediaset e di *Super* (Yamcha, Jiaozi, Il Grande Mago Piccolo, Yajirobei). Piccolo con il nome di oggi, non «Junior».
- **Debutti ridotti alla saga**: Kanzenshuu dà valori sospetti per Re Kaioh (Z 126) e Mr. Satan (Z 200); tenute le saghe in cui compaiono di sicuro (saga dei Saiyan, torneo di Cell). Il Supremo nella saga del 23° Torneo, come Mr. Popo: la sua pagina su Kanzenshuu è una disambiguazione. Tenshinhan e Jiaozi debuttano negli ultimi episodi della saga di Baba (82).
- **Confini delle saghe** discordi fra le fonti (Z: cyborg 118–139 per Kanzenshuu, 118–147 per Wikipedia italiana; *Super*: Kanzenshuu divide 1–27 in 1–14 e 15–27). La traccia lo dice. Date d’inizio di molte saghe da una sola fonte.
- **Trasformazioni**: ordine dato dalla prima comparsa nell’anime; nomi in italiano dove il doppiaggio è incerto («Forma semiperfetta», «Bu puro», «Super Saiyan berserk» di Kale con capelli verdi).
- Politica di Toei sui progetti dei fan non trovata: resta la regola del piano (solo nomi, nessuna immagine).

#### Strumento e modello

Claude Code, Opus (modello principale); ricerche delegate a quattro subagent Haiku. Consumo reale non misurato.

## F07 — Dragon Ball: studio della veste

- **Ricetta:** tipo C.
- **Modello / effort:** solo Claude Code Opus; `medium`. Usa l’Artifact «Design».
- **Dipendenze:** F06.
- **Consumo stimato:** medio. Pesano le iterazioni con Marco sulle tavole.
- **Punto di ripresa:** direzione scelta da Marco fra le due proposte, prima di rifinirla.

### Passaggio di consegne

#### Decisioni ed esito

Completata il 2026-12-09. Specifica in `docs/design/dragon-ball.md`, palette `dragon-ball-chiaro` e `dragon-ball-scuro` in `docs/design/contrasto.mjs`. Tavole nell’Artifact «Design» [SQL Academy — veste Dragon Ball](https://claude.ai/artifact/WNQhdu1MQAqY3X1nhvxaqk), privato.

Decisioni di Marco:

- **Due schemi**, con il selettore (2026-12-06).
- **Direzione:** fra le due proposte (A «l’isola sotto il cielo / la notte del drago», B «la tavola del manga / l’aura») Marco ha scelto A per intero: chiaro, scuro e locandina (2026-12-09).
- **Lampo dello scuro** che si accende ogni tanto, fermo con il movimento ridotto (2026-12-09).
- **Goku sulla nuvola** nel solo chiaro, dietro il nome della sezione, con la coda che va dall’inizio delle sezioni alla nuvola (2026-12-09, dopo l’approvazione delle tavole; tavola nuova `V-sezioni-chiaro`). Goku si disegna in F09 dalle reference di Marco; c’è anche un file EPS, da usare solo se è di Marco o ha una licenza che lo permette.
- **Tavole approvate** il 2026-12-09, pagina «Veste scelta»: `V-chiaro-1280`, `V-scuro-1280`, `V-chiaro-375`, `V-scuro-375`, `V-stati-chiaro`, `V-stati-scuro`, `V-locandina`, poi `V-sezioni-chiaro`.

Icone tematiche proposte per F09 (da confermare con Marco): `flying-cloud` (emblema chiaro), `energy-orb` (emblema scuro, sfera senza stelle), `capsule` (azzeramento), `fighting-stick` (sessione), `radar` (stati vuoti), `palm-island` (risolto o sezione Sandbox).

Lacune del contratto: nessuna. Nuvola e sfera usano `.sections-indicator::after`, il lampo `.theme[…][data-scheme='scuro']::before`, come le spore di Stranger Things.

#### Scostamenti dal dettaglio

- **Idee per la veste seguite solo in parte:** il chiaro è «il cielo sopra un’isola», come nell’abbozzo; lo scuro non è «lo spazio» ma «la notte del drago», per non ripetere il cielo stellato di Star Wars.
- **Colori del chiaro corretti dopo la scelta:** arancione da `#C2410C` a `#B23A0A` e bordi dei controlli da `#5F7A93` a `#4F6A85`, perché sul cielo in alto non arrivavano a 3:1; la locandina ha il mare più alto, perché il titolo bianco sul mare chiaro era a 3,97:1. Le tavole approvate hanno già i valori corretti; le proposte iniziali no.
- **Titolo della sezione a 32 px a 375 px:** Mochiy Pop One è largo e «Addestramento» non starebbe nella riga con l’icona a una misura più grande.
- **Coda della nuvola dall’inizio delle sezioni** invece che dietro la direzione di marcia: la seconda avrebbe chiesto un’aggiunta al contratto (direzione e distanza del viaggio dal guscio), la prima si fa con il solo CSS del tema. Scelta di Marco.
- **Un solo carattere di titolo** (Mochiy Pop One) per i due schemi e la locandina, invece di uno per schema come in Stranger Things.
- Ricetta, attività 1: le schermate di pagina iniziale, Stranger Things e Dragon Ball in bozza sono state fatte nel browser integrato con `npm run dev`, non allegate. I design system dell’account non sono stati usati: il sito ha il proprio sistema di variabili, come in F03.

#### Verifiche

Superate:

- `node docs/design/contrasto.mjs dragon-ball-chiaro` e `… dragon-ball-scuro`: uscita 0, tutte le coppie sopra soglia (le più strette: bordo dei controlli sul cielo in alto, 3,26:1, e icone d’accento sul cielo in alto, 3,47:1).
- `node docs/design/contrasto.mjs` su tutte le palette: uscita 0.
- Licenza di Mochiy Pop One verificata su `OFL.txt` e `METADATA.pb` del repository `google/fonts`.
- Righe d’esempio delle tavole controllate con `sqlite3` su `schema.sql` e `dati.sql` del tema.
- La specifica ha tutte le sezioni del modello `docs/design/lotr.md` e `docs/design/stranger-things.md`.

Non eseguite: `npm test`, `lint` e `build` non servono, perché la fase non tocca codice. L’unico file eseguibile cambiato è `contrasto.mjs`, provato con i comandi sopra.

#### Limiti e lavoro residuo

- Goku sulla nuvola è un segnaposto nelle tavole: disegno, formato e leggibilità delle voci sopra di lui in F09 (vedi «Punti aperti per F09» nella specifica).
- Il file di Mochiy Pop One pesa circa 5 MB (caratteri giapponesi): F09 lo riduce ai caratteri latini prima di metterlo nel tema.
- Le tavole non mostrano le altre cinque sezioni, né il lampo in movimento; F09 le rivede nei due schemi.
- Le tavole sono file `.dc.html` nell’Artifact, non nel repository: il link nella specifica è l’unico riferimento.

#### Strumento e modello

Claude Code, Opus. Consumo reale non misurato.

## F08 — Dragon Ball: esercizi

- **Ricetta:** tipo B, in una sola fase (mondo facile).
- **Modello / effort:** Claude Code Opus · Codex Sol; `medium`. Testi per gli studenti e giudizio sul risultato di ogni query.
- **Dipendenze:** F06.
- **Consumo stimato:** alto. 60–80 esercizi; i 72 di Stranger Things (F04) sono stati scritti e verificati in una sessione sola.
- **Punto di ripresa:** distribuzione approvata; poi ogni capitolo completato, con il suo commit intermedio.

### Passaggio di consegne

#### Decisioni ed esito

Completata il 2026-12-09. 72 esercizi in `themes/dragon-ball/esercizi.ts` (`ex-001`–`ex-072`), tutti con la query attesa eseguita su SQLite e il risultato controllato sulla consegna, con almeno una riga. Il mondo resta in bozza fino a F09.

Distribuzione approvata da Marco il 2026-12-09 così come proposta, uguale a quella di Stranger Things; contata con uno script sul file:

| Capitolo | Facile | Medio | Difficile | Totale |
| --- | --- | --- | --- | --- |
| `una-tabella` | 12 | 10 | 4 | 26 |
| `join` | 7 | 8 | 3 | 18 |
| `aggregazioni` | 7 | 9 | 4 | 20 |
| `sottoquery-viste` | 2 | 4 | 2 | 8 |
| Totale | 28 | 31 | 13 | 72 |

Parole chiave coperte: `SELECT`, `WHERE` con `AND` e `OR`, `ORDER BY` e `DESC`, `DISTINCT`, `LIMIT`, `IS NULL` (pianeta, capelli), `IS NOT NULL`, `BETWEEN` su date e su episodi calcolati, `IN` con elenco e con sottoquery, `NOT IN`, `LIKE` («torneo», «Super Saiyan», «Piccolo»), `LENGTH`, `AS`, concatenazione con `||`, `STRFTIME`; colonna calcolata `episodio_fine - episodio_inizio + 1`; `JOIN` fra due e tre tabelle, `LEFT JOIN` con `IS NULL` (saghe senza debutti, combattenti senza trasformazioni); `COUNT`, `COUNT(DISTINCT …)`, `SUM`, `AVG`, `MIN`, `MAX`, `ROUND`, `GROUP BY` su una e due colonne, `HAVING`; sottoquery scalari, con `IN` e `NOT IN`, una annidata su due livelli, nessuna correlata. Esclusi, come approvato per il livello facile: viste, `WITH`, `UNION`, `EXISTS`, sottoquery correlate o nel `FROM`, `CASE`, autojoin, prodotto cartesiano.

Id fissi solo dove la ricetta li ammette, scritti nella consegna con la loro tabella: `ex-015` (saga 11, una tabella) ed `ex-048` (Goku, id 1, aggregazioni). Dai join in poi si filtra per nome; `ex-069` trova la saga di Freezer con una sottoquery.

Righe aggiunte ai dati: nessuna.

#### Scostamenti dal dettaglio

- **Nessun commit intermedio per capitolo** (ricetta, attività 4): i quattro capitoli sono stati scritti di seguito e verificati insieme, con lo script e `check:themes` eseguiti prima del commit di chiusura, che è l’unico della fase.
- `ex-072` mostra anche `combattente_id`: senza, due righe del risultato erano identiche («Super Saiyan», ordine 1, di Cabba e Caulifla).

#### Verifiche

Superate:

- Script nella cartella temporanea della sessione che esegue con `sqlite3` le 72 query attese sul database del tema: nessuna con zero righe, ogni risultato riletto sulla consegna.
- `npm run check:themes`: uscita 0; dragon-ball con 72 esercizi, 0 problemi, 0 avvisi.
- `npm test` (308 test), `npm run lint`, `npm run build`: nessun errore.
- `node scripts/classifica-dati.ts --controlla`: uscita 0 (il mondo in bozza resta escluso).
- Procedura manuale con `npm run dev` nel browser integrato dell’app: dieci esercizi (`ex-001`, `ex-002`, `ex-024`, `ex-030`, `ex-036`, `ex-044`, `ex-053`, `ex-061`, `ex-068`, `ex-072`, almeno due per capitolo), per ciascuno una risposta sbagliata respinta con «Non ancora» e una giusta accettata con la notifica «Esercizio risolto»; in `ex-040` il primo suggerimento si apre gratis e il successivo mostra il costo di 5 punti.

Non eseguite: nessuna.

#### Limiti e lavoro residuo

- I progressi delle prove restano nel `localStorage` del browser integrato, sul mondo in bozza: non toccano il sito pubblicato.
- Passata di `scrittura-umana.md` fatta su consegne e suggerimenti: due suggerimenti riscritti (`ex-045`, `ex-056`).

#### Strumento e modello

Claude Code, Opus. Consumo reale non misurato.

## F09 — Dragon Ball: veste, icone e uscita dalla bozza

- **Ricetta:** tipo D.
- **Modello / effort:** Claude Code Opus · Codex Sol; `medium`. Le icone nuove solo su Claude Opus.
- **Dipendenze:** F07, F08.
- **Consumo stimato:** medio. Icone tematiche nuove e confronto con le tavole.
- **Punto di ripresa:** veste applicata e confrontata con le tavole, prima delle icone.

### Passaggio di consegne

#### Decisioni ed esito

Completata il 2026-12-09. Dragon Ball esce dalla bozza ed è pronto da pubblicare.

- **Veste:** `themes/dragon-ball/stile.css` applica la specifica nei due schemi. Il chiaro ha il cielo con le nuvole, l’orizzonte dorato, la nuvola gialla dietro la voce attiva e la coda che parte dalla prima sezione. Lo scuro ha il bagliore verde, il lampo che si accende ogni 13 s con la luce verde sulla pagina e la sfera accesa con la linea sotto la voce attiva. Movimento ridotto: lampo fermo, senza bagliore.
- **Locandina:** `themes/dragon-ball/locandina.css`, con l’SVG della tavola `V-locandina`. Banda del retro come proposta nella specifica.
- **Carattere:** `fonts/MochiyPopOne-Regular-latino.woff2` (22 KB, 24 KB nel build) con `fonts/MochiyPopOne-OFL.txt`, dal file di `google/fonts` (5,2 MB). Comando: `pyftsubset MochiyPopOne-Regular.ttf --unicodes="U+0020-007E,U+00A0-00FF,U+0152-0153,U+2013-2014,U+2018-201A,U+201C-201E,U+2026,U+20AC" --flavor=woff2 --layout-features='*'`.
- **Icone:** sette RB nuove, commit `40e0bb3` del repo `icone`, approvate da Marco sul render a 128 px. Le prime tre al primo giro, le altre quattro alla seconda versione. Nel manifest: `flying-cloud` emblema del chiaro, `star-orb` emblema dello scuro, `kame-badge` per la sezione Sandbox (`icons.sections`), `palm-island` per il risolto, `radar` per gli stati vuoti, `fighting-stick` per la sessione, `capsule` per «Azzera i progressi». Nessuna icona riusata: nessuna del catalogo aveva questi soggetti.
- **Uscita dalla bozza:** tolto `draft`; `npm run classifica:dati` scrive `dragon-ball 72` in `servizi/classifica/src/esercizi.json`.
- **`--editor-selection`:** azzurro `rgba(142, 201, 255, 0.3)` nel chiaro, verde `rgba(143, 214, 180, 0.28)` nello scuro, come gli altri mondi.

#### Scostamenti dal dettaglio

- **Nessun Goku sulla nuvola.** Marco ha chiesto Goku disegnato preciso, con i suoi tratti, dalle sue reference e poi come ombra da un’immagine allegata; Claude non disegna personaggi protetti, nemmeno su autorizzazione di Marco. La nuvola resta sola, quindi le sezioni non hanno il margine superiore di 28 px per la testa. Una figura originale si può aggiungere in seguito.
- **Sfere con le stelle**, escluse dalla specifica, chieste da Marco in questa fase: `star-orb` (tre stelle) è l’emblema dello scuro. La sfera dell’indicatore resta senza stelle.
- **Ideogramma 亀 nella Sandbox**, chiesto da Marco: disco con il carattere disegnato tratto per tratto dalla struttura del carattere (visto in Noto Sans JP, non ricalcato), a tratti di 28 unità invece dei 32 minimi di STILE.md: con sei orizzontali sopra l’uncino non starebbe nel disco. Deroga annotata nel catalogo della libreria.
- **Uso di `palm-island`:** esercizio risolto, scelta di Claude non discussa (l’isola su cui ci si riposa dopo l’allenamento).
- **Nomi delle icone:** `energy-orb` è diventata `star-orb`, con le stelle; `kame-badge` non era nella proposta.
- **Nuvola dell’indicatore rifatta dopo la chiusura**, su richiesta di Marco (la prima era «bruttina»): disegno di Marco, solo il corpo, specchiato; due toni `#FDFBD8` e `#FBF37D` senza contorno; più alta della voce (66 px), scende sotto di essa. La scia è piena, alta 6 px, all’altezza dell’attacco del disegno. Tolto l’orizzonte dorato sotto le sezioni. Dettagli in «Modifiche in F09» della specifica; palette dei contrasti aggiornata.
- **Taglio della scia:** la lista delle sezioni è spostata di 14 px a sinistra (`margin-inline-start: -14px`, `padding-inline-start: 14px`). Senza, il taglio della scia (`overflow-x: clip`) tagliava anche la parte della nuvola che sporge dalla prima voce.
- **Pulsanti secondari del chiaro:** fondo `--color-surface` solo dentro `main` e non sui pulsanti premuti, altrimenti il selettore «Schema / Codice SQL» del modello logico diventava bianco su bianco.

#### Verifiche

Superate:

- `npm run check:themes`: uscita 0, nessun problema sul mondo.
- `node scripts/classifica-dati.ts --controlla`: uscita 0, con `dragon-ball` (72 esercizi).
- `node docs/design/contrasto.mjs dragon-ball-chiaro` e `… dragon-ball-scuro`: uscita 0. Colori non cambiati dalla specifica.
- `npm test` (33 file, 309 test), `npm run lint`, `npm run build`: nessun errore.
- `npm run test:e2e`: 7 prove superate (provano solo Star Wars e Il Signore degli Anelli).
- Icone: `python3 tools/validate.py` nella libreria, 0 errori; avvisi di copertura come altre icone del catalogo.
- Browser integrato con `npm run dev`, a 1280 px: sandbox con la query delle tavole nei due schemi (confrontata con `V-chiaro-1280` e `V-scuro-1280`), Modello logico con la coda lunga, lampo acceso e spento. A 375 px: Addestramento nel chiaro, con nuvola, bastone e capsula. Pagina iniziale: locandina in cima al mucchio dei facili, «In arrivo» di Dragon Ball sparita.
- Esercizio `ex-003` risolto: +10 punti, saldo del mondo da 210 a 220, progressi solo in `sql-academy:dragon-ball:v2`.

Non eseguite:

- Procedura con `npm run build && npm run preview`: le prove sono state fatte con `npm run dev`, sullo stesso CSS.
- «Azzera i progressi» del mondo: avrebbe cancellato i progressi di prova di Marco nel browser integrato; la funzione è comune e coperta dai test.
- Le cinque sezioni diverse dalla Sandbox a 375 px nello scuro, una per una, e la locandina a 375 px.

#### Limiti e lavoro residuo

- Pubblicare (merge di `dev` in `main`) e ripubblicare il servizio della classifica: senza, gli esercizi di Dragon Ball non entrano in classifica. Restano a Marco.
- Sulla locandina il titolo «Dragon Ball» va su due righe e copre in parte l’isoletta, come nella tavola.

#### Strumento e modello

Claude Code, Opus. Consumo reale non misurato.
