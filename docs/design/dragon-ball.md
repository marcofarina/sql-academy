# Veste Dragon Ball

Specifica approvata da Marco il 2026-12-09, in F07 del piano `mondi-v1`, con la nuvola con Goku e la coda aggiunte lo stesso giorno. In F09, sempre il 2026-12-09, la nuvola dell’indicatore è cambiata: niente Goku, disegno della nuvola fornito da Marco, scia piena e nessun orizzonte (vedi «Modifiche in F09»). F09 la applica in `themes/dragon-ball/` senza ridecidere le scelte; ciò che resta aperto è in «Punti aperti per F09».

- **Tavole:** Artifact «Design» [SQL Academy — veste Dragon Ball](https://claude.ai/artifact/WNQhdu1MQAqY3X1nhvxaqk), privato. Pagina «Veste scelta»: sandbox con risultato a 1280 px nei due schemi (`V-chiaro-1280`, `V-scuro-1280`), sandbox con errore di SQLite a 375 px (`V-chiaro-375`, `V-scuro-375`), stati della sandbox (`V-stati-chiaro`, `V-stati-scuro`), locandina (`V-locandina`), indicatore del chiaro su tre sezioni (`V-sezioni-chiaro`). Pagina «Proposte iniziali»: le due direzioni da cui nasce la veste.
- **Contrasti:** `node docs/design/contrasto.mjs dragon-ball-chiaro` e `node docs/design/contrasto.mjs dragon-ball-scuro`.
- **Dati delle tavole:** tabelle, colonne e righe vere del tema (F06); la query di esempio è `SELECT numero, nome, episodio_fine - episodio_inizio + 1 AS episodi FROM saghe WHERE serie = 'Dragon Ball Z' ORDER BY numero;`.

## Idea

Due schemi, scelti dallo studente con il selettore nell’intestazione, come negli altri mondi:

- **chiaro, l’isola sotto il cielo:** il cielo azzurro di un’isola tropicale, con nuvole bianche in alto. Goku stilizzato, seduto su una nuvola gialla, porta la sezione attiva da una voce all’altra, dietro il nome della sezione; la coda della nuvola corre lungo la linea dorata dell’orizzonte dall’inizio delle sezioni fino alla nuvola. Carattere tondo e allegro, pulsanti a pillola, arancione come la tuta da combattimento;
- **scuro, la notte del drago:** il cielo si fa verde scuro, come quando si evoca il drago, con un bagliore verde in alto a destra e un lampo lontano che ogni tanto si accende. Sopra la sezione attiva brilla una sfera arancione, senza stelle.

Il mondo è facile: la veste deve sembrare un cartone del pomeriggio, non un combattimento. Un solo personaggio, Goku stilizzato sulla nuvola del chiaro (scelta di Marco); niente drago disegnato, niente sfere con le stelle.

Le due direzioni proposte erano «l’isola sotto il cielo / la notte del drago» (A) e «la tavola del manga / l’aura» (B). Marco ha scelto la direzione A per intero: chiaro, scuro e locandina. Dopo l’approvazione ha aggiunto Goku sulla nuvola e la coda che si allunga con la sezione.

## Schemi e selettore

Stesso contratto degli altri mondi (`schemes` nel manifest, `[data-scheme="chiaro"]` e `[data-scheme="scuro"]` sulla radice del guscio).

- Gruppo «Schema di colori» a destra nella barra, pulsanti «Chiaro» e «Scuro» con `aria-pressed` e il loro emblema (vedi «Icone tematiche»); a 375 px solo le icone, accanto al nome del tema.
- Bordo del gruppo 1,5 px `--color-control-border`, raggio pieno, margine interno 3 px; pulsanti alti 36 px, 0 14 px di margine interno, testo 15 px 700. Nel chiaro il gruppo ha fondo `rgba(255,255,255,.6)`, perché sta sul cielo.
- Pulsante premuto: fondo `--color-text`, testo `#FFFFFF` nel chiaro e `#0A1714` nello scuro. Pulsante libero: trasparente, testo `--color-muted`.
- L’emblema accanto al nome del tema cambia con lo schema, 30 px a desktop, 28 px a 375 px.
- A 375 px la barra va su due righe, come oggi: marchio, punti e pulsanti rotondi; poi emblema, nome del tema e selettore.

## Colori

Tutte le variabili esistono già in `src/styles.css`: il tema non ne aggiunge al contratto. Le variabili proprie del tema (`--db-…`) servono solo alle decorazioni e restano in `themes/dragon-ball/stile.css`.

| Variabile | Chiaro (isola) | Scuro (notte del drago) | Uso |
| --- | --- | --- | --- |
| `--color-bg` | `#E9F6FC` | `#0A1714` | fondo della pagina; nel chiaro sotto il cielo |
| `--color-surface` | `#FFFFFF` | `#11231F` | riquadri: risultati, tabelle, avvisi |
| `--color-surface-2` | `#EAF4FA` | `#173029` | intestazione della tabella dei risultati |
| `--color-border` | `#9DBBD0` | `#2E4A41` | bordi dei riquadri |
| `--color-rule` | `#DCE9F2` | `#1B332C` | filetti fra le righe |
| `--color-text` | `#12233A` | `#E5F1EC` | testo |
| `--color-muted` | `#3E5368` | `#A5BDB3` | testo secondario, sezioni non attive |
| `--color-accent` | `#B23A0A` | `#FF8C33` | fondo del pulsante primario |
| `--color-accent-hover` | `#8A2E08` | `#FFA65C` | pulsante primario al passaggio del mouse |
| `--color-accent-text` | `#FFFFFF` | `#0A1714` | testo del pulsante primario |
| `--color-accent-ink` | `#B23A0A` | `#FFB25C` | icone d’accento, emblema, chiave primaria, triangolo della tabella aperta |
| `--color-link` | `#1E4E9C` | `#8FD6B4` | link |
| `--color-link-hover` | `#123266` | `#C6F0DC` | link al passaggio del mouse |
| `--color-control-border` | `#4F6A85` | `#6F8D82` | bordo dei pulsanti secondari e del selettore |
| `--focus-color` | `var(--color-link)` | `var(--color-accent-ink)` | contorno del fuoco |
| `--color-null` | `#6A3D9E` | `#D3A6FF` | etichetta `NULL` |
| `--color-error`, `-bg`, `-border` | `#8E1F18`, `#FBE6E0`, `#D58C7E` | `#FFAFA3`, `#2A1815`, `#7E3A2E` | errore di SQLite |
| `--color-warning`, `-bg`, `-border` | `#6E4300`, `#FCEFD2`, `#D9A84A` | `#FFD27A`, `#262010`, `#7E6420` | query interrotta |
| `--color-success`, `-bg`, `-border` | `#1D5E37`, `#E2F2E7`, `#8DBB9C` | `#A8E0BE`, `#12251B`, `#2E6B49` | database ripristinato |
| `--db-cloud` (del tema) | `#FFD43B` | — | nuvola gialla dell’indicatore |
| `--db-cloud-line` (del tema) | `#C98A00` | — | contorno della nuvola |
| `--db-horizon` (del tema) | `#F2B33D` | — | linea dorata sotto le sezioni |
| `--db-title-shadow` (del tema) | `#F7B648` | — | ombra piena del titolo della sezione |
| `--db-title` (del tema) | — | `#FFE6C9` | titolo della sezione, «Tabelle», didascalia del risultato |
| `--db-glow` (del tema) | — | `#FF8C33` | aloni della sfera e della linea attiva |
| `--db-bolt` (del tema) | — | `#7FE0A8` | lampo |

Nel chiaro l’arancione della tavola proposta (`#C2410C`) è stato scurito in `#B23A0A` e i bordi dei controlli da `#5F7A93` a `#4F6A85`, perché sul cielo in alto non arrivavano a 3:1.

### Editor SQL

| Variabile | Chiaro | Scuro | Uso |
| --- | --- | --- | --- |
| `--editor-bg` | `#10213A` | `#06100E` | fondo |
| `--editor-text` | `#EEF3FA` | `#E5F1EC` | identificatori |
| `--editor-rule` | `#2A3C58` | `#1B332C` | separatore fra numeri di riga e codice |
| `--code-gutter` | `#8E9FB8` | `#7F998F` | numeri di riga |
| `--code-keyword` | `#FFA25A` | `#FFA35C` | parole chiave, peso 600 |
| `--code-number` | `#8EC9FF` | `#9FD8FF` | numeri |
| `--code-punct` | `#C5CEDD` | `#A9BDB5` | punteggiatura e operatori |
| `--code-string` | `#B7E5A4` | `#B9E6A6` | stringhe |
| `--code-comment` | `#A3B1C6` | `#8A9E96` | commenti |

`--editor-selection` non compare nelle tavole: F09 tiene il valore comune o ne sceglie uno che lasci leggibile il testo selezionato.

## Caratteri

| Carattere | Schema | Uso | Pesi | Licenza | Fonte |
| --- | --- | --- | --- | --- | --- |
| Mochiy Pop One | entrambi | nome del tema, titolo della sezione, «Tabelle», didascalia del risultato, titolo della locandina | 400 | SIL OFL 1.1 | <https://github.com/google/fonts/blob/main/ofl/mochiypopone/OFL.txt> |
| Atkinson Hyperlegible Next e Mono | entrambi | testo, pulsanti, editor, nomi di tabelle e colonne | quelli comuni | SIL OFL 1.1 | già in `src/assets/fonts/` |

Licenza verificata il 2026-12-09 sul file `OFL.txt` e su `METADATA.pb` del repository `google/fonts`: copyright «The Mochiypop Project Authors», disegnatore FONTDASU, nessun nome riservato. Il file originale `MochiyPopOne-Regular.ttf` pesa circa 5 MB perché contiene i caratteri giapponesi: F09 lo riduce ai soli caratteri latini (vedi «Punti aperti per F09») e lo mette con `OFL.txt` in `themes/dragon-ball/fonts/`. Nessun carattere dell’opera né imitazioni del logo.

| Variabile | Chiaro | Scuro |
| --- | --- | --- |
| `--font-display` | `'Mochiy Pop One', sans-serif` | uguale |
| `--display-weight` | 400 | 400 |
| `--display-tracking` | 0 | 0 |
| `--h1-size` | 60 px (32 px a 375 px) | uguale |
| `--theme-name-size` | 28 px (24 px a 375 px) | uguale |
| `--font-body`, `--font-mono` | comuni | comuni |

Mochiy Pop One è largo: a 375 px il titolo resta a 32 px perché «Addestramento» e «Modello logico» stiano nella riga con l’icona. Nel chiaro il titolo della sezione ha un’ombra piena `3px 3px 0 var(--db-title-shadow)` (`2px 2px 0` a 375 px); nello scuro è `--db-title` con alone `0 0 22px rgba(255,140,51,.45)`. Corpo del testo 17 px a desktop, 16 px a 375 px; editor 15 / 14 px; tabella dei risultati 15 px, intestazioni 13 px.

## Forme

| Elemento | Chiaro | Scuro |
| --- | --- | --- |
| `--radius` | 14 px | 14 px |
| Pulsanti | a pillola (raggio pieno), altezza minima 44 px, 0 22 px di margine interno, testo 16 px 700 | uguale |
| Pulsante primario | pieno `--color-accent`, base `0 3px 0 #7E2A07` | pieno `--color-accent`, alone `0 0 22px -6px rgba(255,140,51,.9)` |
| Pulsante secondario | fondo `--color-surface`, bordo 1,5 px `--color-control-border` | trasparente, bordo 1,5 px `--color-control-border` |
| Pulsanti della barra | a pillola, fondo `rgba(255,255,255,.7)` | a pillola, trasparente |
| Riquadri | bordo 1 px `--color-border`, raggio 14 px (tabelle del tema 12 px) | uguale |
| Editor | raggio 16 px, bordo 2 px `#10213A`, ombra `0 6px 0 rgba(16,33,58,.12)` | raggio 16 px, bordo 1 px `#24413A` |
| Tasti (`kbd`) | bordo 1 px, inferiore 2 px, raggio 4 px, fondo `--color-surface` | uguale |

## Decorazioni

Tutte decorative (`aria-hidden="true"` o pseudo-elementi), senza immagini dell’opera.

### Chiaro, l’isola sotto il cielo

- **Cielo:** fondo del tema `linear-gradient(180deg, #8FCDF0 0, #C4E6F8 240px, #E9F6FC 520px, #F3FAFD 900px)`, poi `--color-bg`. Sopra, due nuvole bianche fatte di ellissi con `radial-gradient`: una a destra (120 × 34 px e 80 × 40 px, centri a 1040, 150 e 1090, 130 px), una più tenue a sinistra (160 × 30 px e 70 × 30 px a 180, 210 e 230, 190 px, bianco all’85 %). A 375 px resta solo la nuvola di destra, più piccola (70 × 20 e 40 × 22 px a 300, 120 e 330, 108 px). Le nuvole stanno nel fondo e scorrono con la pagina.
- **Intestazione:** trasparente sul cielo; separatore fra marchio e nome del tema 1 px `rgba(18,35,58,.25)`.
- **Orizzonte:** sotto la barra delle sezioni una linea di 2 px `--db-horizon`, lungo cui corre la coda.
- **Indicatore della sezione:** il guscio sposta `.sections-indicator` da una voce all’altra; il tema lo mette **dietro** le voci (`.sections-indicator { z-index: 0 }`, `.sections a { position: relative; z-index: 1 }`), così il nome della sezione resta sopra il disegno. Tavole `V-chiaro-1280`, `V-chiaro-375` e `V-sezioni-chiaro`.
  - **Nuvola:** `::after`, larga quanto la voce più 12 px per lato, alta 32 px, a 3 px dal bordo inferiore della voce; disegno SVG della tavola, viewBox 96 × 26 deformato in larghezza (`preserveAspectRatio="none"`, contorno con `vector-effect="non-scaling-stroke"`), riempimento `--db-cloud`, contorno 1,6 px `--db-cloud-line`. Il corpo della nuvola sta dietro il nome della sezione: testo `--color-text` su `--db-cloud` 11,10:1, icona `--color-accent-ink` su `--db-cloud` 4,21:1.
  - **Goku:** seduto sul lato destro della nuvola, circa 30 × 38 px, a 22 px dal bordo inferiore dell’indicatore, che sporge sopra la voce. Nella stessa immagine della nuvola o in un secondo strato: F09 sceglie. Disegno stilizzato da fare in F09 dalle reference di Marco (vedi «Icone tematiche»); nelle tavole è un segnaposto tratteggiato.
  - **Coda:** `::before`, una striscia alta 7 px che parte da sotto il lato sinistro della nuvola (`right: calc(100% - 14px)`, `bottom: -1px` rispetto alla nuvola) e va verso sinistra per 2000 px, `linear-gradient(90deg, rgba(255,212,59,0) 0, rgba(255,212,59,.35) 70%, #FFD43B 100%)`, filo inferiore `inset 0 -1.5px 0 rgba(201,138,0,.45)`, raggio 6 px a destra. La lista delle sezioni la taglia al suo bordo sinistro (`overflow-x: clip` a desktop; a 375 px la lista scorre già con `overflow-x: auto`): così la coda va sempre dall’inizio delle sezioni alla nuvola, assente su «Sandbox» e lunghissima su «Modello logico», e si allunga o si accorcia durante il viaggio senza nulla di nuovo nel contratto. Sta sotto i nomi delle voci, lungo l’orizzonte.
  - **Spazio:** la barra delle sezioni ha 28 px di margine superiore perché Goku sporga sul cielo; a 375 px lo spazio deve stare **dentro** la lista che scorre, altrimenti `overflow-x: auto` taglia la testa. La voce attiva ha testo `--color-text` e icona `--color-accent-ink`.

### Scuro, la notte del drago

- **Cielo:** `radial-gradient(ellipse 900px 420px at 85% -120px, rgba(70,190,120,.28), transparent 70%)` e `radial-gradient(ellipse 700px 400px at 10% 115%, rgba(255,140,51,.10), transparent 70%)` sopra `--color-bg`.
- **Lampo:** in alto a destra, 300 × 220 px a 120 px dal bordo destro e 40 px dall’alto, una spezzata di 3 px `--db-bolt` all’opacità 0,22 con due rami di 2 px all’opacità 0,14. Disegno SVG della tavola (`V-scuro-1280.dc.html`), viewBox 300 × 220; nascosto a 375 px. Ogni 13 s il lampo si accende per mezzo secondo circa, due volte di seguito: `@keyframes` con l’opacità di base fino all’88 %, poi 0,8, 0,35, 0,9 e di nuovo quella di base al 93 %; negli stessi istanti tutta la pagina ha un bagliore verde `rgba(127,224,168,.06)`, come la luce di un lampo lontano. Richiesta di Marco dopo le tavole, che mostrano il lampo fermo.
- **Sezioni:** la barra ha 22 px di margine superiore (20 px a 375 px) per lasciare spazio alla sfera; filetto inferiore 1 px `--color-border`.
- **Indicatore della sezione:** `.sections-indicator::after` è la sfera accesa sopra la voce attiva: 14 px, `radial-gradient(circle at 35% 30%, #FFF1D6 0 18%, #FFB25C 40%, #E5641A 100%)`, alone `0 0 10px 3px rgba(255,140,51,.7), 0 0 30px 8px rgba(255,140,51,.25)`, a −14 px dal bordo superiore della voce. Sotto la voce attiva una linea di 2 px `--color-accent` con alone `0 0 8px rgba(255,140,51,.8)`. Nessuna stella nella sfera.
- **Errore:** il riquadro ha un alone `0 0 24px -8px rgba(255,120,60,.5)`.
- **Movimento ridotto:** con `prefers-reduced-motion: reduce` il lampo resta all’opacità di base, senza bagliore.

## Componenti

Classi e componenti sono quelli del guscio comune; la veste li tocca attraverso variabili e decorazioni.

| Parte | Indicazioni |
| --- | --- |
| Barra | marchio «SQL Academy», separatore, emblema e nome del tema in `--font-display`; a destra punti con `coin` in `--color-accent-ink`, «Zaino» con lo stato, «Classifica», selettore |
| Sezioni | sei voci con la loro icona comune, 15 px 700, altezza minima 46 px. A 375 px scorrono in orizzontale |
| Titolo della sezione | icona della sezione 44 px (34 px a 375 px) in `--color-accent-ink`, testo in `--font-display` |
| Barra dei comandi | «Esegui» primario con `circle-play`, «Ripristina database» secondario con `circle-arrow-rotate-left`, scorciatoia in `--color-muted` 14 px, nascosta a 375 px |
| Risultato | «Tempo: … ms.» in `--color-muted` 15 px, poi il riquadro con la didascalia in Mochiy Pop One 17 px (`--color-text` nel chiaro, `--db-title` nello scuro), intestazioni mono 13 px su `--color-surface-2`, numeri a destra in mono |
| Avvisi | raggio 14 px, icona 22 px, testo in grassetto, indizio, messaggio di SQLite in mono 14 px; ripristino su una riga |
| Tabelle del tema | a destra (280 px) a desktop, sotto l’editor a 375 px; titolo «Tabelle» in Mochiy Pop One 22 px (20 px a 375 px); tabella aperta con colonne e tipi mono 13 px, chiave primaria con `key` in `--color-accent-ink`; triangolo in CSS, `--color-accent-ink` se aperta, `--color-muted` se chiusa |

Le altre cinque sezioni non hanno tavole: usano le stesse variabili e gli stessi riquadri. F09 le rivede nei due schemi.

## Locandina

Contratto della locandina come per gli altri mondi (`locandina.css`, radice `.poster[data-theme-id="dragon-ball"]`). Il fronte è uguale in ogni schema del sito: cielo di giorno, perché il mondo è facile.

- **Fondo:** `linear-gradient(180deg, #86C9EF 0, #BFE4F8 44%, #1F6FA8 54%, #18598A 100%)`: cielo in alto, mare in basso; raggio 8 px; margine interno 18 px.
- **Disegno:** in un solo SVG di 230 × 345 px (tavola `V-locandina.dc.html`): due nuvole bianche in alto a destra e una tenue a sinistra; al centro la nuvola gialla (`#FFD43B`, contorno `#C98A00`) con una scia bianca tratteggiata; in basso a destra un’isoletta di sabbia `#F2D59A` con una casetta rosa `#F29BB7`, tetto `#D2554B`, porta `#7A3B2E`, e una palma (tronco `#8A5A2B`, foglie `#2F8A3E`). È un’isola qualunque, non la casa di un personaggio.
- **Testi:** motto in alto, Atkinson Hyperlegible Next corsivo 12 px `#123266`, larghezza massima 150 px; livello su fondo `#12233A`, testo `#FFFFFF`, a pillola; titolo «Dragon Ball» in Mochiy Pop One 36 px bianco con ombra piena `3px 3px 0 #B23A0A`, interlinea 0,95, in basso sul mare; saldo e crediti in Atkinson Hyperlegible Next 11 e 10,5 px bianchi, con i nomi delle tabelle e il numero di esercizi calcolati.
- **Banda del retro:** proposta di Claude, non discussa: `--poster-band-1: #1F6FA8`, `--poster-band-2: #B23A0A`, `--poster-band-split: 60%`.

Sostituisce la locandina «In arrivo» del mondo quando esce dalla bozza.

## Icone tematiche

Nessuna creata in F07: nelle tavole sono segnaposto tratteggiati. Proposte per F09, con la skill `icone-rb` (prima il catalogo RB Icons, poi la creazione); nomi in inglese come quelli della libreria. Le scelte finali si confermano con Marco in F09.

| Icona | Disegno | Uso proposto |
| --- | --- | --- |
| `flying-cloud` | nuvola tonda e gonfia con una scia, vista di lato | `emblem` dello schema chiaro: pulsante «Chiaro» e intestazione |
| Goku sulla nuvola | Goku stilizzato seduto, dalle reference di Marco; non un’icona della libreria ma un disegno del tema (`themes/dragon-ball/`) | indicatore della sezione nel chiaro, insieme alla nuvola |
| `energy-orb` | sfera con un riflesso e un alone, senza stelle | `emblem` dello schema scuro: pulsante «Scuro» e intestazione |
| `capsule` | capsula a pillola con un pulsante in cima | `reset`: «Azzera i progressi» (tutto torna nella capsula) |
| `fighting-stick` | bastone dritto con due ghiere alle estremità | `session`: pulsanti che avviano una sessione |
| `radar` | radar tascabile rotondo con la griglia e un punto | `empty`: stati vuoti (non trova niente) |
| `palm-island` | isoletta con una palma | `solved` oppure icona della sezione Sandbox con `icons.sections`, da decidere |

Oltre a Goku sulla nuvola, non vanno disegnati altri personaggi, il drago, le sfere con le stelle, il logo né i simboli sulle tute. Goku si disegna stilizzato, non identico ai disegni originali, come prevede la decisione sulle opere protette. Marco ha anche reference della nuvola e un file EPS da cui prendere pezzi: dei pezzi si usano i tracciati solo se il file è di Marco o ha una licenza che lo permette; altrimenti, come le reference, si guarda e si ridisegna (regola *clean room* della skill `icone-rb`). Reference ed EPS non di Marco restano fuori dal repository, che è pubblico. Le altre icone delle tavole sono RB già nel progetto: `terminal-window`, `bullseye`, `list`, `file-lines`, `entity-relationship`, `table`, `circle-play`, `circle-arrow-rotate-left`, `circle-xmark`, `triangle-exclamation`, `key`, `coin`, `sun`, `moon`.

## Lacune del contratto

Nessuna. Le decorazioni usano solo selettori che il contratto già permette: `.sections-indicator::after` per la nuvola e la sfera, `.sections a[aria-current="page"]` per la voce attiva e la linea sotto di essa, `.theme[…][data-scheme='scuro']::before` per il lampo (come le spore di Stranger Things), `url("data:image/svg+xml,…")` per nuvola, lampo e disegno della locandina.

## Contrasti

Misurati il 2026-12-09 con `node docs/design/contrasto.mjs`. Soglia 4,5:1 per il testo, 3:1 per icone e bordi; tutte le coppie superano la soglia.

| Coppia | Chiaro | Scuro |
| --- | --- | --- |
| testo / cielo in alto | 9,16:1 | — |
| voce attiva: testo / nuvola | 11,10:1 | — |
| voce attiva: icona / nuvola (min 3) | 4,21:1 | — |
| testo / fondo | 14,36:1 | 15,82:1 |
| testo / superficie | 15,82:1 | 14,12:1 |
| testo / superficie 2 | 14,18:1 | 12,15:1 |
| titoli / fondo | — | 15,20:1 |
| secondario / cielo delle sezioni | 5,30:1 | — |
| secondario / fondo | 7,21:1 | 9,19:1 |
| secondario / superficie | 7,95:1 | 8,20:1 |
| secondario / superficie 2 | 7,12:1 | 7,06:1 |
| link / cielo in alto | 4,63:1 | — |
| link / fondo | 7,26:1 | 10,86:1 |
| link al passaggio del mouse / fondo | 11,38:1 | 14,75:1 |
| testo del pulsante primario | 6,00:1 | 7,90:1 |
| pulsante primario al passaggio del mouse | 8,48:1 | 9,48:1 |
| selettore premuto | 15,82:1 | 15,82:1 |
| editor: testo | 14,48:1 | 16,66:1 |
| editor: numeri di riga | 6,00:1 | 6,30:1 |
| editor: parole chiave | 8,12:1 | 9,78:1 |
| editor: numeri | 9,19:1 | 12,63:1 |
| editor: punteggiatura | 10,18:1 | 9,77:1 |
| editor: stringhe | 11,35:1 | 13,72:1 |
| editor: commenti | 7,43:1 | 6,81:1 |
| `NULL` / superficie | 7,57:1 | 8,31:1 |
| errore | 7,42:1 | 9,61:1 |
| avviso | 7,47:1 | 11,38:1 |
| ripristino | 6,68:1 | 10,77:1 |
| locandina: motto / livello / titolo / crediti | 7,78:1 / 15,82:1 / 5,39:1 / 7,41:1 | — |
| icone d’accento / cielo in alto (min 3) | 3,47:1 | — |
| icone d’accento / fondo (min 3) | 5,44:1 | 10,28:1 |
| icone d’accento / superficie (min 3) | 6,00:1 | 9,17:1 |
| bordo dei controlli / cielo in alto (min 3) | 3,26:1 | — |
| bordo dei controlli / fondo (min 3) | 5,10:1 | 5,07:1 |
| bordo dei controlli / superficie (min 3) | 5,63:1 | 4,52:1 |

Il link e le icone d’accento sul cielo in alto sono le coppie più vicine alla soglia: F09 non deve schiarirli né scurire il cielo. Nuvole, lampo e aloni non entrano nel calcolo: sono decorazioni senza testo sopra.

## Direzioni scartate

| Direzione | Perché |
| --- | --- |
| Chiaro «la tavola del manga» (carta, retino, vignette nere, Dela Gothic One, esplosione arancione) | Marco ha scelto l’isola sotto il cielo |
| Scuro «l’aura» (indaco, aura dorata a fiamme dietro il titolo) | Marco ha scelto la notte del drago |
| Locandina a copertina di manga con il raggio di energia | Marco ha scelto l’isola |
| Lampo fermo | Marco ha chiesto che lampeggi ogni tanto |
| Nuvola piccola sotto la voce, sull’orizzonte | Marco ha chiesto Goku sulla nuvola dietro il nome della sezione |
| Coda dietro la direzione di marcia, che cambia lato | Avrebbe chiesto al guscio di dire al tema direzione e distanza del viaggio; Marco ha scelto la coda dall’inizio delle sezioni, che basta il CSS del tema |

## Modifiche in F09

Decise con Marco il 2026-12-09, durante F09; valgono al posto di ciò che dicono le sezioni sopra.

- **Niente Goku sulla nuvola.** Claude non disegna il personaggio, né preciso né come ombra; la nuvola è sola.
- **Nuvola dell’indicatore:** disegno di Marco (`~/nuvola.svg`, fuori dal repository), specchiato in orizzontale perché la scia va a sinistra, con l’attacco della scia abbassato e raccordato da curve nuove sopra e sotto, tagliato su un tratto dritto di scia. Due toni: luce `#FDFBD8` e giallo `#FBF37D` (`--db-cloud`), senza contorno. `::after` dal bordo superiore della voce, alto 66 px, 14 px oltre la voce per lato, deformato solo in larghezza: scende sotto la voce.
- **Scia:** `::before` pieno `--db-cloud`, alto 6 px, a 34 px dal bordo superiore della voce, dove la nuvola la attacca (fra il 51 % e il 60 % della sua altezza): Marco ha chiesto la scia più in basso e l’attacco è stato ridisegnato a quell’altezza; va a sinistra fino all’inizio delle sezioni.
- **Orizzonte tolto:** nessun filetto sotto le sezioni nel chiaro (`border-bottom: 0`), su richiesta di Marco; spariscono `--db-cloud-line` e `--db-horizon`. Le sezioni hanno 24 px di margine inferiore per la nuvola; a 375 px il margine sta dentro la lista che scorre (28 px).
- **Contrasti:** testo sulla nuvola 13,73:1, sulla luce 15,04:1; icona sulla nuvola 5,20:1.
- **Sfere con le stelle:** chieste da Marco; `star-orb`, sfera con tre stelle, è l’emblema dello scuro. La sfera dell’indicatore resta senza stelle.
- **Icone:** `flying-cloud`, `star-orb`, `kame-badge` (disco con 亀, icona della Sandbox), `palm-island` (risolto), `radar` (stati vuoti), `fighting-stick` (sessione), `capsule` (azzeramento).

## Punti aperti per F09 (chiusi)

- Ridurre `MochiyPopOne-Regular.ttf` ai caratteri latini (per esempio con `pyftsubset` di fonttools, in WOFF2): l’originale pesa circa 5 MB e finirebbe nella cache del service worker. Annotare comando e peso finale; la licenza OFL lo permette e il carattere non ha nomi riservati.
- Icone tematiche e loro uso, da confermare con Marco (sezione «Icone tematiche»).
- Lampo e bagliore del cielo su uno o due pseudo-elementi; prova a 375 px, dove il lampo è nascosto.
- Goku sulla nuvola: disegno dalle reference di Marco, provenienza dell’EPS da chiarire, formato (una sola immagine con la nuvola o due strati) e leggibilità dei nomi delle voci sopra la nuvola, a 1280 e a 375 px.
- La nuvola si muove con l’animazione del guscio e si allarga con la voce: da giudicare sulle schermate, anche con le voci più larghe («Tutte le query»), e con la coda durante il viaggio.
- Colore di `--editor-selection` nei due schemi.
- Le altre cinque sezioni, senza tavole, da rivedere nei due schemi con le schermate.
