# Veste Stranger Things

Specifica approvata da Marco il 2026-12-02, in F03 del piano `mondi-v1`. F05 la applica in `themes/stranger-things/` senza ridecidere le scelte; ciò che resta aperto è in «Punti aperti per F05».

- **Tavole:** Artifact «Design» [SQL Academy — veste Stranger Things](https://claude.ai/artifact/8eNRTd5AfxbGHTSr3GdTfN), privato. Pagina «Veste scelta»: sandbox con risultato a 1280 px nei due schemi (`V-chiaro-1280`, `V-scuro-1280`), sandbox con errore di SQLite a 375 px (`V-chiaro-375`, `V-scuro-375`), stati della sandbox (`V-stati-chiaro`, `V-stati-scuro`), locandina (`V-locandina`). Pagina «Proposte iniziali»: le due direzioni da cui nasce la veste.
- **Contrasti:** `node docs/design/contrasto.mjs stranger-things-chiaro` e `node docs/design/contrasto.mjs stranger-things-scuro`.
- **Dati delle tavole:** tabelle, colonne e righe vere del tema (F02); la query di esempio è `SELECT numero, titolo, durata FROM episodi WHERE stagione_id = 1 ORDER BY numero;`.

## Idea

Due schemi, scelti dallo studente con il selettore nell’intestazione, come negli altri mondi:

- **chiaro, il club di audiovisivi:** la plastica grigia degli apparecchi di una scuola media del 1983. Le sezioni sono i tasti di un registratore a cassette, l’editor sta in un monitor, «Esegui» è il tasto rosso di registrazione, il risultato ha l’etichetta di una cassetta scritta a pennarello e «Tabelle» è un nastro da etichettatrice;
- **scuro, il Sottosopra:** blu notte con un bagliore rosso lontano, spore chiare che scendono lente sullo sfondo, radici scure dietro il titolo e un filo di lucine sopra le sezioni, con la lampadina della sezione attiva accesa che ogni tanto tremola.

La palette segue i colori delle locandine della serie, il blu e il rosso (richiesta di Marco). Lo schema scuro è atmosfera, non orrore: niente creature, niente scene.

Le due direzioni proposte erano «il quaderno di Hawkins / il Sottosopra» (A) e «il club di audiovisivi / lo schermo ambra» (B). Marco ha scelto il chiaro di B, arricchito, lo scuro di A, con spore animate e lampadina che tremola, e la locandina di A, con un mago disegnato a pastelli.

## Schemi e selettore

Stesso contratto di Star Wars e del Signore degli Anelli (`schemes` nel manifest, `[data-scheme="chiaro"]` e `[data-scheme="scuro"]` sulla radice del guscio).

- Gruppo «Schema di colori» accanto al nome del tema, pulsanti «Chiaro» e «Scuro» con `aria-pressed` e il loro emblema (vedi «Icone tematiche»).
- Bordo del gruppo 1,5 px `--color-control-border`, raggio pieno, margine interno 3 px; pulsanti alti 36 px, 0 14 px di margine interno, testo 15 px 700, icona a 7 px dal testo.
- Pulsante premuto: fondo `--color-text`, testo `--color-bg`. Pulsante libero: trasparente, testo `--color-muted`.
- L’emblema accanto al nome del tema cambia con lo schema, 30 px a desktop, 28 px a 375 px. Nel chiaro, dopo il nome, un LED di accensione: cerchio di 8 px `#B5121B` con anello `0 0 0 2px #8C9197` e alone `0 0 6px 1px rgba(181,18,27,.7)`.
- A 375 px l’intestazione va su tre righe: «Tutti i temi» e i punti, emblema e nome, selettore.

## Colori

Tutte le variabili esistono già in `src/styles.css`: il tema non ne aggiunge al contratto. Le variabili proprie del tema (`--st-…`) servono solo alle decorazioni e restano in `themes/stranger-things/stile.css`.

| Variabile | Chiaro (club) | Scuro (Sottosopra) | Uso |
| --- | --- | --- | --- |
| `--color-bg` | `#D8DADB` | `#0E1626` | fondo della pagina |
| `--color-surface` | `#F4F4F1` | `#152033` | riquadri: risultati, tabelle, avvisi |
| `--color-surface-2` | `#E4E5E3` | `#1C2A40` | intestazione della tabella dei risultati |
| `--color-border` | `#9A9FA5` | `#30405A` | bordi dei riquadri |
| `--color-rule` | `#D0D3D5` | `#1F2C41` | filetti fra le righe |
| `--color-text` | `#141A2A` | `#E3E8EF` | testo |
| `--color-muted` | `#474E5C` | `#A3B0C2` | testo secondario, sezioni non attive |
| `--color-accent` | `#B5121B` | `#E5484D` | fondo del pulsante primario |
| `--color-accent-hover` | `#8F0E15` | `#F06A6E` | pulsante primario al passaggio del mouse |
| `--color-accent-text` | `#FFFFFF` | `#0E1626` | testo del pulsante primario |
| `--color-accent-ink` | `#1D4A94` | `#FF6B66` | icone d’accento, emblema, chiave primaria, triangolo della tabella aperta |
| `--color-link` | `#1D4A94` | `#8FC0F2` | link |
| `--color-link-hover` | `#102C5C` | `#CFE3F8` | link al passaggio del mouse |
| `--color-control-border` | `#687180` | `#687A93` | bordo dei pulsanti secondari e del selettore |
| `--focus-color` | `var(--color-accent-ink)` | uguale | contorno del fuoco |
| `--color-null` | `#6A3D9E` | `#D3A6FF` | etichetta `NULL` |
| `--color-error`, `-bg`, `-border` | `#8E1F18`, `#F6E2DE`, `#C98A82` | `#FFA8A4`, `#2A1520`, `#7E2A35` | errore di SQLite |
| `--color-warning`, `-bg`, `-border` | `#6E4300`, `#F7EBCF`, `#C9A04A` | `#FFD27A`, `#262010`, `#7E6420` | query interrotta |
| `--color-success`, `-bg`, `-border` | `#1D5E37`, `#E0EFE5`, `#8DBB9C` | `#A8E0BE`, `#12251B`, `#2E6B49` | database ripristinato |
| `--st-red` (del tema) | `#B5121B` | — | profilo, LED, etichetta della cassetta |
| `--st-blue` (del tema) | `#1D4A94` | — | profilo, nastro «Tabelle», etichetta della cassetta |
| `--st-deck` (del tema) | `#C6C9CC` | — | piano dei tasti delle sezioni |
| `--st-bulb-off` (del tema) | — | `#34425A` | lampadine spente |
| `--st-bulb-on` (del tema) | — | `#FF4A42` | lampadina accesa e suo alone |
| `--st-wire` (del tema) | — | `#56657A` | filo e portalampada |

Nel chiaro errore, avviso e ripristino usano i valori della veste neutra; nello scuro quelli del Signore degli Anelli scuro, con l’errore più rosso.

### Editor SQL

| Variabile | Chiaro | Scuro | Uso |
| --- | --- | --- | --- |
| `--editor-bg` | `#0F1626` | `#080D18` | fondo; nel chiaro è lo schermo del monitor |
| `--editor-text` | `#EEF2F8` | `#E3E8EF` | identificatori |
| `--editor-rule` | `#26314A` | `#1A2436` | separatore fra numeri di riga e codice |
| `--code-gutter` | `#8D98AE` | `#7F8DA3` | numeri di riga |
| `--code-keyword` | `#FF7A70` | `#FF8079` | parole chiave, peso 600 |
| `--code-number` | `#8EC5FF` | `#8FC0F2` | numeri |
| `--code-punct` | `#C3CADB` | `#A9B5C6` | punteggiatura e operatori |
| `--code-string` | `#B5E3A0` | `#A8DDB5` | stringhe |
| `--code-comment` | `#A3ADBD` | `#8A96A4` | commenti |

`--editor-selection` non compare nelle tavole: F05 tiene il valore comune o ne sceglie uno che lasci leggibile il testo selezionato.

## Caratteri

| Carattere | Schema | Uso | Pesi | Licenza | Fonte |
| --- | --- | --- | --- | --- | --- |
| VT323 | chiaro | nome del tema, titolo della sezione | 400 | SIL OFL 1.1 | <https://github.com/google/fonts/blob/main/ofl/vt323/OFL.txt> |
| Permanent Marker | scuro; nel chiaro solo l’etichetta del risultato; locandina | nome del tema, titolo della sezione, «Tabelle», didascalia del risultato, titolo della locandina | 400 | Apache 2.0 | <https://github.com/google/fonts/blob/main/apache/permanentmarker/LICENSE.txt> |
| Atkinson Hyperlegible Next e Mono | entrambi | testo, pulsanti, editor, nomi di tabelle e colonne, nastro «Tabelle» del chiaro | quelli comuni | SIL OFL 1.1 | già in `src/assets/fonts/` |

Licenze verificate il 2026-12-02 sui file di licenza e `METADATA.pb` del repository `google/fonts`: VT323 senza nomi riservati; Permanent Marker è sotto Apache 2.0, licenza libera equivalente ammessa dalla ricetta. File da scaricare in F05, originali, con la loro licenza in `themes/stranger-things/fonts/`: `VT323-Regular.ttf` con `OFL.txt`, `PermanentMarker-Regular.ttf` con `LICENSE.txt`. Nessun carattere della serie: niente ITC Benguiat né imitazioni.

| Variabile | Chiaro | Scuro |
| --- | --- | --- |
| `--font-display` | `'VT323', monospace` | `'Permanent Marker', cursive` |
| `--display-weight` | 400 | 400 |
| `--display-tracking` | 0 | 0 |
| `--h1-size` | 72 px (54 px a 375 px) | 54 px (42 px a 375 px) |
| `--theme-name-size` | 34 px (32 px a 375 px) | 25 px (24 px a 375 px) |
| `--font-body`, `--font-mono` | comuni | comuni |

Nello scuro titolo della sezione, nome del tema e «Tabelle» sono ruotati di −1,5° (−1° per «Tabelle»), come scritti a mano, con origine a sinistra; il titolo ha un alone `0 0 18px rgba(255,74,66,.28)`. Nel chiaro dopo il titolo della sezione c’è un cursore a blocco pieno `--st-red`, 24 × 46 px (18 × 34 px a 375 px), a −8 px dal testo. Corpo del testo 17 px a desktop, 16 px a 375 px; editor 15 / 14 px; tabella dei risultati 15 px, intestazioni 13 px.

## Forme

| Elemento | Chiaro | Scuro |
| --- | --- | --- |
| `--radius` | 3 px | 4 px |
| Pulsanti | altezza minima 44 px, 0 20 px di margine interno, testo 16 px 700 | uguale |
| Pulsante primario | pieno `--color-accent`, tasto in rilievo `0 4px 0 #6E0A10` | pieno `--color-accent`, alone `0 0 22px -6px rgba(255,74,66,.85)` |
| Pulsante secondario | fondo `--color-surface`, bordo 1,5 px `--color-control-border`, rilievo `0 3px 0 #8E949B` | trasparente, bordo 1,5 px `--color-control-border` |
| Riquadri | bordo 1 px `--color-border` | uguale |
| Editor | dentro la cornice di un monitor: margine 12 px (9 px a 375 px), raggio 14 px, `linear-gradient(180deg,#CBCED1,#B4B8BC)`, filo `inset 0 1px 0 #EEF0F1` e base `0 2px 0 #8E949B`; schermo con raggio 10 px e bagliore `inset 0 0 28px rgba(90,150,255,.16)` | bordo 1 px `#26344B` |
| Tasti (`kbd`) | bordo 1 px, inferiore 2 px, raggio 3 px, fondo `--color-surface` | uguale |

## Decorazioni

Tutte decorative (`aria-hidden="true"` o pseudo-elementi), senza immagini dell’opera.

### Chiaro, il club di audiovisivi

- **Fondo:** plastica rigata, `repeating-linear-gradient(180deg, rgba(255,255,255,.18) 0 1px, transparent 1px 4px)` sopra `--color-bg`.
- **Intestazione:** `linear-gradient(180deg,#E6E7E6,#D2D5D7)`; dopo il nome del tema e il LED, una griglia d’altoparlante di 96 × 30 px, raggio 4 px, puntini di 1,6 px `#5D646D` ogni 8 px su `#CDD0D2`, ombra interna `inset 0 1px 2px rgba(0,0,0,.25)`. Nascosta a 375 px.
- **Profilo:** sotto l’intestazione una fascia di 14 px: 6 px `--st-red`, 2 px `#ECEDEC`, 6 px `--st-blue`.
- **Tasti delle sezioni:** la barra è un piano `--st-deck` con ombra interna `inset 0 3px 5px rgba(0,0,0,.18)` e margine interno 10 px 48 px 12 px (10 / 16 / 12 px a 375 px). Ogni voce è un tasto: `linear-gradient(180deg,#FAFAF8,#E2E3E1)`, bordo 1 px `#8E949B` con 5 px in basso, raggio 3 px in alto e 6 px in basso, 8 px fra i tasti. La voce attiva (`a[aria-current="page"]`) è premuta: scende di 4 px, bordo inferiore 1 px, `linear-gradient(180deg,#E2E3E1,#EFEFED)`, ombra `inset 0 2px 4px rgba(0,0,0,.2)`, icona in `--color-accent-ink`.
- **Indicatore della sezione:** `.sections-indicator::after` è il LED del tasto premuto, cerchio di 7 px `#FF3B30` con alone `0 0 6px 2px rgba(255,59,48,.65)`, centrato in orizzontale e a 5 px dal bordo superiore del tasto; il guscio lo sposta da un tasto all’altro.
- **Risultato:** la didascalia è l’etichetta di una cassetta: in alto una fascia di 4 px `--st-red`, 3 px `--color-surface`, 4 px `--st-blue`; sotto, «Risultato: N righe» in Permanent Marker 20 px `#1B2650`.
- **Tabelle:** il titolo «Tabelle» è un nastro da etichettatrice, `--st-blue` con testo bianco in Atkinson Hyperlegible Next 17 px 700, maiuscolo con spaziatura 0,14 em, margine interno 3 px 12 px 2 px, raggio 2 px, ruotato di −1,5°, ombra `inset 0 -1px 0 rgba(0,0,0,.3), 0 1px 1px rgba(0,0,0,.2)`.
- **Errore:** un LED rosso di 8 px `#FF3B30` in alto a destra dell’avviso, anello `0 0 0 2px` del bordo dell’errore.
- **Query interrotta:** sul bordo superiore dell’avviso una fascia di 10 px a strisce oblique rosse e blu (`repeating-linear-gradient(135deg, #B5121B 0 10px, #F7EBCF 10px 14px, #1D4A94 14px 24px, #F7EBCF 24px 28px)`); margine interno superiore 24 px.

### Scuro, il Sottosopra

- **Cielo:** `radial-gradient(ellipse 1000px 460px at 78% -140px, rgba(214,40,44,.26), transparent 70%)` e `radial-gradient(ellipse 900px 500px at 0% 110%, rgba(40,110,170,.22), transparent 70%)` sopra `--color-bg`.
- **Spore:** sullo sfondo, dietro il contenuto e su tutta la pagina, `.theme[…][data-scheme='scuro']::before` in posizione fissa, come le stelle di Star Wars. Tre strati di puntini con `radial-gradient` ripetuti: puntini di 1,4 e 1,1 px `rgba(214,224,238,.55)` e `.4` su riquadri di 180 × 240 px; puntini di 2,2 px `rgba(214,224,238,.35)` sfocati di 0,6 px su 260 × 240 px; puntini rosati di 1 px `rgba(255,190,180,.28)` su 130 × 120 px. Gli strati scendono di un riquadro in 26, 18 e 34 s, in modo lineare e continuo, e tutto ondeggia di ±14 px in 9 s, avanti e indietro. Se un solo pseudo-elemento non regge i tre strati con velocità diverse, F05 usa anche `::after` o una sola velocità, e lo annota.
- **Radici:** dietro il titolo, 440 × 310 px a 300 px dal bordo destro e 118 px dall’alto, colore `#22314A`; sette tratti curvi da 1,6 a 5 px che partono dall’angolo in alto a destra e si ramificano. Disegno SVG della tavola (`V-scuro-1280.dc.html`), viewBox 420 × 300; nascoste a 375 px.
- **Intestazione:** sfumatura da `#0A1120` verso `rgba(14,22,38,.55)`.
- **Filo di lucine:** sopra le sezioni, alto 22 px, un filo ondulato di 2 px `--st-wire`; la barra delle sezioni ha 20 px di margine superiore. Ogni voce ha una lampadina spenta (`.sections a::before`, 11 × 15 px, forma a goccia, `--st-bulb-off`) appesa a un portalampada (`.sections a::after`, 7 × 5 px, `--st-wire`), centrata sopra la voce. Filetto della barra 1 px `--color-rule`.
- **Indicatore della sezione:** `.sections-indicator::after` è la lampadina accesa sopra la voce attiva: `#FFD8D4` con `0 0 0 2px var(--st-bulb-on), 0 0 10px 4px rgba(255,74,66,.75), 0 0 34px 10px rgba(255,74,66,.3)`. Ogni 11 s tremola per mezzo secondo circa: `@keyframes` con opacità 1 fino all’86 %, poi 0,25, 1, 0,4, 0,9, 0,15 e di nuovo 1 al 93 %.
- **Errore:** sul bordo superiore dell’avviso una linea di 1,5 px `#FFD8D4` con alone `0 0 4px 1px #FF4A42, 0 0 10px 2px rgba(255,74,66,.45)`; il riquadro ha un alone `0 0 24px -8px rgba(255,74,66,.55)`.
- **Query interrotta:** la stessa linea, `#FFE9B0` con alone `0 0 4px 1px #FFD27A, 0 0 10px 2px rgba(255,210,122,.4)`, come nel Signore degli Anelli scuro.
- **Movimento ridotto:** con `prefers-reduced-motion: reduce` spore ferme, nessun ondeggiamento, lampadina accesa senza tremolio.

## Componenti

Classi e componenti sono quelli del guscio comune; la veste li tocca attraverso variabili e decorazioni.

| Parte | Indicazioni |
| --- | --- |
| Intestazione | «Tutti i temi» con `circle-arrow-left`, grassetto, colore link; poi emblema, nome del tema, nel chiaro LED e griglia; a destra punti, zaino, classifica, selettore |
| Sezioni | sei voci con la loro icona comune, 15 px 700, altezza minima 44 px nel chiaro (tasti) e 46 px nello scuro. A 375 px scorrono in orizzontale |
| Titolo della sezione | icona della sezione 44 px (34 px a 375 px) in `--color-accent-ink`, testo in `--font-display` |
| Barra dei comandi | «Esegui» primario con `circle-play`, «Ripristina database» secondario con `circle-arrow-rotate-left`, scorciatoia in `--color-muted` 14 px, nascosta a 375 px |
| Risultato | «Tempo: … ms.» in `--color-muted` 15 px, poi il riquadro con la didascalia (etichetta della cassetta nel chiaro, Permanent Marker 19 px nello scuro), intestazioni mono 13 px su `--color-surface-2`, numeri a destra in mono |
| Avvisi | icona 22 px, testo in grassetto, indizio, messaggio di SQLite in mono 14 px; ripristino su una riga |
| Tabelle del tema | a destra (280 px) a desktop, sotto l’editor a 375 px; tabella aperta con colonne e tipi mono 13 px, chiave primaria con `key` in `--color-accent-ink`; triangolo in CSS, `--color-accent-ink` se aperta, `--color-muted` se chiusa |

Le altre cinque sezioni non hanno tavole: usano le stesse variabili e gli stessi riquadri. F05 le rivede nei due schemi.

## Locandina

Contratto della locandina come per gli altri mondi (`locandina.css`, radice `.poster[data-theme-id="stranger-things"]`). Il fronte è chiaro in ogni schema del sito: il mondo è facile e la locandina deve sembrare un quaderno di scuola, non una locandina di paura.

- **Fondo:** pagina di quaderno `#F7F9FA`, righe di 1 px `#C3D2E6` ogni 22 px, margine rosso di 2 px `rgba(196,40,44,.5)` a 27 px dal bordo sinistro, tre fori da raccoglitore (cerchi di 4 px del colore del tavolo, ogni 70 px a partire da 70 px); raggio 8 px. Margine interno 20 px 18 px 18 px 38 px.
- **Lucine:** in alto un filo `#2C4A36` di 1,6 px con sei lampadine (ellissi di 4 × 5,5 px), cinque accese rosse `#D9362B`, blu `#2F62B8` e gialla `#E8B32E` con alone dello stesso colore all’opacità 0,25–0,3, l’ultima spenta `#CBD3DC`.
- **Il mago a pastelli:** a destra, sotto le lucine (104 × 160 px a 118 px da sinistra e 96 px dall’alto), un disegno da bambino: cappello a punta blu tratteggiato con due stelle gialle, viso rotondo, veste blu tratteggiata con una fascia rossa, bastone marrone con la punta gialla luminosa, un filo d’erba verde. Tratto da pastello ottenuto con un filtro `feTurbulence` e `feDisplacementMap` (scala 2,4) e campiture a tratteggio. È un **disegno originale** che richiama l’idea del mago disegnato da Will nella serie, senza copiarlo: la ricerca non ha trovato una descrizione affidabile del disegno, e la regola sulle opere protette esclude di riprodurlo. Disegno SVG della tavola (`V-locandina.dc.html`), viewBox 104 × 160.
- **Testi:** motto in alto, Atkinson Hyperlegible Next corsivo 12 px `#1D4A94`, larghezza massima 118 px; livello su fondo `#1B2236`, testo `#F7F9FA`; titolo «Stranger Things» in Permanent Marker 40 px `#B5121B`, interlinea 0,95, ruotato di −4°; crediti in Atkinson Hyperlegible Next 10,5 px `#48526A`, con i nomi delle tabelle e il numero di esercizi calcolati.
- **Banda del retro:** proposta di Claude, non discussa: `--poster-band-1: #1D4A94`, `--poster-band-2: #B5121B`, `--poster-band-split: 60%`.

Sostituisce la locandina «In arrivo» del mondo quando esce dalla bozza.

## Icone tematiche

Nessuna creata in F03: nelle tavole sono segnaposto tratteggiati. Proposte per F05, con la skill `icone-rb` (prima il catalogo RB Icons, poi la creazione); nomi in inglese come quelli della libreria. Le scelte finali si confermano con Marco in F05.

| Icona | Disegno | Uso proposto |
| --- | --- | --- |
| `walkie-talkie` | ricetrasmittente con antenna, griglia dell’altoparlante e un pulsante | `emblem` dello schema chiaro: pulsante «Chiaro» e intestazione |
| `christmas-light` | lampadina natalizia con portalampada e un tratto di filo | proposta per l’`emblem` dello schema scuro; sostituita da `demogorgon` il 2026-12-05 |
| `demogorgon` | testa aperta a cinque petali con due mascelle dentate, da una reference di Marco | `emblem` dello schema scuro: pulsante «Scuro» e intestazione (scelta di Marco, 2026-12-05) |
| `bicycle` | bicicletta da ragazzo con manubrio alto | `session`: pulsanti che avviano una sessione |
| `cassette-tape` | cassetta con le due bobine e l’etichetta | `reset`: «Azzera i progressi» (si riavvolge il nastro) |
| `d20` | dado a venti facce | `solved` oppure icona della sezione Sandbox con `icons.sections`, da decidere |
| `flashlight` | torcia accesa con il fascio | `empty`: stati vuoti |

Non vanno disegnati la creatura della serie, il logo né il muro con l’alfabeto. Le altre icone delle tavole sono RB già nel progetto: `circle-arrow-left`, `terminal-window`, `bullseye`, `list`, `file-lines`, `entity-relationship`, `table`, `circle-play`, `circle-arrow-rotate-left`, `circle-xmark`, `triangle-exclamation`, `key`, `coin`, `sun`, `moon`.

## Lacune del contratto

Nessuna. Le decorazioni usano solo selettori che il contratto già permette: `.sections a` e `a[aria-current="page"]` per lampadine e tasti, `.sections-indicator::after` per LED e lampadina accesa, `.theme[…][data-scheme='scuro']::before` per le spore (come le stelle di Star Wars), `url("data:image/svg+xml,…")` per radici, filo e disegno della locandina.

## Contrasti

Misurati il 2026-12-02 con `node docs/design/contrasto.mjs`. Soglia 4,5:1 per il testo, 3:1 per icone e bordi; tutte le coppie superano la soglia.

| Coppia | Chiaro | Scuro |
| --- | --- | --- |
| testo / fondo | 12,36:1 | 14,68:1 |
| testo / superficie | 15,74:1 | 13,26:1 |
| testo / superficie 2 | 13,72:1 | 11,73:1 |
| secondario / fondo | 5,96:1 | 8,22:1 |
| secondario / superficie | 7,59:1 | 7,42:1 |
| secondario / superficie 2 | 6,61:1 | 6,56:1 |
| link / fondo | 6,09:1 | 9,46:1 |
| link al passaggio del mouse / fondo | 9,74:1 | 13,77:1 |
| testo del pulsante primario | 6,85:1 | 4,62:1 |
| pulsante primario al passaggio del mouse | 9,37:1 | 6,02:1 |
| selettore premuto | 12,36:1 | 14,68:1 |
| tasto della sezione, libero / premuto | 6,49:1 / 13,47:1 | — |
| nastro «Tabelle» / etichetta del risultato | 8,54:1 / 13,24:1 | — |
| editor: testo | 16,07:1 | 15,78:1 |
| editor: numeri di riga | 6,22:1 | 5,77:1 |
| editor: parole chiave | 7,11:1 | 7,97:1 |
| editor: numeri | 9,96:1 | 10,17:1 |
| editor: punteggiatura | 11,00:1 | 9,35:1 |
| editor: stringhe | 12,43:1 | 12,65:1 |
| editor: commenti | 7,97:1 | 6,46:1 |
| `NULL` / superficie | 6,87:1 | 8,29:1 |
| errore | 7,14:1 | 9,29:1 |
| avviso | 7,19:1 | 11,38:1 |
| ripristino | 6,52:1 | 10,77:1 |
| locandina: titolo / motto / crediti | 6,48:1 / 8,09:1 / 7,39:1 | — |
| icone d’accento / fondo (min 3) | 6,09:1 | 6,50:1 |
| icone d’accento / superficie (min 3) | 7,75:1 | 5,87:1 |
| bordo dei controlli / fondo (min 3) | 3,51:1 | 4,13:1 |

Il testo del pulsante primario nello scuro è la coppia più vicina alla soglia: F05 non deve schiarire il rosso. Spore, lucine e aloni non entrano nel calcolo: sono decorazioni senza testo sopra; le spore sono puntini radi, all’opacità massima 0,55, e non coprono il testo.

## Direzioni scartate

| Direzione | Perché |
| --- | --- |
| Chiaro «il quaderno di Hawkins» (foglio a righe, titoli a pennarello, filo di lucine) | Marco ha scelto il club di audiovisivi per il chiaro; il quaderno resta nella locandina |
| Scuro «lo schermo nel buio» (monitor ambra, linee di scansione, VT323 luminoso) | Marco ha scelto il Sottosopra per lo scuro |
| Banda arcobaleno e accenti arancioni del club | Sostituiti dal rosso e dal blu delle locandine della serie, su richiesta di Marco |
| Locandina a videocassetta | Marco ha scelto il quaderno |
| Spore ferme, lampadina accesa fissa | Marco ha chiesto spore che scendono e una lampadina che ogni tanto tremola |

## Punti aperti per F05

- Icone tematiche e loro uso, da confermare con Marco (sezione «Icone tematiche»).
- Spore su uno o due pseudo-elementi; prestazioni dell’animazione su telefono, da provare a 375 px.
- Tasto premuto e LED si muovono in tempi diversi: il tasto cambia subito, il LED segue con l’animazione del guscio. Da giudicare sulle schermate.
- Colore di `--editor-selection` nei due schemi.
- Le altre cinque sezioni, senza tavole, da rivedere nei due schemi con le schermate.
