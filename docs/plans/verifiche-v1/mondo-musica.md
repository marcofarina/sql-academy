# Mondo — Musica in streaming (riservato alle verifiche)

- **Livello:** intermedio. **Id proposto:** `musica` (da confermare con Marco in F11; non cambierà più).
- **Fasi:** F11 (tipo A), F12 (tipo B1), F13 (tipo B2), F14 (uscita dalla bozza e collaudo). Niente tipo C né veste propria: il mondo usa la veste neutra (decisione «Mondo riservato» dell’indice).
- **Stato del dettaglio:** abbozzo, da rifinire con Marco all’apertura di F11.

La procedura di F11, F12 e F13 è in [`../mondi-v1/ricetta.md`](../mondi-v1/ricetta.md), tipo indicato in testa alla fase. Qui ciò che vale solo per questo mondo. Dove questo file e la ricetta divergono, vince questo file.

## Il mondo

Una piattaforma di musica in streaming **inventata**: nome, artisti, album, brani e utenti sono di fantasia. Nessun marchio reale, nessun artista reale, nessun titolo di brano esistente. Il dominio è noto a quasi tutti gli studenti, che però non hanno mai interrogato questo database: la verifica misura se sanno leggere uno schema nuovo.

Il mondo è riservato alle verifiche (F10): non compare fra le locandine, in classifica né nell’addestramento. Gli esercizi stanno comunque nel repository pubblico: rischio accettato da Marco.

### Abbozzo del dominio

| Tabella | Contenuto | Chiave esterna |
| --- | --- | --- |
| `artisti` | nome, paese, anno di esordio, genere principale | — |
| `album` | titolo, data di uscita, tipo (album, EP, singolo) | `artista_id` → `artisti` |
| `brani` | titolo, durata in secondi, numero di traccia, esplicito sì o no | `album_id` → `album` |
| `utenti` | nome utente, paese, data di iscrizione, abbonamento (gratuito, studenti, premium) | — |
| `playlist` | nome, data di creazione, pubblica sì o no | `utente_id` → `utenti` |
| `brani_playlist` | posizione, data di aggiunta | `playlist_id` → `playlist`, `brano_id` → `brani` |
| `ascolti` | data e ora, secondi ascoltati | `utente_id` → `utenti`, `brano_id` → `brani` |

Sette tabelle, due relazioni molti a molti (playlist e brani; utenti e brani attraverso gli ascolti). Da valutare in F11: collaborazioni fra artisti (un brano con più artisti), utenti che seguono artisti, una data di fine abbonamento con `NULL` per gli abbonamenti attivi.

### Rischi

- **Volume di `ascolti`.** Deve bastare per aggregazioni interessanti (per mese, per fascia oraria, per abbonamento) senza appesantire il caricamento. Proposta: qualche migliaio di righe al massimo, generate da uno script con seme fisso salvato in `themes/<id>/` o in `scripts/`, e il risultato in `dati.sql`. Le altre tabelle si scrivono a mano.
- **Nomi inventati.** Controlla che nessun nome di artista o di brano coincida con uno reale noto; niente giochi di parole su marchi esistenti.
- **Contenuti.** Il campo «esplicito» resta un sì o no: nessun testo di canzone, nessun titolo volgare.
- **Date.** Funzioni di data di SQLite (`strftime`, `date`): i dati devono coprire più anni e mesi, e gli esercizi devono avere risultati stabili nel tempo (niente `date('now')`).

### Numeri attesi

Circa cento esercizi, capitoli 6–9 completi, in due fasi: F12 circa 50 su una tabella e join, F13 circa 50 su aggregazioni e sottoquery. Distribuzione delle difficoltà da approvare con Marco in F12, pensando all’estrazione per difficoltà: servono abbastanza esercizi di ogni difficoltà in ogni capitolo.

### Fonti

Nessuna fonte esterna: il mondo è inventato. Annota qui lo script di generazione degli ascolti, con il seme.

## F11 — Musica in streaming: dominio, database e traccia

Ricetta tipo A, con queste differenze:

- `theme.ts` con `draft: true` e, se F10 è già completata, il campo dei mondi riservati; altrimenti lo aggiunge F14.
- Nessun `motto` né descrizione per la locandina, se F10 li rende facoltativi per i mondi riservati; altrimenti scrivili brevi e neutri.
- La traccia è scritta come una seconda prova dell’Esame di Stato: una piattaforma chiede di progettare il proprio archivio.
- Niente ricerche sul web: i dati sono inventati.

Passaggio di consegne: da compilare a fine fase.

## F12 — Musica in streaming: esercizi su una tabella e join

Ricetta tipo B1. Fai approvare a Marco la distribuzione di tutti i cento esercizi (anche quelli di F13) prima di scrivere i primi cinquanta.

Passaggio di consegne: da compilare a fine fase.

## F13 — Musica in streaming: esercizi su aggregazioni e sottoquery

Ricetta tipo B2, con la distribuzione approvata in F12.

Passaggio di consegne: da compilare a fine fase.

## F14 — Musica in streaming: uscita dalla bozza e collaudo della verifica

- **Modello:** Claude Code → Sonnet · Codex → Terra, effort `medium`. Lavoro di chiusura su forme decise. Ripiego: Opus o Sol.
- **Dipendenze:** F09, F10, F13.
- **Consumo stimato:** medio, soprattutto per il collaudo.
- **Punto di ripresa:** `draft` tolto con le verifiche automatiche superate, anche senza il collaudo manuale.

### Obiettivo e risultato atteso

Il mondo esce dalla bozza come mondo riservato e la modalità verifica è collaudata da capo a fondo, su questo mondo e su uno ordinario.

### Attività

1. Togli `draft`, controlla il campo dei mondi riservati, rigenera i dati della classifica e verifica che il mondo non ci sia.
2. Aggiungi alla suite end-to-end una prova completa sul mondo riservato: preparazione nella pagina del docente, avvio, risposte, consegna, file, ricorrezione.
3. Collaudo manuale (sotto).
4. Aggiorna `AGENTS.md` e l’indice: il piano è concluso, salvo F15.

### Criteri di accettazione

Dalla radice del repo:

- `npm test`, `npm run lint`, `npm run build`, `npm run check:themes` e la suite end-to-end superati.
- Collaudo manuale con la build (`npm run preview`) in Chrome a 1280 px:
  - prova con estrazione sul mondo della musica: due studenti simulati in due profili del browser ricevono esercizi diversi;
  - prova fissa su Star Wars con correzione alla fine, aiuti «solo il primo» e durata di due minuti, lasciata scadere e poi sbloccata;
  - i tre file ricorretti nella pagina del docente; CSV esportato e aperto in un foglio di calcolo;
  - il mondo della musica non compare fra le locandine né in classifica.
- Prova in SEB secondo la procedura di F08, se Marco l’ha confermata; altrimenti da lasciare a Marco.

### Passaggio di consegne

Da compilare a fine fase. La pubblicazione (merge di `dev` in `main` e ripubblicazione del servizio della classifica) resta a Marco.
