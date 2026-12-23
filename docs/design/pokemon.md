# Veste Pokémon

Specifica approvata da Marco il 2026-12-23, in F25 del piano `mondi-v1`. F28 l’ha applicata in `themes/pokemon/`: le scelte sui punti aperti sono in «Applicazione in F28».

- **Tavole:** Artifact «Design» [SQL Academy — veste Pokémon](https://claude.ai/artifact/7W8ffB6L9SmkCvm6MZVopv), privato. Pagina «Veste scelta»: sandbox con risultato a 1280 px (`V-chiaro-1280`, `V-scuro-1280`), sandbox con errore di SQLite a 375 px (`V-chiaro-375`, `V-scuro-375`), stati della sandbox (`V-stati-chiaro`, `V-stati-scuro`), locandina scelta (`V-locandina`) e confronto fra le due versioni con la sfera (`V-locandine`). Pagina «Proposte iniziali»: le due direzioni da cui nasce la veste.
- **Contrasti:** `node docs/design/contrasto.mjs pokemon-chiaro` e `node docs/design/contrasto.mjs pokemon-scuro`.
- **Dati delle tavole:** tabelle, colonne e righe vere del tema (F24). La query di esempio elenca le specie con velocità almeno 120 e il loro primo tipo, con due `JOIN` fra `specie`, `specie_tipi` e `tipi`.

## Idea

Due schemi, scelti dallo studente con il selettore nell’intestazione, come negli altri mondi:

- **chiaro, l’erba alta:** un prato di giorno. Una striscia d’erba corre sotto le sezioni; la sezione attiva ha sotto di sé un ciuffo più alto, da cui spuntano due occhi gialli che ogni tanto battono. Titoli in Caprasimo, tondo e pesante; viola come accento;
- **scuro, lo schermo al buio:** una console portatile accesa in una stanza buia. L’editor è lo schermo, verde chiaro con il testo scuro, dentro una cornice grigia, e la sua luce schiarisce la pagina intorno. Titoli in Pixelify Sans, a pixel.

Non compare nessun personaggio. Gli occhi non appartengono a una specie riconoscibile, la console non riproduce un modello.

Le due direzioni proposte erano «l’erba alta / la grotta» (A) e «il Pokédex / lo schermo al buio» (B). Marco ha scelto il chiaro di A e lo scuro di B, ciascuno con il proprio carattere.

## Schemi e selettore

Stesso contratto degli altri mondi (`schemes` nel manifest, `[data-scheme="chiaro"]` e `[data-scheme="scuro"]` sulla radice del guscio). Forma, misure e comportamento del selettore restano quelli del guscio comune, a 1280 e a 375 px.

- Pulsante premuto: `#DCEBB9` su `#1C2A12` nel chiaro, `#20202B` su `#ECECF2` nello scuro.
- L’emblema accanto al nome del tema cambia con lo schema (vedi «Icone tematiche»).

## Colori

Tutte le variabili esistono già in `src/styles.css`: il tema non ne aggiunge al contratto.

| Variabile | Chiaro (erba alta) | Scuro (schermo al buio) | Uso |
| --- | --- | --- | --- |
| `--color-bg` | `#DCEBB9` | `#20202B` | fondo della pagina |
| `--color-surface` | `#FBFCF2` | `#2A2A38` | riquadri: risultati, tabelle, avvisi |
| `--color-surface-2` | `#EDF3D9` | `#343445` | intestazione della tabella dei risultati |
| `--color-border` | `#94AB6C` | `#525268` | bordi dei riquadri |
| `--color-rule` | `#DDE6C3` | `#3A3A4C` | filetti fra le righe |
| `--color-text` | `#1C2A12` | `#ECECF2` | testo |
| `--color-muted` | `#43542F` | `#B6B6C8` | testo secondario, sezioni non attive |
| `--color-accent` | `#5B2A8C` | `#C2CF8D` | fondo del pulsante primario |
| `--color-accent-hover` | `#441D6B` | `#D5E0A6` | pulsante primario al passaggio del mouse |
| `--color-accent-text` | `#FFFFFF` | `#1C2812` | testo del pulsante primario |
| `--color-accent-ink` | `#5B2A8C` | `#C2CF8D` | icone d’accento, emblema, chiave primaria |
| `--color-link` | `#4F2480` | `#C9D79A` | link |
| `--color-link-hover` | `#331457` | `#E2EBC2` | link al passaggio del mouse |
| `--color-control-border` | `#5F7345` | `#84849C` | bordo dei pulsanti secondari e del selettore |
| `--focus-color` | `#4F2480` | `#C2CF8D`; dentro l’editor `#ECECF2` | contorno del fuoco |
| `--sections-rule` | `transparent` | `var(--color-border)` | filetto delle sezioni |
| `--color-null` | `#8C1F62` | `#E0B0F5` | etichetta `NULL` |
| `--color-error`, `-bg`, `-border` | `#8E1F18`, `#FBE6DF`, `#D58C7E` | `#FFB3AB`, `#3A2026`, `#8F4A4E` | errore di SQLite |
| `--color-warning`, `-bg`, `-border` | `#6B4300`, `#FFF1C9`, `#D3A63C` | `#FFD486`, `#352C1C`, `#83693A` | query interrotta |
| `--color-success`, `-bg`, `-border` | `#1D5E37`, `#E4F4DF`, `#7FB387` | `#B4E2BB`, `#1F3329`, `#4B7A5C` | database ripristinato, risposta corretta |

La barra di navigazione (`.site-navigation`) ha un fondo proprio: `#F6F9E6` nel chiaro, `#191922` nello scuro. La barra comune (`.site-bar`) è trasparente e senza bordo inferiore.

### Editor SQL

| Variabile | Chiaro | Scuro | Uso |
| --- | --- | --- | --- |
| `--editor-bg` | `#1D2E17` | `#C2CF8D` | fondo |
| `--editor-text` | `#F1F6E2` | `#1C2812` | identificatori |
| `--editor-rule` | `#35492B` | `#9DAC68` | separatore fra numeri di riga e codice |
| `--editor-selection` | `rgba(255,217,90,.28)` | `rgba(28,40,18,.24)` | testo selezionato |
| `--code-gutter` | `#9DB186` | `#44542B` | numeri di riga |
| `--code-keyword` | `#FFD95A` | `#14330F` | parole chiave |
| `--code-number` | `#9FE0E8` | `#5A2A10` | numeri |
| `--code-punct` | `#C6D3B2` | `#35441F` | punteggiatura e operatori |
| `--code-string` | `#F5B8E0` | `#4A1F52` | stringhe |
| `--code-comment` | `#A5B594` | `#44542B` | commenti |

I due editor sono invertiti rispetto alla pagina: scuro nello schema chiaro, chiaro nello schema scuro. Nello scuro il cursore del testo dev’essere scuro.

## Caratteri

| Carattere | Uso | Pesi | Licenza | Fonte |
| --- | --- | --- | --- | --- |
| Caprasimo | schema chiaro: nome del tema, titolo della sezione, «Tabelle», didascalia del risultato | 400 | SIL OFL 1.1 | <https://github.com/google/fonts/blob/main/ofl/caprasimo/OFL.txt> |
| Pixelify Sans | schema scuro: gli stessi usi; titolo della locandina | 600 | SIL OFL 1.1 | <https://github.com/google/fonts/blob/main/ofl/pixelifysans/OFL.txt> |
| Atkinson Hyperlegible Next e Mono | testo, pulsanti, editor, nomi di tabelle e colonne | quelli comuni | SIL OFL 1.1 | già in `src/assets/fonts/` |

Licenze verificate il 2026-12-23 nel repository `google/fonts`: copyright «The Caprasimo Project Authors» (2023) e «The Pixelify Sans Project Authors» (2021). F28 mette i due caratteri, con i rispettivi `OFL.txt`, in `themes/pokemon/fonts/`. Nessun carattere dell’opera né imitazioni del logo.

| Variabile | Chiaro | Scuro |
| --- | --- | --- |
| `--font-display` | `'Caprasimo', serif` | `'Pixelify Sans', sans-serif` |
| `--display-weight` | 400 | 600 |
| `--display-tracking` | 0 | 0 |
| `--h1-size` | 58 px; 44 px a 375 px | 64 px; 49 px a 375 px |
| `--theme-name-size` | 29 px; 30 px a 375 px | 32 px; 33 px a 375 px |
| interlinea del titolo | 1,1 | 1,05 |
| «Tabelle» | 24 px | 28 px |
| didascalia del risultato | 20 px | 22 px |

A 375 px il guscio riduce già le variabili (0,7 per il titolo, 0,78 per il nome del tema): il titolo misura 30,8 px nel chiaro e 34,3 px nello scuro. Con questi valori «Sandbox», «Addestramento», «Tutte le query» e «Modello logico» stanno su una riga in entrambi gli schemi; il titolo della traccia, «Il Pokédex della ludoteca», va su due.

## Forme

| Elemento | Chiaro | Scuro |
| --- | --- | --- |
| `--radius` | 6 px | 6 px |
| Pulsanti dentro `main` | raggio 6 px, 0 18 px di margine interno | uguale |
| Pulsante secondario (`button:not(.primary)`) | fondo `--color-surface` | trasparente |
| Editor | bordo 2 px `#1D2E17` | cornice 12 px `#3A3A4C`, raggio `12px 12px 12px 34px`, alone `0 0 44px -6px rgba(194,207,141,.45)` |

## Decorazioni

Tutte in pseudo-elementi, senza immagini dell’opera e senza interazione (`pointer-events: none`). I disegni SVG originali sono nella copia locale del piano, `docs/plans/mondi-v1/F25-disegni/`, con le bozze di CSS usate per le tavole; gli stessi disegni sono negli allegati dell’Artifact.

### Chiaro, l’erba alta

- **Prato:** `.site-navigation::after`, a tutta larghezza sul bordo inferiore della barra, alto 26 px; `prato.svg` ripetuto in orizzontale a 480 × 26 px. I fili hanno il colore del fondo della pagina e qualche verde più scuro: la barra finisce nell’erba, senza filetto.
- **Spazio per l’erba:** `.sections` ha 26 px di margine interno inferiore. A 375 px lo spazio va dentro la `ul` che scorre, altrimenti `overflow-x: auto` taglia il ciuffo.
- **Indicatore della sezione:** due strati, mossi insieme dal guscio. `.sections-indicator::before` è il ciuffo: `ciuffo.svg`, largo quanto la voce e deformato solo in larghezza (`preserveAspectRatio="none"`), alto 41 px, a 30 px dal bordo superiore della voce. `.sections-indicator::after` sono gli occhi: `occhi.svg`, 36 × 15 px, centrati, a 49 px dal bordo superiore, mai deformati.
- **Ordine:** `.sections a { z-index: 1 }` e `.sections-indicator { z-index: 2 }`: il ciuffo passa davanti alle voci durante il viaggio, ma sta sotto il nome della sezione attiva e non lo copre.
- **Battito degli occhi:** ogni 7 s, `transform: scaleY(1)` fino al 94 %, `scaleY(.08)` al 97 %, di nuovo 1 al 100 %. Con `prefers-reduced-motion: reduce` gli occhi restano aperti e fermi.

### Scuro, lo schermo al buio

- **Luce dello schermo:** fondo del tema `radial-gradient(ellipse 760px 380px at 420px 380px, rgba(194,207,141,.20), transparent 72%)` sopra `--color-bg`. Il centro cade sull’editor a 1280 px.
- **Indicatore della sezione:** `.sections-indicator::after` è una linea di quadratini sotto la voce attiva, alta 4 px, a 12 px dai lati: `repeating-linear-gradient(90deg, #C2CF8D 0 8px, transparent 8px 12px)`.
- **Movimento:** nessuno, oltre allo spostamento dell’indicatore che è del guscio.

## Componenti

Classi e componenti sono quelli del guscio comune; la veste li tocca attraverso variabili e decorazioni.

| Parte | Indicazioni |
| --- | --- |
| Barra | marchio, separatore, emblema e nome del tema in `--font-display`; a destra punti, «Guida», «Zaino», «Classifica» e selettore, con le forme del guscio |
| Sezioni | cinque voci con la loro icona comune; a 375 px scorrono in orizzontale |
| Titolo della sezione | icona in `--color-accent-ink`, testo in `--font-display` |
| Barra dei comandi | «Esegui» primario, «Ripristina database» secondario, scorciatoia in `--color-muted` |
| Risultato | didascalia in `--font-display`, intestazioni su `--color-surface-2`, `NULL` come etichetta con bordo |
| Avvisi | errore, query interrotta e ripristino con i colori della tabella, raggio 6 px |
| Tabelle del tema | a destra a desktop, sotto l’editor a 375 px; chiave primaria in `--color-accent-ink` |

Le altre quattro sezioni non hanno tavole: usano le stesse variabili e gli stessi riquadri. F28 le rivede nei due schemi.

## Locandina

Contratto della locandina come per gli altri mondi (`locandina.css`, radice `.poster[data-theme-id="pokemon"]`). Il fronte è uguale in ogni schema del sito: la locandina intera è una sfera rossa e bianca vista da vicino, socchiusa, con due occhi nella fessura.

- **Disegno:** un solo SVG di 230 × 345 px, `locandina-1.svg`, a celle di 5 px con `shape-rendering="crispEdges"`. Dall’alto: rosso `#C4202F`, bordo `#8E1420`, fessura curva `#1C1420` con gli occhi `#FFE066`, bordo `#CFCBD6`, bianco `#FBFAF6`.
- **Distanza dall’originale:** niente pulsante centrale, niente fascia dritta, forma tagliata dai bordi. Non aggiungere il pulsante: il piano vieta una Poké Ball identica.
- **Testi:** motto in alto sul rosso, Atkinson Hyperlegible Next corsivo 12 px `#FFFFFF`, larghezza massima 165 px; livello `#1C1420` su `#FFFFFF`, 11 px 700, raggio 3 px; titolo «Pokémon» in Pixelify Sans 600, 44 px, interlinea 0,95, `#1C1420` sul bianco; saldo 12 px 700 e crediti 10,5 px, `#1C1420`, con i nomi delle tabelle e il numero di esercizi calcolati. Margine interno 18 px, 16 px in basso.
- **Banda del retro:** proposta di Claude, non discussa: `--poster-band-1: #C4202F`, `--poster-band-2: #1C1420`, `--poster-band-split: 60%`.

Sostituisce la locandina «In arrivo» del mondo quando esce dalla bozza.

## Icone tematiche

Nelle tavole sono segnaposto tratteggiati. Disegnate in F28 con la skill `icone-rb` e approvate da Marco il 2026-12-23.

| Icona | Disegno | Uso |
| --- | --- | --- |
| `tall-grass` | ciuffo d’erba a ventaglio | `emblem` dello schema chiaro: pulsante «Chiaro» e intestazione |
| `handheld-console` | console portatile generica, schermo in alto, croce direzionale e un pulsante tondo | `emblem` dello schema scuro: pulsante «Scuro» e intestazione |
| `footprints` | due impronte di scarpa in cammino | `session`: pulsanti che avviano una sessione |
| `egg` | uovo con qualche macchia | `reset`: «Azzera i progressi» (si ricomincia dall’uovo) |
| `medal` | medaglia tonda con una stella e il nastro | `solved`: esercizio risolto |
| `binoculars` | binocolo visto di fronte | `empty`: stati vuoti |

Non vanno disegnati specie riconoscibili, sfere con il pulsante, medaglie delle palestre, simboli ufficiali dei tipi, il logo né un modello di console esistente. Le altre icone delle tavole sono RB già nel progetto.

## Lacune del contratto

Nessuna. Le decorazioni usano selettori che il contratto già permette: `.site-navigation::after`, `.sections-indicator::before` e `::after`, il fondo della radice del tema.

## Contrasti

Misurati il 2026-12-23 con `node docs/design/contrasto.mjs`. Soglia 4,5:1 per il testo, 3:1 per icone e bordi; tutte le coppie superano la soglia.

| Coppia | Chiaro | Scuro |
| --- | --- | --- |
| testo / barra | 14,12:1 | 14,83:1 |
| testo / fondo | 11,97:1 | 13,70:1 |
| testo / superficie | 14,62:1 | 12,00:1 |
| testo / superficie 2 | 13,26:1 | 10,36:1 |
| testo / alone dello schermo | — | 8,53:1 |
| secondario / barra | 7,70:1 | 8,74:1 |
| secondario / fondo | 6,53:1 | 8,07:1 |
| secondario / superficie | 7,97:1 | 7,07:1 |
| secondario / superficie 2 | 7,23:1 | 6,10:1 |
| secondario / alone dello schermo | — | 5,02:1 |
| link / barra | 10,34:1 | 11,36:1 |
| link / fondo | 8,77:1 | 10,49:1 |
| link / superficie | 10,71:1 | 9,19:1 |
| link al passaggio del mouse / fondo | 12,06:1 | 12,97:1 |
| pulsante primario | 9,75:1 | 9,26:1 |
| pulsante primario al passaggio del mouse | 12,85:1 | 11,05:1 |
| selettore premuto | 11,97:1 | 13,70:1 |
| `NULL` / superficie | 8,16:1 | 7,87:1 |
| errore | 7,41:1 | 8,69:1 |
| avviso | 7,69:1 | 9,82:1 |
| ripristino e risposta corretta | 6,76:1 | 9,30:1 |
| editor: testo | 13,07:1 | 9,26:1 |
| editor: numeri di riga | 6,23:1 | 4,94:1 |
| editor: parole chiave | 10,53:1 | 8,35:1 |
| editor: numeri | 9,83:1 | 7,11:1 |
| editor: punteggiatura | 9,18:1 | 6,31:1 |
| editor: stringhe | 8,81:1 | 7,83:1 |
| editor: commenti | 6,62:1 | 4,94:1 |
| icone d’accento / barra (min 3) | 9,10:1 | 10,47:1 |
| icone d’accento / fondo (min 3) | 7,72:1 | 9,67:1 |
| icone d’accento / superficie (min 3) | 9,43:1 | 8,48:1 |
| bordo dei controlli / barra (min 3) | 4,87:1 | 4,79:1 |
| bordo dei controlli / fondo (min 3) | 4,13:1 | 4,42:1 |
| bordo dei controlli / superficie (min 3) | 5,05:1 | 3,88:1 |
| occhi / ciuffo (min 3) | 4,94:1 | — |
| schermo / cornice dell’editor (min 3) | — | 6,67:1 |

Locandina: motto 5,84:1, livello 17,94:1, titolo e crediti 17,18:1, occhi sulla fessura 13,76:1. Nello scuro numeri di riga, commenti e testo secondario sull’alone sono i più vicini alla soglia: F28 non deve schiarire l’alone né scurire lo schermo. Il testo selezionato nell’editor non è misurato.

## Direzioni scartate

| Direzione | Perché |
| --- | --- |
| Scuro «la grotta» (viola, stalattiti, lanterna) | Marco ha scelto lo schermo al buio |
| Chiaro «il Pokédex» (barra rossa a guscio) | Marco ha scelto l’erba alta |
| Pixelify Sans anche nel chiaro | Marco ha approvato la veste con un altro carattere nel chiaro: Caprasimo, quello della proposta |
| Locandina «gli occhi nell’erba» | Marco ha preferito quella della direzione B |
| Locandina rossa a guscio con la lente | Marco: «le sfere pokemon sono mezze bianche e rosse, non gli somiglia molto» |
| Locandina «la sfera nel prato» | Marco ha scelto la sfera da vicino |

## Applicazione in F28

Veste applicata il 2026-12-23 in `themes/pokemon/`. Scelte sui punti che la specifica lasciava aperti:

- **Icone tematiche:** le sei della tabella, disegnate e approvate da Marco con l’uso proposto (commit `3ce5e73` del repo `icone`).
- **Caratteri:** ridotti ai caratteri latini, Caprasimo 20 KB e Pixelify Sans 8 KB (solo peso 600).
- **Peso:** `stile.css` misura circa 17 KB con i tre disegni incorporati, come quello degli altri mondi.
- **Movimento ridotto:** occhi aperti e fermi.
- **Luce dello schermo:** solo nelle pagine che hanno un editor. Segue la colonna dell’editor oltre i 1280 px e sta al centro sotto gli 832 px. Non segue l’editor in verticale: con la guida aperta, o nella pagina di un esercizio, cade più in alto.
- **Testo selezionato nell’editor:** con il fuoco nell’editor lo stile di base di CodeMirror copriva `--editor-selection` con un blu quasi nero, illeggibile sullo schermo chiaro. Corretto nel codice comune (`src/sandbox/SqlEditor.tsx`), per tutti i mondi.
- **Filetto delle sezioni nello scuro:** assente, come nelle tavole.
