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
      'Con l’uguale il testo deve coincidere in tutto, maiuscole comprese: un episodio diretto da due registi resta fuori.',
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

  // Join
  {
    id: 'ex-027',
    chapter: 'join',
    difficulty: 'facile',
    keywords: ['SELECT', 'FROM', 'JOIN', 'WHERE'],
    title: 'Il debutto delle creature',
    prompt:
      'Mostra il nome dei personaggi del gruppo «creature» insieme al titolo dell’episodio in cui compaiono per la prima volta.',
    expectedQuery: `
      SELECT personaggi.nome, episodi.titolo
      FROM personaggi
      JOIN episodi ON personaggi.episodio_id = episodi.id
      WHERE personaggi.gruppo = 'creature'`,
    hints: [
      'Il titolo è nella tabella episodi; la tabella personaggi contiene solo l’identificativo dell’episodio del debutto, in episodio_id.',
      'Unisci le due tabelle con JOIN … ON personaggi.episodio_id = episodi.id, poi filtra il gruppo con WHERE.',
    ],
    tables: ['personaggi', 'episodi'],
  },
  {
    id: 'ex-028',
    chapter: 'join',
    difficulty: 'facile',
    keywords: ['SELECT', 'FROM', 'JOIN', 'WHERE'],
    title: 'La terza stagione',
    prompt: 'Mostra il titolo degli episodi della stagione numero 3, ciascuno con l’anno in cui è ambientata la storia.',
    expectedQuery: `
      SELECT episodi.titolo, stagioni.anno_storia
      FROM episodi
      JOIN stagioni ON episodi.stagione_id = stagioni.id
      WHERE stagioni.numero = 3`,
    hints: [
      'Il numero della stagione e l’anno della storia sono nella tabella stagioni, collegata agli episodi da episodi.stagione_id.',
      'Dopo il JOIN la condizione va sulla colonna numero della tabella stagioni: scrivi stagioni.numero, perché anche episodi ha una colonna numero.',
    ],
    tables: ['episodi', 'stagioni'],
  },
  {
    id: 'ex-029',
    chapter: 'join',
    difficulty: 'facile',
    keywords: ['SELECT', 'FROM', 'JOIN', 'WHERE'],
    title: 'Tutti nel primo episodio',
    prompt:
      'Mostra il nome e il cognome dei personaggi che debuttano nell’episodio «Capitolo primo: La scomparsa di Will Byers».',
    expectedQuery: `
      SELECT personaggi.nome, personaggi.cognome
      FROM personaggi
      JOIN episodi ON personaggi.episodio_id = episodi.id
      WHERE episodi.titolo = 'Capitolo primo: La scomparsa di Will Byers'`,
    hints: [
      'Il titolo dell’episodio non è nella tabella personaggi: unisci la tabella episodi.',
      'Il filtro va sulla colonna titolo di episodi, con il titolo scritto per intero fra apici.',
    ],
    tables: ['personaggi', 'episodi'],
  },
  {
    id: 'ex-030',
    chapter: 'join',
    difficulty: 'facile',
    keywords: ['SELECT', 'FROM', 'JOIN', 'WHERE'],
    title: 'Episodi d’estate',
    prompt: 'Mostra il titolo degli episodi delle stagioni la cui storia si svolge in estate.',
    expectedQuery: `
      SELECT episodi.titolo
      FROM episodi
      JOIN stagioni ON episodi.stagione_id = stagioni.id
      WHERE stagioni.periodo = 'estate'`,
    hints: [
      'Il periodo dell’anno è una colonna della tabella stagioni, non di episodi.',
      'Collega episodi.stagione_id a stagioni.id e filtra con stagioni.periodo.',
    ],
    tables: ['episodi', 'stagioni'],
  },
  {
    id: 'ex-031',
    chapter: 'join',
    difficulty: 'facile',
    keywords: ['SELECT', 'FROM', 'JOIN', 'WHERE'],
    title: 'Le prime volte di Shawn Levy',
    prompt: 'Mostra il nome dei personaggi che debuttano in un episodio diretto da Shawn Levy da solo, cioè con regia «Shawn Levy».',
    expectedQuery: `
      SELECT personaggi.nome
      FROM personaggi
      JOIN episodi ON personaggi.episodio_id = episodi.id
      WHERE episodi.regia = 'Shawn Levy'`,
    hints: [
      'La regia è un’informazione dell’episodio, quindi serve unire personaggi ed episodi.',
      'Dopo il JOIN filtra con episodi.regia = \'Shawn Levy\'.',
    ],
    tables: ['personaggi', 'episodi'],
  },
  {
    id: 'ex-032',
    chapter: 'join',
    difficulty: 'facile',
    keywords: ['SELECT', 'FROM', 'JOIN', 'WHERE'],
    title: 'Quando arriva Max',
    prompt: 'Mostra il titolo e la data di uscita dell’episodio in cui debutta il personaggio di nome Max.',
    expectedQuery: `
      SELECT episodi.titolo, episodi.data_uscita
      FROM personaggi
      JOIN episodi ON personaggi.episodio_id = episodi.id
      WHERE personaggi.nome = 'Max'`,
    hints: [
      'Parti dalla tabella personaggi, dove trovi Max, e uniscila agli episodi.',
      'Le colonne da mostrare sono di episodi, la condizione è su personaggi.nome.',
    ],
    tables: ['personaggi', 'episodi'],
  },
  {
    id: 'ex-033',
    chapter: 'join',
    difficulty: 'facile',
    keywords: ['SELECT', 'FROM', 'JOIN', 'WHERE'],
    title: 'Diretti da Frank Darabont',
    prompt: 'Mostra il titolo degli episodi diretti da Frank Darabont, ciascuno con il numero della sua stagione.',
    expectedQuery: `
      SELECT episodi.titolo, stagioni.numero
      FROM episodi
      JOIN stagioni ON episodi.stagione_id = stagioni.id
      WHERE episodi.regia = 'Frank Darabont'`,
    hints: [
      'Il numero della stagione è nella tabella stagioni: la colonna stagione_id di episodi ne contiene solo l’identificativo.',
      'Le due tabelle hanno entrambe una colonna numero: scrivi stagioni.numero per prendere quella giusta.',
    ],
    tables: ['episodi', 'stagioni'],
  },
  {
    id: 'ex-034',
    chapter: 'join',
    difficulty: 'medio',
    keywords: ['SELECT', 'FROM', 'JOIN', 'WHERE'],
    title: 'Volti nuovi della seconda stagione',
    prompt: 'Mostra il nome e il gruppo dei personaggi che debuttano in un episodio della stagione numero 2.',
    expectedQuery: `
      SELECT personaggi.nome, personaggi.gruppo
      FROM personaggi
      JOIN episodi ON personaggi.episodio_id = episodi.id
      JOIN stagioni ON episodi.stagione_id = stagioni.id
      WHERE stagioni.numero = 2`,
    hints: [
      'Dal personaggio arrivi all’episodio, e dall’episodio alla stagione: servono due JOIN di seguito.',
      'Il secondo JOIN collega episodi.stagione_id a stagioni.id; la condizione va su stagioni.numero.',
    ],
    tables: ['personaggi', 'episodi', 'stagioni'],
  },
  {
    id: 'ex-035',
    chapter: 'join',
    difficulty: 'medio',
    keywords: ['SELECT', 'FROM', 'LEFT JOIN', 'WHERE', 'IS NULL'],
    title: 'Nessun volto nuovo',
    prompt: 'Mostra il titolo degli episodi in cui non debutta nessun personaggio.',
    expectedQuery: `
      SELECT episodi.titolo
      FROM episodi
      LEFT JOIN personaggi ON personaggi.episodio_id = episodi.id
      WHERE personaggi.id IS NULL`,
    hints: [
      'Un JOIN normale scarta gli episodi senza personaggi collegati, proprio quelli che cerchi; LEFT JOIN li tiene, con NULL nelle colonne di personaggi.',
      'Parti da episodi, aggiungi personaggi con LEFT JOIN e tieni le righe in cui personaggi.id è NULL.',
    ],
    tables: ['episodi', 'personaggi'],
  },
  {
    id: 'ex-036',
    chapter: 'join',
    difficulty: 'medio',
    keywords: ['SELECT', 'FROM', 'JOIN', 'WHERE'],
    title: 'Arrivati d’estate',
    prompt: 'Mostra il nome e il gruppo dei personaggi che debuttano in una stagione la cui storia si svolge in estate.',
    expectedQuery: `
      SELECT personaggi.nome, personaggi.gruppo
      FROM personaggi
      JOIN episodi ON personaggi.episodio_id = episodi.id
      JOIN stagioni ON episodi.stagione_id = stagioni.id
      WHERE stagioni.periodo = 'estate'`,
    hints: [
      'Il periodo è nella tabella stagioni, a due passi dai personaggi: passa per gli episodi.',
      'Due JOIN, il primo su personaggi.episodio_id e il secondo su episodi.stagione_id, poi WHERE stagioni.periodo = \'estate\'.',
    ],
    tables: ['personaggi', 'episodi', 'stagioni'],
  },
  {
    id: 'ex-037',
    chapter: 'join',
    difficulty: 'medio',
    keywords: ['SELECT', 'FROM', 'JOIN', 'WHERE', 'ORDER BY'],
    title: 'I poteri in ordine di arrivo',
    prompt:
      'Mostra il nome dei personaggi che mostrano dei poteri e la data di uscita dell’episodio del loro debutto, dalla data più vecchia. A parità di data, in ordine alfabetico di nome.',
    expectedQuery: `
      SELECT personaggi.nome, episodi.data_uscita
      FROM personaggi
      JOIN episodi ON personaggi.episodio_id = episodi.id
      WHERE personaggi.poteri = 1
      ORDER BY episodi.data_uscita, personaggi.nome`,
    hints: [
      'La data di uscita è nella tabella episodi: unisci personaggi ed episodi e filtra con la colonna poteri.',
      'Le date nel formato anno-mese-giorno si ordinano bene anche come testo: ORDER BY episodi.data_uscita, poi il nome.',
    ],
    tables: ['personaggi', 'episodi'],
  },
  {
    id: 'ex-038',
    chapter: 'join',
    difficulty: 'medio',
    keywords: ['SELECT', 'FROM', 'JOIN', 'WHERE', 'ORDER BY'],
    title: 'Chi apre le stagioni',
    prompt:
      'Mostra il numero della stagione e il nome dei personaggi che debuttano nel primo episodio di una stagione, in ordine di stagione. A parità di stagione, in ordine alfabetico di nome.',
    expectedQuery: `
      SELECT stagioni.numero, personaggi.nome
      FROM personaggi
      JOIN episodi ON personaggi.episodio_id = episodi.id
      JOIN stagioni ON episodi.stagione_id = stagioni.id
      WHERE episodi.numero = 1
      ORDER BY stagioni.numero, personaggi.nome`,
    hints: [
      'Il primo episodio di una stagione è quello con numero 1 nella tabella episodi; il numero della stagione è nella tabella stagioni.',
      'Servono due JOIN. Le colonne numero sono due, una in episodi e una in stagioni: scrivi sempre il nome della tabella davanti.',
    ],
    tables: ['personaggi', 'episodi', 'stagioni'],
  },
  {
    id: 'ex-039',
    chapter: 'join',
    difficulty: 'medio',
    keywords: ['SELECT', 'FROM', 'JOIN', 'WHERE', 'STRFTIME'],
    title: 'Debutti del 2022',
    prompt: 'Mostra il nome e il cognome dei personaggi che debuttano in un episodio uscito nel 2022.',
    expectedQuery: `
      SELECT personaggi.nome, personaggi.cognome
      FROM personaggi
      JOIN episodi ON personaggi.episodio_id = episodi.id
      WHERE strftime('%Y', episodi.data_uscita) = '2022'`,
    hints: [
      'L’anno di uscita si ricava dalla colonna data_uscita della tabella episodi.',
      'Dopo il JOIN, strftime(\'%Y\', episodi.data_uscita) restituisce l’anno come testo da confrontare con \'2022\'.',
    ],
    tables: ['personaggi', 'episodi'],
  },
  {
    id: 'ex-040',
    chapter: 'join',
    difficulty: 'medio',
    keywords: ['SELECT', 'DISTINCT', 'FROM', 'JOIN', 'ORDER BY'],
    title: 'Registi di debutti',
    prompt:
      'Mostra, senza ripetizioni e in ordine alfabetico, la regia degli episodi in cui debutta almeno un personaggio.',
    expectedQuery: `
      SELECT DISTINCT episodi.regia
      FROM episodi
      JOIN personaggi ON personaggi.episodio_id = episodi.id
      ORDER BY episodi.regia`,
    hints: [
      'Un JOIN fra episodi e personaggi tiene solo gli episodi che hanno almeno un personaggio collegato.',
      'Un episodio con più debutti compare più volte nel JOIN: DISTINCT toglie le ripetizioni.',
    ],
    tables: ['episodi', 'personaggi'],
  },
  {
    id: 'ex-041',
    chapter: 'join',
    difficulty: 'medio',
    keywords: ['SELECT', 'FROM', 'JOIN', 'WHERE', 'ORDER BY', 'DESC'],
    title: 'Debutti in episodi lunghi',
    prompt:
      'Mostra il nome dei personaggi che debuttano in un episodio di più di 70 minuti, con la durata di quell’episodio, dalla durata più lunga. A parità di durata, in ordine alfabetico di nome.',
    expectedQuery: `
      SELECT personaggi.nome, episodi.durata
      FROM personaggi
      JOIN episodi ON personaggi.episodio_id = episodi.id
      WHERE episodi.durata > 70
      ORDER BY episodi.durata DESC, personaggi.nome`,
    hints: [
      'La durata è nella tabella episodi: unisci personaggi ed episodi.',
      'La condizione è episodi.durata > 70; l’ordine è sulla durata decrescente e poi sul nome.',
    ],
    tables: ['personaggi', 'episodi'],
  },
  {
    id: 'ex-042',
    chapter: 'join',
    difficulty: 'difficile',
    keywords: ['SELECT', 'FROM', 'JOIN', 'LEFT JOIN', 'WHERE', 'IS NULL', 'AND', 'ORDER BY'],
    title: 'Autunni senza volti nuovi',
    prompt:
      'Mostra il numero della stagione, il numero dell’episodio e il titolo degli episodi senza debutti delle stagioni la cui storia si svolge in autunno, in ordine di stagione e poi di episodio.',
    expectedQuery: `
      SELECT stagioni.numero, episodi.numero, episodi.titolo
      FROM episodi
      JOIN stagioni ON episodi.stagione_id = stagioni.id
      LEFT JOIN personaggi ON personaggi.episodio_id = episodi.id
      WHERE stagioni.periodo = 'autunno' AND personaggi.id IS NULL
      ORDER BY stagioni.numero, episodi.numero`,
    hints: [
      'Gli episodi senza debutti si trovano con un LEFT JOIN verso personaggi, tenendo le righe con personaggi.id NULL; per il periodo serve anche la tabella stagioni.',
      'Il JOIN con stagioni può restare normale, perché ogni episodio ha la sua stagione; solo quello con personaggi deve essere LEFT JOIN.',
    ],
    tables: ['episodi', 'stagioni', 'personaggi'],
  },
  {
    id: 'ex-043',
    chapter: 'join',
    difficulty: 'difficile',
    keywords: ['SELECT', 'FROM', 'JOIN', 'LEFT JOIN', 'WHERE', 'ORDER BY'],
    title: 'La prima stagione, episodio per episodio',
    prompt:
      'Per ogni episodio della stagione numero 1, mostra il numero dell’episodio e il nome dei personaggi che debuttano in quell’episodio. Gli episodi senza debutti devono comparire lo stesso, con il nome vuoto. Ordina per numero dell’episodio e, a parità, per nome.',
    expectedQuery: `
      SELECT episodi.numero, personaggi.nome
      FROM episodi
      JOIN stagioni ON episodi.stagione_id = stagioni.id
      LEFT JOIN personaggi ON personaggi.episodio_id = episodi.id
      WHERE stagioni.numero = 1
      ORDER BY episodi.numero, personaggi.nome`,
    hints: [
      'Per non perdere gli episodi senza personaggi collegati serve LEFT JOIN verso personaggi, partendo da episodi; la stagione si trova con un JOIN normale.',
      'La condizione su stagioni.numero non tocca le colonne di personaggi, quindi in WHERE non toglie le righe con il nome vuoto.',
    ],
    tables: ['episodi', 'stagioni', 'personaggi'],
  },
  {
    id: 'ex-044',
    chapter: 'join',
    difficulty: 'difficile',
    keywords: ['SELECT', 'FROM', 'JOIN', 'WHERE', 'AND', 'NOT LIKE'],
    title: 'Prima del 1985, senza i Duffer',
    prompt:
      'Mostra il nome dei personaggi che debuttano in una stagione ambientata prima del 1985, in un episodio alla cui regia non hanno partecipato i Duffer Brothers. Mostra anche la regia di quell’episodio.',
    expectedQuery: `
      SELECT personaggi.nome, episodi.regia
      FROM personaggi
      JOIN episodi ON personaggi.episodio_id = episodi.id
      JOIN stagioni ON episodi.stagione_id = stagioni.id
      WHERE stagioni.anno_storia < 1985 AND episodi.regia NOT LIKE '%Duffer%'`,
    hints: [
      'L’anno della storia è nella tabella stagioni, la regia in episodi: servono due JOIN a partire da personaggi.',
      'Le due condizioni vanno unite con AND; per escludere i Duffer anche quando dirigono insieme ad altri, usa NOT LIKE con % ai due lati.',
    ],
    tables: ['personaggi', 'episodi', 'stagioni'],
  },

  // Aggregazioni
  {
    id: 'ex-045',
    chapter: 'aggregazioni',
    difficulty: 'facile',
    keywords: ['SELECT', 'COUNT', 'FROM'],
    title: 'Quanti episodi',
    prompt: 'Mostra quanti episodi ha la serie in tutto.',
    expectedQuery: `
      SELECT COUNT(*)
      FROM episodi`,
    hints: [
      'Non ti servono le righe, ma quante sono: è il lavoro di una funzione di aggregazione.',
      'COUNT(*) conta le righe della tabella indicata in FROM.',
    ],
    tables: ['episodi'],
  },
  {
    id: 'ex-046',
    chapter: 'aggregazioni',
    difficulty: 'facile',
    keywords: ['SELECT', 'SUM', 'FROM'],
    title: 'Tutta la serie di fila',
    prompt: 'Mostra quanti minuti servono per guardare tutti gli episodi della serie, uno dopo l’altro.',
    expectedQuery: `
      SELECT SUM(durata)
      FROM episodi`,
    hints: [
      'Bisogna sommare le durate di tutti gli episodi.',
      'La funzione SUM somma i valori di una colonna su tutte le righe.',
    ],
    tables: ['episodi'],
  },
  {
    id: 'ex-047',
    chapter: 'aggregazioni',
    difficulty: 'facile',
    keywords: ['SELECT', 'MAX', 'MIN', 'FROM'],
    title: 'Il più lungo e il più corto',
    prompt: 'Mostra in una sola riga la durata dell’episodio più lungo e quella dell’episodio più corto.',
    expectedQuery: `
      SELECT MAX(durata), MIN(durata)
      FROM episodi`,
    hints: [
      'Ti servono due valori calcolati sulla stessa colonna durata.',
      'MAX restituisce il valore più grande di una colonna, MIN il più piccolo: scrivili entrambi dopo SELECT.',
    ],
    tables: ['episodi'],
  },
  {
    id: 'ex-048',
    chapter: 'aggregazioni',
    difficulty: 'facile',
    keywords: ['SELECT', 'COUNT', 'FROM', 'GROUP BY'],
    title: 'Quanti per gruppo',
    prompt: 'Per ogni gruppo, mostra il nome del gruppo e quanti personaggi gli appartengono.',
    expectedQuery: `
      SELECT gruppo, COUNT(*)
      FROM personaggi
      GROUP BY gruppo`,
    hints: [
      'Il conteggio va fatto separatamente per ciascun gruppo: serve GROUP BY.',
      'Con GROUP BY gruppo, COUNT(*) conta le righe di ogni gruppo invece che di tutta la tabella.',
    ],
    tables: ['personaggi'],
  },
  {
    id: 'ex-049',
    chapter: 'aggregazioni',
    difficulty: 'facile',
    keywords: ['SELECT', 'AVG', 'FROM', 'WHERE'],
    title: 'La media della prima stagione',
    prompt: 'Mostra la durata media degli episodi della prima stagione, che nella tabella stagioni ha id 1.',
    expectedQuery: `
      SELECT AVG(durata)
      FROM episodi
      WHERE stagione_id = 1`,
    hints: [
      'La media di una colonna si calcola con la funzione AVG.',
      'Prima WHERE sceglie gli episodi della stagione, poi AVG fa la media solo su quelli.',
    ],
    tables: ['episodi'],
  },
  {
    id: 'ex-050',
    chapter: 'aggregazioni',
    difficulty: 'facile',
    keywords: ['SELECT', 'COUNT', 'FROM', 'WHERE'],
    title: 'Quanti con i poteri',
    prompt: 'Mostra quanti personaggi mostrano dei poteri nel corso della serie.',
    expectedQuery: `
      SELECT COUNT(*)
      FROM personaggi
      WHERE poteri = 1`,
    hints: [
      'Prima scegli i personaggi con i poteri, poi contali.',
      'COUNT(*) conta solo le righe che restano dopo il filtro di WHERE.',
    ],
    tables: ['personaggi'],
  },
  {
    id: 'ex-051',
    chapter: 'aggregazioni',
    difficulty: 'facile',
    keywords: ['SELECT', 'COUNT', 'FROM', 'GROUP BY'],
    title: 'Stagioni per periodo',
    prompt: 'Per ogni periodo dell’anno in cui è ambientata almeno una stagione, mostra il periodo e quante stagioni sono ambientate in quel periodo.',
    expectedQuery: `
      SELECT periodo, COUNT(*)
      FROM stagioni
      GROUP BY periodo`,
    hints: [
      'Le stagioni vanno divise secondo la colonna periodo, e contate in ciascuna parte.',
      'GROUP BY periodo forma un gruppo per ogni periodo presente; COUNT(*) conta le stagioni del gruppo.',
    ],
    tables: ['stagioni'],
  },
  {
    id: 'ex-052',
    chapter: 'aggregazioni',
    difficulty: 'medio',
    keywords: ['SELECT', 'COUNT', 'FROM'],
    title: 'Cognomi contati',
    prompt: 'Mostra in una sola riga quanti personaggi ci sono in tutto e di quanti si conosce il cognome.',
    expectedQuery: `
      SELECT COUNT(*), COUNT(cognome)
      FROM personaggi`,
    hints: [
      'Basta una sola funzione, usata in due modi diversi.',
      'COUNT(*) conta tutte le righe; COUNT con il nome di una colonna conta solo le righe in cui quella colonna non è NULL.',
    ],
    tables: ['personaggi'],
  },
  {
    id: 'ex-053',
    chapter: 'aggregazioni',
    difficulty: 'medio',
    keywords: ['SELECT', 'COUNT', 'DISTINCT', 'FROM'],
    title: 'Quante regie diverse',
    prompt:
      'Mostra quante regie diverse ci sono fra gli episodi: una regia che compare in più episodi conta una volta sola.',
    expectedQuery: `
      SELECT COUNT(DISTINCT regia)
      FROM episodi`,
    hints: [
      'COUNT(regia) conterebbe tutti gli episodi, anche quelli con la stessa regia.',
      'Dentro le parentesi di COUNT puoi scrivere DISTINCT prima della colonna: così ogni valore conta una volta.',
    ],
    tables: ['episodi'],
  },
  {
    id: 'ex-054',
    chapter: 'aggregazioni',
    difficulty: 'medio',
    keywords: ['SELECT', 'ROUND', 'AVG', 'FROM', 'JOIN', 'GROUP BY', 'ORDER BY'],
    title: 'Durata media per stagione',
    prompt:
      'Per ogni stagione, mostra il numero della stagione e la durata media dei suoi episodi arrotondata a un decimale, in ordine di numero della stagione.',
    expectedQuery: `
      SELECT stagioni.numero, ROUND(AVG(episodi.durata), 1)
      FROM episodi
      JOIN stagioni ON episodi.stagione_id = stagioni.id
      GROUP BY stagioni.numero
      ORDER BY stagioni.numero`,
    hints: [
      'Il numero della stagione è nella tabella stagioni: unisci episodi e stagioni, poi raggruppa per stagioni.numero.',
      'ROUND(valore, 1) arrotonda a un decimale: scrivilo attorno a AVG(episodi.durata).',
    ],
    tables: ['episodi', 'stagioni'],
  },
  {
    id: 'ex-055',
    chapter: 'aggregazioni',
    difficulty: 'medio',
    keywords: ['SELECT', 'COUNT', 'FROM', 'GROUP BY', 'HAVING', 'ORDER BY', 'DESC'],
    title: 'Le firme più frequenti',
    prompt:
      'Mostra la sceneggiatura e il numero di episodi per ogni sceneggiatura che compare in almeno tre episodi, dalla più frequente. A parità di numero, in ordine alfabetico di sceneggiatura.',
    expectedQuery: `
      SELECT sceneggiatura, COUNT(*)
      FROM episodi
      GROUP BY sceneggiatura
      HAVING COUNT(*) >= 3
      ORDER BY COUNT(*) DESC, sceneggiatura`,
    hints: [
      'Raggruppa gli episodi per sceneggiatura e contali; la condizione «almeno tre» riguarda il conteggio di un gruppo.',
      'WHERE filtra le righe prima di raggruppare e non può usare COUNT: le condizioni sui gruppi vanno in HAVING, dopo GROUP BY.',
    ],
    tables: ['episodi'],
  },
  {
    id: 'ex-056',
    chapter: 'aggregazioni',
    difficulty: 'medio',
    keywords: ['SELECT', 'COUNT', 'FROM', 'JOIN', 'GROUP BY', 'ORDER BY'],
    title: 'Debutti per stagione',
    prompt:
      'Per ogni stagione in cui debutta almeno un personaggio, mostra il numero della stagione e quanti personaggi debuttano in quella stagione, in ordine di numero della stagione.',
    expectedQuery: `
      SELECT stagioni.numero, COUNT(*)
      FROM personaggi
      JOIN episodi ON personaggi.episodio_id = episodi.id
      JOIN stagioni ON episodi.stagione_id = stagioni.id
      GROUP BY stagioni.numero
      ORDER BY stagioni.numero`,
    hints: [
      'Dal personaggio alla stagione servono due JOIN, passando per l’episodio del debutto.',
      'Raggruppa per stagioni.numero e conta le righe di ogni gruppo: ognuna è un personaggio.',
    ],
    tables: ['personaggi', 'episodi', 'stagioni'],
  },
  {
    id: 'ex-057',
    chapter: 'aggregazioni',
    difficulty: 'medio',
    keywords: ['SELECT', 'STRFTIME', 'AS', 'COUNT', 'FROM', 'GROUP BY', 'ORDER BY'],
    title: 'Episodi per anno di uscita',
    prompt: 'Per ogni anno in cui è uscito almeno un episodio, mostra l’anno e quanti episodi sono usciti, in ordine di anno.',
    expectedQuery: `
      SELECT strftime('%Y', data_uscita) AS anno, COUNT(*)
      FROM episodi
      GROUP BY anno
      ORDER BY anno`,
    hints: [
      'L’anno si estrae dalla data di uscita con strftime(\'%Y\', data_uscita).',
      'Dai un nome all’anno con AS e usa quel nome sia in GROUP BY sia in ORDER BY.',
    ],
    tables: ['episodi'],
  },
  {
    id: 'ex-058',
    chapter: 'aggregazioni',
    difficulty: 'medio',
    keywords: ['SELECT', 'COUNT', 'FROM', 'WHERE', 'GROUP BY'],
    title: 'Poteri per gruppo',
    prompt: 'Per ogni gruppo con almeno un personaggio che mostra dei poteri, mostra il gruppo e quanti personaggi con i poteri contiene.',
    expectedQuery: `
      SELECT gruppo, COUNT(*)
      FROM personaggi
      WHERE poteri = 1
      GROUP BY gruppo`,
    hints: [
      'Prima tieni solo i personaggi con i poteri, poi raggruppali.',
      'WHERE viene prima di GROUP BY: i gruppi si formano solo con le righe rimaste, quindi i gruppi senza personaggi con i poteri non compaiono nel risultato.',
    ],
    tables: ['personaggi'],
  },
  {
    id: 'ex-059',
    chapter: 'aggregazioni',
    difficulty: 'medio',
    keywords: ['SELECT', 'SUM', 'FROM', 'GROUP BY', 'ORDER BY', 'DESC'],
    title: 'Minuti per regia',
    prompt:
      'Per ogni regia, mostra la regia e il totale dei minuti degli episodi che ha diretto, dal totale più alto. A parità di totale, in ordine alfabetico di regia.',
    expectedQuery: `
      SELECT regia, SUM(durata)
      FROM episodi
      GROUP BY regia
      ORDER BY SUM(durata) DESC, regia`,
    hints: [
      'Raggruppa gli episodi per regia e somma la durata in ogni gruppo.',
      'In ORDER BY puoi scrivere anche una funzione di aggregazione, come SUM(durata), seguita da DESC.',
    ],
    tables: ['episodi'],
  },
  {
    id: 'ex-060',
    chapter: 'aggregazioni',
    difficulty: 'medio',
    keywords: ['SELECT', 'ROUND', 'SUM', 'FROM'],
    title: 'La serie in ore',
    prompt: 'Mostra la durata complessiva della serie espressa in ore, arrotondata a un decimale.',
    expectedQuery: `
      SELECT ROUND(SUM(durata) / 60.0, 1)
      FROM episodi`,
    hints: [
      'Somma le durate in minuti, poi dividi per 60 e arrotonda con ROUND(valore, 1).',
      'Fra due numeri interi la divisione di SQLite scarta i decimali: dividi per 60.0, non per 60.',
    ],
    tables: ['episodi'],
  },
  {
    id: 'ex-061',
    chapter: 'aggregazioni',
    difficulty: 'difficile',
    keywords: ['SELECT', 'COUNT', 'FROM', 'JOIN', 'GROUP BY', 'HAVING', 'ORDER BY', 'DESC'],
    title: 'Episodi affollati',
    prompt:
      'Mostra il titolo degli episodi in cui debuttano almeno cinque personaggi, con il numero dei debutti, dal numero più alto.',
    expectedQuery: `
      SELECT episodi.titolo, COUNT(*)
      FROM episodi
      JOIN personaggi ON personaggi.episodio_id = episodi.id
      GROUP BY episodi.id
      HAVING COUNT(*) >= 5
      ORDER BY COUNT(*) DESC`,
    hints: [
      'Unisci episodi e personaggi, poi raggruppa per episodio e conta i personaggi di ogni gruppo.',
      'Raggruppa per episodi.id, che identifica un episodio senza ambiguità; la soglia sui conteggi va in HAVING.',
    ],
    tables: ['episodi', 'personaggi'],
  },
  {
    id: 'ex-062',
    chapter: 'aggregazioni',
    difficulty: 'difficile',
    keywords: ['SELECT', 'COUNT', 'FROM', 'JOIN', 'LEFT JOIN', 'WHERE', 'GROUP BY', 'ORDER BY'],
    title: 'Debutti della terza stagione',
    prompt:
      'Per ogni episodio della stagione numero 3, mostra il numero dell’episodio e quanti personaggi debuttano in quell’episodio, con 0 per gli episodi senza debutti, in ordine di numero dell’episodio.',
    expectedQuery: `
      SELECT episodi.numero, COUNT(personaggi.id)
      FROM episodi
      JOIN stagioni ON episodi.stagione_id = stagioni.id
      LEFT JOIN personaggi ON personaggi.episodio_id = episodi.id
      WHERE stagioni.numero = 3
      GROUP BY episodi.id
      ORDER BY episodi.numero`,
    hints: [
      'Per tenere anche gli episodi senza debutti serve LEFT JOIN verso personaggi; la stagione si trova con un JOIN normale.',
      'COUNT(*) conterebbe 1 anche per un episodio senza debutti, perché la sua riga c’è: conta invece personaggi.id, che lì è NULL.',
    ],
    tables: ['episodi', 'stagioni', 'personaggi'],
  },
  {
    id: 'ex-063',
    chapter: 'aggregazioni',
    difficulty: 'difficile',
    keywords: ['SELECT', 'ROUND', 'AVG', 'FROM', 'JOIN', 'GROUP BY', 'HAVING', 'ORDER BY'],
    title: 'Stagioni da più di un’ora',
    prompt:
      'Mostra il numero delle stagioni i cui episodi durano in media più di 60 minuti, con la durata media arrotondata a un decimale, in ordine di numero della stagione.',
    expectedQuery: `
      SELECT stagioni.numero, ROUND(AVG(episodi.durata), 1)
      FROM episodi
      JOIN stagioni ON episodi.stagione_id = stagioni.id
      GROUP BY stagioni.numero
      HAVING AVG(episodi.durata) > 60
      ORDER BY stagioni.numero`,
    hints: [
      'Calcola la media per stagione come in un raggruppamento qualunque; la soglia sulla media riguarda il gruppo.',
      'In HAVING confronta la media vera, AVG(episodi.durata), non quella arrotondata: per una media vicina a 60 l’arrotondamento potrebbe cambiare l’esito.',
    ],
    tables: ['episodi', 'stagioni'],
  },
  {
    id: 'ex-064',
    chapter: 'aggregazioni',
    difficulty: 'difficile',
    keywords: ['SELECT', 'MIN', 'MAX', 'FROM', 'JOIN', 'GROUP BY', 'ORDER BY'],
    title: 'Primo e ultimo arrivo di ogni gruppo',
    prompt:
      'Per ogni gruppo, mostra il gruppo, la data di uscita del primo episodio in cui debutta un suo personaggio e quella dell’ultimo, in ordine alfabetico di gruppo.',
    expectedQuery: `
      SELECT personaggi.gruppo, MIN(episodi.data_uscita), MAX(episodi.data_uscita)
      FROM personaggi
      JOIN episodi ON personaggi.episodio_id = episodi.id
      GROUP BY personaggi.gruppo
      ORDER BY personaggi.gruppo`,
    hints: [
      'Unisci personaggi ed episodi e raggruppa per gruppo.',
      'MIN e MAX funzionano anche sulle date scritte come anno-mese-giorno: la più piccola è la più vecchia.',
    ],
    tables: ['personaggi', 'episodi'],
  },

  // Sottoquery
  {
    id: 'ex-065',
    chapter: 'sottoquery-viste',
    difficulty: 'facile',
    keywords: ['SELECT', 'FROM', 'WHERE', 'AVG'],
    title: 'Sopra la media',
    prompt: 'Mostra il titolo e la durata degli episodi che durano più della durata media di tutti gli episodi.',
    expectedQuery: `
      SELECT titolo, durata
      FROM episodi
      WHERE durata > (SELECT AVG(durata) FROM episodi)`,
    hints: [
      'La media non è un numero da scrivere a mano: va calcolata da una seconda query.',
      'Una sottoquery fra parentesi, (SELECT AVG(durata) FROM episodi), si può usare in WHERE come un numero qualunque.',
    ],
    tables: ['episodi'],
  },
  {
    id: 'ex-066',
    chapter: 'sottoquery-viste',
    difficulty: 'facile',
    keywords: ['SELECT', 'FROM', 'WHERE', 'MAX'],
    title: 'Il record di durata',
    prompt: 'Mostra il titolo e la data di uscita dell’episodio più lungo della serie, senza usare ORDER BY.',
    expectedQuery: `
      SELECT titolo, data_uscita
      FROM episodi
      WHERE durata = (SELECT MAX(durata) FROM episodi)`,
    hints: [
      'Prima trova la durata più grande, poi l’episodio che ha proprio quella durata.',
      'La durata più grande si ottiene con (SELECT MAX(durata) FROM episodi), da confrontare con durata in WHERE.',
    ],
    tables: ['episodi'],
  },
  {
    id: 'ex-067',
    chapter: 'sottoquery-viste',
    difficulty: 'medio',
    keywords: ['SELECT', 'FROM', 'WHERE', 'IN'],
    title: 'Dove nascono i poteri',
    prompt: 'Mostra il titolo degli episodi in cui debutta almeno un personaggio che mostra dei poteri, senza usare JOIN.',
    expectedQuery: `
      SELECT titolo
      FROM episodi
      WHERE id IN (SELECT episodio_id FROM personaggi WHERE poteri = 1)`,
    hints: [
      'Una sottoquery sulla tabella personaggi può restituire l’elenco degli episodi del debutto dei personaggi con i poteri.',
      'Con id IN (SELECT episodio_id FROM personaggi WHERE …) tieni gli episodi il cui id compare in quell’elenco.',
    ],
    tables: ['episodi', 'personaggi'],
  },
  {
    id: 'ex-068',
    chapter: 'sottoquery-viste',
    difficulty: 'medio',
    keywords: ['SELECT', 'FROM', 'WHERE', 'NOT IN'],
    title: 'Lontano dai Duffer',
    prompt:
      'Mostra il nome e il gruppo dei personaggi che non debuttano in un episodio diretto dai soli Duffer Brothers, cioè con regia «Duffer Brothers».',
    expectedQuery: `
      SELECT nome, gruppo
      FROM personaggi
      WHERE episodio_id NOT IN (SELECT id FROM episodi WHERE regia = 'Duffer Brothers')`,
    hints: [
      'Una sottoquery può restituire gli id degli episodi diretti dai soli Duffer Brothers.',
      'NOT IN tiene le righe il cui valore non compare nell’elenco restituito dalla sottoquery.',
    ],
    tables: ['personaggi', 'episodi'],
  },
  {
    id: 'ex-069',
    chapter: 'sottoquery-viste',
    difficulty: 'medio',
    keywords: ['SELECT', 'FROM', 'WHERE', 'AND'],
    title: 'Arrivati insieme a Max',
    prompt: 'Mostra il nome dei personaggi che debuttano nello stesso episodio del personaggio di nome Max, esclusa Max.',
    expectedQuery: `
      SELECT nome
      FROM personaggi
      WHERE episodio_id = (SELECT episodio_id FROM personaggi WHERE nome = 'Max')
        AND nome <> 'Max'`,
    hints: [
      'La sottoquery trova l’episodio del debutto di Max; la query esterna cerca chi ha lo stesso episodio.',
      'Max stessa soddisfa la condizione: escludila con una seconda condizione sul nome.',
    ],
    tables: ['personaggi'],
  },
  {
    id: 'ex-070',
    chapter: 'sottoquery-viste',
    difficulty: 'medio',
    keywords: ['SELECT', 'FROM', 'WHERE'],
    title: 'Usciti lo stesso giorno',
    prompt:
      'Mostra il titolo degli episodi usciti lo stesso giorno dell’episodio «Capitolo nove: Il piano», compreso quello.',
    expectedQuery: `
      SELECT titolo
      FROM episodi
      WHERE data_uscita = (SELECT data_uscita FROM episodi WHERE titolo = 'Capitolo nove: Il piano')`,
    hints: [
      'Prima ti serve la data di uscita di quell’episodio, poi gli episodi con la stessa data.',
      'La sottoquery (SELECT data_uscita FROM episodi WHERE titolo = …) restituisce una sola data, da confrontare con l’uguale.',
    ],
    tables: ['episodi'],
  },
  {
    id: 'ex-071',
    chapter: 'sottoquery-viste',
    difficulty: 'difficile',
    keywords: ['SELECT', 'FROM', 'WHERE', 'IN', 'AVG'],
    title: 'Debutti in episodi lunghi',
    prompt:
      'Mostra il nome dei personaggi che debuttano in un episodio più lungo della durata media di tutti gli episodi.',
    expectedQuery: `
      SELECT nome
      FROM personaggi
      WHERE episodio_id IN (
        SELECT id
        FROM episodi
        WHERE durata > (SELECT AVG(durata) FROM episodi)
      )`,
    hints: [
      'Servono due sottoquery, una dentro l’altra: la più interna calcola la media, quella intermedia trova gli episodi più lunghi.',
      'La query esterna tiene i personaggi con episodio_id IN (SELECT id FROM episodi WHERE durata > (…)).',
    ],
    tables: ['personaggi', 'episodi'],
  },
  {
    id: 'ex-072',
    chapter: 'sottoquery-viste',
    difficulty: 'difficile',
    keywords: ['SELECT', 'FROM', 'JOIN', 'WHERE', 'AND', 'AVG'],
    title: 'I più lunghi dell’ultima stagione',
    prompt:
      'Mostra il titolo e la durata degli episodi della stagione numero 5 che durano più della media degli episodi della stessa stagione.',
    expectedQuery: `
      SELECT episodi.titolo, episodi.durata
      FROM episodi
      JOIN stagioni ON episodi.stagione_id = stagioni.id
      WHERE stagioni.numero = 5
        AND episodi.durata > (
          SELECT AVG(episodi.durata)
          FROM episodi
          JOIN stagioni ON episodi.stagione_id = stagioni.id
          WHERE stagioni.numero = 5
        )`,
    hints: [
      'La media da superare non è quella di tutta la serie: anche la sottoquery deve considerare solo la stagione numero 5.',
      'Sia la query esterna sia la sottoquery uniscono episodi e stagioni e filtrano con stagioni.numero = 5.',
    ],
    tables: ['episodi', 'stagioni'],
  },
];

export default exercises;
