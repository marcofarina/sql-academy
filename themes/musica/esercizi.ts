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
      'Per selezionare le playlist private, confronta pubblica con un numero.',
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
    prompt: 'Per la playlist con id 1 nella tabella playlist, restituisci l’identificativo del brano e la posizione, dalla prima all’ultima.',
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
    title: 'Durate da quattro a cinque minuti',
    prompt: 'Restituisci titolo e durata in secondi dei brani che durano da 240 a 300 secondi, estremi inclusi.',
    expectedQuery: `
      SELECT titolo, durata_secondi
      FROM brani
      WHERE durata_secondi BETWEEN 240 AND 300`,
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
    prompt: 'Restituisci nome e visibilità delle playlist il cui nome inizia con la parola «Pioggia» seguita da uno spazio. Riporta la visibilità come valore memorizzato.',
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
    prompt: 'Mostra nome, paese, genere e anno di esordio degli artisti italiani esorditi prima del 2016 e degli artisti jazz di qualunque paese esorditi dal 2016 in poi.',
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
    prompt: 'Restituisci il nome, l’identificativo e il paese degli utenti dal sesto al decimo in ordine alfabetico di nome utente. Mantieni lo stesso ordine nel risultato.',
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
    prompt: 'Trova i cinque brani più lunghi. Mostra titolo, durata in secondi e identificativo, dalla durata maggiore alla minore e, a pari durata, per identificativo crescente.',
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
    prompt: 'Mostra identificativo della playlist, identificativo del brano e data di aggiunta per le voci inserite dal 1º ottobre al 31 dicembre 2025, estremi inclusi.',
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
    prompt: 'Per le pubblicazioni uscite a partire dal 2026, restituisci una sola colonna nel formato «titolo (tipo)». Conserva le parentesi e lo spazio che le precede.',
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
    keywords: ['SELECT', 'FROM', 'DISTINCT', 'STRFTIME', 'AS', 'WHERE', 'ORDER BY', 'DESC'],
    title: 'Mesi con ascolti notturni',
    prompt: 'Restituisci le coppie distinte di anno e mese degli ascolti iniziati tra mezzanotte inclusa e le sei del mattino escluse, in UTC. Riporta anno e mese come due colonne di testo, di quattro e due cifre rispettivamente. Parti dall’anno più recente e, nello stesso anno, dal mese più recente.',
    expectedQuery: `
      SELECT DISTINCT STRFTIME('%Y', data_ora) AS anno, STRFTIME('%m', data_ora) AS mese
      FROM ascolti
      WHERE STRFTIME('%H', data_ora) < '06'
      ORDER BY anno DESC, mese DESC`,
    hints: [
      'Le ore sono già in UTC. Il risultato deve contenere soltanto le coppie anno e mese presenti nella fascia notturna.',
      'Con %H ottieni l’ora a due cifre, confrontabile con il testo «06». Ordina le due colonne distinte nello stesso verso.',
    ],
    tables: ['ascolti'],
  },
  {
    id: 'ex-025',
    chapter: 'una-tabella',
    difficulty: 'difficile',
    keywords: ['SELECT', 'FROM', 'CASE', 'WHERE'],
    title: 'Etichette dei brani',
    prompt: 'Per i brani di almeno tre minuti, restituisci titolo, durata in secondi e un’etichetta. Usa «esplicito» per i brani contrassegnati come espliciti, «lungo» per gli altri brani che durano almeno cinque minuti, «standard» in tutti gli altri casi.',
    expectedQuery: `
      SELECT titolo, durata_secondi,
             CASE
               WHEN esplicito = 1 THEN 'esplicito'
               WHEN durata_secondi >= 300 THEN 'lungo'
               ELSE 'standard'
             END
      FROM brani
      WHERE durata_secondi >= 180`,
    hints: [
      'Il limite dei tre minuti decide quali righe entrano nel risultato. L’etichetta decide che cosa scrivere in quelle righe.',
      'In CASE metti prima il contrassegno esplicito, così ha la precedenza anche oltre i cinque minuti.',
    ],
    tables: ['brani'],
  },
  {
    id: 'ex-026',
    chapter: 'una-tabella',
    difficulty: 'difficile',
    keywords: ['SELECT', 'FROM', 'JULIANDAY', 'CAST', 'WHERE', 'IS NOT NULL'],
    title: 'Dall’iscrizione alla scadenza',
    prompt: 'Per gli utenti che hanno una data di fine abbonamento, restituisci nome utente e numero intero di giorni trascorsi tra l’iscrizione alla piattaforma e la data di fine. Usa la differenza tra le date, così due date uguali darebbero zero.',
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
    prompt: 'Per gli utenti con un piano a pagamento, mostra nome utente, piano e un’indicazione sulla scadenza. Includi chi ha il rinnovo attivo e chi ha una data di fine in dicembre 2026. Riporta la data nel formato AAAA-MM-GG oppure «Rinnovo attivo» quando la data manca.',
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
];

export default exercises;
