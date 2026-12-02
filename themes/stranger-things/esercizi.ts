import type { Exercise } from '../../src/themes/contract.ts';

// Esercizi del tema Stranger Things, verificati su SQLite (F04 del piano mondi-v1).
// Il capitolo di ogni esercizio è la clausola più avanzata della query attesa:
// sottoquery, poi raggruppamenti e funzioni di aggregazione, poi join, poi una tabella.
// Mondo facile: niente viste, WITH, UNION, EXISTS né sottoquery correlate.

const exercises: Exercise[] = [
  // Una tabella
  {
    id: 'ex-001',
    chapter: 'una-tabella',
    difficulty: 'facile',
    keywords: ['SELECT', 'FROM', 'ORDER BY'],
    title: 'Cinque stagioni',
    prompt:
      'Mostra il numero, l’anno in cui è ambientata la storia e il periodo dell’anno di tutte le stagioni, in ordine di numero.',
    expectedQuery: `
      SELECT numero, anno_storia, periodo
      FROM stagioni
      ORDER BY numero`,
    hints: [
      'Le tre informazioni sono colonne della tabella stagioni: elencale dopo SELECT.',
      'Per mettere le righe in ordine di numero aggiungi ORDER BY numero in fondo.',
    ],
    tables: ['stagioni'],
  },
  {
    id: 'ex-002',
    chapter: 'una-tabella',
    difficulty: 'facile',
    keywords: ['SELECT', 'FROM', 'WHERE'],
    title: 'I ragazzi',
    prompt: 'Mostra il nome e il cognome dei personaggi del gruppo «ragazzi».',
    expectedQuery: `
      SELECT nome, cognome
      FROM personaggi
      WHERE gruppo = 'ragazzi'`,
    hints: [
      'Ti servono solo alcune righe della tabella personaggi: la condizione va in WHERE.',
      'Il gruppo è un testo, quindi nella condizione va scritto fra apici singoli.',
    ],
    tables: ['personaggi'],
  },
  {
    id: 'ex-003',
    chapter: 'una-tabella',
    difficulty: 'facile',
    keywords: ['SELECT', 'FROM', 'WHERE'],
    title: 'Chi ha i poteri',
    prompt: 'Mostra il nome dei personaggi che nel corso della serie mostrano dei poteri.',
    expectedQuery: `
      SELECT nome
      FROM personaggi
      WHERE poteri = 1`,
    hints: [
      'L’informazione è nella colonna poteri della tabella personaggi.',
      'La colonna poteri vale 1 per chi ha dei poteri e 0 per tutti gli altri.',
    ],
    tables: ['personaggi'],
  },
  {
    id: 'ex-004',
    chapter: 'una-tabella',
    difficulty: 'facile',
    keywords: ['SELECT', 'FROM', 'WHERE', 'ORDER BY', 'DESC'],
    title: 'Più di un’ora',
    prompt:
      'Mostra il titolo e la durata degli episodi che durano più di 60 minuti, dal più lungo al più corto. A parità di durata, in ordine alfabetico di titolo.',
    expectedQuery: `
      SELECT titolo, durata
      FROM episodi
      WHERE durata > 60
      ORDER BY durata DESC, titolo`,
    hints: [
      'La durata è in minuti nella colonna durata: la condizione è un confronto con 60.',
      'DESC dopo una colonna di ORDER BY ordina dal valore più grande; il secondo criterio, titolo, va dopo una virgola.',
    ],
    tables: ['episodi'],
  },
  {
    id: 'ex-005',
    chapter: 'una-tabella',
    difficulty: 'facile',
    keywords: ['SELECT', 'FROM', 'WHERE', 'ORDER BY'],
    title: 'L’ultima stagione',
    prompt:
      'Mostra il numero e il titolo degli episodi della quinta stagione, che nella tabella stagioni ha id 5, in ordine di numero.',
    expectedQuery: `
      SELECT numero, titolo
      FROM episodi
      WHERE stagione_id = 5
      ORDER BY numero`,
    hints: [
      'Ogni episodio indica la sua stagione nella colonna stagione_id.',
      'Il numero dell’episodio dentro la stagione è nella colonna numero: usala anche per l’ordine.',
    ],
    tables: ['episodi'],
  },
  {
    id: 'ex-006',
    chapter: 'una-tabella',
    difficulty: 'facile',
    keywords: ['SELECT', 'FROM', 'WHERE'],
    title: 'Firmati dai Duffer',
    prompt: 'Mostra il titolo degli episodi diretti dai soli Duffer Brothers, cioè quelli con regia «Duffer Brothers».',
    expectedQuery: `
      SELECT titolo
      FROM episodi
      WHERE regia = 'Duffer Brothers'`,
    hints: [
      'Chi ha diretto un episodio è scritto nella colonna regia della tabella episodi.',
      'Con l’uguale il testo deve coincidere in tutto, maiuscole comprese: un episodio diretto da due registi non viene preso.',
    ],
    tables: ['episodi'],
  },
  {
    id: 'ex-007',
    chapter: 'una-tabella',
    difficulty: 'facile',
    keywords: ['SELECT', 'DISTINCT', 'FROM', 'ORDER BY'],
    title: 'I gruppi',
    prompt: 'Mostra i gruppi a cui appartengono i personaggi, ciascuno una volta sola, in ordine alfabetico.',
    expectedQuery: `
      SELECT DISTINCT gruppo
      FROM personaggi
      ORDER BY gruppo`,
    hints: [
      'Il gruppo è una colonna della tabella personaggi, ma lo stesso gruppo si ripete su molte righe.',
      'DISTINCT, scritto subito dopo SELECT, toglie le righe ripetute dal risultato.',
    ],
    tables: ['personaggi'],
  },
  {
    id: 'ex-008',
    chapter: 'una-tabella',
    difficulty: 'facile',
    keywords: ['SELECT', 'FROM', 'WHERE', 'ORDER BY'],
    title: 'Il laboratorio',
    prompt:
      'Mostra il nome e il cognome dei personaggi del gruppo «laboratorio», in ordine alfabetico di cognome.',
    expectedQuery: `
      SELECT nome, cognome
      FROM personaggi
      WHERE gruppo = 'laboratorio'
      ORDER BY cognome`,
    hints: [
      'Prima scegli le righe con WHERE sul gruppo, poi ordinale.',
      'ORDER BY va dopo WHERE, e ordina per la colonna cognome.',
    ],
    tables: ['personaggi'],
  },
  {
    id: 'ex-009',
    chapter: 'una-tabella',
    difficulty: 'facile',
    keywords: ['SELECT', 'FROM', 'WHERE'],
    title: 'Santo Stefano',
    prompt: 'Mostra il titolo degli episodi usciti in Italia il 26 dicembre 2025.',
    expectedQuery: `
      SELECT titolo
      FROM episodi
      WHERE data_uscita = '2025-12-26'`,
    hints: [
      'La data di uscita è nella colonna data_uscita, scritta come testo.',
      'Le date sono nel formato anno-mese-giorno, con le cifre fra apici: guarda una riga della tabella per vedere la forma esatta.',
    ],
    tables: ['episodi'],
  },
  {
    id: 'ex-010',
    chapter: 'una-tabella',
    difficulty: 'facile',
    keywords: ['SELECT', 'FROM', 'WHERE', 'OR'],
    title: 'Fuori dall’autunno',
    prompt: 'Mostra il numero e l’anno della storia delle stagioni ambientate in estate o in primavera.',
    expectedQuery: `
      SELECT numero, anno_storia
      FROM stagioni
      WHERE periodo = 'estate' OR periodo = 'primavera'`,
    hints: [
      'Il periodo dell’anno è nella colonna periodo della tabella stagioni.',
      'Una riga va presa se vale la prima condizione oppure la seconda: uniscile con OR.',
    ],
    tables: ['stagioni'],
  },
  {
    id: 'ex-011',
    chapter: 'una-tabella',
    difficulty: 'facile',
    keywords: ['SELECT', 'FROM', 'WHERE', 'AND'],
    title: 'Ragazzi speciali',
    prompt: 'Mostra il nome dei personaggi del gruppo «ragazzi» che mostrano dei poteri.',
    expectedQuery: `
      SELECT nome
      FROM personaggi
      WHERE gruppo = 'ragazzi' AND poteri = 1`,
    hints: [
      'Servono due condizioni, una sul gruppo e una sulla colonna poteri.',
      'Una riga va presa solo se valgono entrambe le condizioni: uniscile con AND.',
    ],
    tables: ['personaggi'],
  },
  {
    id: 'ex-012',
    chapter: 'una-tabella',
    difficulty: 'facile',
    keywords: ['SELECT', 'FROM', 'WHERE', 'LIKE'],
    title: 'Cognomi con la H',
    prompt: 'Mostra il nome e il cognome dei personaggi il cui cognome comincia con la lettera H.',
    expectedQuery: `
      SELECT nome, cognome
      FROM personaggi
      WHERE cognome LIKE 'H%'`,
    hints: [
      'Per confrontare un testo con uno schema invece che con un valore esatto si usa LIKE.',
      'Nello schema di LIKE il simbolo % sta per «qualunque sequenza di caratteri, anche vuota».',
    ],
    tables: ['personaggi'],
  },
  {
    id: 'ex-013',
    chapter: 'una-tabella',
    difficulty: 'medio',
    keywords: ['SELECT', 'FROM', 'WHERE', 'IS NULL', 'ORDER BY'],
    title: 'Senza cognome',
    prompt: 'Mostra il nome dei personaggi di cui non si conosce il cognome, in ordine alfabetico.',
    expectedQuery: `
      SELECT nome
      FROM personaggi
      WHERE cognome IS NULL
      ORDER BY nome`,
    hints: [
      'Un cognome sconosciuto è registrato come NULL nella colonna cognome.',
      'Il confronto cognome = NULL non è mai vero, nemmeno quando il cognome manca: per cercare i NULL serve IS NULL.',
    ],
    tables: ['personaggi'],
  },
  {
    id: 'ex-014',
    chapter: 'una-tabella',
    difficulty: 'medio',
    keywords: ['SELECT', 'FROM', 'WHERE', 'IS NOT NULL'],
    title: 'Anno di nascita noto',
    prompt: 'Mostra il nome e l’anno di nascita dei personaggi di cui la serie dice l’anno di nascita.',
    expectedQuery: `
      SELECT nome, anno_nascita
      FROM personaggi
      WHERE anno_nascita IS NOT NULL`,
    hints: [
      'Quando la serie non dice l’anno di nascita, la colonna anno_nascita contiene NULL.',
      'Per tenere le righe in cui un valore c’è si scrive IS NOT NULL.',
    ],
    tables: ['personaggi'],
  },
  {
    id: 'ex-015',
    chapter: 'una-tabella',
    difficulty: 'medio',
    keywords: ['SELECT', 'FROM', 'WHERE', 'BETWEEN'],
    title: 'Fra il 2019 e il 2022',
    prompt: 'Mostra il titolo e la data di uscita degli episodi usciti dal 2019 al 2022, estremi compresi.',
    expectedQuery: `
      SELECT titolo, data_uscita
      FROM episodi
      WHERE data_uscita BETWEEN '2019-01-01' AND '2022-12-31'`,
    hints: [
      'Per un intervallo, estremi compresi, esiste l’operatore BETWEEN … AND ….',
      'Le date nel formato anno-mese-giorno si confrontano come testo e restano in ordine di tempo: gli estremi sono il primo giorno del 2019 e l’ultimo del 2022.',
    ],
    tables: ['episodi'],
  },
  {
    id: 'ex-016',
    chapter: 'una-tabella',
    difficulty: 'medio',
    keywords: ['SELECT', 'FROM', 'WHERE', 'IN'],
    title: 'Militari, laboratorio e altri',
    prompt: 'Mostra il nome e il gruppo dei personaggi dei gruppi «militari», «laboratorio» e «altri».',
    expectedQuery: `
      SELECT nome, gruppo
      FROM personaggi
      WHERE gruppo IN ('militari', 'laboratorio', 'altri')`,
    hints: [
      'Potresti unire tre condizioni con OR, ma c’è un operatore più corto per «uno di questi valori».',
      'IN seguito da un elenco fra parentesi, con i valori separati da virgole, vale per ogni valore dell’elenco.',
    ],
    tables: ['personaggi'],
  },
  {
    id: 'ex-017',
    chapter: 'una-tabella',
    difficulty: 'medio',
    keywords: ['SELECT', 'FROM', 'WHERE', 'LIKE'],
    title: 'Il Mind Flayer nel titolo',
    prompt: 'Mostra il titolo degli episodi il cui titolo italiano contiene le parole «Mind Flayer».',
    expectedQuery: `
      SELECT titolo
      FROM episodi
      WHERE titolo LIKE '%Mind Flayer%'`,
    hints: [
      'Le parole possono stare in qualunque punto del titolo: serve LIKE.',
      'Il simbolo % va messo sia prima sia dopo le parole cercate.',
    ],
    tables: ['episodi'],
  },
  {
    id: 'ex-018',
    chapter: 'una-tabella',
    difficulty: 'medio',
    keywords: ['SELECT', 'FROM', 'WHERE', 'NOT LIKE'],
    title: 'Senza i Duffer',
    prompt:
      'Mostra il titolo e la regia degli episodi alla cui regia non hanno partecipato i Duffer Brothers, né da soli né insieme ad altri.',
    expectedQuery: `
      SELECT titolo, regia
      FROM episodi
      WHERE regia NOT LIKE '%Duffer%'`,
    hints: [
      'Un episodio diretto da più persone ha tutti i nomi nella stessa colonna regia: un uguale non basta.',
      'NOT LIKE tiene le righe che non corrispondono allo schema; lo schema deve trovare «Duffer» in qualunque punto del testo.',
    ],
    tables: ['episodi'],
  },
  {
    id: 'ex-019',
    chapter: 'una-tabella',
    difficulty: 'medio',
    keywords: ['SELECT', 'FROM', 'ORDER BY', 'DESC', 'LIMIT'],
    title: 'I tre episodi più lunghi',
    prompt: 'Mostra il titolo e la durata dei tre episodi più lunghi della serie, dal più lungo.',
    expectedQuery: `
      SELECT titolo, durata
      FROM episodi
      ORDER BY durata DESC
      LIMIT 3`,
    hints: [
      'Prima metti tutti gli episodi in ordine di durata, dal più lungo.',
      'LIMIT 3, scritto in fondo, tiene solo le prime tre righe dell’elenco ordinato.',
    ],
    tables: ['episodi'],
  },
  {
    id: 'ex-020',
    chapter: 'una-tabella',
    difficulty: 'medio',
    keywords: ['SELECT', 'AS', 'FROM', 'WHERE'],
    title: 'Durate in secondi',
    prompt:
      'Per gli episodi della quarta stagione, che nella tabella stagioni ha id 4, mostra il titolo e la durata espressa in secondi.',
    expectedQuery: `
      SELECT titolo, durata * 60 AS secondi
      FROM episodi
      WHERE stagione_id = 4`,
    hints: [
      'Dopo SELECT puoi scrivere un calcolo sulle colonne, non solo il nome di una colonna.',
      'La durata è in minuti e un minuto ha 60 secondi; con AS dai un nome alla colonna calcolata.',
    ],
    tables: ['episodi'],
  },
  {
    id: 'ex-021',
    chapter: 'una-tabella',
    difficulty: 'medio',
    keywords: ['SELECT', 'AS', 'FROM', 'WHERE', 'AND', 'IS NOT NULL'],
    title: 'Nome e cognome insieme',
    prompt:
      'Mostra in una sola colonna il nome e il cognome, separati da uno spazio, dei personaggi del gruppo «liceali» di cui si conosce il cognome.',
    expectedQuery: `
      SELECT nome || ' ' || cognome AS nome_completo
      FROM personaggi
      WHERE gruppo = 'liceali' AND cognome IS NOT NULL`,
    hints: [
      'In SQLite l’operatore || unisce due testi in uno solo.',
      'Fra nome e cognome va unito anche il testo \' \', che contiene solo lo spazio; i liceali senza cognome si escludono con una seconda condizione.',
    ],
    tables: ['personaggi'],
  },
  {
    id: 'ex-022',
    chapter: 'una-tabella',
    difficulty: 'medio',
    keywords: ['SELECT', 'FROM', 'WHERE', 'STRFTIME'],
    title: 'Usciti nel 2025',
    prompt: 'Mostra il titolo e la data di uscita degli episodi usciti nel 2025.',
    expectedQuery: `
      SELECT titolo, data_uscita
      FROM episodi
      WHERE strftime('%Y', data_uscita) = '2025'`,
    hints: [
      'La funzione strftime estrae una parte di una data: con \'%Y\' restituisce l’anno.',
      'strftime restituisce un testo, quindi l’anno va confrontato con \'2025\' fra apici.',
    ],
    tables: ['episodi'],
  },
  {
    id: 'ex-023',
    chapter: 'una-tabella',
    difficulty: 'difficile',
    keywords: ['SELECT', 'FROM', 'WHERE', 'AND', 'IS NULL'],
    title: 'Senza cognome né poteri',
    prompt:
      'Mostra il nome e il gruppo dei personaggi senza cognome noto che non mostrano poteri e che non appartengono al gruppo «creature».',
    expectedQuery: `
      SELECT nome, gruppo
      FROM personaggi
      WHERE cognome IS NULL AND poteri = 0 AND gruppo <> 'creature'`,
    hints: [
      'Le condizioni sono tre e devono valere tutte insieme.',
      'Per «diverso da» si scrive <>; il cognome mancante si cerca con IS NULL, non con un confronto.',
    ],
    tables: ['personaggi'],
  },
  {
    id: 'ex-024',
    chapter: 'una-tabella',
    difficulty: 'difficile',
    keywords: ['SELECT', 'LENGTH', 'AS', 'FROM', 'ORDER BY', 'DESC', 'LIMIT'],
    title: 'Il titolo più lungo',
    prompt: 'Mostra il titolo italiano più lungo della serie e il suo numero di caratteri.',
    expectedQuery: `
      SELECT titolo, length(titolo) AS caratteri
      FROM episodi
      ORDER BY caratteri DESC
      LIMIT 1`,
    hints: [
      'La funzione length restituisce il numero di caratteri di un testo.',
      'Ordina gli episodi per lunghezza del titolo, dalla più grande, e tieni solo la prima riga.',
    ],
    tables: ['episodi'],
  },
  {
    id: 'ex-025',
    chapter: 'una-tabella',
    difficulty: 'difficile',
    keywords: ['SELECT', 'FROM', 'WHERE', 'OR', 'AND', 'ORDER BY', 'DESC'],
    title: 'Lunghi nelle ultime stagioni',
    prompt:
      'Mostra il titolo e la durata degli episodi della quarta o della quinta stagione, che nella tabella stagioni hanno id 4 e 5, che durano più di 80 minuti. Ordinali dal più lungo; a parità di durata, in ordine alfabetico di titolo.',
    expectedQuery: `
      SELECT titolo, durata
      FROM episodi
      WHERE (stagione_id = 4 OR stagione_id = 5) AND durata > 80
      ORDER BY durata DESC, titolo`,
    hints: [
      'Servono OR fra le due stagioni e AND con la condizione sulla durata.',
      'AND viene valutato prima di OR: senza parentesi attorno alla condizione sulle stagioni, la durata si controlla solo per la quinta.',
    ],
    tables: ['episodi'],
  },
  {
    id: 'ex-026',
    chapter: 'una-tabella',
    difficulty: 'difficile',
    keywords: ['SELECT', 'FROM', 'WHERE', 'STRFTIME', 'BETWEEN'],
    title: 'Uscite d’estate',
    prompt: 'Mostra il titolo e la data di uscita degli episodi usciti nei mesi di giugno, luglio o agosto, di qualunque anno.',
    expectedQuery: `
      SELECT titolo, data_uscita
      FROM episodi
      WHERE strftime('%m', data_uscita) BETWEEN '06' AND '08'`,
    hints: [
      'Con strftime e \'%m\' estrai il mese di una data, come testo di due cifre.',
      'I mesi da giugno ad agosto sono quelli da \'06\' a \'08\', estremi compresi.',
    ],
    tables: ['episodi'],
  },
];

export default exercises;
