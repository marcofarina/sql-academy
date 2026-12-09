import type { Exercise } from '../../src/themes/contract.ts';

// Esercizi del tema Dragon Ball, verificati su SQLite (F08 del piano mondi-v1).
// Il capitolo di ogni esercizio è la clausola più avanzata della query attesa:
// sottoquery, poi raggruppamenti e funzioni di aggregazione, poi join, poi una tabella.
// Mondo facile: niente viste, WITH, UNION, EXISTS né sottoquery correlate.

const exercises: Exercise[] = [
  // Una tabella
  {
    id: 'ex-001',
    chapter: 'una-tabella',
    difficulty: 'facile',
    keywords: ['SELECT', 'FROM', 'WHERE', 'ORDER BY'],
    title: 'Le saghe di Z',
    prompt: 'Mostra il numero e il nome delle saghe della serie «Dragon Ball Z», in ordine di numero.',
    expectedQuery: `
      SELECT numero, nome
      FROM saghe
      WHERE serie = 'Dragon Ball Z'
      ORDER BY numero`,
    hints: [
      'La serie è una colonna della tabella saghe: la condizione va in WHERE.',
      'Il nome della serie è un testo, da scrivere fra apici singoli; l’ordine si chiede con ORDER BY numero in fondo.',
    ],
    tables: ['saghe'],
  },
  {
    id: 'ex-002',
    chapter: 'una-tabella',
    difficulty: 'facile',
    keywords: ['SELECT', 'FROM', 'WHERE'],
    title: 'I Saiyan',
    prompt: 'Mostra il nome dei combattenti di razza «saiyan».',
    expectedQuery: `
      SELECT nome
      FROM combattenti
      WHERE razza = 'saiyan'`,
    hints: [
      'Ti servono solo alcune righe della tabella combattenti: la condizione va in WHERE.',
      'La razza è scritta in minuscolo nella colonna razza: confrontala con il testo fra apici.',
    ],
    tables: ['combattenti'],
  },
  {
    id: 'ex-003',
    chapter: 'una-tabella',
    difficulty: 'facile',
    keywords: ['SELECT', 'FROM', 'WHERE', 'ORDER BY'],
    title: 'Dalla parte di Goku',
    prompt: 'Mostra il nome e la razza dei combattenti che al debutto sono alleati di Goku, in ordine alfabetico di nome.',
    expectedQuery: `
      SELECT nome, razza
      FROM combattenti
      WHERE schieramento = 'alleato'
      ORDER BY nome`,
    hints: [
      'La colonna schieramento dice da che parte sta il combattente quando compare la prima volta.',
      'Filtra con schieramento = \'alleato\' e ordina con ORDER BY nome.',
    ],
    tables: ['combattenti'],
  },
  {
    id: 'ex-004',
    chapter: 'una-tabella',
    difficulty: 'facile',
    keywords: ['SELECT', 'DISTINCT', 'FROM'],
    title: 'Tutte le razze',
    prompt: 'Mostra le razze dei combattenti, ciascuna una volta sola.',
    expectedQuery: `
      SELECT DISTINCT razza
      FROM combattenti`,
    hints: [
      'Molti combattenti hanno la stessa razza: senza accorgimenti la vedresti ripetuta.',
      'DISTINCT subito dopo SELECT toglie le righe uguali dal risultato.',
    ],
    tables: ['combattenti'],
  },
  {
    id: 'ex-005',
    chapter: 'una-tabella',
    difficulty: 'facile',
    keywords: ['SELECT', 'FROM', 'WHERE', 'IS NULL'],
    title: 'Pianeta sconosciuto',
    prompt: 'Mostra il nome dei combattenti per cui la serie non dice da quale pianeta vengano.',
    expectedQuery: `
      SELECT nome
      FROM combattenti
      WHERE pianeta IS NULL`,
    hints: [
      'Quando il pianeta non è noto, la colonna pianeta non contiene un testo ma NULL.',
      'Con NULL il confronto = non funziona: serve IS NULL.',
    ],
    tables: ['combattenti'],
  },
  {
    id: 'ex-006',
    chapter: 'una-tabella',
    difficulty: 'facile',
    keywords: ['SELECT', 'FROM', 'WHERE', 'IS NULL'],
    title: 'Forme senza capelli',
    prompt:
      'Mostra l’identificativo del combattente e il nome delle trasformazioni che non hanno un colore dei capelli.',
    expectedQuery: `
      SELECT combattente_id, nome
      FROM trasformazioni
      WHERE capelli IS NULL`,
    hints: [
      'Nelle forme senza capelli la colonna capelli è vuota, cioè vale NULL.',
      'La condizione è capelli IS NULL; il combattente è nella colonna combattente_id.',
    ],
    tables: ['trasformazioni'],
  },
  {
    id: 'ex-007',
    chapter: 'una-tabella',
    difficulty: 'facile',
    keywords: ['SELECT', 'FROM', 'WHERE', 'AND'],
    title: 'Dopo l’episodio 200',
    prompt: 'Mostra il nome delle saghe di «Dragon Ball Z» che cominciano dall’episodio 200 in poi.',
    expectedQuery: `
      SELECT nome
      FROM saghe
      WHERE serie = 'Dragon Ball Z' AND episodio_inizio >= 200`,
    hints: [
      'Le condizioni sono due: la serie e il primo episodio della saga, nella colonna episodio_inizio.',
      'Unisci le due condizioni con AND; «dal 200 in poi» comprende il 200, quindi si scrive >=.',
    ],
    tables: ['saghe'],
  },
  {
    id: 'ex-008',
    chapter: 'una-tabella',
    difficulty: 'facile',
    keywords: ['SELECT', 'FROM', 'WHERE', 'ORDER BY'],
    title: 'Le divinità',
    prompt: 'Mostra il nome e lo schieramento dei combattenti di razza «divinità», in ordine alfabetico di nome.',
    expectedQuery: `
      SELECT nome, schieramento
      FROM combattenti
      WHERE razza = 'divinità'
      ORDER BY nome`,
    hints: [
      'La razza va confrontata con il testo esatto, accento compreso.',
      'Dopo WHERE razza = \'divinità\' aggiungi ORDER BY nome.',
    ],
    tables: ['combattenti'],
  },
  {
    id: 'ex-009',
    chapter: 'una-tabella',
    difficulty: 'facile',
    keywords: ['SELECT', 'FROM', 'WHERE'],
    title: 'Il primo Super Saiyan',
    prompt:
      'Mostra l’identificativo del combattente e l’ordine delle trasformazioni che si chiamano esattamente «Super Saiyan».',
    expectedQuery: `
      SELECT combattente_id, ordine
      FROM trasformazioni
      WHERE nome = 'Super Saiyan'`,
    hints: [
      'Il nome della forma è nella colonna nome della tabella trasformazioni.',
      'Con = trovi solo il nome identico: «Super Saiyan 2» resta fuori, come chiede la consegna.',
    ],
    tables: ['trasformazioni'],
  },
  {
    id: 'ex-010',
    chapter: 'una-tabella',
    difficulty: 'facile',
    keywords: ['SELECT', 'FROM', 'ORDER BY', 'LIMIT'],
    title: 'Le prime cinque saghe',
    prompt: 'Mostra il nome e la data d’inizio delle prime cinque saghe andate in onda, dalla più vecchia.',
    expectedQuery: `
      SELECT nome, data_inizio
      FROM saghe
      ORDER BY data_inizio
      LIMIT 5`,
    hints: [
      'Le date sono scritte come AAAA-MM-GG: in ordine crescente la più vecchia viene prima.',
      'Ordina per data_inizio e poi tieni solo le prime righe con LIMIT.',
    ],
    tables: ['saghe'],
  },
  {
    id: 'ex-011',
    chapter: 'una-tabella',
    difficulty: 'facile',
    keywords: ['SELECT', 'FROM', 'WHERE'],
    title: 'Dal pianeta Vegeta',
    prompt: 'Mostra il nome dei combattenti che vengono dal pianeta «Vegeta».',
    expectedQuery: `
      SELECT nome
      FROM combattenti
      WHERE pianeta = 'Vegeta'`,
    hints: [
      'Il pianeta d’origine è nella colonna pianeta della tabella combattenti.',
      'Attento: qui «Vegeta» è il pianeta, quindi la condizione va su pianeta e non su nome.',
    ],
    tables: ['combattenti'],
  },
  {
    id: 'ex-012',
    chapter: 'una-tabella',
    difficulty: 'facile',
    keywords: ['SELECT', 'FROM', 'WHERE'],
    title: 'Capelli blu',
    prompt: 'Mostra l’identificativo del combattente e il nome delle trasformazioni con i capelli blu.',
    expectedQuery: `
      SELECT combattente_id, nome
      FROM trasformazioni
      WHERE capelli = 'blu'`,
    hints: [
      'Il colore è nella colonna capelli della tabella trasformazioni.',
      'Confronta capelli con il testo \'blu\', in minuscolo come nei dati.',
    ],
    tables: ['trasformazioni'],
  },
  {
    id: 'ex-013',
    chapter: 'una-tabella',
    difficulty: 'medio',
    keywords: ['SELECT', 'FROM', 'WHERE', 'LIKE'],
    title: 'Saghe da torneo',
    prompt: 'Mostra il nome delle saghe che contengono la parola «torneo», con la maiuscola o senza.',
    expectedQuery: `
      SELECT nome
      FROM saghe
      WHERE nome LIKE '%torneo%'`,
    hints: [
      'La parola può stare in qualunque punto del nome: serve un confronto che accetti altri caratteri prima e dopo.',
      'Con LIKE il simbolo % vale per qualunque sequenza di caratteri; in SQLite LIKE non distingue maiuscole e minuscole.',
    ],
    tables: ['saghe'],
  },
  {
    id: 'ex-014',
    chapter: 'una-tabella',
    difficulty: 'medio',
    keywords: ['SELECT', 'DISTINCT', 'FROM', 'WHERE', 'LIKE'],
    title: 'La famiglia Super Saiyan',
    prompt: 'Mostra i nomi delle trasformazioni che cominciano con «Super Saiyan», ciascuno una volta sola.',
    expectedQuery: `
      SELECT DISTINCT nome
      FROM trasformazioni
      WHERE nome LIKE 'Super Saiyan%'`,
    hints: [
      'Più combattenti hanno la stessa forma: il nome va tolto dai doppioni con DISTINCT.',
      '«Comincia con» si scrive con LIKE e il simbolo % solo in fondo al testo.',
    ],
    tables: ['trasformazioni'],
  },
  {
    id: 'ex-015',
    chapter: 'una-tabella',
    difficulty: 'medio',
    keywords: ['SELECT', 'FROM', 'WHERE', 'AND'],
    title: 'Nemici su Namecc',
    prompt:
      'Mostra il nome degli avversari di Goku che debuttano nella «Saga di Namecc», che nella tabella saghe ha id 11.',
    expectedQuery: `
      SELECT nome
      FROM combattenti
      WHERE saga_id = 11 AND schieramento = 'avversario'`,
    hints: [
      'La saga del debutto è indicata dalla colonna saga_id di combattenti, con il numero della saga.',
      'Servono due condizioni unite da AND: una sul numero della saga, una sullo schieramento.',
    ],
    tables: ['combattenti'],
  },
  {
    id: 'ex-016',
    chapter: 'una-tabella',
    difficulty: 'medio',
    keywords: ['SELECT', 'FROM', 'WHERE', 'NOT IN', 'ORDER BY'],
    title: 'Né terrestri né Saiyan',
    prompt:
      'Mostra il nome e la razza dei combattenti che non sono né terrestri né saiyan, in ordine alfabetico di nome.',
    expectedQuery: `
      SELECT nome, razza
      FROM combattenti
      WHERE razza NOT IN ('terrestre', 'saiyan')
      ORDER BY nome`,
    hints: [
      'Le razze da escludere sono due: puoi scriverle in un elenco fra parentesi.',
      'NOT IN (\'terrestre\', \'saiyan\') tiene le righe la cui razza non compare nell’elenco.',
    ],
    tables: ['combattenti'],
  },
  {
    id: 'ex-017',
    chapter: 'una-tabella',
    difficulty: 'medio',
    keywords: ['SELECT', 'AS', 'FROM', 'WHERE', 'ORDER BY'],
    title: 'Quanto dura una saga',
    prompt:
      'Per ogni saga di «Dragon Ball Super» mostra il nome e il numero dei suoi episodi in una colonna chiamata episodi, in ordine di numero della saga.',
    expectedQuery: `
      SELECT nome, episodio_fine - episodio_inizio + 1 AS episodi
      FROM saghe
      WHERE serie = 'Dragon Ball Super'
      ORDER BY numero`,
    hints: [
      'Il numero degli episodi non è una colonna: si ricava dal primo e dall’ultimo episodio della saga.',
      'Una saga dall’episodio 1 al 18 ne ha 18: la differenza fra episodio_fine ed episodio_inizio va aumentata di 1. Il nome della colonna si dà con AS.',
    ],
    tables: ['saghe'],
  },
  {
    id: 'ex-018',
    chapter: 'una-tabella',
    difficulty: 'medio',
    keywords: ['SELECT', 'FROM', 'WHERE', 'BETWEEN', 'ORDER BY'],
    title: 'Fra il 1989 e il 1991',
    prompt:
      'Mostra il nome e la data d’inizio delle saghe cominciate fra il 1989 e il 1991, estremi compresi, in ordine di data.',
    expectedQuery: `
      SELECT nome, data_inizio
      FROM saghe
      WHERE data_inizio BETWEEN '1989-01-01' AND '1991-12-31'
      ORDER BY data_inizio`,
    hints: [
      'Le date sono testi nel formato AAAA-MM-GG, che si confrontano bene anche come testo.',
      'BETWEEN vuole due estremi: il primo giorno del 1989 e l’ultimo del 1991.',
    ],
    tables: ['saghe'],
  },
  {
    id: 'ex-019',
    chapter: 'una-tabella',
    difficulty: 'medio',
    keywords: ['SELECT', 'FROM', 'WHERE', 'AND', 'IS NOT NULL', 'ORDER BY'],
    title: 'Avversari con un indirizzo',
    prompt:
      'Mostra il nome e il pianeta degli avversari di Goku il cui pianeta è noto, in ordine alfabetico di nome.',
    expectedQuery: `
      SELECT nome, pianeta
      FROM combattenti
      WHERE schieramento = 'avversario' AND pianeta IS NOT NULL
      ORDER BY nome`,
    hints: [
      'Il pianeta è noto quando la colonna pianeta non è NULL.',
      'Unisci con AND la condizione sullo schieramento e pianeta IS NOT NULL.',
    ],
    tables: ['combattenti'],
  },
  {
    id: 'ex-020',
    chapter: 'una-tabella',
    difficulty: 'medio',
    keywords: ['SELECT', 'FROM', 'WHERE', 'LIKE'],
    title: 'Due Piccolo',
    prompt: 'Mostra il nome e la razza dei combattenti che hanno «Piccolo» nel nome.',
    expectedQuery: `
      SELECT nome, razza
      FROM combattenti
      WHERE nome LIKE '%Piccolo%'`,
    hints: [
      'Uno dei due ha altre parole prima di «Piccolo»: il nome esatto non basta.',
      'Con LIKE e il simbolo % prima e dopo la parola trovi i nomi che la contengono.',
    ],
    tables: ['combattenti'],
  },
  {
    id: 'ex-021',
    chapter: 'una-tabella',
    difficulty: 'medio',
    keywords: ['SELECT', 'FROM', 'WHERE', 'LENGTH'],
    title: 'Nomi in tre lettere',
    prompt: 'Mostra il nome dei combattenti il cui nome è lungo al massimo tre caratteri.',
    expectedQuery: `
      SELECT nome
      FROM combattenti
      WHERE LENGTH(nome) <= 3`,
    hints: [
      'Esiste una funzione che conta i caratteri di un testo.',
      'LENGTH(nome) restituisce un numero, che puoi confrontare con 3 in WHERE.',
    ],
    tables: ['combattenti'],
  },
  {
    id: 'ex-022',
    chapter: 'una-tabella',
    difficulty: 'medio',
    keywords: ['SELECT', 'FROM', 'WHERE', 'OR', 'AND'],
    title: 'Biondi al secondo o terzo passo',
    prompt:
      'Mostra l’identificativo del combattente, il nome e l’ordine delle trasformazioni con i capelli biondi che hanno ordine 2 oppure 3.',
    expectedQuery: `
      SELECT combattente_id, nome, ordine
      FROM trasformazioni
      WHERE (ordine = 2 OR ordine = 3) AND capelli = 'biondi'`,
    hints: [
      'Le condizioni sono due: l’ordine, che può avere due valori, e il colore dei capelli.',
      'AND viene valutato prima di OR: metti fra parentesi la parte con OR.',
    ],
    tables: ['trasformazioni'],
  },
  {
    id: 'ex-023',
    chapter: 'una-tabella',
    difficulty: 'difficile',
    keywords: ['SELECT', 'FROM', 'WHERE', 'STRFTIME', 'IN'],
    title: 'Saghe d’estate',
    prompt:
      'Mostra il nome e la data d’inizio delle saghe cominciate in giugno, luglio o agosto, di qualunque anno.',
    expectedQuery: `
      SELECT nome, data_inizio
      FROM saghe
      WHERE STRFTIME('%m', data_inizio) IN ('06', '07', '08')`,
    hints: [
      'L’anno non conta: della data ti serve solo il mese.',
      'STRFTIME(\'%m\', data_inizio) restituisce il mese come testo di due cifre, da cercare in un elenco con IN.',
    ],
    tables: ['saghe'],
  },
  {
    id: 'ex-024',
    chapter: 'una-tabella',
    difficulty: 'difficile',
    keywords: ['SELECT', 'AS', 'FROM', 'WHERE', 'ORDER BY'],
    title: 'Schede dei cyborg',
    prompt:
      'Mostra in una sola colonna, chiamata scheda, il nome di ogni combattente di razza «cyborg» seguito dallo schieramento fra parentesi, per esempio «Cell (avversario)». Metti le schede in ordine alfabetico di nome.',
    expectedQuery: `
      SELECT nome || ' (' || schieramento || ')' AS scheda
      FROM combattenti
      WHERE razza = 'cyborg'
      ORDER BY nome`,
    hints: [
      'In SQLite l’operatore || attacca due testi uno dopo l’altro.',
      'Attacca il nome, il testo \' (\' con lo spazio, lo schieramento e la parentesi di chiusura, poi dai il nome alla colonna con AS.',
    ],
    tables: ['combattenti'],
  },
  {
    id: 'ex-025',
    chapter: 'una-tabella',
    difficulty: 'difficile',
    keywords: ['SELECT', 'AS', 'FROM', 'WHERE', 'ORDER BY', 'DESC', 'LIMIT'],
    title: 'Le tre saghe più lunghe di Z',
    prompt:
      'Mostra il nome e il numero di episodi, in una colonna chiamata episodi, delle tre saghe di «Dragon Ball Z» con più episodi, dalla più lunga.',
    expectedQuery: `
      SELECT nome, episodio_fine - episodio_inizio + 1 AS episodi
      FROM saghe
      WHERE serie = 'Dragon Ball Z'
      ORDER BY episodi DESC
      LIMIT 3`,
    hints: [
      'Il numero degli episodi si calcola da episodio_inizio ed episodio_fine; puoi ordinare per la colonna calcolata usando il suo nome.',
      'ORDER BY episodi DESC mette prima le saghe più lunghe; LIMIT 3 tiene le prime tre.',
    ],
    tables: ['saghe'],
  },
  {
    id: 'ex-026',
    chapter: 'una-tabella',
    difficulty: 'difficile',
    keywords: ['SELECT', 'AS', 'FROM', 'WHERE', 'BETWEEN', 'ORDER BY'],
    title: 'Né corte né lunghe',
    prompt:
      'Mostra il nome e il numero di episodi, in una colonna chiamata episodi, delle saghe che hanno da 15 a 20 episodi, estremi compresi. Ordinale per numero di episodi e, a parità, per nome.',
    expectedQuery: `
      SELECT nome, episodio_fine - episodio_inizio + 1 AS episodi
      FROM saghe
      WHERE episodio_fine - episodio_inizio + 1 BETWEEN 15 AND 20
      ORDER BY episodi, nome`,
    hints: [
      'Il numero degli episodi si calcola: in WHERE devi ripetere il calcolo, perché il nome dato con AS lì non vale.',
      'Il calcolo episodio_fine - episodio_inizio + 1 va confrontato con BETWEEN 15 AND 20; poi ordina per episodi e per nome.',
    ],
    tables: ['saghe'],
  },

  // Join
  {
    id: 'ex-027',
    chapter: 'join',
    difficulty: 'facile',
    keywords: ['SELECT', 'FROM', 'JOIN', 'WHERE'],
    title: 'I debutti di Super',
    prompt:
      'Mostra il nome dei combattenti che debuttano in una saga di «Dragon Ball Super», ciascuno con il nome di quella saga.',
    expectedQuery: `
      SELECT combattenti.nome, saghe.nome
      FROM combattenti
      JOIN saghe ON combattenti.saga_id = saghe.id
      WHERE saghe.serie = 'Dragon Ball Super'`,
    hints: [
      'La serie è nella tabella saghe; combattenti contiene solo l’identificativo della saga del debutto, in saga_id.',
      'Unisci le tabelle con JOIN … ON combattenti.saga_id = saghe.id: le due colonne nome si distinguono scrivendo il nome della tabella davanti.',
    ],
    tables: ['combattenti', 'saghe'],
  },
  {
    id: 'ex-028',
    chapter: 'join',
    difficulty: 'facile',
    keywords: ['SELECT', 'FROM', 'JOIN', 'WHERE', 'ORDER BY'],
    title: 'Le forme di Vegeta',
    prompt: 'Mostra il nome e l’ordine delle trasformazioni di Vegeta, dalla prima all’ultima.',
    expectedQuery: `
      SELECT trasformazioni.nome, trasformazioni.ordine
      FROM trasformazioni
      JOIN combattenti ON trasformazioni.combattente_id = combattenti.id
      WHERE combattenti.nome = 'Vegeta'
      ORDER BY trasformazioni.ordine`,
    hints: [
      'Il nome «Vegeta» è nella tabella combattenti, le forme in trasformazioni: collegale con combattente_id.',
      'Dopo il JOIN filtra combattenti.nome e ordina per trasformazioni.ordine.',
    ],
    tables: ['trasformazioni', 'combattenti'],
  },
  {
    id: 'ex-029',
    chapter: 'join',
    difficulty: 'facile',
    keywords: ['SELECT', 'FROM', 'JOIN', 'WHERE'],
    title: 'Chi arriva con Cell',
    prompt: 'Mostra il nome e la razza dei combattenti che debuttano nella «Saga di Cell».',
    expectedQuery: `
      SELECT combattenti.nome, combattenti.razza
      FROM combattenti
      JOIN saghe ON combattenti.saga_id = saghe.id
      WHERE saghe.nome = 'Saga di Cell'`,
    hints: [
      'Il nome della saga non è nella tabella combattenti: unisci la tabella saghe.',
      'Il filtro va su saghe.nome, con il nome scritto per intero fra apici.',
    ],
    tables: ['combattenti', 'saghe'],
  },
  {
    id: 'ex-030',
    chapter: 'join',
    difficulty: 'facile',
    keywords: ['SELECT', 'FROM', 'JOIN', 'WHERE'],
    title: 'La prima forma',
    prompt:
      'Per ogni combattente che ha delle trasformazioni, mostra il suo nome e il nome della sua prima trasformazione, quella con ordine 1.',
    expectedQuery: `
      SELECT combattenti.nome, trasformazioni.nome
      FROM trasformazioni
      JOIN combattenti ON trasformazioni.combattente_id = combattenti.id
      WHERE trasformazioni.ordine = 1`,
    hints: [
      'La prima trasformazione di ciascuno è la riga di trasformazioni con ordine uguale a 1.',
      'Unisci combattenti con JOIN … ON trasformazioni.combattente_id = combattenti.id e filtra trasformazioni.ordine.',
    ],
    tables: ['trasformazioni', 'combattenti'],
  },
  {
    id: 'ex-031',
    chapter: 'join',
    difficulty: 'facile',
    keywords: ['SELECT', 'FROM', 'JOIN', 'WHERE'],
    title: 'Il debutto di Freezer',
    prompt: 'Mostra il nome e la serie della saga in cui debutta Freezer.',
    expectedQuery: `
      SELECT saghe.nome, saghe.serie
      FROM combattenti
      JOIN saghe ON combattenti.saga_id = saghe.id
      WHERE combattenti.nome = 'Freezer'`,
    hints: [
      'Parti dalla riga di Freezer in combattenti e segui saga_id fino alla tabella saghe.',
      'Attento: la saga del debutto di Freezer non è per forza quella che porta il suo nome.',
    ],
    tables: ['combattenti', 'saghe'],
  },
  {
    id: 'ex-032',
    chapter: 'join',
    difficulty: 'facile',
    keywords: ['SELECT', 'FROM', 'JOIN', 'WHERE', 'ORDER BY'],
    title: 'I namecciani',
    prompt:
      'Mostra il nome dei combattenti namecciani e la data d’inizio della saga del loro debutto, in ordine di data. A parità di data, in ordine alfabetico di nome.',
    expectedQuery: `
      SELECT combattenti.nome, saghe.data_inizio
      FROM combattenti
      JOIN saghe ON combattenti.saga_id = saghe.id
      WHERE combattenti.razza = 'namecciano'
      ORDER BY saghe.data_inizio, combattenti.nome`,
    hints: [
      'La data è nella tabella saghe, la razza in combattenti: servono tutte e due.',
      'Dopo il filtro sulla razza, ordina per saghe.data_inizio e poi per combattenti.nome.',
    ],
    tables: ['combattenti', 'saghe'],
  },
  {
    id: 'ex-033',
    chapter: 'join',
    difficulty: 'facile',
    keywords: ['SELECT', 'FROM', 'JOIN', 'WHERE', 'AND'],
    title: 'Saiyan dell’Universo 6',
    prompt: 'Mostra il nome dei combattenti di razza «saiyan» che debuttano in una saga di «Dragon Ball Super».',
    expectedQuery: `
      SELECT combattenti.nome
      FROM combattenti
      JOIN saghe ON combattenti.saga_id = saghe.id
      WHERE combattenti.razza = 'saiyan' AND saghe.serie = 'Dragon Ball Super'`,
    hints: [
      'Una condizione riguarda il combattente, l’altra la saga del debutto.',
      'Dopo il JOIN unisci con AND le condizioni su combattenti.razza e su saghe.serie.',
    ],
    tables: ['combattenti', 'saghe'],
  },
  {
    id: 'ex-034',
    chapter: 'join',
    difficulty: 'medio',
    keywords: ['SELECT', 'FROM', 'JOIN', 'WHERE', 'ORDER BY'],
    title: 'Le forme di Sadala',
    prompt:
      'Mostra il nome dei combattenti del pianeta «Sadala» e il nome di ciascuna delle loro trasformazioni, in ordine alfabetico di combattente e poi in ordine di trasformazione.',
    expectedQuery: `
      SELECT combattenti.nome, trasformazioni.nome
      FROM combattenti
      JOIN trasformazioni ON trasformazioni.combattente_id = combattenti.id
      WHERE combattenti.pianeta = 'Sadala'
      ORDER BY combattenti.nome, trasformazioni.ordine`,
    hints: [
      'Ogni riga del risultato è una trasformazione, accompagnata dal nome del combattente.',
      'L’«ordine di trasformazione» è la colonna ordine: ORDER BY combattenti.nome, trasformazioni.ordine.',
    ],
    tables: ['combattenti', 'trasformazioni'],
  },
  {
    id: 'ex-035',
    chapter: 'join',
    difficulty: 'medio',
    keywords: ['SELECT', 'FROM', 'JOIN', 'WHERE'],
    title: 'Blu da tre tabelle',
    prompt:
      'Per ogni trasformazione con i capelli blu mostra il suo nome, il nome del combattente e il nome della saga in cui il combattente debutta.',
    expectedQuery: `
      SELECT trasformazioni.nome, combattenti.nome, saghe.nome
      FROM trasformazioni
      JOIN combattenti ON trasformazioni.combattente_id = combattenti.id
      JOIN saghe ON combattenti.saga_id = saghe.id
      WHERE trasformazioni.capelli = 'blu'`,
    hints: [
      'Le informazioni stanno in tre tabelle, collegate a catena: trasformazioni, combattenti, saghe.',
      'Scrivi due JOIN uno dopo l’altro, ciascuno con la sua condizione ON.',
    ],
    tables: ['trasformazioni', 'combattenti', 'saghe'],
  },
  {
    id: 'ex-036',
    chapter: 'join',
    difficulty: 'medio',
    keywords: ['SELECT', 'FROM', 'LEFT JOIN', 'WHERE', 'IS NULL'],
    title: 'Saghe senza volti nuovi',
    prompt: 'Mostra il nome delle saghe in cui non debutta nessun combattente.',
    expectedQuery: `
      SELECT saghe.nome
      FROM saghe
      LEFT JOIN combattenti ON combattenti.saga_id = saghe.id
      WHERE combattenti.id IS NULL`,
    hints: [
      'Un JOIN normale scarta le saghe che non hanno combattenti: ti serve una join che le tenga.',
      'Con LEFT JOIN le saghe senza debutti restano, con NULL nelle colonne di combattenti: cercale con IS NULL.',
    ],
    tables: ['saghe', 'combattenti'],
  },
  {
    id: 'ex-037',
    chapter: 'join',
    difficulty: 'medio',
    keywords: ['SELECT', 'FROM', 'LEFT JOIN', 'WHERE', 'IS NULL', 'AND', 'ORDER BY'],
    title: 'Alleati senza forme',
    prompt: 'Mostra il nome degli alleati di Goku che non hanno trasformazioni, in ordine alfabetico.',
    expectedQuery: `
      SELECT combattenti.nome
      FROM combattenti
      LEFT JOIN trasformazioni ON trasformazioni.combattente_id = combattenti.id
      WHERE combattenti.schieramento = 'alleato' AND trasformazioni.id IS NULL
      ORDER BY combattenti.nome`,
    hints: [
      'Chi non ha trasformazioni non ha righe in trasformazioni: serve una LEFT JOIN che tenga anche lui.',
      'Nella stessa WHERE metti lo schieramento e trasformazioni.id IS NULL, unite da AND.',
    ],
    tables: ['combattenti', 'trasformazioni'],
  },
  {
    id: 'ex-038',
    chapter: 'join',
    difficulty: 'medio',
    keywords: ['SELECT', 'FROM', 'JOIN', 'WHERE', 'ORDER BY'],
    title: 'Le forme nate in Z',
    prompt:
      'Mostra il nome del combattente, il nome della trasformazione e il suo ordine per i combattenti che debuttano in «Dragon Ball Z». Ordina per nome del combattente e poi per ordine della trasformazione.',
    expectedQuery: `
      SELECT combattenti.nome, trasformazioni.nome, trasformazioni.ordine
      FROM trasformazioni
      JOIN combattenti ON trasformazioni.combattente_id = combattenti.id
      JOIN saghe ON combattenti.saga_id = saghe.id
      WHERE saghe.serie = 'Dragon Ball Z'
      ORDER BY combattenti.nome, trasformazioni.ordine`,
    hints: [
      'La serie è nella tabella saghe, che arriva fino alle trasformazioni passando per combattenti.',
      'Due JOIN, il filtro su saghe.serie e ORDER BY combattenti.nome, trasformazioni.ordine.',
    ],
    tables: ['trasformazioni', 'combattenti', 'saghe'],
  },
  {
    id: 'ex-039',
    chapter: 'join',
    difficulty: 'medio',
    keywords: ['SELECT', 'DISTINCT', 'FROM', 'JOIN', 'WHERE'],
    title: 'Le saghe dei cyborg',
    prompt: 'Mostra il nome delle saghe in cui debutta almeno un cyborg, ciascuna una volta sola.',
    expectedQuery: `
      SELECT DISTINCT saghe.nome
      FROM combattenti
      JOIN saghe ON combattenti.saga_id = saghe.id
      WHERE combattenti.razza = 'cyborg'`,
    hints: [
      'Più cyborg debuttano nella stessa saga: dopo la join quel nome si ripeterebbe.',
      'Metti DISTINCT dopo SELECT per vedere ogni saga una volta.',
    ],
    tables: ['combattenti', 'saghe'],
  },
  {
    id: 'ex-040',
    chapter: 'join',
    difficulty: 'medio',
    keywords: ['SELECT', 'FROM', 'JOIN', 'WHERE', 'ORDER BY'],
    title: 'Oltre la terza forma',
    prompt:
      'Mostra il nome del combattente, il nome della trasformazione e il suo ordine per le trasformazioni con ordine 4 o superiore. Ordina per nome del combattente e poi per ordine.',
    expectedQuery: `
      SELECT combattenti.nome, trasformazioni.nome, trasformazioni.ordine
      FROM trasformazioni
      JOIN combattenti ON trasformazioni.combattente_id = combattenti.id
      WHERE trasformazioni.ordine >= 4
      ORDER BY combattenti.nome, trasformazioni.ordine`,
    hints: [
      'La condizione riguarda la colonna ordine di trasformazioni; il nome del combattente arriva con la join.',
      '«4 o superiore» si scrive >= 4.',
    ],
    tables: ['trasformazioni', 'combattenti'],
  },
  {
    id: 'ex-041',
    chapter: 'join',
    difficulty: 'medio',
    keywords: ['SELECT', 'FROM', 'JOIN', 'WHERE', 'LIKE'],
    title: 'Volti da torneo',
    prompt:
      'Mostra il nome dei combattenti che debuttano in una saga con la parola «torneo» nel nome, insieme al nome di quella saga.',
    expectedQuery: `
      SELECT combattenti.nome, saghe.nome
      FROM combattenti
      JOIN saghe ON combattenti.saga_id = saghe.id
      WHERE saghe.nome LIKE '%torneo%'`,
    hints: [
      'Il filtro è sul nome della saga, che arriva con la join.',
      'LIKE \'%torneo%\' trova la parola in qualunque punto, con la maiuscola o senza.',
    ],
    tables: ['combattenti', 'saghe'],
  },
  {
    id: 'ex-042',
    chapter: 'join',
    difficulty: 'difficile',
    keywords: ['SELECT', 'FROM', 'LEFT JOIN', 'WHERE', 'ORDER BY'],
    title: 'Tutte le saghe di Super',
    prompt:
      'Per ogni saga di «Dragon Ball Super» mostra il nome della saga e il nome dei combattenti che vi debuttano; una saga senza debutti compare lo stesso, con il combattente vuoto. Ordina per numero della saga e poi per nome del combattente.',
    expectedQuery: `
      SELECT saghe.nome, combattenti.nome
      FROM saghe
      LEFT JOIN combattenti ON combattenti.saga_id = saghe.id
      WHERE saghe.serie = 'Dragon Ball Super'
      ORDER BY saghe.numero, combattenti.nome`,
    hints: [
      'Le saghe senza debutti devono restare: la tabella saghe va a sinistra di una LEFT JOIN.',
      'Il filtro sulla serie riguarda saghe, quindi non toglie le righe con il combattente vuoto; ordina per saghe.numero, combattenti.nome.',
    ],
    tables: ['saghe', 'combattenti'],
  },
  {
    id: 'ex-043',
    chapter: 'join',
    difficulty: 'difficile',
    keywords: ['SELECT', 'FROM', 'JOIN', 'WHERE'],
    title: 'Forme degli anni Ottanta',
    prompt:
      'Mostra il nome del combattente, il nome della trasformazione e il nome della saga del debutto per i combattenti che debuttano in una saga cominciata prima del 1990.',
    expectedQuery: `
      SELECT combattenti.nome, trasformazioni.nome, saghe.nome
      FROM trasformazioni
      JOIN combattenti ON trasformazioni.combattente_id = combattenti.id
      JOIN saghe ON combattenti.saga_id = saghe.id
      WHERE saghe.data_inizio < '1990-01-01'`,
    hints: [
      'Servono tutte e tre le tabelle; la data d’inizio è in saghe.',
      '«Prima del 1990» vuol dire prima del primo gennaio 1990: confronta data_inizio con \'1990-01-01\'.',
    ],
    tables: ['trasformazioni', 'combattenti', 'saghe'],
  },
  {
    id: 'ex-044',
    chapter: 'join',
    difficulty: 'difficile',
    keywords: ['SELECT', 'FROM', 'JOIN', 'LEFT JOIN', 'WHERE', 'AND', 'IS NULL', 'ORDER BY'],
    title: 'Nemici di Z senza forme',
    prompt:
      'Mostra il nome degli avversari di Goku che debuttano in «Dragon Ball Z» e non hanno trasformazioni, in ordine alfabetico.',
    expectedQuery: `
      SELECT combattenti.nome
      FROM combattenti
      JOIN saghe ON combattenti.saga_id = saghe.id
      LEFT JOIN trasformazioni ON trasformazioni.combattente_id = combattenti.id
      WHERE saghe.serie = 'Dragon Ball Z'
        AND combattenti.schieramento = 'avversario'
        AND trasformazioni.id IS NULL
      ORDER BY combattenti.nome`,
    hints: [
      'La saga serve per la serie, con un JOIN; le trasformazioni servono per sapere chi non ne ha, con una LEFT JOIN.',
      'Le tre condizioni vanno nella stessa WHERE: serie, schieramento e trasformazioni.id IS NULL.',
    ],
    tables: ['combattenti', 'saghe', 'trasformazioni'],
  },

  // Aggregazioni
  {
    id: 'ex-045',
    chapter: 'aggregazioni',
    difficulty: 'facile',
    keywords: ['SELECT', 'COUNT', 'AS', 'FROM'],
    title: 'Quanti combattenti',
    prompt: 'Mostra quanti combattenti ci sono nel registro, in una colonna chiamata combattenti.',
    expectedQuery: `
      SELECT COUNT(*) AS combattenti
      FROM combattenti`,
    hints: [
      'Ti serve un solo numero: quante righe ha la tabella.',
      'COUNT(*) conta le righe; il nome della colonna si dà con AS.',
    ],
    tables: ['combattenti'],
  },
  {
    id: 'ex-046',
    chapter: 'aggregazioni',
    difficulty: 'facile',
    keywords: ['SELECT', 'COUNT', 'AS', 'FROM', 'GROUP BY'],
    title: 'Combattenti per razza',
    prompt: 'Per ogni razza mostra la razza e quanti combattenti le appartengono, in una colonna chiamata combattenti.',
    expectedQuery: `
      SELECT razza, COUNT(*) AS combattenti
      FROM combattenti
      GROUP BY razza`,
    hints: [
      'Serve un conteggio separato per ogni valore della colonna razza.',
      'GROUP BY razza forma un gruppo per ogni razza, e COUNT(*) conta le righe di ciascun gruppo.',
    ],
    tables: ['combattenti'],
  },
  {
    id: 'ex-047',
    chapter: 'aggregazioni',
    difficulty: 'facile',
    keywords: ['SELECT', 'SUM', 'AS', 'FROM', 'WHERE'],
    title: 'Tutto Dragon Ball Z',
    prompt:
      'Mostra quanti episodi hanno in tutto le saghe di «Dragon Ball Z», in una colonna chiamata episodi.',
    expectedQuery: `
      SELECT SUM(episodio_fine - episodio_inizio + 1) AS episodi
      FROM saghe
      WHERE serie = 'Dragon Ball Z'`,
    hints: [
      'Per ogni saga gli episodi sono episodio_fine - episodio_inizio + 1: vanno sommati.',
      'SUM accetta anche un calcolo fra parentesi; la serie si filtra con WHERE prima della somma.',
    ],
    tables: ['saghe'],
  },
  {
    id: 'ex-048',
    chapter: 'aggregazioni',
    difficulty: 'facile',
    keywords: ['SELECT', 'COUNT', 'AS', 'FROM', 'WHERE'],
    title: 'Le forme di Goku',
    prompt:
      'Mostra quante trasformazioni ha Goku, che nella tabella combattenti ha id 1, in una colonna chiamata trasformazioni.',
    expectedQuery: `
      SELECT COUNT(*) AS trasformazioni
      FROM trasformazioni
      WHERE combattente_id = 1`,
    hints: [
      'Le trasformazioni di Goku sono le righe di trasformazioni con il suo identificativo.',
      'Filtra combattente_id con WHERE, poi conta le righe rimaste con COUNT(*).',
    ],
    tables: ['trasformazioni'],
  },
  {
    id: 'ex-049',
    chapter: 'aggregazioni',
    difficulty: 'facile',
    keywords: ['SELECT', 'COUNT', 'AS', 'FROM', 'GROUP BY'],
    title: 'Saghe per serie',
    prompt: 'Per ogni serie mostra il suo nome e quante saghe ha, in una colonna chiamata saghe.',
    expectedQuery: `
      SELECT serie, COUNT(*) AS saghe
      FROM saghe
      GROUP BY serie`,
    hints: [
      'Ogni saga appartiene a una delle tre serie, scritta nella colonna serie.',
      'Raggruppa per serie con GROUP BY e conta le righe di ogni gruppo.',
    ],
    tables: ['saghe'],
  },
  {
    id: 'ex-050',
    chapter: 'aggregazioni',
    difficulty: 'facile',
    keywords: ['SELECT', 'MIN', 'MAX', 'AS', 'FROM'],
    title: 'Trent’anni di saghe',
    prompt:
      'Mostra la data d’inizio della prima saga e quella dell’ultima, in due colonne chiamate prima e ultima.',
    expectedQuery: `
      SELECT MIN(data_inizio) AS prima, MAX(data_inizio) AS ultima
      FROM saghe`,
    hints: [
      'Nel formato AAAA-MM-GG la data più vecchia è anche la più piccola.',
      'MIN e MAX si possono usare nella stessa SELECT, ciascuna con il suo AS.',
    ],
    tables: ['saghe'],
  },
  {
    id: 'ex-051',
    chapter: 'aggregazioni',
    difficulty: 'facile',
    keywords: ['SELECT', 'COUNT', 'DISTINCT', 'AS', 'FROM'],
    title: 'Quanti pianeti',
    prompt: 'Mostra quanti pianeti diversi compaiono come pianeta d’origine dei combattenti, in una colonna chiamata pianeti.',
    expectedQuery: `
      SELECT COUNT(DISTINCT pianeta) AS pianeti
      FROM combattenti`,
    hints: [
      'Molti combattenti vengono dallo stesso pianeta: ogni pianeta va contato una volta.',
      'COUNT(DISTINCT pianeta) conta i valori diversi e salta i NULL.',
    ],
    tables: ['combattenti'],
  },
  {
    id: 'ex-052',
    chapter: 'aggregazioni',
    difficulty: 'medio',
    keywords: ['SELECT', 'COUNT', 'AS', 'FROM', 'GROUP BY', 'ORDER BY', 'DESC'],
    title: 'Da che parte stanno',
    prompt:
      'Per ogni schieramento mostra lo schieramento e quanti combattenti ne fanno parte, in una colonna chiamata combattenti, dal più numeroso.',
    expectedQuery: `
      SELECT schieramento, COUNT(*) AS combattenti
      FROM combattenti
      GROUP BY schieramento
      ORDER BY combattenti DESC`,
    hints: [
      'Raggruppa per schieramento e conta le righe di ogni gruppo.',
      'Puoi ordinare per la colonna del conteggio usando il nome che le hai dato con AS, con DESC.',
    ],
    tables: ['combattenti'],
  },
  {
    id: 'ex-053',
    chapter: 'aggregazioni',
    difficulty: 'medio',
    keywords: ['SELECT', 'ROUND', 'AVG', 'AS', 'FROM', 'GROUP BY'],
    title: 'La saga media',
    prompt:
      'Per ogni serie mostra il suo nome e quanti episodi hanno in media le sue saghe, arrotondati a un decimale, in una colonna chiamata media.',
    expectedQuery: `
      SELECT serie, ROUND(AVG(episodio_fine - episodio_inizio + 1), 1) AS media
      FROM saghe
      GROUP BY serie`,
    hints: [
      'AVG calcola la media del numero di episodi, che per ogni saga va calcolato da episodio_inizio ed episodio_fine.',
      'ROUND(valore, 1) arrotonda a un decimale: metti AVG(…) dentro ROUND.',
    ],
    tables: ['saghe'],
  },
  {
    id: 'ex-054',
    chapter: 'aggregazioni',
    difficulty: 'medio',
    keywords: ['SELECT', 'COUNT', 'AS', 'FROM', 'GROUP BY', 'HAVING'],
    title: 'Almeno tre forme',
    prompt:
      'Mostra l’identificativo dei combattenti che hanno almeno tre trasformazioni e quante ne hanno, in una colonna chiamata trasformazioni.',
    expectedQuery: `
      SELECT combattente_id, COUNT(*) AS trasformazioni
      FROM trasformazioni
      GROUP BY combattente_id
      HAVING COUNT(*) >= 3`,
    hints: [
      'Conta le trasformazioni di ogni combattente raggruppando per combattente_id.',
      'La condizione sul conteggio non va in WHERE ma in HAVING, dopo GROUP BY.',
    ],
    tables: ['trasformazioni'],
  },
  {
    id: 'ex-055',
    chapter: 'aggregazioni',
    difficulty: 'medio',
    keywords: ['SELECT', 'COUNT', 'AS', 'FROM', 'JOIN', 'GROUP BY', 'ORDER BY'],
    title: 'Debutti per saga',
    prompt:
      'Per ogni saga in cui debutta qualcuno mostra il nome della saga e quanti combattenti vi debuttano, in una colonna chiamata debutti, in ordine di data d’inizio della saga.',
    expectedQuery: `
      SELECT saghe.nome, COUNT(*) AS debutti
      FROM combattenti
      JOIN saghe ON combattenti.saga_id = saghe.id
      GROUP BY saghe.id
      ORDER BY saghe.data_inizio`,
    hints: [
      'Il nome della saga arriva con la join; poi serve un gruppo per ogni saga.',
      'Raggruppa per saghe.id, conta con COUNT(*) e ordina per saghe.data_inizio.',
    ],
    tables: ['combattenti', 'saghe'],
  },
  {
    id: 'ex-056',
    chapter: 'aggregazioni',
    difficulty: 'medio',
    keywords: ['SELECT', 'COUNT', 'AS', 'FROM', 'JOIN', 'GROUP BY'],
    title: 'Debutti per serie',
    prompt:
      'Per ogni serie mostra il suo nome e quanti combattenti debuttano in una delle sue saghe, in una colonna chiamata debutti.',
    expectedQuery: `
      SELECT saghe.serie, COUNT(*) AS debutti
      FROM combattenti
      JOIN saghe ON combattenti.saga_id = saghe.id
      GROUP BY saghe.serie`,
    hints: [
      'La serie è nella tabella saghe: prima di contare serve la join.',
      'Raggruppa per saghe.serie e conta le righe con COUNT(*).',
    ],
    tables: ['combattenti', 'saghe'],
  },
  {
    id: 'ex-057',
    chapter: 'aggregazioni',
    difficulty: 'medio',
    keywords: ['SELECT', 'COUNT', 'AS', 'FROM', 'GROUP BY', 'HAVING'],
    title: 'Le razze più numerose',
    prompt:
      'Mostra le razze con almeno cinque combattenti, ciascuna con il numero dei combattenti in una colonna chiamata combattenti.',
    expectedQuery: `
      SELECT razza, COUNT(*) AS combattenti
      FROM combattenti
      GROUP BY razza
      HAVING COUNT(*) >= 5`,
    hints: [
      'Prima conti i combattenti di ogni razza, poi tieni solo i gruppi abbastanza numerosi.',
      'La condizione su COUNT(*) va in HAVING, dopo GROUP BY razza.',
    ],
    tables: ['combattenti'],
  },
  {
    id: 'ex-058',
    chapter: 'aggregazioni',
    difficulty: 'medio',
    keywords: ['SELECT', 'COUNT', 'AS', 'FROM', 'WHERE', 'IS NOT NULL', 'GROUP BY', 'ORDER BY', 'DESC'],
    title: 'Colori dei capelli',
    prompt:
      'Per ogni colore dei capelli mostra il colore e quante trasformazioni lo hanno, in una colonna chiamata trasformazioni; lascia fuori le forme senza capelli. Ordina dal colore più frequente e, a parità, in ordine alfabetico di colore.',
    expectedQuery: `
      SELECT capelli, COUNT(*) AS trasformazioni
      FROM trasformazioni
      WHERE capelli IS NOT NULL
      GROUP BY capelli
      ORDER BY trasformazioni DESC, capelli`,
    hints: [
      'Le forme senza capelli hanno NULL nella colonna capelli: toglile con WHERE prima di raggruppare.',
      'Raggruppa per capelli, poi ordina per il conteggio con DESC e per capelli.',
    ],
    tables: ['trasformazioni'],
  },
  {
    id: 'ex-059',
    chapter: 'aggregazioni',
    difficulty: 'medio',
    keywords: ['SELECT', 'COUNT', 'AS', 'FROM', 'JOIN', 'GROUP BY', 'ORDER BY', 'DESC'],
    title: 'Classifica delle forme',
    prompt:
      'Per ogni combattente che ha delle trasformazioni mostra il nome e quante ne ha, in una colonna chiamata trasformazioni. Ordina da chi ne ha di più e, a parità, in ordine alfabetico di nome.',
    expectedQuery: `
      SELECT combattenti.nome, COUNT(*) AS trasformazioni
      FROM trasformazioni
      JOIN combattenti ON trasformazioni.combattente_id = combattenti.id
      GROUP BY combattenti.id
      ORDER BY trasformazioni DESC, combattenti.nome`,
    hints: [
      'Parti da trasformazioni e unisci combattenti per avere il nome.',
      'Raggruppa per combattenti.id, conta con COUNT(*) e ordina per il conteggio con DESC e poi per nome.',
    ],
    tables: ['trasformazioni', 'combattenti'],
  },
  {
    id: 'ex-060',
    chapter: 'aggregazioni',
    difficulty: 'medio',
    keywords: ['SELECT', 'STRFTIME', 'AS', 'COUNT', 'FROM', 'GROUP BY', 'ORDER BY'],
    title: 'Saghe per anno',
    prompt:
      'Per ogni anno in cui comincia almeno una saga mostra l’anno, in una colonna chiamata anno, e quante saghe cominciano quell’anno, in una colonna chiamata saghe. Ordina per anno.',
    expectedQuery: `
      SELECT STRFTIME('%Y', data_inizio) AS anno, COUNT(*) AS saghe
      FROM saghe
      GROUP BY anno
      ORDER BY anno`,
    hints: [
      'L’anno si ricava dalla data con STRFTIME(\'%Y\', data_inizio).',
      'Raggruppa e ordina per la colonna anno, usando il nome che le hai dato con AS.',
    ],
    tables: ['saghe'],
  },
  {
    id: 'ex-061',
    chapter: 'aggregazioni',
    difficulty: 'difficile',
    keywords: ['SELECT', 'COUNT', 'AS', 'FROM', 'LEFT JOIN', 'WHERE', 'GROUP BY', 'ORDER BY'],
    title: 'Anche le saghe vuote',
    prompt:
      'Per ogni saga di «Dragon Ball Z» mostra il nome e quanti combattenti vi debuttano, in una colonna chiamata debutti; le saghe senza debutti hanno 0. Ordina per numero della saga.',
    expectedQuery: `
      SELECT saghe.nome, COUNT(combattenti.id) AS debutti
      FROM saghe
      LEFT JOIN combattenti ON combattenti.saga_id = saghe.id
      WHERE saghe.serie = 'Dragon Ball Z'
      GROUP BY saghe.id
      ORDER BY saghe.numero`,
    hints: [
      'Per tenere le saghe senza debutti serve una LEFT JOIN con saghe a sinistra.',
      'COUNT(*) conterebbe 1 anche per le saghe vuote: conta invece combattenti.id, che lì vale NULL.',
    ],
    tables: ['saghe', 'combattenti'],
  },
  {
    id: 'ex-062',
    chapter: 'aggregazioni',
    difficulty: 'difficile',
    keywords: ['SELECT', 'COUNT', 'AS', 'FROM', 'JOIN', 'GROUP BY', 'ORDER BY'],
    title: 'Schieramenti per serie',
    prompt:
      'Per ogni serie e ogni schieramento mostra la serie, lo schieramento e quanti combattenti con quello schieramento debuttano nella serie, in una colonna chiamata combattenti. Ordina per serie e poi per schieramento.',
    expectedQuery: `
      SELECT saghe.serie, combattenti.schieramento, COUNT(*) AS combattenti
      FROM combattenti
      JOIN saghe ON combattenti.saga_id = saghe.id
      GROUP BY saghe.serie, combattenti.schieramento
      ORDER BY saghe.serie, combattenti.schieramento`,
    hints: [
      'Ogni gruppo è una coppia serie e schieramento: GROUP BY accetta più colonne separate da virgole.',
      'Raggruppa e ordina per saghe.serie, combattenti.schieramento.',
    ],
    tables: ['combattenti', 'saghe'],
  },
  {
    id: 'ex-063',
    chapter: 'aggregazioni',
    difficulty: 'difficile',
    keywords: ['SELECT', 'COUNT', 'AS', 'FROM', 'JOIN', 'GROUP BY'],
    title: 'Forme per serie',
    prompt:
      'Per ogni serie mostra il suo nome e quante trasformazioni hanno i combattenti che debuttano in quella serie, in una colonna chiamata trasformazioni.',
    expectedQuery: `
      SELECT saghe.serie, COUNT(*) AS trasformazioni
      FROM trasformazioni
      JOIN combattenti ON trasformazioni.combattente_id = combattenti.id
      JOIN saghe ON combattenti.saga_id = saghe.id
      GROUP BY saghe.serie`,
    hints: [
      'Da una trasformazione si arriva alla serie passando per il combattente e la saga del suo debutto.',
      'Due JOIN, poi GROUP BY saghe.serie e COUNT(*).',
    ],
    tables: ['trasformazioni', 'combattenti', 'saghe'],
  },
  {
    id: 'ex-064',
    chapter: 'aggregazioni',
    difficulty: 'difficile',
    keywords: ['SELECT', 'COUNT', 'DISTINCT', 'AS', 'FROM', 'JOIN', 'GROUP BY', 'HAVING', 'ORDER BY', 'DESC'],
    title: 'Capelli di molti colori',
    prompt:
      'Mostra il nome dei combattenti le cui trasformazioni hanno almeno due colori di capelli diversi, con il numero dei colori in una colonna chiamata colori. Ordina da chi ne ha di più e, a parità, per nome.',
    expectedQuery: `
      SELECT combattenti.nome, COUNT(DISTINCT trasformazioni.capelli) AS colori
      FROM trasformazioni
      JOIN combattenti ON trasformazioni.combattente_id = combattenti.id
      GROUP BY combattenti.id
      HAVING COUNT(DISTINCT trasformazioni.capelli) >= 2
      ORDER BY colori DESC, combattenti.nome`,
    hints: [
      'Per ogni combattente conta i colori diversi, non le trasformazioni: COUNT(DISTINCT …) salta anche i NULL.',
      'La condizione sul numero dei colori va in HAVING; poi ordina per colori con DESC e per nome.',
    ],
    tables: ['trasformazioni', 'combattenti'],
  },

  // Sottoquery
  {
    id: 'ex-065',
    chapter: 'sottoquery-viste',
    difficulty: 'facile',
    keywords: ['SELECT', 'FROM', 'WHERE', 'AVG'],
    title: 'Più lunghe della media',
    prompt: 'Mostra il nome delle saghe che hanno più episodi della media di tutte le saghe.',
    expectedQuery: `
      SELECT nome
      FROM saghe
      WHERE episodio_fine - episodio_inizio + 1 >
        (SELECT AVG(episodio_fine - episodio_inizio + 1) FROM saghe)`,
    hints: [
      'La media non è un numero da scrivere a mano: va calcolata da una seconda query.',
      'Una sottoquery fra parentesi con AVG(episodio_fine - episodio_inizio + 1) si confronta in WHERE con gli episodi di ogni saga.',
    ],
    tables: ['saghe'],
  },
  {
    id: 'ex-066',
    chapter: 'sottoquery-viste',
    difficulty: 'facile',
    keywords: ['SELECT', 'FROM', 'WHERE', 'MAX'],
    title: 'L’ultima saga',
    prompt: 'Mostra il nome e la serie della saga cominciata per ultima, senza usare ORDER BY.',
    expectedQuery: `
      SELECT nome, serie
      FROM saghe
      WHERE data_inizio = (SELECT MAX(data_inizio) FROM saghe)`,
    hints: [
      'Prima trova la data d’inizio più recente, poi la saga che ha proprio quella data.',
      'La data più recente si ottiene con (SELECT MAX(data_inizio) FROM saghe), da confrontare con data_inizio in WHERE.',
    ],
    tables: ['saghe'],
  },
  {
    id: 'ex-067',
    chapter: 'sottoquery-viste',
    difficulty: 'medio',
    keywords: ['SELECT', 'FROM', 'WHERE', 'IN'],
    title: 'Dove arrivano i Saiyan',
    prompt: 'Mostra il nome delle saghe in cui debutta almeno un Saiyan, senza usare JOIN.',
    expectedQuery: `
      SELECT nome
      FROM saghe
      WHERE id IN (SELECT saga_id FROM combattenti WHERE razza = 'saiyan')`,
    hints: [
      'Una sottoquery su combattenti può restituire l’elenco delle saghe del debutto dei Saiyan.',
      'Con id IN (SELECT saga_id FROM combattenti WHERE …) tieni le saghe il cui id compare in quell’elenco.',
    ],
    tables: ['saghe', 'combattenti'],
  },
  {
    id: 'ex-068',
    chapter: 'sottoquery-viste',
    difficulty: 'medio',
    keywords: ['SELECT', 'FROM', 'WHERE', 'AND', 'NOT IN'],
    title: 'Saiyan che non cambiano',
    prompt: 'Mostra il nome dei combattenti di razza «saiyan» che non hanno trasformazioni, senza usare JOIN.',
    expectedQuery: `
      SELECT nome
      FROM combattenti
      WHERE razza = 'saiyan'
        AND id NOT IN (SELECT combattente_id FROM trasformazioni)`,
    hints: [
      'La tabella trasformazioni contiene gli identificativi di tutti i combattenti che si trasformano.',
      'Tieni i Saiyan il cui id non compare in (SELECT combattente_id FROM trasformazioni), con NOT IN.',
    ],
    tables: ['combattenti', 'trasformazioni'],
  },
  {
    id: 'ex-069',
    chapter: 'sottoquery-viste',
    difficulty: 'medio',
    keywords: ['SELECT', 'FROM', 'WHERE', 'AND'],
    title: 'Arrivati con Freezer',
    prompt:
      'Mostra il nome dei combattenti che debuttano nella stessa saga di Freezer, lui escluso, senza usare JOIN e senza scrivere a mano il numero della saga.',
    expectedQuery: `
      SELECT nome
      FROM combattenti
      WHERE saga_id = (SELECT saga_id FROM combattenti WHERE nome = 'Freezer')
        AND nome <> 'Freezer'`,
    hints: [
      'Una sottoquery può restituire la saga del debutto di Freezer, cioè il suo saga_id.',
      'Confronta saga_id con quella sottoquery e togli Freezer con nome <> \'Freezer\'.',
    ],
    tables: ['combattenti'],
  },
  {
    id: 'ex-070',
    chapter: 'sottoquery-viste',
    difficulty: 'medio',
    keywords: ['SELECT', 'DISTINCT', 'FROM', 'WHERE', 'IN'],
    title: 'Le forme dei Saiyan',
    prompt: 'Mostra i nomi delle trasformazioni dei combattenti di razza «saiyan», ciascuno una volta sola, senza usare JOIN.',
    expectedQuery: `
      SELECT DISTINCT nome
      FROM trasformazioni
      WHERE combattente_id IN (SELECT id FROM combattenti WHERE razza = 'saiyan')`,
    hints: [
      'La razza è in combattenti: una sottoquery può darti gli identificativi dei Saiyan.',
      'Filtra combattente_id con IN (SELECT id FROM combattenti WHERE …) e togli i doppioni con DISTINCT.',
    ],
    tables: ['trasformazioni', 'combattenti'],
  },
  {
    id: 'ex-071',
    chapter: 'sottoquery-viste',
    difficulty: 'difficile',
    keywords: ['SELECT', 'AS', 'FROM', 'WHERE', 'ORDER BY', 'DESC'],
    title: 'Più lunghe della saga di Freezer',
    prompt:
      'Mostra il nome e il numero di episodi, in una colonna chiamata episodi, delle saghe che hanno più episodi della «Saga di Freezer». Ordina dalla più lunga e, a parità, per nome.',
    expectedQuery: `
      SELECT nome, episodio_fine - episodio_inizio + 1 AS episodi
      FROM saghe
      WHERE episodio_fine - episodio_inizio + 1 >
        (SELECT episodio_fine - episodio_inizio + 1 FROM saghe WHERE nome = 'Saga di Freezer')
      ORDER BY episodi DESC, nome`,
    hints: [
      'Gli episodi della saga di Freezer si calcolano con una sottoquery sulla stessa tabella saghe.',
      'La sottoquery restituisce un solo numero, da confrontare in WHERE con il calcolo degli episodi di ogni saga.',
    ],
    tables: ['saghe'],
  },
  {
    id: 'ex-072',
    chapter: 'sottoquery-viste',
    difficulty: 'difficile',
    keywords: ['SELECT', 'FROM', 'WHERE', 'IN'],
    title: 'Forme nate in Super',
    prompt:
      'Mostra l’identificativo del combattente, il nome e l’ordine delle trasformazioni dei combattenti che debuttano in una saga di «Dragon Ball Super», senza usare JOIN.',
    expectedQuery: `
      SELECT combattente_id, nome, ordine
      FROM trasformazioni
      WHERE combattente_id IN (
        SELECT id
        FROM combattenti
        WHERE saga_id IN (SELECT id FROM saghe WHERE serie = 'Dragon Ball Super')
      )`,
    hints: [
      'Dalla serie alle trasformazioni ci sono due passi: le saghe di Super, poi i combattenti che vi debuttano.',
      'Una sottoquery può stare dentro un’altra: quella interna dà gli id delle saghe, quella esterna gli id dei combattenti.',
    ],
    tables: ['trasformazioni', 'combattenti', 'saghe'],
  },
];

export default exercises;
