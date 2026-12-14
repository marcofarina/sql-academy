// Esercizi di Rivafrequenza. Il capitolo segue la parte più avanzata della
// query attesa: sottoquery, aggregazioni, join o interrogazione di una tabella.

import type { Exercise } from '../../src/themes/contract.ts';

const exercises: Exercise[] = [
  // Una tabella
  {
    id: 'ex-001',
    chapter: 'una-tabella',
    difficulty: 'facile',
    keywords: ['SELECT', 'FROM', 'WHERE'],
    title: 'Artisti italiani',
    prompt: 'Mostra il nome e il genere principale degli artisti il cui paese è «Italia».',
    expectedQuery: `
      SELECT nome, genere_principale
      FROM artisti
      WHERE paese = 'Italia'`,
    hints: [
      'Il paese e il genere sono due colonne diverse della tabella artisti.',
      'Confronta paese con un valore di testo nella clausola WHERE.',
    ],
    tables: ['artisti'],
  },
  {
    id: 'ex-002',
    chapter: 'una-tabella',
    difficulty: 'facile',
    keywords: ['SELECT', 'FROM', 'WHERE', 'AND'],
    title: 'Pubblicazioni del 2026',
    prompt: 'Restituisci titolo e data di uscita delle pubblicazioni del 2026.',
    expectedQuery: `
      SELECT titolo, data_uscita
      FROM album
      WHERE data_uscita >= '2026-01-01' AND data_uscita < '2027-01-01'`,
    hints: [
      'La tabella album contiene album, EP e singoli. La data di uscita permette di selezionarli insieme.',
      'Usa l’inizio del 2026 come limite incluso e l’inizio del 2027 come limite escluso.',
    ],
    tables: ['album'],
  },
  {
    id: 'ex-003',
    chapter: 'una-tabella',
    difficulty: 'facile',
    keywords: ['SELECT', 'FROM', 'WHERE'],
    title: 'Brani espliciti',
    prompt: 'Quali brani sono contrassegnati come espliciti? Restituisci titolo e durata in secondi.',
    expectedQuery: `
      SELECT titolo, durata_secondi
      FROM brani
      WHERE esplicito = 1`,
    hints: [
      'Il contrassegno è una colonna della tabella brani.',
      'Nel campo esplicito il valore numerico uno indica «sì».',
    ],
    tables: ['brani'],
  },
  {
    id: 'ex-004',
    chapter: 'una-tabella',
    difficulty: 'facile',
    keywords: ['SELECT', 'FROM', 'WHERE'],
    title: 'Piani per studenti',
    prompt: 'Mostra il nome utente e il paese degli iscritti con abbonamento «studenti».',
    expectedQuery: `
      SELECT nome_utente, paese
      FROM utenti
      WHERE abbonamento = 'studenti'`,
    hints: [
      'La tabella utenti contiene sia il piano sia il paese di iscrizione.',
      'Filtra la colonna abbonamento come testo, anche se il valore indica una categoria.',
    ],
    tables: ['utenti'],
  },
  {
    id: 'ex-005',
    chapter: 'una-tabella',
    difficulty: 'facile',
    keywords: ['SELECT', 'FROM', 'WHERE'],
    title: 'Playlist private',
    prompt: 'Restituisci nome e data di creazione delle playlist private.',
    expectedQuery: `
      SELECT nome, data_creazione
      FROM playlist
      WHERE pubblica = 0`,
    hints: [
      'Il valore di pubblica distingue le playlist visibili da quelle private.',
      'Per le playlist private, cerca il valore numerico che rappresenta «no».',
    ],
    tables: ['playlist'],
  },
  {
    id: 'ex-006',
    chapter: 'una-tabella',
    difficulty: 'facile',
    keywords: ['SELECT', 'FROM', 'WHERE'],
    title: 'Ascolti brevi',
    prompt: 'Mostra l’identificativo dell’ascolto e i secondi riprodotti per ogni riproduzione durata meno di 15 secondi.',
    expectedQuery: `
      SELECT id, secondi_ascoltati
      FROM ascolti
      WHERE secondi_ascoltati < 15`,
    hints: [
      'Una riga della tabella ascolti rappresenta una singola riproduzione.',
      'Il limite è escluso. Una riproduzione di 15 secondi resta fuori dal risultato.',
    ],
    tables: ['ascolti'],
  },
  {
    id: 'ex-007',
    chapter: 'una-tabella',
    difficulty: 'facile',
    keywords: ['SELECT', 'FROM', 'DISTINCT'],
    title: 'I generi del catalogo',
    prompt: 'Restituisci i generi principali degli artisti. Ogni genere deve comparire una volta sola.',
    expectedQuery: `
      SELECT DISTINCT genere_principale
      FROM artisti`,
    hints: [
      'Più artisti possono avere lo stesso genere principale.',
      'Applica DISTINCT alla proiezione del solo genere per eliminare i duplicati.',
    ],
    tables: ['artisti'],
  },
  {
    id: 'ex-008',
    chapter: 'una-tabella',
    difficulty: 'facile',
    keywords: ['SELECT', 'FROM', 'WHERE', 'ORDER BY'],
    title: 'Ordine in playlist',
    prompt: 'Per la playlist con identificativo 1 nella tabella playlist, restituisci l’identificativo del brano e la posizione, dalla prima all’ultima.',
    expectedQuery: `
      SELECT brano_id, posizione
      FROM brani_playlist
      WHERE playlist_id = 1
      ORDER BY posizione`,
    hints: [
      'Ogni riga di brani_playlist associa un brano a una playlist e ne conserva la posizione.',
      'Dopo il filtro sulla playlist ordina per posizione, che nella stessa playlist è univoca.',
    ],
    tables: ['brani_playlist'],
  },
  {
    id: 'ex-009',
    chapter: 'una-tabella',
    difficulty: 'facile',
    keywords: ['SELECT', 'FROM', 'WHERE'],
    title: 'Prima traccia',
    prompt: 'Restituisci l’identificativo della pubblicazione e il titolo dei brani che occupano la prima traccia.',
    expectedQuery: `
      SELECT album_id, titolo
      FROM brani
      WHERE numero_traccia = 1`,
    hints: [
      'Il numero di traccia ricomincia da uno in ogni pubblicazione.',
      'Usa il numero di traccia come condizione e l’identificativo della pubblicazione come colonna del risultato.',
    ],
    tables: ['brani'],
  },
  {
    id: 'ex-010',
    chapter: 'una-tabella',
    difficulty: 'facile',
    keywords: ['SELECT', 'FROM', 'ORDER BY'],
    title: 'Utenti per nome',
    prompt: 'Mostra nome utente, paese e data di iscrizione di tutti gli utenti, in ordine alfabetico di nome utente.',
    expectedQuery: `
      SELECT nome_utente, paese, data_iscrizione
      FROM utenti
      ORDER BY nome_utente`,
    hints: [
      'Includi tutte le righe della tabella utenti.',
      'Il nome utente è univoco. Basta come criterio di ordinamento.',
    ],
    tables: ['utenti'],
  },
  {
    id: 'ex-011',
    chapter: 'una-tabella',
    difficulty: 'facile',
    keywords: ['SELECT', 'FROM', 'WHERE', 'BETWEEN'],
    title: 'Durate comprese tra 241 e 296 secondi',
    prompt: 'Restituisci titolo e durata in secondi dei brani che durano da 241 a 296 secondi, estremi inclusi.',
    expectedQuery: `
      SELECT titolo, durata_secondi
      FROM brani
      WHERE durata_secondi BETWEEN 241 AND 296`,
    hints: [
      'La durata è già memorizzata in secondi.',
      'BETWEEN include entrambi gli estremi dell’intervallo.',
    ],
    tables: ['brani'],
  },
  {
    id: 'ex-012',
    chapter: 'una-tabella',
    difficulty: 'facile',
    keywords: ['SELECT', 'FROM', 'WHERE', 'IS NOT NULL'],
    title: 'Piani con scadenza',
    prompt: 'Mostra il nome utente, il piano e la data di fine per gli utenti che hanno una data di fine abbonamento registrata.',
    expectedQuery: `
      SELECT nome_utente, abbonamento, data_fine_abbonamento
      FROM utenti
      WHERE data_fine_abbonamento IS NOT NULL`,
    hints: [
      'La tabella utenti rappresenta l’assenza di una data con NULL.',
      'Usa il test che seleziona i valori presenti, anche quando il dato è una data.',
    ],
    tables: ['utenti'],
  },
  {
    id: 'ex-013',
    chapter: 'una-tabella',
    difficulty: 'medio',
    keywords: ['SELECT', 'FROM', 'WHERE', 'IN', 'AND'],
    title: 'Formati brevi',
    prompt: 'Mostra titolo, tipo e data di uscita degli EP e dei singoli pubblicati a partire dal 2024.',
    expectedQuery: `
      SELECT titolo, tipo, data_uscita
      FROM album
      WHERE tipo IN ('EP', 'singolo') AND data_uscita >= '2024-01-01'`,
    hints: [
      'La pubblicazione deve soddisfare sia il vincolo sul tipo sia quello sulla data.',
      'Puoi usare IN con i due tipi ammessi e riservare AND per il controllo della data.',
    ],
    tables: ['album'],
  },
  {
    id: 'ex-014',
    chapter: 'una-tabella',
    difficulty: 'medio',
    keywords: ['SELECT', 'FROM', 'WHERE', 'LIKE'],
    title: 'Playlist della pioggia',
    prompt:
      'Restituisci nome e visibilità delle playlist il cui nome inizia con la parola «Pioggia» seguita da uno spazio. Riporta la visibilità come valore memorizzato.',
    expectedQuery: `
      SELECT nome, pubblica
      FROM playlist
      WHERE nome LIKE 'Pioggia %'`,
    hints: [
      'Conta la posizione della parola nel nome della playlist.',
      'In un modello LIKE, % accetta qualunque seguito. Conserva lo spazio tra la parola e il carattere jolly.',
    ],
    tables: ['playlist'],
  },
  {
    id: 'ex-015',
    chapter: 'una-tabella',
    difficulty: 'medio',
    keywords: ['SELECT', 'FROM', 'WHERE', 'AND', 'IS NULL'],
    title: 'Premium a rinnovo attivo',
    prompt: 'Restituisci nome utente e paese degli utenti premium che hanno il rinnovo attivo, indicato dall’assenza della data di fine.',
    expectedQuery: `
      SELECT nome_utente, paese
      FROM utenti
      WHERE abbonamento = 'premium' AND data_fine_abbonamento IS NULL`,
    hints: [
      'Controlla sia il tipo di abbonamento sia la presenza della scadenza.',
      'A una condizione sul testo del piano affianca un test per il valore NULL.',
    ],
    tables: ['utenti'],
  },
  {
    id: 'ex-016',
    chapter: 'una-tabella',
    difficulty: 'medio',
    keywords: ['SELECT', 'FROM', 'WHERE', 'AND', 'OR'],
    title: 'Esordi italiani e jazz recente',
    prompt:
      'Mostra nome, paese, genere e anno di esordio degli artisti italiani esorditi prima del 2016 e degli artisti jazz di qualunque paese esorditi dal 2016 in poi.',
    expectedQuery: `
      SELECT nome, paese, genere_principale, anno_esordio
      FROM artisti
      WHERE (paese = 'Italia' AND anno_esordio < 2016)
         OR (genere_principale = 'jazz' AND anno_esordio >= 2016)`,
    hints: [
      'Un artista entra nel risultato se soddisfa interamente uno dei due profili.',
      'Costruisci i due profili con AND e collegali con OR. Le parentesi rendono leggibile il confine tra i profili.',
    ],
    tables: ['artisti'],
  },
  {
    id: 'ex-017',
    chapter: 'una-tabella',
    difficulty: 'medio',
    keywords: ['SELECT', 'FROM', 'ORDER BY', 'LIMIT', 'OFFSET'],
    title: 'Dal sesto al decimo utente',
    prompt:
      'Restituisci il nome, l’identificativo e il paese degli utenti dal sesto al decimo in ordine alfabetico di nome utente. Mantieni lo stesso ordine nel risultato.',
    expectedQuery: `
      SELECT nome_utente, id, paese
      FROM utenti
      ORDER BY nome_utente
      LIMIT 5 OFFSET 5`,
    hints: [
      'La posizione si calcola dopo aver ordinato gli utenti per nome.',
      'Con OFFSET scarti le prime righe. Con LIMIT fissi quante righe tenere dopo lo scarto.',
    ],
    tables: ['utenti'],
  },
  {
    id: 'ex-018',
    chapter: 'una-tabella',
    difficulty: 'medio',
    keywords: ['SELECT', 'FROM', 'ORDER BY', 'DESC', 'LIMIT'],
    title: 'I brani più lunghi',
    prompt:
      'Trova i cinque brani più lunghi. Mostra titolo, durata in secondi e identificativo, dalla durata maggiore alla minore e, a pari durata, per identificativo crescente.',
    expectedQuery: `
      SELECT titolo, durata_secondi, id
      FROM brani
      ORDER BY durata_secondi DESC, id
      LIMIT 5`,
    hints: [
      'Ordina per durata prima di scegliere quanti brani mostrare.',
      'Imposta il verso decrescente soltanto per la durata. Il secondo criterio separa i brani che durano lo stesso numero di secondi.',
    ],
    tables: ['brani'],
  },
  {
    id: 'ex-019',
    chapter: 'una-tabella',
    difficulty: 'medio',
    keywords: ['SELECT', 'FROM', 'ROUND', 'WHERE'],
    title: 'Durata in minuti',
    prompt: 'Per ogni brano esplicito, restituisci titolo e durata in minuti, arrotondata a un decimale.',
    expectedQuery: `
      SELECT titolo, ROUND(durata_secondi / 60.0, 1)
      FROM brani
      WHERE esplicito = 1`,
    hints: [
      'La conversione va nella lista delle colonne del risultato.',
      'Un divisore con la parte decimale conserva le frazioni di minuto. Arrotonda dopo la divisione.',
    ],
    tables: ['brani'],
  },
  {
    id: 'ex-020',
    chapter: 'una-tabella',
    difficulty: 'medio',
    keywords: ['SELECT', 'FROM', 'DISTINCT', 'WHERE'],
    title: 'Paesi e generi degli esordi recenti',
    prompt: 'Restituisci le coppie distinte di paese e genere principale degli artisti esorditi dal 2018 in poi.',
    expectedQuery: `
      SELECT DISTINCT paese, genere_principale
      FROM artisti
      WHERE anno_esordio >= 2018`,
    hints: [
      'Una riga del risultato deve contenere due valori, anche se uno di essi compare in altre righe.',
      'DISTINCT confronta l’intera coppia di colonne dopo il filtro sugli esordi.',
    ],
    tables: ['artisti'],
  },
  {
    id: 'ex-021',
    chapter: 'una-tabella',
    difficulty: 'medio',
    keywords: ['SELECT', 'FROM', 'WHERE', 'AND'],
    title: 'Aggiunte nell’ultimo trimestre del 2025',
    prompt:
      'Mostra identificativo della playlist, identificativo del brano e data di aggiunta per le voci inserite dal 1º ottobre al 31 dicembre 2025, estremi inclusi.',
    expectedQuery: `
      SELECT playlist_id, brano_id, data_aggiunta
      FROM brani_playlist
      WHERE data_aggiunta >= '2025-10-01' AND data_aggiunta < '2026-01-01'`,
    hints: [
      'Usa la data in cui il brano è entrato nella playlist.',
      'Con le date nel formato anno-mese-giorno puoi delimitare il trimestre con due confronti.',
    ],
    tables: ['brani_playlist'],
  },
  {
    id: 'ex-022',
    chapter: 'una-tabella',
    difficulty: 'medio',
    keywords: ['SELECT', 'FROM', '||', 'AS', 'WHERE'],
    title: 'Titolo e formato in una riga',
    prompt:
      'Per le pubblicazioni uscite a partire dal 2026, restituisci una sola colonna nel formato «titolo (tipo)». Conserva le parentesi e lo spazio che le precede.',
    expectedQuery: `
      SELECT titolo || ' (' || tipo || ')' AS etichetta
      FROM album
      WHERE data_uscita >= '2026-01-01'`,
    hints: [
      'Il titolo e il tipo sono due colonne, ma il risultato richiede una sola stringa.',
      'Con || puoi alternare colonne e pezzi di testo fisso. Una parentesi va prima del tipo e l’altra dopo.',
    ],
    tables: ['album'],
  },
  {
    id: 'ex-023',
    chapter: 'una-tabella',
    difficulty: 'difficile',
    keywords: ['SELECT', 'FROM', 'STRFTIME', 'WHERE'],
    title: 'Gennaio, su più anni',
    prompt: 'Restituisci titolo e anno di uscita delle pubblicazioni uscite in gennaio, in qualsiasi anno. Riporta l’anno come testo di quattro cifre.',
    expectedQuery: `
      SELECT titolo, STRFTIME('%Y', data_uscita)
      FROM album
      WHERE STRFTIME('%m', data_uscita) = '01'`,
    hints: [
      'Dalla stessa data devi estrarre due parti. Una serve alla proiezione, l’altra al filtro.',
      'STRFTIME con %Y produce l’anno come testo, mentre %m produce un mese con due cifre.',
    ],
    tables: ['album'],
  },
  {
    id: 'ex-024',
    chapter: 'una-tabella',
    difficulty: 'difficile',
    keywords: ['SELECT', 'FROM', 'DISTINCT', 'STRFTIME', 'AS', 'WHERE', 'AND', 'ORDER BY', 'DESC'],
    title: 'Mesi con ascolti notturni brevi',
    prompt:
      'Restituisci le coppie distinte di anno e mese degli ascolti durati meno di 30 secondi e iniziati tra mezzanotte inclusa e le sei del mattino escluse, in UTC. Riporta anno e mese come due colonne di testo, di quattro e due cifre rispettivamente. Parti dall’anno più recente e, nello stesso anno, dal mese più recente.',
    expectedQuery: `
      SELECT DISTINCT STRFTIME('%Y', data_ora) AS anno, STRFTIME('%m', data_ora) AS mese
      FROM ascolti
      WHERE STRFTIME('%H', data_ora) < '06' AND secondi_ascoltati < 30
      ORDER BY anno DESC, mese DESC`,
    hints: [
      'Le ore sono già in UTC. Il risultato deve contenere soltanto le coppie anno e mese presenti nella fascia notturna.',
      'Con %H ottieni l’ora a due cifre, confrontabile con il testo «06». Filtra anche sulla durata e ordina le due colonne distinte nello stesso verso.',
    ],
    tables: ['ascolti'],
  },
  {
    id: 'ex-025',
    chapter: 'una-tabella',
    difficulty: 'difficile',
    keywords: ['SELECT', 'FROM', 'CASE', 'AS', 'WHERE'],
    title: 'Etichette dei brani',
    prompt:
      'Per i brani di almeno tre minuti, restituisci titolo, durata in secondi e un’etichetta. Usa «esplicito» per i brani contrassegnati come espliciti, «lungo» per gli altri brani che durano almeno quattro minuti, «standard» in tutti gli altri casi.',
    expectedQuery: `
      SELECT titolo, durata_secondi,
             CASE
               WHEN esplicito = 1 THEN 'esplicito'
               WHEN durata_secondi >= 240 THEN 'lungo'
               ELSE 'standard'
             END AS etichetta
      FROM brani
      WHERE durata_secondi >= 180`,
    hints: [
      'Il limite dei tre minuti decide quali righe entrano nel risultato. L’etichetta decide che cosa scrivere in quelle righe.',
      'In CASE metti prima il contrassegno esplicito, così ha la precedenza anche dai quattro minuti in su.',
    ],
    tables: ['brani'],
  },
  {
    id: 'ex-026',
    chapter: 'una-tabella',
    difficulty: 'difficile',
    keywords: ['SELECT', 'FROM', 'JULIANDAY', 'CAST', 'WHERE', 'IS NOT NULL'],
    title: 'Dall’iscrizione alla scadenza',
    prompt:
      'Per gli utenti che hanno una data di fine abbonamento, restituisci nome utente e numero intero di giorni trascorsi tra l’iscrizione alla piattaforma e la data di fine. Usa la differenza tra le date, così due date uguali darebbero zero.',
    expectedQuery: `
      SELECT nome_utente, CAST(JULIANDAY(data_fine_abbonamento) - JULIANDAY(data_iscrizione) AS INTEGER)
      FROM utenti
      WHERE data_fine_abbonamento IS NOT NULL`,
    hints: [
      'La data di iscrizione e la data di fine sono testi nel formato anno-mese-giorno.',
      'JULIANDAY esprime le date sulla stessa scala in giorni. Sottrai i due valori, poi converti il risultato in un intero.',
    ],
    tables: ['utenti'],
  },
  {
    id: 'ex-027',
    chapter: 'una-tabella',
    difficulty: 'difficile',
    keywords: ['SELECT', 'FROM', 'COALESCE', 'WHERE', 'IN', 'AND', 'OR', 'IS NULL'],
    title: 'Scadenze di dicembre e rinnovi',
    prompt:
      'Per gli utenti con un piano a pagamento, mostra nome utente, piano e un’indicazione sulla scadenza. Includi chi ha il rinnovo attivo e chi ha una data di fine in dicembre 2026. Riporta la data nel formato AAAA-MM-GG oppure «Rinnovo attivo» quando la data manca.',
    expectedQuery: `
      SELECT nome_utente, abbonamento, COALESCE(data_fine_abbonamento, 'Rinnovo attivo')
      FROM utenti
      WHERE abbonamento IN ('studenti', 'premium')
        AND (data_fine_abbonamento IS NULL
             OR (data_fine_abbonamento >= '2026-12-01' AND data_fine_abbonamento < '2027-01-01'))`,
    hints: [
      'Il tipo di piano si controlla per tutti. Solo dopo distingui tra chi rinnova e chi ha una data in dicembre.',
      'Raggruppa con parentesi le due alternative sulla data. Nella proiezione, COALESCE sostituisce il NULL con il testo richiesto.',
    ],
    tables: ['utenti'],
  },
  // Join
  {
    id: 'ex-028',
    chapter: 'join',
    difficulty: 'facile',
    keywords: ['SELECT', 'FROM', 'JOIN'],
    title: 'Artisti e pubblicazioni',
    prompt: 'Restituisci nome dell’artista, titolo e tipo di ogni pubblicazione del catalogo.',
    expectedQuery: `
      SELECT ar.nome, al.titolo, al.tipo
      FROM album AS al
      JOIN artisti AS ar ON ar.id = al.artista_id`,
    hints: [
      'Per ogni pubblicazione la tabella album conserva l’identificativo dell’artista.',
      'Collega la chiave esterna di album alla chiave primaria di artisti prima di scegliere le colonne da mostrare.',
    ],
    tables: ['album', 'artisti'],
  },
  {
    id: 'ex-029',
    chapter: 'join',
    difficulty: 'facile',
    keywords: ['SELECT', 'FROM', 'JOIN', 'WHERE', 'ORDER BY'],
    title: 'La scaletta di «Cartografia dei lucernari»',
    prompt: 'Restituisci titolo del brano e numero di traccia per la pubblicazione «Cartografia dei lucernari», nell’ordine crescente delle tracce.',
    expectedQuery: `
      SELECT b.titolo, b.numero_traccia
      FROM brani AS b
      JOIN album AS al ON al.id = b.album_id
      WHERE al.titolo = 'Cartografia dei lucernari'
      ORDER BY b.numero_traccia`,
    hints: [
      'Il titolo per il filtro appartiene alla pubblicazione. Il titolo da mostrare appartiene al brano.',
      'Distingui le due colonne titolo con il nome o l’alias della tabella.',
    ],
    tables: ['brani', 'album'],
  },
  {
    id: 'ex-030',
    chapter: 'join',
    difficulty: 'facile',
    keywords: ['SELECT', 'FROM', 'JOIN'],
    title: 'Chi ha creato la playlist',
    prompt: 'Mostra il nome di ogni playlist e il nome utente di chi l’ha creata.',
    expectedQuery: `
      SELECT p.nome, u.nome_utente
      FROM playlist AS p
      JOIN utenti AS u ON u.id = p.utente_id`,
    hints: [
      'Ogni playlist ha un proprietario, anche quando è vuota.',
      'Per raggiungere il nome utente ti basta collegare playlist e utenti.',
    ],
    tables: ['playlist', 'utenti'],
  },
  {
    id: 'ex-031',
    chapter: 'join',
    difficulty: 'facile',
    keywords: ['SELECT', 'FROM', 'JOIN', 'WHERE'],
    title: 'Le aggiunte a «Cortili dopo cena»',
    prompt: 'Per la playlist «Cortili dopo cena», mostra l’identificativo di ogni brano e la data in cui è stato inserito.',
    expectedQuery: `
      SELECT bp.brano_id, bp.data_aggiunta
      FROM playlist AS p
      JOIN brani_playlist AS bp ON bp.playlist_id = p.id
      WHERE p.nome = 'Cortili dopo cena'`,
    hints: [
      'La tabella brani_playlist contiene già entrambe le colonne del risultato.',
      'Usa la tabella playlist per individuare la lista per nome e la chiave esterna per recuperarne le voci.',
    ],
    tables: ['playlist', 'brani_playlist'],
  },
  {
    id: 'ex-032',
    chapter: 'join',
    difficulty: 'facile',
    keywords: ['SELECT', 'FROM', 'JOIN', 'WHERE', 'ORDER BY'],
    title: 'Le playlist di calceina',
    prompt:
      'Per l’utente «calceina», mostra il nome e la data di creazione delle sue playlist, dalla più vecchia alla più recente. A parità di data, ordina per identificativo della playlist crescente.',
    expectedQuery: `
      SELECT p.nome, p.data_creazione
      FROM utenti AS u
      JOIN playlist AS p ON p.utente_id = u.id
      WHERE u.nome_utente = 'calceina'
      ORDER BY p.data_creazione, p.id`,
    hints: [
      'Parti dal nome utente per trovare il proprietario delle playlist.',
      'Per ordinare il risultato usa la data e l’identificativo di playlist. L’identificativo può servire all’ordinamento senza comparire nel risultato.',
    ],
    tables: ['utenti', 'playlist'],
  },
  {
    id: 'ex-033',
    chapter: 'join',
    difficulty: 'facile',
    keywords: ['SELECT', 'FROM', 'LEFT JOIN'],
    title: 'Esordi e pubblicazioni',
    prompt:
      'Per ogni artista mostra il nome, l’anno di esordio e il titolo di ciascuna sua pubblicazione. Includi gli artisti senza pubblicazioni con titolo NULL.',
    expectedQuery: `
      SELECT ar.nome, ar.anno_esordio, al.titolo
      FROM artisti AS ar
      LEFT JOIN album AS al ON al.artista_id = ar.id`,
    hints: [
      'Il risultato deve comprendere anche gli artisti privi di corrispondenze in album.',
      'Metti gli artisti come tabella di partenza e usa una join che ne conservi tutte le righe.',
    ],
    tables: ['artisti', 'album'],
  },
  {
    id: 'ex-034',
    chapter: 'join',
    difficulty: 'facile',
    keywords: ['SELECT', 'FROM', 'JOIN', 'WHERE'],
    title: 'Riproduzioni di «Corda di schiuma»',
    prompt: 'Mostra data e ora in UTC e secondi riprodotti per ogni ascolto del brano «Corda di schiuma».',
    expectedQuery: `
      SELECT a.data_ora, a.secondi_ascoltati
      FROM ascolti AS a
      JOIN brani AS b ON b.id = a.brano_id
      WHERE b.titolo = 'Corda di schiuma'`,
    hints: [
      'Uno stesso brano può avere molti ascolti. Mantieni una riga per ciascun evento.',
      'Il filtro riguarda il titolo in brani. L’ora e la durata del singolo ascolto arrivano da ascolti.',
    ],
    tables: ['ascolti', 'brani'],
  },
  {
    id: 'ex-035',
    chapter: 'join',
    difficulty: 'medio',
    keywords: ['SELECT', 'FROM', 'JOIN', 'WHERE', 'AND'],
    title: 'Playlist di abbonati premium',
    prompt: 'Mostra nome della playlist e nome utente del proprietario per le playlist pubbliche create da utenti con piano premium.',
    expectedQuery: `
      SELECT p.nome, u.nome_utente
      FROM playlist AS p
      JOIN utenti AS u ON u.id = p.utente_id
      WHERE p.pubblica = 1 AND u.abbonamento = 'premium'`,
    hints: [
      'Un vincolo riguarda la playlist e l’altro il suo proprietario.',
      'Collega prima i proprietari alle playlist, poi mantieni le righe che rispettano entrambi i vincoli.',
    ],
    tables: ['playlist', 'utenti'],
  },
  {
    id: 'ex-036',
    chapter: 'join',
    difficulty: 'medio',
    keywords: ['SELECT', 'FROM', 'JOIN', 'WHERE', 'ORDER BY'],
    title: '«Rame per studiare», brano per brano',
    prompt: 'Restituisci posizione, titolo e durata in secondi dei brani di «Rame per studiare», in ordine crescente di posizione.',
    expectedQuery: `
      SELECT bp.posizione, b.titolo, b.durata_secondi
      FROM playlist AS p
      JOIN brani_playlist AS bp ON bp.playlist_id = p.id
      JOIN brani AS b ON b.id = bp.brano_id
      WHERE p.nome = 'Rame per studiare'
      ORDER BY bp.posizione`,
    hints: [
      'La playlist non contiene direttamente i titoli. Le sue voci sono nella tabella ponte.',
      'Una chiave esterna della tabella ponte porta alla playlist, l’altra al brano. La posizione appartiene alla stessa voce.',
    ],
    tables: ['playlist', 'brani_playlist', 'brani'],
  },
  {
    id: 'ex-037',
    chapter: 'join',
    difficulty: 'medio',
    keywords: ['SELECT', 'FROM', 'LEFT JOIN', 'WHERE', 'IS NULL'],
    title: 'Playlist ancora vuote',
    prompt: 'Restituisci il nome e la data di creazione delle playlist che non contengono brani.',
    expectedQuery: `
      SELECT p.nome, p.data_creazione
      FROM playlist AS p
      LEFT JOIN brani_playlist AS bp ON bp.playlist_id = p.id
      WHERE bp.brano_id IS NULL`,
    hints: [
      'Parti da tutte le playlist, comprese quelle prive di voci nella tabella ponte.',
      'L’identificativo del brano è obbligatorio per una voce esistente. Dopo una LEFT JOIN, un NULL in quel campo segnala una playlist senza corrispondenze.',
    ],
    tables: ['playlist', 'brani_playlist'],
  },
  {
    id: 'ex-038',
    chapter: 'join',
    difficulty: 'medio',
    keywords: ['SELECT', 'FROM', 'JOIN', 'AND'],
    title: 'Artisti esorditi nello stesso anno',
    prompt: 'Mostra le coppie di artisti distinti esorditi nello stesso anno. Restituisci i due nomi e l’anno di esordio. Mostra ogni coppia una volta sola.',
    expectedQuery: `
      SELECT a.nome AS primo_artista, b.nome AS secondo_artista, a.anno_esordio
      FROM artisti AS a
      JOIN artisti AS b ON b.anno_esordio = a.anno_esordio AND a.id < b.id`,
    hints: [
      'Confronta due righe della stessa tabella usando due alias.',
      'Imponi un ordine tra i due identificativi per scartare sia l’abbinamento di un artista con sé stesso sia la coppia capovolta.',
    ],
    tables: ['artisti'],
  },
  {
    id: 'ex-039',
    chapter: 'join',
    difficulty: 'medio',
    keywords: ['SELECT', 'FROM', 'CROSS JOIN', 'JOIN', 'WHERE', 'AND', 'LIKE'],
    title: 'Proposte per la vetrina',
    prompt:
      'Abbina ciascun artista del Giappone a ciascuna playlist con nome che inizia con «Pioggia» seguita da uno spazio. Restituisci nome dell’artista e nome della playlist per ogni combinazione.',
    expectedQuery: `
      SELECT ar.nome AS artista, p.nome AS playlist
      FROM artisti AS ar
      CROSS JOIN playlist AS p
      WHERE ar.paese = 'Giappone' AND p.nome LIKE 'Pioggia %'`,
    hints: [
      'Per ogni artista selezionato serve una riga per ciascuna playlist selezionata.',
      'CROSS JOIN forma tutte le combinazioni. Il filtro conserva gli artisti e le playlist che rispettano i rispettivi criteri.',
    ],
    tables: ['artisti', 'playlist'],
  },
  {
    id: 'ex-040',
    chapter: 'join',
    difficulty: 'medio',
    keywords: ['SELECT', 'FROM', 'JOIN', 'WHERE'],
    title: 'Ascolti con almeno 200 secondi mancanti',
    prompt: 'Restituisci identificativo dell’ascolto, titolo del brano e secondi mancanti alla fine per gli ascolti in cui restavano almeno 200 secondi.',
    expectedQuery: `
      SELECT a.id, b.titolo, b.durata_secondi - a.secondi_ascoltati AS secondi_mancanti
      FROM ascolti AS a
      JOIN brani AS b ON b.id = a.brano_id
      WHERE b.durata_secondi - a.secondi_ascoltati >= 200`,
    hints: [
      'I secondi mancanti sono la differenza tra la durata del brano e i secondi ascoltati.',
      'Le due misure appartengono a tabelle diverse. Usa la differenza sia per selezionare le righe sia per produrre il valore richiesto.',
    ],
    tables: ['ascolti', 'brani'],
  },
  {
    id: 'ex-041',
    chapter: 'join',
    difficulty: 'medio',
    keywords: ['SELECT', 'FROM', 'JOIN', 'WHERE'],
    title: 'Brani di artisti ambient',
    prompt:
      'Per ogni brano di un artista il cui genere principale è «ambient», mostra il titolo del brano, il titolo della pubblicazione e il nome dell’artista.',
    expectedQuery: `
      SELECT b.titolo AS brano, al.titolo AS pubblicazione, ar.nome AS artista
      FROM brani AS b
      JOIN album AS al ON al.id = b.album_id
      JOIN artisti AS ar ON ar.id = al.artista_id
      WHERE ar.genere_principale = 'ambient'`,
    hints: [
      'Lo schema collega il brano all’artista attraverso la pubblicazione.',
      'Applica la condizione sul genere dopo aver raggiunto artisti. Qualifica i due titoli con gli alias delle rispettive tabelle.',
    ],
    tables: ['brani', 'album', 'artisti'],
  },
  {
    id: 'ex-042',
    chapter: 'join',
    difficulty: 'medio',
    keywords: ['SELECT', 'FROM', 'JOIN', 'WHERE', 'AND'],
    title: 'Brani espliciti in playlist pubbliche',
    prompt: 'Restituisci il nome della playlist, la posizione e il titolo per ogni brano esplicito presente in una playlist pubblica.',
    expectedQuery: `
      SELECT p.nome, bp.posizione, b.titolo
      FROM playlist AS p
      JOIN brani_playlist AS bp ON bp.playlist_id = p.id
      JOIN brani AS b ON b.id = bp.brano_id
      WHERE p.pubblica = 1 AND b.esplicito = 1`,
    hints: [
      'La posizione descrive l’inserimento in una specifica playlist. Lo stesso brano può avere posizioni diverse.',
      'Dopo i due collegamenti scegli le righe in cui sia pubblica sia esplicito valgono uno.',
    ],
    tables: ['playlist', 'brani_playlist', 'brani'],
  },
  {
    id: 'ex-043',
    chapter: 'join',
    difficulty: 'medio',
    keywords: ['SELECT', 'FROM', 'LEFT JOIN', 'WHERE', 'IS NULL'],
    title: 'Iscritti senza playlist',
    prompt: 'Restituisci il nome utente e il piano degli iscritti che non hanno creato nessuna playlist.',
    expectedQuery: `
      SELECT u.nome_utente, u.abbonamento
      FROM utenti AS u
      LEFT JOIN playlist AS p ON p.utente_id = u.id
      WHERE p.id IS NULL`,
    hints: [
      'L’assenza di una playlist riguarda il proprietario. Anche una playlist privata conta come esistente.',
      'Nelle righe di una LEFT JOIN senza corrispondenza, la chiave primaria di playlist vale NULL.',
    ],
    tables: ['utenti', 'playlist'],
  },
  {
    id: 'ex-044',
    chapter: 'join',
    difficulty: 'medio',
    keywords: ['SELECT', 'FROM', 'JOIN', 'WHERE', 'AND', 'DATE'],
    title: 'Aggiunte a ridosso dell’uscita',
    prompt:
      'Mostra il nome della playlist pubblica, il titolo del brano, la data di uscita della sua pubblicazione e la data di aggiunta alla playlist. Considera le aggiunte fatte nei primi 30 giorni dopo l’uscita, includendo il giorno dell’uscita ed fermando il conteggio prima del trentesimo giorno successivo.',
    expectedQuery: `
      SELECT p.nome, b.titolo, al.data_uscita, bp.data_aggiunta
      FROM playlist AS p
      JOIN brani_playlist AS bp ON bp.playlist_id = p.id
      JOIN brani AS b ON b.id = bp.brano_id
      JOIN album AS al ON al.id = b.album_id
      WHERE p.pubblica = 1
        AND bp.data_aggiunta >= al.data_uscita
        AND bp.data_aggiunta < DATE(al.data_uscita, '+30 days')`,
    hints: [
      'Il confronto è tra la data di uscita della pubblicazione e la data di inserimento della singola voce.',
      'Calcola l’estremo superiore con DATE e un modificatore di giorni. Il controllo inferiore esclude le aggiunte precedenti all’uscita.',
    ],
    tables: ['playlist', 'brani_playlist', 'brani', 'album'],
  },
  {
    id: 'ex-045',
    chapter: 'join',
    difficulty: 'difficile',
    keywords: ['SELECT', 'FROM', 'LEFT JOIN', 'AND', 'WHERE'],
    title: 'Una playlist pubblica, se esiste',
    prompt:
      'Per ogni utente con piano «studenti», restituisci il nome utente e il nome di ciascuna sua playlist pubblica. Se non ha playlist pubbliche, restituisci una sola riga con nome della playlist NULL.',
    expectedQuery: `
      SELECT u.nome_utente, p.nome
      FROM utenti AS u
      LEFT JOIN playlist AS p ON p.utente_id = u.id AND p.pubblica = 1
      WHERE u.abbonamento = 'studenti'`,
    hints: [
      'Un utente che ha soltanto playlist private va trattato come un utente senza playlist pubbliche.',
      'La visibilità definisce quali playlist possono fare coppia con un utente. Metti questa condizione nella join e filtra il piano in WHERE.',
    ],
    tables: ['utenti', 'playlist'],
  },
  {
    id: 'ex-046',
    chapter: 'join',
    difficulty: 'difficile',
    keywords: ['SELECT', 'FROM', 'JOIN', 'WHERE', 'AND', 'ORDER BY'],
    title: 'Dal catalogo italiano alle playlist pubbliche',
    prompt:
      'Per ogni brano di un artista italiano inserito in una playlist pubblica, restituisci il nome della playlist, la posizione, il titolo del brano e il nome dell’artista. Ordina per nome della playlist, poi per identificativo della playlist crescente e infine per posizione crescente.',
    expectedQuery: `
      SELECT p.nome AS playlist, bp.posizione, b.titolo, ar.nome AS artista
      FROM playlist AS p
      JOIN brani_playlist AS bp ON bp.playlist_id = p.id
      JOIN brani AS b ON b.id = bp.brano_id
      JOIN album AS al ON al.id = b.album_id
      JOIN artisti AS ar ON ar.id = al.artista_id
      WHERE p.pubblica = 1 AND ar.paese = 'Italia'
      ORDER BY p.nome, p.id, bp.posizione`,
    hints: [
      'Per raggiungere il paese dell’artista, segui la voce della playlist fino alla pubblicazione del brano.',
      'Filtra la visibilità su playlist e il paese su artisti. La posizione distingue le voci dopo che hai ordinato le playlist.',
    ],
    tables: ['playlist', 'brani_playlist', 'brani', 'album', 'artisti'],
  },
  {
    id: 'ex-047',
    chapter: 'join',
    difficulty: 'difficile',
    keywords: ['SELECT', 'FROM', 'JOIN', 'WHERE', 'AND'],
    title: 'Brani in comune nelle playlist',
    prompt:
      'Trova i brani che compaiono sia in «Cortili dopo cena» sia in «Leggere in cortile». Restituisci il titolo del brano e le due posizioni, rispettivamente in «Cortili dopo cena» e in «Leggere in cortile».',
    expectedQuery: `
      SELECT b.titolo, v1.posizione AS posizione_cortili, v2.posizione AS posizione_leggere
      FROM brani_playlist AS v1
      JOIN playlist AS p1 ON p1.id = v1.playlist_id
      JOIN brani_playlist AS v2 ON v2.brano_id = v1.brano_id
      JOIN playlist AS p2 ON p2.id = v2.playlist_id
      JOIN brani AS b ON b.id = v1.brano_id
      WHERE p1.nome = 'Cortili dopo cena' AND p2.nome = 'Leggere in cortile'`,
    hints: [
      'Ogni posizione proviene da una voce diversa. I due inserimenti devono riferirsi allo stesso brano.',
      'Usa due alias per le voci e due per le playlist. I nomi delle playlist fissano il ruolo di ciascuna coppia di alias.',
    ],
    tables: ['playlist', 'brani_playlist', 'brani'],
  },
  {
    id: 'ex-048',
    chapter: 'join',
    difficulty: 'difficile',
    keywords: ['SELECT', 'FROM', 'JOIN', 'AND', 'WHERE', 'BETWEEN'],
    title: 'Compagni di paese, piani diversi',
    prompt:
      'Tra gli utenti iscritti nel 2026, restituisci le coppie di persone dello stesso paese con piani diversi. Mostra nome utente e piano di entrambe le persone e il paese condiviso. Mostra ogni coppia una volta sola.',
    expectedQuery: `
      SELECT u1.nome_utente AS primo_utente, u1.abbonamento AS primo_piano,
             u2.nome_utente AS secondo_utente, u2.abbonamento AS secondo_piano, u1.paese
      FROM utenti AS u1
      JOIN utenti AS u2 ON u2.paese = u1.paese AND u1.id < u2.id
      WHERE u1.abbonamento <> u2.abbonamento
        AND u1.data_iscrizione BETWEEN '2026-01-01' AND '2026-12-31'
        AND u2.data_iscrizione BETWEEN '2026-01-01' AND '2026-12-31'`,
    hints: [
      'Questa ricerca confronta due righe della tabella utenti. Il vincolo di iscrizione vale per entrambe.',
      'Conserva una sola direzione per ogni coppia confrontando gli identificativi. Filtra l’anno su entrambi gli alias e confronta i piani tra loro.',
    ],
    tables: ['utenti'],
  },
  {
    id: 'ex-049',
    chapter: 'join',
    difficulty: 'difficile',
    keywords: ['SELECT', 'FROM', 'JOIN', 'LEFT JOIN', 'AND', 'WHERE', 'IS NULL'],
    title: 'Brani mai ascoltati nel 2026',
    prompt:
      'Restituisci titolo del brano e titolo della sua pubblicazione per i brani senza ascolti iniziati nel 2026 in UTC. Includi i brani ascoltati soltanto negli anni precedenti.',
    expectedQuery: `
      SELECT b.titolo AS brano, al.titolo AS pubblicazione
      FROM brani AS b
      JOIN album AS al ON al.id = b.album_id
      LEFT JOIN ascolti AS a ON a.brano_id = b.id
        AND a.data_ora >= '2026-01-01' AND a.data_ora < '2027-01-01'
      WHERE a.id IS NULL`,
    hints: [
      'Per ogni brano cerca corrispondenze soltanto tra gli ascolti del 2026. Un ascolto del 2025 non deve contare come corrispondenza.',
      'Applica i limiti di data nella condizione della LEFT JOIN, poi cerca le righe prive dell’identificativo di un ascolto.',
    ],
    tables: ['brani', 'album', 'ascolti'],
  },
  {
    id: 'ex-050',
    chapter: 'join',
    difficulty: 'difficile',
    keywords: ['SELECT', 'FROM', 'JOIN', 'WHERE', 'AND', 'ORDER BY', 'DESC', 'LIMIT'],
    title: 'Ascolti integrali dello stesso paese',
    prompt:
      'Trova i dieci ascolti integrali più recenti in cui utente e artista principale del brano risultano dello stesso paese. Mostra nome utente, titolo del brano, nome dell’artista, data e ora in UTC e identificativo dell’ascolto. Ordina dal più recente e, a parità di data e ora, per identificativo dell’ascolto decrescente.',
    expectedQuery: `
      SELECT u.nome_utente, b.titolo, ar.nome, a.data_ora, a.id
      FROM ascolti AS a
      JOIN utenti AS u ON u.id = a.utente_id
      JOIN brani AS b ON b.id = a.brano_id
      JOIN album AS al ON al.id = b.album_id
      JOIN artisti AS ar ON ar.id = al.artista_id
      WHERE u.paese = ar.paese AND a.secondi_ascoltati = b.durata_secondi
      ORDER BY a.data_ora DESC, a.id DESC
      LIMIT 10`,
    hints: [
      'Da ogni ascolto puoi risalire sia all’utente sia all’artista, seguendo due percorsi distinti nello schema.',
      'Confronta i paesi e le due durate dopo le join. Scegli i dieci eventi soltanto dopo aver completato l’ordinamento.',
    ],
    tables: ['ascolti', 'utenti', 'brani', 'album', 'artisti'],
  },
  // Aggregazioni
  {
    id: 'ex-051',
    chapter: 'aggregazioni',
    difficulty: 'facile',
    keywords: ['SELECT', 'FROM', 'COUNT'],
    title: 'Quanti artisti in catalogo',
    prompt: 'Conta gli artisti registrati a Rivafrequenza, compresi quelli senza pubblicazioni.',
    expectedQuery: `
      SELECT COUNT(*) AS numero_artisti
      FROM artisti`,
    hints: [
      'La tabella artisti comprende anche chi non ha ancora pubblicato.',
      'Ogni riga rappresenta un artista. Conta le righe con COUNT.',
    ],
    tables: ['artisti'],
  },
  {
    id: 'ex-052',
    chapter: 'aggregazioni',
    difficulty: 'facile',
    keywords: ['SELECT', 'FROM', 'SUM'],
    title: 'Secondi riprodotti',
    prompt: 'Calcola il totale dei secondi riprodotti in tutti gli ascolti registrati.',
    expectedQuery: `
      SELECT SUM(secondi_ascoltati) AS secondi_totali
      FROM ascolti`,
    hints: [
      'Usa la durata registrata per ciascun ascolto.',
      'SUM somma i valori di una colonna.',
    ],
    tables: ['ascolti'],
  },
  {
    id: 'ex-053',
    chapter: 'aggregazioni',
    difficulty: 'facile',
    keywords: ['SELECT', 'FROM', 'AVG'],
    title: 'Durata media dei brani',
    prompt: 'Calcola la durata media dei brani in secondi, senza arrotondare.',
    expectedQuery: `
      SELECT AVG(durata_secondi) AS durata_media
      FROM brani`,
    hints: [
      'Basta la tabella brani per misurare la durata del catalogo.',
      'Applica AVG alla durata di ogni traccia.',
    ],
    tables: ['brani'],
  },
  {
    id: 'ex-054',
    chapter: 'aggregazioni',
    difficulty: 'facile',
    keywords: ['SELECT', 'FROM', 'MIN', 'MAX'],
    title: 'Gli estremi del catalogo',
    prompt: 'Restituisci la durata in secondi del brano più corto e quella del brano più lungo.',
    expectedQuery: `
      SELECT MIN(durata_secondi) AS durata_minima, MAX(durata_secondi) AS durata_massima
      FROM brani`,
    hints: [
      'Servono due estremi della stessa colonna.',
      'MIN e MAX possono stare nello stesso elenco di colonne.',
    ],
    tables: ['brani'],
  },
  {
    id: 'ex-055',
    chapter: 'aggregazioni',
    difficulty: 'facile',
    keywords: ['SELECT', 'FROM', 'COUNT'],
    title: 'Scadenze registrate',
    prompt: 'Conta gli utenti per cui è indicata una data di fine abbonamento.',
    expectedQuery: `
      SELECT COUNT(data_fine_abbonamento) AS numero_scadenze
      FROM utenti`,
    hints: [
      'Se manca la scadenza, il campo contiene NULL.',
      'COUNT applicato a una colonna conta le righe in cui quella colonna ha un valore.',
    ],
    tables: ['utenti'],
  },
  {
    id: 'ex-056',
    chapter: 'aggregazioni',
    difficulty: 'facile',
    keywords: ['SELECT', 'FROM', 'COUNT', 'DISTINCT'],
    title: 'Quanti paesi tra gli iscritti',
    prompt: 'Conta i paesi di provenienza degli utenti. Ogni paese conta una volta sola.',
    expectedQuery: `
      SELECT COUNT(DISTINCT paese) AS numero_paesi
      FROM utenti`,
    hints: [
      'Più iscritti possono provenire dallo stesso paese.',
      'Usa DISTINCT dentro COUNT per contare i valori diversi della colonna.',
    ],
    tables: ['utenti'],
  },
  {
    id: 'ex-057',
    chapter: 'aggregazioni',
    difficulty: 'facile',
    keywords: ['SELECT', 'FROM', 'COUNT', 'GROUP BY'],
    title: 'Playlist per visibilità',
    prompt: 'Restituisci il valore di pubblica e il numero di playlist per ciascun valore.',
    expectedQuery: `
      SELECT pubblica, COUNT(*) AS numero_playlist
      FROM playlist
      GROUP BY pubblica`,
    hints: [
      'Ogni playlist è pubblica oppure privata.',
      'Forma un gruppo per ciascun valore di pubblica e conta le righe in ogni gruppo.',
    ],
    tables: ['playlist'],
  },
  {
    id: 'ex-058',
    chapter: 'aggregazioni',
    difficulty: 'facile',
    keywords: ['SELECT', 'FROM', 'MIN', 'GROUP BY'],
    title: 'Esordi per genere',
    prompt:
      'Per ogni genere principale presente tra gli artisti, restituisci il genere e l’anno di esordio più remoto.',
    expectedQuery: `
      SELECT genere_principale, MIN(anno_esordio) AS primo_esordio
      FROM artisti
      GROUP BY genere_principale`,
    hints: [
      'L’archivio registra l’anno di esordio nella scheda dell’artista.',
      'Prendi il minimo dell’anno separatamente per ogni genere principale.',
    ],
    tables: ['artisti'],
  },
  {
    id: 'ex-059',
    chapter: 'aggregazioni',
    difficulty: 'facile',
    keywords: ['SELECT', 'FROM', 'AVG', 'WHERE'],
    title: 'Durata media dei brani espliciti',
    prompt: 'Calcola la durata media in secondi dei brani contrassegnati come espliciti, senza arrotondare.',
    expectedQuery: `
      SELECT AVG(durata_secondi) AS media_brani_espliciti
      FROM brani
      WHERE esplicito = 1`,
    hints: [
      'Il contrassegno esplicito vale uno per i brani da considerare.',
      'Usa WHERE per selezionare le righe prima di calcolare la media.',
    ],
    tables: ['brani'],
  },
  {
    id: 'ex-060',
    chapter: 'aggregazioni',
    difficulty: 'medio',
    keywords: ['SELECT', 'FROM', 'COUNT', 'JOIN', 'WHERE', 'AND', 'GROUP BY'],
    title: 'Ascolti per utente a novembre',
    prompt:
      'Per ogni utente che ha ascolti iniziati a novembre 2026 in UTC, mostra il nome utente e il numero di ascolti del mese.',
    expectedQuery: `
      SELECT u.nome_utente, COUNT(*) AS numero_ascolti
      FROM utenti AS u
      JOIN ascolti AS a ON a.utente_id = u.id
      WHERE a.data_ora >= '2026-11-01' AND a.data_ora < '2026-12-01'
      GROUP BY u.id`,
    hints: [
      'Ascolti contiene gli eventi e utenti contiene i nomi da mostrare.',
      'Delimita novembre con l’inizio dei due mesi consecutivi. Raggruppa gli ascolti rimasti per utente.',
    ],
    tables: ['utenti', 'ascolti'],
  },
  {
    id: 'ex-061',
    chapter: 'aggregazioni',
    difficulty: 'medio',
    keywords: ['SELECT', 'FROM', 'COUNT', 'JOIN', 'GROUP BY'],
    title: 'Playlist create per paese',
    prompt:
      'Per ogni paese con almeno una playlist creata da un suo utente, mostra il paese e il numero di playlist create dai suoi utenti, comprese quelle vuote.',
    expectedQuery: `
      SELECT u.paese, COUNT(*) AS numero_playlist
      FROM utenti AS u
      JOIN playlist AS p ON p.utente_id = u.id
      GROUP BY u.paese`,
    hints: [
      'Il paese si ricava dal profilo del proprietario.',
      'Parti dalle playlist e raggruppale per paese dopo averle collegate agli utenti.',
    ],
    tables: ['utenti', 'playlist'],
  },
  {
    id: 'ex-062',
    chapter: 'aggregazioni',
    difficulty: 'medio',
    keywords: ['SELECT', 'FROM', 'COUNT', 'MAX', 'GROUP BY'],
    title: 'Catalogo per tipo di pubblicazione',
    prompt:
      'Per ogni tipo di pubblicazione presente in catalogo, mostra il tipo, quante pubblicazioni di quel tipo ci sono e la data di uscita più recente.',
    expectedQuery: `
      SELECT tipo, COUNT(*) AS numero_pubblicazioni, MAX(data_uscita) AS ultima_uscita
      FROM album
      GROUP BY tipo`,
    hints: [
      'Album raccoglie tre tipi di pubblicazione. Ciascuna riga ha una data di uscita.',
      'Nello stesso gruppo puoi calcolare sia il conteggio sia il massimo della data.',
    ],
    tables: ['album'],
  },
  {
    id: 'ex-063',
    chapter: 'aggregazioni',
    difficulty: 'medio',
    keywords: ['SELECT', 'FROM', 'COUNT', 'LEFT JOIN', 'GROUP BY'],
    title: 'Brani nelle playlist vuote e piene',
    prompt:
      'Restituisci l’identificativo e il nome di ogni playlist con il suo numero di brani. Per una playlist vuota, il conteggio deve valere zero.',
    expectedQuery: `
      SELECT p.id, p.nome, COUNT(v.brano_id) AS numero_brani
      FROM playlist AS p
      LEFT JOIN brani_playlist AS v ON v.playlist_id = p.id
      GROUP BY p.id`,
    hints: [
      'Mantieni una riga per la playlist anche quando nella tabella ponte mancano voci corrispondenti.',
      'Dopo la LEFT JOIN, conta gli identificativi dei brani. Per una playlist vuota la colonna sarà NULL.',
    ],
    tables: ['playlist', 'brani_playlist'],
  },
  {
    id: 'ex-064',
    chapter: 'aggregazioni',
    difficulty: 'medio',
    keywords: ['SELECT', 'FROM', 'COUNT', 'JOIN', 'GROUP BY', 'HAVING'],
    title: 'Artisti con più pubblicazioni',
    prompt: 'Restituisci il nome e il numero di pubblicazioni degli artisti che ne hanno almeno tre.',
    expectedQuery: `
      SELECT ar.nome, COUNT(*) AS numero_pubblicazioni
      FROM artisti AS ar
      JOIN album AS al ON al.artista_id = ar.id
      GROUP BY ar.id
      HAVING COUNT(*) >= 3`,
    hints: [
      'Per applicare la soglia serve prima un conteggio per artista.',
      'HAVING filtra i gruppi dopo che sono stati calcolati i conteggi.',
    ],
    tables: ['artisti', 'album'],
  },
  {
    id: 'ex-065',
    chapter: 'aggregazioni',
    difficulty: 'medio',
    keywords: ['SELECT', 'FROM', 'COUNT', 'DISTINCT', 'JOIN', 'GROUP BY'],
    title: 'Brani diversi per ascoltatore',
    prompt:
      'Per ogni utente con almeno un ascolto, mostra il nome utente e il numero di brani diversi che ha ascoltato.',
    expectedQuery: `
      SELECT u.nome_utente, COUNT(DISTINCT a.brano_id) AS brani_diversi
      FROM utenti AS u
      JOIN ascolti AS a ON a.utente_id = u.id
      GROUP BY u.id`,
    hints: [
      'Se un utente riascolta un brano, più righe hanno lo stesso identificativo del brano.',
      'Applica DISTINCT all’identificativo dentro COUNT, separatamente per ogni utente.',
    ],
    tables: ['utenti', 'ascolti'],
  },
  {
    id: 'ex-066',
    chapter: 'aggregazioni',
    difficulty: 'medio',
    keywords: ['SELECT', 'FROM', 'SUM', 'JOIN', 'WHERE', 'GROUP BY'],
    title: 'Durata degli album',
    prompt: 'Per ogni pubblicazione di tipo «album», mostra il titolo e la durata totale in secondi dei suoi brani.',
    expectedQuery: `
      SELECT al.titolo, SUM(b.durata_secondi) AS durata_totale
      FROM album AS al
      JOIN brani AS b ON b.album_id = al.id
      WHERE al.tipo = 'album'
      GROUP BY al.id`,
    hints: [
      'Il tipo sta nella scheda della pubblicazione, la durata nella scheda del brano.',
      'Filtra il tipo prima di sommare le durate per identificativo della pubblicazione.',
    ],
    tables: ['album', 'brani'],
  },
  {
    id: 'ex-067',
    chapter: 'aggregazioni',
    difficulty: 'medio',
    keywords: ['SELECT', 'FROM', 'COUNT', 'GROUP BY', 'ORDER BY'],
    title: 'Utenti per piano e paese',
    prompt:
      'Per ogni coppia presente di piano e paese, restituisci il piano, il paese e il numero di utenti. Ordina per piano alfabetico e poi per paese alfabetico.',
    expectedQuery: `
      SELECT abbonamento, paese, COUNT(*) AS numero_utenti
      FROM utenti
      GROUP BY abbonamento, paese
      ORDER BY abbonamento, paese`,
    hints: [
      'Due utenti appartengono allo stesso gruppo se coincidono sia il piano sia il paese.',
      'Usa entrambe le colonne nel raggruppamento e riprendile nello stesso ordine per ordinare il risultato.',
    ],
    tables: ['utenti'],
  },
  {
    id: 'ex-068',
    chapter: 'aggregazioni',
    difficulty: 'medio',
    keywords: ['SELECT', 'FROM', 'MAX', 'JOIN', 'GROUP BY'],
    title: 'Ultimo ascolto di ogni brano riprodotto',
    prompt:
      'Per ogni brano con almeno un ascolto, mostra l’identificativo, il titolo e la data e ora in UTC del suo ascolto più recente.',
    expectedQuery: `
      SELECT b.id, b.titolo, MAX(a.data_ora) AS ultimo_ascolto
      FROM brani AS b
      JOIN ascolti AS a ON a.brano_id = b.id
      GROUP BY b.id`,
    hints: [
      'Ogni data e ora è scritta a partire da anno, mese e giorno, con campi a larghezza fissa.',
      'Puoi prendere il massimo delle date e ore nel gruppo di ogni brano.',
    ],
    tables: ['brani', 'ascolti'],
  },
  {
    id: 'ex-069',
    chapter: 'aggregazioni',
    difficulty: 'medio',
    keywords: ['SELECT', 'FROM', 'COUNT', 'JOIN', 'WHERE', 'GROUP BY', 'HAVING'],
    title: 'Playlist pubbliche con almeno quattro brani',
    prompt:
      'Restituisci identificativo, nome e numero di brani delle playlist pubbliche che contengono almeno quattro brani.',
    expectedQuery: `
      SELECT p.id, p.nome, COUNT(*) AS numero_brani
      FROM playlist AS p
      JOIN brani_playlist AS v ON v.playlist_id = p.id
      WHERE p.pubblica = 1
      GROUP BY p.id
      HAVING COUNT(*) >= 4`,
    hints: [
      'La visibilità è una proprietà della playlist. Il numero di brani si ricava dalle sue voci.',
      'Filtra la visibilità sulle righe e la soglia di brani sui gruppi.',
    ],
    tables: ['playlist', 'brani_playlist'],
  },
  {
    id: 'ex-070',
    chapter: 'aggregazioni',
    difficulty: 'medio',
    keywords: ['SELECT', 'FROM', 'AVG', 'JOIN', 'GROUP BY'],
    title: 'Durata media degli ascolti per piano',
    prompt:
      'Per ogni piano con almeno un ascolto registrato, mostra il nome del piano e la media, senza arrotondamento, dei secondi riprodotti per ascolto. Usa il piano attuale dell’utente.',
    expectedQuery: `
      SELECT u.abbonamento, AVG(a.secondi_ascoltati) AS media_secondi
      FROM utenti AS u
      JOIN ascolti AS a ON a.utente_id = u.id
      GROUP BY u.abbonamento`,
    hints: [
      'La media riguarda gli eventi di ascolto. Ciascun evento contribuisce con il valore dei secondi riprodotti.',
      'Dopo la join, forma un gruppo per piano e applica AVG ai secondi ascoltati.',
    ],
    tables: ['utenti', 'ascolti'],
  },
  {
    id: 'ex-071',
    chapter: 'aggregazioni',
    difficulty: 'medio',
    keywords: ['SELECT', 'FROM', 'MIN', 'MAX', 'JOIN', 'GROUP BY'],
    title: 'Prima e ultima aggiunta in playlist',
    prompt:
      'Per ogni playlist che contiene brani, restituisci identificativo, nome, data del primo inserimento e data dell’ultimo inserimento.',
    expectedQuery: `
      SELECT p.id, p.nome, MIN(v.data_aggiunta) AS prima_aggiunta, MAX(v.data_aggiunta) AS ultima_aggiunta
      FROM playlist AS p
      JOIN brani_playlist AS v ON v.playlist_id = p.id
      GROUP BY p.id`,
    hints: [
      'La tabella ponte conserva una data per ciascun inserimento.',
      'MIN e MAX applicati al gruppo della playlist individuano i due estremi temporali.',
    ],
    tables: ['playlist', 'brani_playlist'],
  },
  {
    id: 'ex-072',
    chapter: 'aggregazioni',
    difficulty: 'difficile',
    keywords: ['SELECT', 'FROM', 'SUM', 'CASE', 'JOIN', 'GROUP BY'],
    title: 'Ascolti integrali e interrotti per brano',
    prompt:
      'Per ogni brano riprodotto almeno una volta, mostra identificativo, titolo, numero di ascolti integrali e numero di ascolti interrotti. Un ascolto è integrale se i secondi riprodotti coincidono con la durata del brano.',
    expectedQuery: `
      SELECT b.id, b.titolo,
             SUM(CASE WHEN a.secondi_ascoltati = b.durata_secondi THEN 1 ELSE 0 END) AS integrali,
             SUM(CASE WHEN a.secondi_ascoltati < b.durata_secondi THEN 1 ELSE 0 END) AS interrotti
      FROM brani AS b
      JOIN ascolti AS a ON a.brano_id = b.id
      GROUP BY b.id`,
    hints: [
      'Classifica ogni evento confrontando i secondi riprodotti con la durata del suo brano.',
      'Per ottenere ciascun conteggio, usa CASE per assegnare uno agli eventi della categoria e zero agli altri, poi somma per brano.',
    ],
    tables: ['ascolti', 'brani'],
  },
  {
    id: 'ex-073',
    chapter: 'aggregazioni',
    difficulty: 'difficile',
    keywords: ['SELECT', 'FROM', 'SUM', 'JOIN', 'GROUP BY', 'ORDER BY', 'DESC', 'LIMIT'],
    title: 'Artisti con più tempo di ascolto',
    prompt:
      'Mostra i primi cinque artisti per totale dei secondi riprodotti dei loro brani. Restituisci identificativo, nome e totale in secondi. Ordina per totale decrescente e, in caso di parità, per identificativo crescente.',
    expectedQuery: `
      SELECT ar.id, ar.nome, SUM(a.secondi_ascoltati) AS secondi_totali
      FROM artisti AS ar
      JOIN album AS al ON al.artista_id = ar.id
      JOIN brani AS b ON b.album_id = al.id
      JOIN ascolti AS a ON a.brano_id = b.id
      GROUP BY ar.id
      ORDER BY secondi_totali DESC, ar.id
      LIMIT 5`,
    hints: [
      'Per risalire da un ascolto al suo artista passa dal brano e dalla pubblicazione.',
      'Somma per artista e applica il limite dopo aver ordinato i totali con lo spareggio richiesto.',
    ],
    tables: ['artisti', 'album', 'brani', 'ascolti'],
  },
  {
    id: 'ex-074',
    chapter: 'aggregazioni',
    difficulty: 'difficile',
    keywords: ['SELECT', 'FROM', 'COUNT', 'DISTINCT', 'LEFT JOIN', 'GROUP BY'],
    title: 'Pubblicazioni e brani per artista',
    prompt:
      'Per ogni artista registrato, mostra identificativo, nome, numero di pubblicazioni e numero di brani. Usa zero per i conteggi di chi è ancora senza catalogo.',
    expectedQuery: `
      SELECT ar.id, ar.nome, COUNT(DISTINCT al.id) AS numero_pubblicazioni, COUNT(b.id) AS numero_brani
      FROM artisti AS ar
      LEFT JOIN album AS al ON al.artista_id = ar.id
      LEFT JOIN brani AS b ON b.album_id = al.id
      GROUP BY ar.id`,
    hints: [
      'Una pubblicazione compare una volta per ogni suo brano dopo le join.',
      'Conserva gli artisti senza corrispondenze con LEFT JOIN. Nei conteggi usa gli identificativi dei due livelli, contando le pubblicazioni una volta sola.',
    ],
    tables: ['artisti', 'album', 'brani'],
  },
  {
    id: 'ex-075',
    chapter: 'aggregazioni',
    difficulty: 'difficile',
    keywords: ['SELECT', 'FROM', 'COUNT', 'MAX', 'JOIN', 'WHERE', 'GROUP BY', 'HAVING', 'AND'],
    title: 'Playlist pubbliche con sole tracce non esplicite',
    prompt:
      'Per ogni playlist pubblica che contiene almeno tre brani e in cui nessun brano è contrassegnato come esplicito, restituisci identificativo, nome e numero di brani.',
    expectedQuery: `
      SELECT p.id, p.nome, COUNT(*) AS numero_brani
      FROM playlist AS p
      JOIN brani_playlist AS v ON v.playlist_id = p.id
      JOIN brani AS b ON b.id = v.brano_id
      WHERE p.pubblica = 1
      GROUP BY p.id
      HAVING COUNT(*) >= 3 AND MAX(b.esplicito) = 0`,
    hints: [
      'Per verificare la condizione devi esaminare anche eventuali tracce esplicite della playlist.',
      'Applica entrambe le condizioni al gruppo. Il massimo del contrassegno rivela se compare almeno un valore uno.',
    ],
    tables: ['playlist', 'brani_playlist', 'brani'],
  },
  {
    id: 'ex-076',
    chapter: 'aggregazioni',
    difficulty: 'difficile',
    keywords: ['SELECT', 'FROM', 'COUNT', 'DISTINCT', 'JOIN', 'LEFT JOIN', 'GROUP BY'],
    title: 'Playlist attive per proprietario',
    prompt:
      'Per ogni proprietario di almeno una playlist, mostra il nome utente, quante playlist possiede e quante di quelle playlist contengono almeno un brano. Una playlist vuota vale solo nel primo conteggio.',
    expectedQuery: `
      SELECT u.nome_utente, COUNT(DISTINCT p.id) AS numero_playlist,
             COUNT(DISTINCT v.playlist_id) AS playlist_con_brani
      FROM utenti AS u
      JOIN playlist AS p ON p.utente_id = u.id
      LEFT JOIN brani_playlist AS v ON v.playlist_id = p.id
      GROUP BY u.id`,
    hints: [
      'Dopo il collegamento alla tabella ponte una playlist può comparire più volte e una playlist vuota deve restare nel risultato della join.',
      'Conta le playlist distinte da entrambi i lati della LEFT JOIN. Il lato delle voci ha NULL per le playlist vuote.',
    ],
    tables: ['utenti', 'playlist', 'brani_playlist'],
  },
  {
    id: 'ex-077',
    chapter: 'aggregazioni',
    difficulty: 'difficile',
    keywords: ['SELECT', 'FROM', 'COUNT', 'DISTINCT', 'JOIN', 'WHERE', 'AND', 'GROUP BY', 'HAVING'],
    title: 'Ascolti integrali da utenti premium',
    prompt:
      'Per ogni artista con almeno dieci ascolti integrali da utenti attualmente premium, mostra il nome dell’artista, il numero di tali ascolti e quanti utenti diversi li hanno effettuati. Un ascolto è integrale se i secondi riprodotti coincidono con la durata del brano.',
    expectedQuery: `
      SELECT ar.nome, COUNT(*) AS ascolti_integrali, COUNT(DISTINCT u.id) AS utenti_diversi
      FROM artisti AS ar
      JOIN album AS al ON al.artista_id = ar.id
      JOIN brani AS b ON b.album_id = al.id
      JOIN ascolti AS a ON a.brano_id = b.id
      JOIN utenti AS u ON u.id = a.utente_id
      WHERE a.secondi_ascoltati = b.durata_secondi AND u.abbonamento = 'premium'
      GROUP BY ar.id
      HAVING COUNT(*) >= 10`,
    hints: [
      'Seleziona gli eventi validi usando la durata del brano e il piano attuale del profilo.',
      'La soglia riguarda quanti eventi rimangono nel gruppo. Per il secondo conteggio considera ogni utente una volta sola.',
    ],
    tables: ['artisti', 'album', 'brani', 'ascolti', 'utenti'],
  },
  {
    id: 'ex-078',
    chapter: 'aggregazioni',
    difficulty: 'difficile',
    keywords: ['SELECT', 'FROM', 'COUNT', 'DISTINCT', 'JOIN', 'WHERE', 'AND', 'GROUP BY'],
    title: 'Rapporto tra ascolti e ascoltatori',
    prompt:
      'Considera gli utenti che hanno avviato ascolti nel 2026 in UTC. Per ogni loro paese mostra il paese, il numero di ascolti di quell’anno, il numero di ascoltatori diversi e il rapporto tra ascolti e ascoltatori senza arrotondamento.',
    expectedQuery: `
      SELECT u.paese, COUNT(*) AS numero_ascolti, COUNT(DISTINCT u.id) AS numero_ascoltatori,
             1.0 * COUNT(*) / COUNT(DISTINCT u.id) AS ascolti_per_utente
      FROM utenti AS u
      JOIN ascolti AS a ON a.utente_id = u.id
      WHERE a.data_ora >= '2026-01-01' AND a.data_ora < '2027-01-01'
      GROUP BY u.paese`,
    hints: [
      'Conta gli eventi e le persone separatamente, usando come paese quello del profilo.',
      'SQLite tronca il risultato se entrambi gli operandi della divisione sono interi. Rendi reale il numeratore prima di dividere.',
    ],
    tables: ['utenti', 'ascolti'],
  },
];

export default exercises;
