import type { Exercise } from '../../src/themes/contract.ts';

// Esercizi del tema Pokémon, verificati su SQLite: ex-001–ex-080 dalla fase F26 del piano mondi-v1,
// ex-081–ex-146 (aggregazioni, sottoquery e viste) dalla fase F27.
// Il capitolo di ogni esercizio è la clausola più avanzata della query attesa:
// sottoquery, poi raggruppamenti e funzioni di aggregazione, poi join, poi una tabella.

const exercises: Exercise[] = [
  // Una tabella
  {
    id: 'ex-001',
    chapter: 'una-tabella',
    difficulty: 'facile',
    keywords: ['SELECT', 'FROM'],
    title: 'Nove regioni',
    prompt: 'Mostra la regione e i videogiochi di ogni generazione.',
    expectedQuery: `
      SELECT regione, videogiochi
      FROM generazioni`,
    hints: [
      'Tutti i dati richiesti sono nella tabella generazioni, che ha una riga per ogni generazione.',
      'Dopo SELECT scrivi i nomi delle due colonne, separati da una virgola. Non serve nessun filtro.',
    ],
    tables: ['generazioni'],
  },
  {
    id: 'ex-002',
    chapter: 'una-tabella',
    difficulty: 'facile',
    keywords: ['SELECT', 'FROM', 'WHERE'],
    title: 'In rosa',
    prompt: 'Mostra il nome delle specie di colore rosa.',
    expectedQuery: `
      SELECT nome
      FROM specie
      WHERE colore = 'rosa'`,
    hints: [
      'Ti servono solo alcune righe della tabella specie: la condizione si scrive in WHERE.',
      'Il colore è un testo, quindi il valore da confrontare va fra apici singoli.',
    ],
    tables: ['specie'],
  },
  {
    id: 'ex-003',
    chapter: 'una-tabella',
    difficulty: 'facile',
    keywords: ['SELECT', 'FROM', 'WHERE', 'ORDER BY'],
    title: 'Il Pokédex di Johto',
    prompt:
      'Mostra il numero del Pokédex e il nome delle specie introdotte nella generazione numero 2, in ordine di numero.',
    expectedQuery: `
      SELECT id, nome
      FROM specie
      WHERE generazione_id = 2
      ORDER BY id`,
    hints: [
      'Nella tabella specie il numero del Pokédex è la colonna id, mentre generazione_id contiene il numero della generazione.',
      'Prima filtra le righe con WHERE, poi chiedi l’ordine con ORDER BY sulla colonna id.',
    ],
    tables: ['specie'],
  },
  {
    id: 'ex-004',
    chapter: 'una-tabella',
    difficulty: 'facile',
    keywords: ['SELECT', 'FROM', 'WHERE'],
    title: 'Le leggendarie',
    prompt: 'Mostra il nome e i punti salute delle specie leggendarie.',
    expectedQuery: `
      SELECT nome, ps
      FROM specie
      WHERE leggendario = 1`,
    hints: [
      'La colonna leggendario indica se una specie è leggendaria; i punti salute sono nella colonna ps.',
      'La colonna leggendario vale 1 per le specie leggendarie e 0 per tutte le altre.',
    ],
    tables: ['specie'],
  },
  {
    id: 'ex-005',
    chapter: 'una-tabella',
    difficulty: 'facile',
    keywords: ['SELECT', 'FROM', 'WHERE', 'ORDER BY', 'DESC'],
    title: 'Pesi massimi',
    prompt:
      'Mostra il nome e il peso delle specie che pesano più di 200 chilogrammi, dalla più pesante alla più leggera. A parità di peso, in ordine alfabetico di nome.',
    expectedQuery: `
      SELECT nome, peso_kg
      FROM specie
      WHERE peso_kg > 200
      ORDER BY peso_kg DESC, nome`,
    hints: [
      'Il peso è nella colonna peso_kg, già in chilogrammi: confrontalo con un numero, senza apici.',
      'ORDER BY ordina dal valore più piccolo al più grande. Per invertire l’ordine aggiungi DESC dopo il nome della colonna, poi una virgola e il secondo criterio.',
    ],
    tables: ['specie'],
  },
  {
    id: 'ex-006',
    chapter: 'una-tabella',
    difficulty: 'facile',
    keywords: ['SELECT', 'DISTINCT', 'FROM'],
    title: 'La tavolozza del Pokédex',
    prompt: 'Mostra i colori presenti fra le specie, ciascuno una volta sola.',
    expectedQuery: `
      SELECT DISTINCT colore
      FROM specie`,
    hints: [
      'Se selezioni soltanto la colonna colore ottieni una riga per ogni specie, con molte ripetizioni.',
      'La parola chiave che elimina le righe ripetute dal risultato si scrive subito dopo SELECT.',
    ],
    tables: ['specie'],
  },
  {
    id: 'ex-007',
    chapter: 'una-tabella',
    difficulty: 'facile',
    keywords: ['SELECT', 'FROM', 'WHERE'],
    title: 'Le mosse con più PP',
    prompt: 'Nessuna mossa ha più di 40 PP. Mostra il nome e la categoria delle mosse che arrivano a 40.',
    expectedQuery: `
      SELECT nome, categoria
      FROM mosse
      WHERE pp = 40`,
    hints: [
      'I PP di ogni mossa sono nella colonna pp della tabella mosse.',
      'La colonna usata nel filtro può mancare fra quelle mostrate: in SELECT servono solo nome e categoria.',
    ],
    tables: ['mosse'],
  },
  {
    id: 'ex-008',
    chapter: 'una-tabella',
    difficulty: 'facile',
    keywords: ['SELECT', 'FROM', 'WHERE', 'IS NULL'],
    title: 'Specie senza sesso',
    prompt: 'Per le specie senza sesso la percentuale di femmine manca. Mostra il nome di queste specie.',
    expectedQuery: `
      SELECT nome
      FROM specie
      WHERE percentuale_femmine IS NULL`,
    hints: [
      'Un dato che manca è registrato come NULL, che è diverso da zero: con zero la specie ha solo maschi.',
      'Il confronto con = NULL non è mai vero. Per cercare i valori mancanti esiste l’operatore IS NULL.',
    ],
    tables: ['specie'],
  },
  {
    id: 'ex-009',
    chapter: 'una-tabella',
    difficulty: 'facile',
    keywords: ['SELECT', 'FROM', 'WHERE', 'ORDER BY', 'DESC'],
    title: 'I più veloci',
    prompt:
      'Mostra il nome e la velocità delle specie con velocità di almeno 120, dalla più veloce alla più lenta. A parità di velocità, in ordine alfabetico di nome.',
    expectedQuery: `
      SELECT nome, velocita
      FROM specie
      WHERE velocita >= 120
      ORDER BY velocita DESC, nome`,
    hints: [
      '«Almeno 120» comprende anche 120: scegli l’operatore di confronto di conseguenza.',
      'ORDER BY accetta più criteri separati da virgole. DESC vale solo per la colonna che lo precede.',
    ],
    tables: ['specie'],
  },
  {
    id: 'ex-010',
    chapter: 'una-tabella',
    difficulty: 'facile',
    keywords: ['SELECT', 'FROM', 'ORDER BY'],
    title: 'I tipi dalla A alla V',
    prompt: 'Mostra il nome di tutti i tipi in ordine alfabetico.',
    expectedQuery: `
      SELECT nome
      FROM tipi
      ORDER BY nome`,
    hints: [
      'I nomi sono nella tabella tipi. Senza una richiesta esplicita, l’ordine delle righe non è garantito.',
      'ORDER BY su una colonna di testo segue l’ordine alfabetico.',
    ],
    tables: ['tipi'],
  },
  {
    id: 'ex-011',
    chapter: 'una-tabella',
    difficulty: 'facile',
    keywords: ['SELECT', 'FROM', 'WHERE', 'LIKE'],
    title: 'I due Nidoran',
    prompt:
      'Due specie si chiamano Nidoran e si distinguono solo per il simbolo che segue il nome. Mostra il numero del Pokédex, il nome e il colore di entrambe.',
    expectedQuery: `
      SELECT id, nome, colore
      FROM specie
      WHERE nome LIKE 'Nidoran%'`,
    hints: [
      'Conosci solo l’inizio del nome: per cercare un testo di cui conosci una parte si usa LIKE.',
      'In un modello di LIKE il simbolo % sta per una sequenza qualunque di caratteri.',
    ],
    tables: ['specie'],
  },
  {
    id: 'ex-012',
    chapter: 'una-tabella',
    difficulty: 'facile',
    keywords: ['SELECT', 'FROM', 'WHERE', 'ORDER BY'],
    title: 'Trenta centimetri al massimo',
    prompt:
      'Mostra il nome e l’altezza in metri delle specie alte al massimo 0,3 metri, dalla più bassa alla più alta. A parità di altezza, in ordine alfabetico di nome.',
    expectedQuery: `
      SELECT nome, altezza_m
      FROM specie
      WHERE altezza_m <= 0.3
      ORDER BY altezza_m, nome`,
    hints: [
      'In SQL i decimali si scrivono con il punto: 0.3, non 0,3.',
      'Servono due criteri di ordinamento: prima l’altezza, poi il nome.',
    ],
    tables: ['specie'],
  },
  {
    id: 'ex-013',
    chapter: 'una-tabella',
    difficulty: 'facile',
    keywords: ['SELECT', 'FROM', 'WHERE', 'AND'],
    title: 'Mosse speciali da 100 in su',
    prompt: 'Mostra il nome e la potenza delle mosse di categoria «speciale» con potenza di almeno 100.',
    expectedQuery: `
      SELECT nome, potenza
      FROM mosse
      WHERE categoria = 'speciale'
        AND potenza >= 100`,
    hints: [
      'Le condizioni sono due, su due colonne diverse della tabella mosse, e devono essere vere insieme.',
      'Collega le due condizioni con AND. La categoria è un testo, la potenza un numero.',
    ],
    tables: ['mosse'],
  },
  {
    id: 'ex-014',
    chapter: 'una-tabella',
    difficulty: 'facile',
    keywords: ['SELECT', 'FROM', 'WHERE'],
    title: 'La scheda di Pikachu',
    prompt:
      'Di Pikachu mostra i sei valori usati nei combattimenti: punti salute, attacco, difesa, attacco speciale, difesa speciale e velocità.',
    expectedQuery: `
      SELECT ps, attacco, difesa, attacco_speciale, difesa_speciale, velocita
      FROM specie
      WHERE nome = 'Pikachu'`,
    hints: [
      'I sei valori sono sei colonne della tabella specie: scrivile tutte dopo SELECT, senza aggiungerne altre.',
      'Per ottenere una sola specie confronta la colonna nome con il testo che cerchi, fra apici singoli.',
    ],
    tables: ['specie'],
  },
  {
    id: 'ex-015',
    chapter: 'una-tabella',
    difficulty: 'facile',
    keywords: ['SELECT', 'FROM', 'WHERE'],
    title: 'Al livello 36',
    prompt: 'Mostra il numero del Pokédex e il nome delle specie che si ottengono con un’evoluzione al livello 36.',
    expectedQuery: `
      SELECT id, nome
      FROM specie
      WHERE livello_evoluzione = 36`,
    hints: [
      'Il livello è registrato nella riga della specie che nasce dall’evoluzione: 36 è nella riga di Charizard, non in quella di Charmeleon.',
      'Filtra sulla colonna livello_evoluzione.',
    ],
    tables: ['specie'],
  },
  {
    id: 'ex-016',
    chapter: 'una-tabella',
    difficulty: 'facile',
    keywords: ['SELECT', 'FROM', 'WHERE', 'ORDER BY'],
    title: 'Facili da catturare',
    prompt: 'Mostra il nome delle specie con il tasso di cattura più alto possibile, cioè 255, in ordine alfabetico.',
    expectedQuery: `
      SELECT nome
      FROM specie
      WHERE tasso_cattura = 255
      ORDER BY nome`,
    hints: [
      'Il valore da cercare è nella consegna: basta confrontarlo con la colonna tasso_cattura.',
      'ORDER BY si scrive dopo WHERE, alla fine della query.',
    ],
    tables: ['specie'],
  },
  {
    id: 'ex-017',
    chapter: 'una-tabella',
    difficulty: 'facile',
    keywords: ['SELECT', 'FROM', 'WHERE'],
    title: 'Solo femmine',
    prompt: 'Mostra il nome e il colore delle specie in cui tutti gli esemplari sono femmine.',
    expectedQuery: `
      SELECT nome, colore
      FROM specie
      WHERE percentuale_femmine = 100`,
    hints: [
      'La colonna percentuale_femmine contiene un numero da 0 a 100.',
      'Se tutti gli esemplari sono femmine, la percentuale raggiunge il valore massimo.',
    ],
    tables: ['specie'],
  },
  {
    id: 'ex-018',
    chapter: 'una-tabella',
    difficulty: 'facile',
    keywords: ['SELECT', 'FROM', 'WHERE'],
    title: 'In Europa dal 2011',
    prompt:
      'Mostra la regione e la data di uscita europea delle generazioni arrivate in Europa dal 1° gennaio 2011 in poi.',
    expectedQuery: `
      SELECT regione, uscita_europa
      FROM generazioni
      WHERE uscita_europa >= '2011-01-01'`,
    hints: [
      'Le date sono testi nella forma AAAA-MM-GG. Scritte così, l’ordine alfabetico coincide con quello cronologico.',
      'Puoi confrontare uscita_europa con una data fra apici, nella stessa forma. Il giorno iniziale è compreso.',
    ],
    tables: ['generazioni'],
  },
  {
    id: 'ex-019',
    chapter: 'una-tabella',
    difficulty: 'medio',
    keywords: ['SELECT', 'FROM', 'ORDER BY', 'DESC', 'LIMIT'],
    title: 'I cinque più alti',
    prompt: 'Mostra il nome e l’altezza in metri delle cinque specie più alte, dalla più alta in giù.',
    expectedQuery: `
      SELECT nome, altezza_m
      FROM specie
      ORDER BY altezza_m DESC
      LIMIT 5`,
    hints: [
      'Non conosci la soglia di altezza da mettere in un filtro. Se però ordini le specie nel modo giusto, le cinque che cerchi sono le prime del risultato.',
      'Dopo ORDER BY puoi limitare il numero di righe restituite con LIMIT.',
    ],
    tables: ['specie'],
  },
  {
    id: 'ex-020',
    chapter: 'una-tabella',
    difficulty: 'medio',
    keywords: ['SELECT', 'FROM', 'WHERE', 'AND', 'IS NULL'],
    title: 'Colpiscono, ma quanto?',
    prompt:
      'Alcune mosse fisiche e speciali non hanno una potenza registrata, perché il loro danno si calcola in altro modo. Mostra il loro nome e la loro categoria.',
    expectedQuery: `
      SELECT nome, categoria
      FROM mosse
      WHERE potenza IS NULL
        AND categoria <> 'stato'`,
    hints: [
      'Anche le mosse di stato non hanno una potenza: vanno escluse con una seconda condizione.',
      'Le categorie sono tre. Invece di elencare le due che vuoi, puoi scartare la terza con <>.',
    ],
    tables: ['mosse'],
  },
  {
    id: 'ex-021',
    chapter: 'una-tabella',
    difficulty: 'medio',
    keywords: ['SELECT', 'FROM', 'WHERE', 'AND', 'IS NULL', 'IS NOT NULL'],
    title: 'Non sbagliano mai',
    prompt:
      'La precisione manca per le mosse che non possono fallire il bersaglio. Mostra il nome e la potenza di quelle che hanno anche una potenza registrata.',
    expectedQuery: `
      SELECT nome, potenza
      FROM mosse
      WHERE precisione IS NULL
        AND potenza IS NOT NULL`,
    hints: [
      'Le due colonne da controllare sono precisione e potenza: in una il valore deve mancare, nell’altra deve essere presente.',
      'Il contrario di IS NULL è IS NOT NULL.',
    ],
    tables: ['mosse'],
  },
  {
    id: 'ex-022',
    chapter: 'una-tabella',
    difficulty: 'medio',
    keywords: ['SELECT', 'FROM', 'WHERE', 'BETWEEN', 'ORDER BY'],
    title: 'Evoluzioni tardive',
    prompt:
      'Mostra il nome e il livello di evoluzione delle specie che si ottengono con un’evoluzione fra il livello 40 e il livello 55, estremi compresi. Ordina per livello e, a parità di livello, per nome.',
    expectedQuery: `
      SELECT nome, livello_evoluzione
      FROM specie
      WHERE livello_evoluzione BETWEEN 40 AND 55
      ORDER BY livello_evoluzione, nome`,
    hints: [
      'Un intervallo con gli estremi compresi si può scrivere con BETWEEN oppure con due confronti collegati da AND.',
      'Le specie senza livello di evoluzione hanno NULL in quella colonna: il filtro le scarta da solo.',
    ],
    tables: ['specie'],
  },
  {
    id: 'ex-023',
    chapter: 'una-tabella',
    difficulty: 'medio',
    keywords: ['SELECT', 'FROM', 'WHERE', 'AND', 'IN'],
    title: 'Colori rari',
    prompt:
      'Mostra il nome e il colore delle specie della generazione numero 1 che sono bianche, nere oppure grigie. Nel database i colori sono scritti al maschile.',
    expectedQuery: `
      SELECT nome, colore
      FROM specie
      WHERE generazione_id = 1
        AND colore IN ('bianco', 'nero', 'grigio')`,
    hints: [
      'I colori ammessi sono tre valori della stessa colonna: IN li confronta tutti con un elenco fra parentesi.',
      'Se usi OR al posto di IN, racchiudi le tre condizioni sul colore fra parentesi, perché AND viene valutato prima di OR.',
    ],
    tables: ['specie'],
  },
  {
    id: 'ex-024',
    chapter: 'una-tabella',
    difficulty: 'medio',
    keywords: ['SELECT', 'AS', 'FROM', 'WHERE'],
    title: 'Il totale delle leggendarie',
    prompt:
      'Per ogni specie leggendaria mostra il nome e la somma dei suoi sei valori di combattimento: punti salute, attacco, difesa, attacco speciale, difesa speciale e velocità.',
    expectedQuery: `
      SELECT nome,
             ps + attacco + difesa + attacco_speciale + difesa_speciale + velocita AS totale
      FROM specie
      WHERE leggendario = 1`,
    hints: [
      'I sei numeri sono nella stessa riga, in colonne diverse: in SELECT puoi scrivere un’espressione che li somma.',
      'Usa l’operatore + fra i nomi delle colonne. Con AS puoi dare un nome alla colonna calcolata, ma la verifica non lo controlla.',
    ],
    tables: ['specie'],
  },
  {
    id: 'ex-025',
    chapter: 'una-tabella',
    difficulty: 'medio',
    keywords: ['SELECT', 'FROM', 'WHERE', 'LIKE', 'ORDER BY', 'DESC'],
    title: 'A suon di pugni',
    prompt:
      'Mostra il nome e la potenza delle mosse che contengono la parola «pugno» in qualunque punto del nome, dalla più potente alla meno potente. A parità di potenza, in ordine alfabetico di nome.',
    expectedQuery: `
      SELECT nome, potenza
      FROM mosse
      WHERE nome LIKE '%pugno%'
      ORDER BY potenza DESC, nome`,
    hints: [
      'La parola può essere alla fine del nome, come in Megapugno, oppure all’inizio, come in Pugnorapido.',
      'Con LIKE metti il simbolo % sia prima sia dopo il testo. In SQLite LIKE non distingue fra maiuscole e minuscole nelle lettere senza accento.',
    ],
    tables: ['mosse'],
  },
  {
    id: 'ex-026',
    chapter: 'una-tabella',
    difficulty: 'medio',
    keywords: ['SELECT', 'FROM', 'WHERE', 'AND', 'IS NULL', 'IS NOT NULL'],
    title: 'Evolversi senza salire di livello',
    prompt:
      'Mostra il nome delle specie che si evolvono da un’altra specie del catalogo in un modo che non dipende dal livello, per esempio con una pietra o con uno scambio.',
    expectedQuery: `
      SELECT nome
      FROM specie
      WHERE evolve_da_id IS NOT NULL
        AND livello_evoluzione IS NULL`,
    hints: [
      'Il livello di evoluzione manca anche per le specie che non derivano da nessun’altra: da solo non basta.',
      'La colonna evolve_da_id contiene un valore solo se la specie si evolve da un’altra. Combina il controllo su questa colonna con quello sul livello.',
    ],
    tables: ['specie'],
  },
  {
    id: 'ex-027',
    chapter: 'una-tabella',
    difficulty: 'medio',
    keywords: ['SELECT', 'FROM', 'WHERE', 'LENGTH'],
    title: 'Nomi corti',
    prompt: 'Mostra il nome delle specie il cui nome ha al massimo quattro caratteri.',
    expectedQuery: `
      SELECT nome
      FROM specie
      WHERE LENGTH(nome) <= 4`,
    hints: [
      'Ti serve la lunghezza di un testo, che si calcola con una funzione.',
      'La funzione LENGTH riceve un testo e restituisce il numero di caratteri: puoi usarla dentro WHERE.',
    ],
    tables: ['specie'],
  },
  {
    id: 'ex-028',
    chapter: 'una-tabella',
    difficulty: 'medio',
    keywords: ['SELECT', 'FROM', 'WHERE', 'AND', 'ORDER BY'],
    title: 'Alti e leggeri',
    prompt:
      'Mostra nome, altezza e peso delle specie alte almeno un metro che pesano meno di 10 chilogrammi, dalla più leggera alla più pesante. A parità di peso, in ordine alfabetico di nome.',
    expectedQuery: `
      SELECT nome, altezza_m, peso_kg
      FROM specie
      WHERE altezza_m >= 1
        AND peso_kg < 10
      ORDER BY peso_kg, nome`,
    hints: [
      'Le due condizioni riguardano colonne diverse, altezza_m e peso_kg, e devono valere insieme.',
      '«Almeno un metro» comprende il valore 1, «meno di 10 chilogrammi» esclude il valore 10.',
    ],
    tables: ['specie'],
  },
  {
    id: 'ex-029',
    chapter: 'una-tabella',
    difficulty: 'medio',
    keywords: ['SELECT', 'FROM', 'WHERE', 'AND'],
    title: 'In equilibrio',
    prompt:
      'Mostra nome, attacco e attacco speciale delle specie in cui l’attacco è uguale alla difesa e l’attacco speciale è uguale alla difesa speciale.',
    expectedQuery: `
      SELECT nome, attacco, attacco_speciale
      FROM specie
      WHERE attacco = difesa
        AND attacco_speciale = difesa_speciale`,
    hints: [
      'In WHERE puoi confrontare fra loro due colonne della stessa riga, senza nessun valore fisso.',
      'Servono due confronti fra colonne, collegati da AND.',
    ],
    tables: ['specie'],
  },
  {
    id: 'ex-030',
    chapter: 'una-tabella',
    difficulty: 'medio',
    keywords: ['SELECT', 'FROM', 'ORDER BY', 'LIMIT', 'OFFSET'],
    title: 'La seconda pagina',
    prompt:
      'La ludoteca stampa il catalogo delle specie in ordine alfabetico di nome, dieci per pagina. Mostra il numero del Pokédex e il nome delle specie della seconda pagina, nello stesso ordine.',
    expectedQuery: `
      SELECT id, nome
      FROM specie
      ORDER BY nome
      LIMIT 10 OFFSET 10`,
    hints: [
      'La seconda pagina contiene le righe dall’undicesima alla ventesima dell’elenco ordinato.',
      'LIMIT stabilisce quante righe restituire, OFFSET quante saltarne prima di cominciare.',
    ],
    tables: ['specie'],
  },
  {
    id: 'ex-031',
    chapter: 'una-tabella',
    difficulty: 'medio',
    keywords: ['SELECT', 'AS', 'FROM', 'WHERE'],
    title: 'Misure in centimetri',
    prompt: 'Mostra il nome e l’altezza in centimetri delle specie di colore nero.',
    expectedQuery: `
      SELECT nome, altezza_m * 100 AS altezza_cm
      FROM specie
      WHERE colore = 'nero'`,
    hints: [
      'Il database contiene l’altezza in metri: la conversione si scrive direttamente fra le colonne di SELECT.',
      'Un metro è 100 centimetri, e in SQL la moltiplicazione si scrive con l’asterisco.',
    ],
    tables: ['specie'],
  },
  {
    id: 'ex-032',
    chapter: 'una-tabella',
    difficulty: 'medio',
    keywords: ['SELECT', '||', 'AS', 'FROM', 'WHERE'],
    title: 'Etichette per le leggendarie',
    prompt:
      'Per ogni specie leggendaria prepara un’etichetta in una sola colonna, con il nome seguito dal colore fra parentesi, come «Articuno (blu)».',
    expectedQuery: `
      SELECT nome || ' (' || colore || ')' AS etichetta
      FROM specie
      WHERE leggendario = 1`,
    hints: [
      'L’etichetta è formata da quattro pezzi: il nome, uno spazio con la parentesi aperta, il colore e la parentesi chiusa.',
      'In SQLite due testi si concatenano con l’operatore ||. I pezzi fissi vanno fra apici singoli.',
    ],
    tables: ['specie'],
  },
  {
    id: 'ex-033',
    chapter: 'una-tabella',
    difficulty: 'medio',
    keywords: ['SELECT', 'FROM', 'WHERE', 'AND', 'OR'],
    title: 'I giganti di Johto',
    prompt:
      'Mostra nome, altezza e peso delle specie della generazione numero 2 che superano i 3 metri di altezza oppure i 150 chilogrammi di peso.',
    expectedQuery: `
      SELECT nome, altezza_m, peso_kg
      FROM specie
      WHERE generazione_id = 2
        AND (altezza_m > 3 OR peso_kg > 150)`,
    hints: [
      'La condizione sulla generazione deve valere sempre; delle altre due ne basta una.',
      'AND viene valutato prima di OR: senza parentesi attorno alle due condizioni alternative entrano nel risultato anche specie della prima generazione.',
    ],
    tables: ['specie'],
  },
  {
    id: 'ex-034',
    chapter: 'una-tabella',
    difficulty: 'difficile',
    keywords: ['SELECT', 'CASE', 'AS', 'FROM'],
    title: 'Tre fasce di peso',
    prompt:
      'Mostra il nome di ogni specie con la sua fascia di peso: «leggera» sotto i 10 chilogrammi, «media» da 10 chilogrammi compresi a 100 esclusi, «pesante» da 100 in su.',
    expectedQuery: `
      SELECT nome,
             CASE
               WHEN peso_kg < 10 THEN 'leggera'
               WHEN peso_kg < 100 THEN 'media'
               ELSE 'pesante'
             END AS fascia
      FROM specie`,
    hints: [
      'La fascia non è registrata nel database: va calcolata riga per riga, scegliendo fra tre testi in base al peso.',
      'CASE esamina i WHEN dall’alto in basso e si ferma al primo vero. Se il primo WHEN tratta i pesi sotto i 10 chilogrammi, il secondo può controllare soltanto il limite di 100.',
    ],
    tables: ['specie'],
  },
  {
    id: 'ex-035',
    chapter: 'una-tabella',
    difficulty: 'difficile',
    keywords: ['SELECT', 'JULIANDAY', 'AS', 'FROM', 'ORDER BY', 'DESC'],
    title: 'L’attesa degli europei',
    prompt:
      'Per ogni generazione mostra il numero, la regione e i giorni trascorsi fra l’uscita in Giappone e quella in Europa, dall’attesa più lunga alla più breve. A parità di giorni, in ordine di numero della generazione.',
    expectedQuery: `
      SELECT id, regione, JULIANDAY(uscita_europa) - JULIANDAY(uscita_giappone) AS giorni
      FROM generazioni
      ORDER BY giorni DESC, id`,
    hints: [
      'Le date sono testi, quindi una sottrazione diretta non dà i giorni. Serve una funzione che trasformi ogni data in un numero.',
      'JULIANDAY converte una data in un numero di giorni: la differenza fra due di questi numeri è l’attesa. In ORDER BY puoi usare il nome dato alla colonna calcolata.',
    ],
    tables: ['generazioni'],
  },
  {
    id: 'ex-036',
    chapter: 'una-tabella',
    difficulty: 'difficile',
    keywords: ['SELECT', 'COALESCE', 'AS', 'FROM', 'WHERE', 'AND'],
    title: 'Potenza variabile',
    prompt:
      'Mostra il nome e la potenza delle mosse fisiche e speciali con al massimo 5 PP. Quando la potenza manca, al suo posto scrivi il testo «variabile».',
    expectedQuery: `
      SELECT nome, COALESCE(potenza, 'variabile') AS potenza
      FROM mosse
      WHERE categoria <> 'stato'
        AND pp <= 5`,
    hints: [
      'Le righe da scegliere dipendono da categoria e pp. La sostituzione del valore mancante riguarda invece la colonna mostrata.',
      'COALESCE riceve più valori e restituisce il primo che non è NULL.',
    ],
    tables: ['mosse'],
  },
  {
    id: 'ex-037',
    chapter: 'una-tabella',
    difficulty: 'difficile',
    keywords: ['SELECT', 'ROUND', 'AS', 'FROM', 'ORDER BY', 'DESC', 'LIMIT'],
    title: 'I più massicci',
    prompt:
      'L’indice di massa corporea è il peso in chilogrammi diviso per il quadrato dell’altezza in metri. Mostra il nome e l’indice, arrotondato a un decimale, delle cinque specie con l’indice più alto, in ordine decrescente.',
    expectedQuery: `
      SELECT nome, ROUND(peso_kg / (altezza_m * altezza_m), 1) AS indice
      FROM specie
      ORDER BY indice DESC
      LIMIT 5`,
    hints: [
      'Il quadrato dell’altezza è l’altezza moltiplicata per sé stessa. Racchiudi la moltiplicazione fra parentesi, altrimenti la divisione viene eseguita prima.',
      'ROUND riceve il numero e la quantità di decimali. Ordina sulla colonna calcolata e tieni solo le prime righe.',
    ],
    tables: ['specie'],
  },
  {
    id: 'ex-038',
    chapter: 'una-tabella',
    difficulty: 'difficile',
    keywords: ['SELECT', 'FROM', 'WHERE', 'STRFTIME'],
    title: 'Uscite di novembre',
    prompt:
      'Mostra la regione e la data di uscita giapponese delle generazioni uscite in Giappone nel mese di novembre, in qualunque anno.',
    expectedQuery: `
      SELECT regione, uscita_giappone
      FROM generazioni
      WHERE STRFTIME('%m', uscita_giappone) = '11'`,
    hints: [
      'Ti serve solo la parte della data che indica il mese: nella forma AAAA-MM-GG sono il sesto e il settimo carattere.',
      'STRFTIME con il formato \'%m\' estrae il mese da una data e restituisce un testo di due cifre: confrontalo con un testo, non con un numero.',
    ],
    tables: ['generazioni'],
  },
  {
    id: 'ex-039',
    chapter: 'una-tabella',
    difficulty: 'difficile',
    keywords: ['SELECT', 'AS', 'FROM', 'WHERE', 'AND', 'ORDER BY', 'DESC'],
    title: 'Potenza e rischio',
    prompt:
      'Una mossa potente rende poco se fallisce spesso: la sua potenza attesa è la potenza moltiplicata per la precisione e divisa per 100. Mostra il nome e la potenza attesa, con gli eventuali decimali, delle mosse con potenza di almeno 100 e precisione inferiore a 100. Ordina dal valore più alto al più basso e, a parità di valore, per nome.',
    expectedQuery: `
      SELECT nome, potenza * precisione / 100.0 AS potenza_attesa
      FROM mosse
      WHERE potenza >= 100
        AND precisione < 100
      ORDER BY potenza_attesa DESC, nome`,
    hints: [
      'Potenza e precisione sono numeri interi, e in SQLite la divisione fra due interi scarta i decimali.',
      'Basta che uno dei due numeri della divisione sia decimale: scrivi 100.0 al posto di 100.',
    ],
    tables: ['mosse'],
  },
  {
    id: 'ex-040',
    chapter: 'una-tabella',
    difficulty: 'difficile',
    keywords: ['SELECT', 'ABS', 'AS', 'FROM', 'WHERE', 'ORDER BY', 'DESC'],
    title: 'Specialisti dell’attacco',
    prompt:
      'Mostra il nome delle specie in cui attacco e attacco speciale differiscono di almeno 70 punti, in un verso o nell’altro, con la differenza scritta sempre come numero positivo. Ordina dalla differenza più grande alla più piccola e, a parità di differenza, per nome.',
    expectedQuery: `
      SELECT nome, ABS(attacco - attacco_speciale) AS differenza
      FROM specie
      WHERE ABS(attacco - attacco_speciale) >= 70
      ORDER BY differenza DESC, nome`,
    hints: [
      'La sottrazione dà un numero negativo quando l’attacco speciale è il più alto dei due. Serve il valore assoluto.',
      'La funzione ABS restituisce il valore assoluto di un numero: ti serve sia fra le colonne mostrate sia nel filtro.',
    ],
    tables: ['specie'],
  },
  {
    id: 'ex-041',
    chapter: 'una-tabella',
    difficulty: 'difficile',
    keywords: ['SELECT', 'SUBSTR', 'INSTR', 'AS', 'FROM', 'WHERE', 'LIKE'],
    title: 'La prima parola',
    prompt:
      'Per ogni mossa con un nome di più parole, separate da spazi, mostra il nome intero e la sola prima parola, senza lo spazio che la segue.',
    expectedQuery: `
      SELECT nome, SUBSTR(nome, 1, INSTR(nome, ' ') - 1) AS prima_parola
      FROM mosse
      WHERE nome LIKE '% %'`,
    hints: [
      'Un nome di più parole contiene almeno uno spazio: puoi cercarlo con LIKE. La prima parola finisce un carattere prima dello spazio.',
      'INSTR restituisce la posizione di un testo dentro un altro. SUBSTR estrae un pezzo di testo, dati la posizione iniziale e il numero di caratteri.',
    ],
    tables: ['mosse'],
  },
  {
    id: 'ex-042',
    chapter: 'una-tabella',
    difficulty: 'difficile',
    keywords: ['SELECT', 'FROM', 'WHERE', 'AND', 'OR', 'IS NULL'],
    title: 'Tutto tranne metà e metà',
    prompt:
      'Mostra il nome e la percentuale di femmine delle specie della generazione numero 2 in cui la percentuale è diversa da 50, comprese le specie senza sesso, per le quali il dato manca.',
    expectedQuery: `
      SELECT nome, percentuale_femmine
      FROM specie
      WHERE generazione_id = 2
        AND (percentuale_femmine <> 50 OR percentuale_femmine IS NULL)`,
    hints: [
      'Il confronto percentuale_femmine <> 50 non è vero quando il valore è NULL: da solo scarta le specie senza sesso.',
      'Aggiungi una condizione alternativa per i valori mancanti e racchiudi le due alternative fra parentesi, separandole dal filtro sulla generazione.',
    ],
    tables: ['specie'],
  },

  // Join
  {
    id: 'ex-043',
    chapter: 'join',
    difficulty: 'facile',
    keywords: ['SELECT', 'FROM', 'JOIN'],
    title: 'Ogni specie nella sua regione',
    prompt: 'Mostra il nome di ogni specie insieme alla regione della generazione che l’ha introdotta.',
    expectedQuery: `
      SELECT specie.nome, generazioni.regione
      FROM specie
      JOIN generazioni ON specie.generazione_id = generazioni.id`,
    hints: [
      'La regione è nella tabella generazioni; la tabella specie contiene solo il numero della generazione, in generazione_id.',
      'Unisci le due tabelle con JOIN e scrivi dopo ON la condizione che collega la chiave esterna generazione_id alla chiave primaria di generazioni.',
    ],
    tables: ['specie', 'generazioni'],
  },
  {
    id: 'ex-044',
    chapter: 'join',
    difficulty: 'facile',
    keywords: ['SELECT', 'FROM', 'JOIN'],
    title: 'Il tipo di ogni mossa',
    prompt: 'Mostra il nome di ogni mossa insieme al nome del suo tipo.',
    expectedQuery: `
      SELECT mosse.nome, tipi.nome
      FROM mosse
      JOIN tipi ON mosse.tipo_id = tipi.id`,
    hints: [
      'La tabella mosse contiene solo l’identificativo del tipo: il nome è nella tabella tipi.',
      'Le due colonne da mostrare si chiamano entrambe nome: scrivi davanti a ciascuna il nome della tabella e un punto.',
    ],
    tables: ['mosse', 'tipi'],
  },
  {
    id: 'ex-045',
    chapter: 'join',
    difficulty: 'facile',
    keywords: ['SELECT', 'FROM', 'JOIN', 'WHERE'],
    title: 'Mosse di Fuoco',
    prompt: 'Mostra il nome e la potenza delle mosse di tipo Fuoco.',
    expectedQuery: `
      SELECT mosse.nome, mosse.potenza
      FROM mosse
      JOIN tipi ON mosse.tipo_id = tipi.id
      WHERE tipi.nome = 'Fuoco'`,
    hints: [
      'Il nome del tipo è nella tabella tipi: collegala a mosse, anche se non ne mostri nessuna colonna.',
      'Dopo il JOIN puoi filtrare con WHERE su una colonna qualunque delle due tabelle, quindi anche su tipi.nome.',
    ],
    tables: ['mosse', 'tipi'],
  },
  {
    id: 'ex-046',
    chapter: 'join',
    difficulty: 'facile',
    keywords: ['SELECT', 'FROM', 'JOIN', 'WHERE', 'AND'],
    title: 'Leggende di Kanto',
    prompt: 'Mostra il nome delle specie leggendarie introdotte nella generazione della regione Kanto.',
    expectedQuery: `
      SELECT specie.nome
      FROM specie
      JOIN generazioni ON specie.generazione_id = generazioni.id
      WHERE generazioni.regione = 'Kanto'
        AND specie.leggendario = 1`,
    hints: [
      'Le condizioni sono due e riguardano tabelle diverse: la regione è in generazioni, il campo leggendario in specie.',
      'Unisci le due tabelle, poi collega le due condizioni con AND in un solo WHERE.',
    ],
    tables: ['specie', 'generazioni'],
  },
  {
    id: 'ex-047',
    chapter: 'join',
    difficulty: 'facile',
    keywords: ['SELECT', 'FROM', 'JOIN', 'WHERE', 'AND'],
    title: 'Cinque volte e poi basta',
    prompt: 'Mostra il nome delle mosse di categoria «speciale» con 5 PP, ciascuna con il nome del suo tipo.',
    expectedQuery: `
      SELECT mosse.nome, tipi.nome
      FROM mosse
      JOIN tipi ON mosse.tipo_id = tipi.id
      WHERE mosse.categoria = 'speciale'
        AND mosse.pp = 5`,
    hints: [
      'Categoria e PP sono nella tabella mosse. Il JOIN serve solo a ottenere il nome del tipo.',
      'Collega mosse.tipo_id alla chiave primaria di tipi, poi scrivi i due filtri in WHERE.',
    ],
    tables: ['mosse', 'tipi'],
  },
  {
    id: 'ex-048',
    chapter: 'join',
    difficulty: 'facile',
    keywords: ['SELECT', 'FROM', 'JOIN', 'WHERE'],
    title: 'Il debutto delle leggendarie',
    prompt:
      'Mostra il nome di ogni specie leggendaria con la data di uscita in Giappone della generazione che l’ha introdotta.',
    expectedQuery: `
      SELECT specie.nome, generazioni.uscita_giappone
      FROM specie
      JOIN generazioni ON specie.generazione_id = generazioni.id
      WHERE specie.leggendario = 1`,
    hints: [
      'Le date di uscita sono nella tabella generazioni, collegata a specie da generazione_id.',
      'Nel risultato la stessa data si ripete per tutte le specie della stessa generazione.',
    ],
    tables: ['specie', 'generazioni'],
  },
  {
    id: 'ex-049',
    chapter: 'join',
    difficulty: 'facile',
    keywords: ['SELECT', 'FROM', 'JOIN', 'WHERE', 'AND', 'ORDER BY'],
    title: 'Gialli di Johto',
    prompt:
      'Mostra il numero del Pokédex e il nome delle specie di colore giallo introdotte nella generazione della regione Johto, in ordine di numero.',
    expectedQuery: `
      SELECT specie.id, specie.nome
      FROM specie
      JOIN generazioni ON specie.generazione_id = generazioni.id
      WHERE generazioni.regione = 'Johto'
        AND specie.colore = 'giallo'
      ORDER BY specie.id`,
    hints: [
      'Il colore è in specie, la regione in generazioni: ti servono entrambe le tabelle.',
      'Tutte e due le tabelle hanno una colonna id. Se scrivi solo id, SQLite segnala un nome ambiguo: aggiungi il nome della tabella.',
    ],
    tables: ['specie', 'generazioni'],
  },
  {
    id: 'ex-050',
    chapter: 'join',
    difficulty: 'facile',
    keywords: ['SELECT', 'FROM', 'JOIN', 'WHERE', 'AND'],
    title: 'La forza della mente',
    prompt: 'Mostra il nome e i PP delle mosse di tipo Psico che appartengono alla categoria «stato».',
    expectedQuery: `
      SELECT mosse.nome, mosse.pp
      FROM mosse
      JOIN tipi ON mosse.tipo_id = tipi.id
      WHERE tipi.nome = 'Psico'
        AND mosse.categoria = 'stato'`,
    hints: [
      'Il tipo si riconosce dal nome, che è nella tabella tipi. La categoria è già nella tabella mosse.',
      'Unisci le due tabelle e scrivi in WHERE una condizione su ciascuna.',
    ],
    tables: ['mosse', 'tipi'],
  },
  {
    id: 'ex-051',
    chapter: 'join',
    difficulty: 'facile',
    keywords: ['SELECT', 'FROM', 'JOIN', 'WHERE'],
    title: 'Dove è nato Snorlax',
    prompt: 'Mostra la regione e i videogiochi della generazione che ha introdotto Snorlax.',
    expectedQuery: `
      SELECT generazioni.regione, generazioni.videogiochi
      FROM generazioni
      JOIN specie ON specie.generazione_id = generazioni.id
      WHERE specie.nome = 'Snorlax'`,
    hints: [
      'I dati da mostrare sono in generazioni, ma il filtro riguarda il nome di una specie.',
      'La condizione dopo ON è la stessa qualunque sia la tabella scritta per prima: la chiave esterna generazione_id è sempre in specie.',
    ],
    tables: ['generazioni', 'specie'],
  },
  {
    id: 'ex-052',
    chapter: 'join',
    difficulty: 'facile',
    keywords: ['SELECT', 'FROM', 'JOIN', 'WHERE'],
    title: 'Oltre il livello 80',
    prompt:
      'Alcune specie imparano una mossa soltanto al livello 80 o più tardi. Mostra il nome della specie e il livello, una riga per ogni mossa imparata.',
    expectedQuery: `
      SELECT specie.nome, apprendimento.livello
      FROM apprendimento
      JOIN specie ON apprendimento.specie_id = specie.id
      WHERE apprendimento.livello >= 80`,
    hints: [
      'La tabella apprendimento ha una riga per ogni mossa imparata da una specie, con il livello.',
      'Il nome della specie si ottiene collegando apprendimento.specie_id alla chiave primaria di specie. Il nome della mossa non è richiesto, quindi la tabella mosse non serve.',
    ],
    tables: ['apprendimento', 'specie'],
  },
  {
    id: 'ex-053',
    chapter: 'join',
    difficulty: 'facile',
    keywords: ['SELECT', 'FROM', 'JOIN', 'WHERE'],
    title: 'Chi ha due tipi',
    prompt: 'Mostra il nome delle specie che hanno un secondo tipo.',
    expectedQuery: `
      SELECT specie.nome
      FROM specie
      JOIN specie_tipi ON specie_tipi.specie_id = specie.id
      WHERE specie_tipi.posizione = 2`,
    hints: [
      'La tabella specie_tipi ha una riga per ogni tipo di ogni specie. La colonna posizione distingue il primo tipo dal secondo.',
      'Una specie con un solo tipo ha soltanto la riga con posizione 1.',
    ],
    tables: ['specie', 'specie_tipi'],
  },
  {
    id: 'ex-054',
    chapter: 'join',
    difficulty: 'facile',
    keywords: ['SELECT', 'FROM', 'JOIN', 'WHERE', 'AND', 'IS NULL'],
    title: 'Colpi di Lotta senza potenza',
    prompt: 'Mostra il nome e la categoria delle mosse di tipo Lotta che non hanno una potenza registrata.',
    expectedQuery: `
      SELECT mosse.nome, mosse.categoria
      FROM mosse
      JOIN tipi ON mosse.tipo_id = tipi.id
      WHERE tipi.nome = 'Lotta'
        AND mosse.potenza IS NULL`,
    hints: [
      'Collega le mosse ai tipi per filtrare in base al nome del tipo.',
      'Una potenza non registrata è NULL, e per cercarla non puoi usare il segno di uguale.',
    ],
    tables: ['mosse', 'tipi'],
  },
  {
    id: 'ex-055',
    chapter: 'join',
    difficulty: 'facile',
    keywords: ['SELECT', 'FROM', 'JOIN', 'WHERE', 'ORDER BY', 'DESC'],
    title: 'Una salute di ferro',
    prompt:
      'Per le specie con almeno 120 punti salute mostra il nome, i punti salute e la regione della generazione che le ha introdotte. Ordina dal valore più alto di punti salute al più basso e, a parità, per nome.',
    expectedQuery: `
      SELECT specie.nome, specie.ps, generazioni.regione
      FROM specie
      JOIN generazioni ON specie.generazione_id = generazioni.id
      WHERE specie.ps >= 120
      ORDER BY specie.ps DESC, specie.nome`,
    hints: [
      'La regione è l’unica colonna che non si trova in specie: aggiungi la tabella generazioni con un JOIN.',
      'L’ordine delle clausole è FROM, JOIN, WHERE, ORDER BY. Il secondo criterio di ordinamento risolve i casi di parità.',
    ],
    tables: ['specie', 'generazioni'],
  },
  {
    id: 'ex-056',
    chapter: 'join',
    difficulty: 'medio',
    keywords: ['SELECT', 'FROM', 'JOIN', 'WHERE'],
    title: 'I tipi delle leggendarie',
    prompt:
      'Mostra il nome di ogni specie leggendaria con il nome di ogni suo tipo e la posizione, cioè se è il primo o il secondo. Una specie con due tipi occupa due righe.',
    expectedQuery: `
      SELECT specie.nome, tipi.nome, specie_tipi.posizione
      FROM specie
      JOIN specie_tipi ON specie_tipi.specie_id = specie.id
      JOIN tipi ON specie_tipi.tipo_id = tipi.id
      WHERE specie.leggendario = 1`,
    hints: [
      'Specie e tipi non sono collegati direttamente: la tabella specie_tipi contiene le due chiavi esterne.',
      'Servono due JOIN, uno da specie a specie_tipi e uno da specie_tipi a tipi.',
    ],
    tables: ['specie', 'specie_tipi', 'tipi'],
  },
  {
    id: 'ex-057',
    chapter: 'join',
    difficulty: 'medio',
    keywords: ['SELECT', 'FROM', 'JOIN', 'WHERE', 'AND'],
    title: 'Il primo tipo dei rosa',
    prompt: 'Mostra il nome delle specie di colore rosa, ciascuna con il nome del suo primo tipo.',
    expectedQuery: `
      SELECT specie.nome, tipi.nome
      FROM specie
      JOIN specie_tipi ON specie_tipi.specie_id = specie.id
      JOIN tipi ON specie_tipi.tipo_id = tipi.id
      WHERE specie.colore = 'rosa'
        AND specie_tipi.posizione = 1`,
    hints: [
      'Per passare dalla specie al nome del tipo devi attraversare la tabella specie_tipi.',
      'Senza un filtro sulla posizione, le specie con due tipi compaiono due volte.',
    ],
    tables: ['specie', 'specie_tipi', 'tipi'],
  },
  {
    id: 'ex-058',
    chapter: 'join',
    difficulty: 'medio',
    keywords: ['SELECT', 'FROM', 'JOIN', 'WHERE'],
    title: 'Pochi spettri',
    prompt:
      'Le specie di tipo Spettro sono le meno numerose del catalogo, insieme a quelle di tipo Drago. Mostra il nome delle specie di tipo Spettro e la posizione di questo tipo, primo o secondo.',
    expectedQuery: `
      SELECT specie.nome, specie_tipi.posizione
      FROM specie
      JOIN specie_tipi ON specie_tipi.specie_id = specie.id
      JOIN tipi ON specie_tipi.tipo_id = tipi.id
      WHERE tipi.nome = 'Spettro'`,
    hints: [
      'Il nome del tipo è in tipi, la posizione in specie_tipi, il nome della specie in specie.',
      'Unisci le tre tabelle passando per specie_tipi, poi filtra sul nome del tipo.',
    ],
    tables: ['specie', 'specie_tipi', 'tipi'],
  },
  {
    id: 'ex-059',
    chapter: 'join',
    difficulty: 'medio',
    keywords: ['SELECT', 'FROM', 'JOIN', 'WHERE', 'ORDER BY'],
    title: 'Che cosa impara Eevee',
    prompt:
      'Mostra il nome delle mosse che Eevee impara salendo di livello, con il livello, dal più basso al più alto. A parità di livello, in ordine alfabetico di mossa.',
    expectedQuery: `
      SELECT mosse.nome, apprendimento.livello
      FROM apprendimento
      JOIN specie ON apprendimento.specie_id = specie.id
      JOIN mosse ON apprendimento.mossa_id = mosse.id
      WHERE specie.nome = 'Eevee'
      ORDER BY apprendimento.livello, mosse.nome`,
    hints: [
      'La tabella apprendimento collega ogni specie alle sue mosse e contiene il livello.',
      'Parti da apprendimento e aggiungi due JOIN: uno verso specie, per filtrare Eevee, e uno verso mosse, per il nome della mossa.',
    ],
    tables: ['apprendimento', 'specie', 'mosse'],
  },
  {
    id: 'ex-060',
    chapter: 'join',
    difficulty: 'medio',
    keywords: ['SELECT', 'FROM', 'JOIN', 'WHERE', 'ORDER BY'],
    title: 'A scuola di Lanciafiamme',
    prompt:
      'Mostra il nome delle specie che imparano la mossa Lanciafiamme e il livello a cui la imparano, dal più basso al più alto. A parità di livello, in ordine alfabetico di specie.',
    expectedQuery: `
      SELECT specie.nome, apprendimento.livello
      FROM apprendimento
      JOIN specie ON apprendimento.specie_id = specie.id
      JOIN mosse ON apprendimento.mossa_id = mosse.id
      WHERE mosse.nome = 'Lanciafiamme'
      ORDER BY apprendimento.livello, specie.nome`,
    hints: [
      'Conosci la mossa e cerchi le specie: il collegamento fra le due è nella tabella apprendimento.',
      'Il filtro va su mosse.nome, mentre le colonne da mostrare vengono da specie e da apprendimento.',
    ],
    tables: ['apprendimento', 'specie', 'mosse'],
  },
  {
    id: 'ex-061',
    chapter: 'join',
    difficulty: 'medio',
    keywords: ['SELECT', 'FROM', 'JOIN', 'WHERE', 'AND'],
    title: 'Pikachu non attacca soltanto',
    prompt: 'Mostra il nome delle mosse di categoria «stato» che Pikachu impara salendo di livello, con il livello.',
    expectedQuery: `
      SELECT mosse.nome, apprendimento.livello
      FROM apprendimento
      JOIN specie ON apprendimento.specie_id = specie.id
      JOIN mosse ON apprendimento.mossa_id = mosse.id
      WHERE specie.nome = 'Pikachu'
        AND mosse.categoria = 'stato'`,
    hints: [
      'Ti servono tre tabelle: specie per trovare Pikachu, mosse per la categoria e apprendimento per collegarle.',
      'Un filtro riguarda il nome della specie, l’altro la categoria della mossa: scrivi sempre il nome della tabella davanti alla colonna.',
    ],
    tables: ['apprendimento', 'specie', 'mosse'],
  },
  {
    id: 'ex-062',
    chapter: 'join',
    difficulty: 'medio',
    keywords: ['SELECT', 'FROM', 'LEFT JOIN', 'WHERE', 'IS NULL'],
    title: 'Regioni ancora vuote',
    prompt:
      'La ludoteca ha registrato tutte le generazioni, ma non le specie di ciascuna. Mostra la regione delle generazioni che non hanno nessuna specie nel catalogo.',
    expectedQuery: `
      SELECT generazioni.regione
      FROM generazioni
      LEFT JOIN specie ON specie.generazione_id = generazioni.id
      WHERE specie.id IS NULL`,
    hints: [
      'Un JOIN semplice scarta le generazioni senza specie, che sono proprio quelle richieste. Un LEFT JOIN conserva tutte le righe della tabella di sinistra.',
      'Quando una generazione non ha specie, il LEFT JOIN riempie di NULL le colonne di specie: puoi riconoscerla controllando la chiave primaria.',
    ],
    tables: ['generazioni', 'specie'],
  },
  {
    id: 'ex-063',
    chapter: 'join',
    difficulty: 'medio',
    keywords: ['SELECT', 'FROM', 'LEFT JOIN', 'WHERE', 'IS NULL'],
    title: 'Mosse che nessuno impara',
    prompt: 'Mostra il nome e la categoria delle mosse che nessuna specie impara salendo di livello.',
    expectedQuery: `
      SELECT mosse.nome, mosse.categoria
      FROM mosse
      LEFT JOIN apprendimento ON apprendimento.mossa_id = mosse.id
      WHERE apprendimento.mossa_id IS NULL`,
    hints: [
      'Cerchi le mosse che non compaiono mai nella tabella apprendimento: devono restare nel risultato anche senza una riga corrispondente.',
      'Metti mosse a sinistra del LEFT JOIN, poi tieni le righe in cui la parte di apprendimento è rimasta vuota.',
    ],
    tables: ['mosse', 'apprendimento'],
  },
  {
    id: 'ex-064',
    chapter: 'join',
    difficulty: 'medio',
    keywords: ['SELECT', 'FROM', 'AS', 'JOIN'],
    title: 'Prima e dopo l’evoluzione',
    prompt:
      'Mostra il nome di ogni specie che si evolve da un’altra, insieme al nome della specie da cui si evolve. Le specie che non derivano da nessun’altra non compaiono.',
    expectedQuery: `
      SELECT evoluta.nome, origine.nome
      FROM specie AS evoluta
      JOIN specie AS origine ON evoluta.evolve_da_id = origine.id`,
    hints: [
      'I due nomi sono nella stessa tabella, ma in righe diverse: devi unire specie con sé stessa.',
      'Scrivi specie due volte e dai a ciascuna copia un alias diverso con AS, per esempio evoluta e origine. La chiave esterna evolve_da_id della prima corrisponde alla chiave primaria della seconda.',
    ],
    tables: ['specie'],
  },
  {
    id: 'ex-065',
    chapter: 'join',
    difficulty: 'medio',
    keywords: ['SELECT', 'FROM', 'AS', 'JOIN', 'WHERE'],
    title: 'Le strade di Eevee',
    prompt: 'Mostra il numero del Pokédex, il nome e il colore delle specie che si evolvono da Eevee.',
    expectedQuery: `
      SELECT evoluta.id, evoluta.nome, evoluta.colore
      FROM specie AS evoluta
      JOIN specie AS origine ON evoluta.evolve_da_id = origine.id
      WHERE origine.nome = 'Eevee'`,
    hints: [
      'Ogni evoluzione contiene in evolve_da_id il numero della specie di partenza. Per riconoscere Eevee dal nome serve una seconda copia della tabella specie.',
      'Assegna due alias alla tabella specie: filtra sul nome della copia che fa da origine e mostra le colonne dell’altra.',
    ],
    tables: ['specie'],
  },
  {
    id: 'ex-066',
    chapter: 'join',
    difficulty: 'medio',
    keywords: ['SELECT', 'FROM', 'AS', 'JOIN', 'WHERE', 'ORDER BY'],
    title: 'Crescere in fretta',
    prompt:
      'Mostra le evoluzioni che avvengono entro il livello 15 compreso: il nome della specie di partenza, il nome di quella che si ottiene e il livello. Ordina per livello e, a parità di livello, per nome della specie di partenza.',
    expectedQuery: `
      SELECT origine.nome, evoluta.nome, evoluta.livello_evoluzione
      FROM specie AS evoluta
      JOIN specie AS origine ON evoluta.evolve_da_id = origine.id
      WHERE evoluta.livello_evoluzione <= 15
      ORDER BY evoluta.livello_evoluzione, origine.nome`,
    hints: [
      'Ti servono due copie della tabella specie, una per la specie di partenza e una per quella che si ottiene.',
      'Il livello di evoluzione è registrato nella riga della specie che si ottiene: usa quella copia sia nel filtro sia nell’ordinamento.',
    ],
    tables: ['specie'],
  },
  {
    id: 'ex-067',
    chapter: 'join',
    difficulty: 'medio',
    keywords: ['SELECT', 'FROM', 'JOIN', 'WHERE', 'AND'],
    title: 'Veleni di Johto',
    prompt:
      'Mostra il nome delle specie introdotte nella generazione della regione Johto che hanno Veleno fra i loro tipi, come primo o come secondo.',
    expectedQuery: `
      SELECT specie.nome
      FROM specie
      JOIN generazioni ON specie.generazione_id = generazioni.id
      JOIN specie_tipi ON specie_tipi.specie_id = specie.id
      JOIN tipi ON specie_tipi.tipo_id = tipi.id
      WHERE generazioni.regione = 'Johto'
        AND tipi.nome = 'Veleno'`,
    hints: [
      'Le tabelle coinvolte sono quattro. La specie è collegata direttamente alla generazione, ma raggiunge il tipo solo attraverso specie_tipi.',
      'Scrivi i tre JOIN uno dopo l’altro, ciascuno con la sua condizione. La posizione del tipo non serve, perché vanno bene entrambe.',
    ],
    tables: ['specie', 'generazioni', 'specie_tipi', 'tipi'],
  },
  {
    id: 'ex-068',
    chapter: 'join',
    difficulty: 'medio',
    keywords: ['SELECT', 'FROM', 'JOIN', 'WHERE', 'AND'],
    title: 'Le lezioni più difficili',
    prompt:
      'Mostra il nome della specie, il nome della mossa e il livello per le mosse con potenza di almeno 120 imparate al livello 60 o più tardi.',
    expectedQuery: `
      SELECT specie.nome, mosse.nome, apprendimento.livello
      FROM apprendimento
      JOIN specie ON apprendimento.specie_id = specie.id
      JOIN mosse ON apprendimento.mossa_id = mosse.id
      WHERE mosse.potenza >= 120
        AND apprendimento.livello >= 60`,
    hints: [
      'La potenza appartiene alla mossa, il livello alla coppia formata da specie e mossa.',
      'Unisci le tre tabelle partendo da apprendimento, poi scrivi i due filtri in WHERE.',
    ],
    tables: ['apprendimento', 'specie', 'mosse'],
  },
  {
    id: 'ex-069',
    chapter: 'join',
    difficulty: 'medio',
    keywords: ['SELECT', 'DISTINCT', 'FROM', 'JOIN', 'WHERE'],
    title: 'Allievi dei draghi',
    prompt:
      'Mostra il nome delle specie che imparano almeno una mossa di tipo Drago, ciascuna una volta sola anche se ne impara più d’una.',
    expectedQuery: `
      SELECT DISTINCT specie.nome
      FROM apprendimento
      JOIN specie ON apprendimento.specie_id = specie.id
      JOIN mosse ON apprendimento.mossa_id = mosse.id
      JOIN tipi ON mosse.tipo_id = tipi.id
      WHERE tipi.nome = 'Drago'`,
    hints: [
      'Il tipo richiesto è quello della mossa, non quello della specie: la tabella specie_tipi non serve.',
      'Dopo i JOIN una specie compare una volta per ogni mossa di tipo Drago che impara. Elimina le ripetizioni con DISTINCT.',
    ],
    tables: ['apprendimento', 'specie', 'mosse', 'tipi'],
  },
  {
    id: 'ex-070',
    chapter: 'join',
    difficulty: 'medio',
    keywords: ['SELECT', 'DISTINCT', 'FROM', 'JOIN', 'WHERE', 'ORDER BY'],
    title: 'I colori del fuoco',
    prompt:
      'Mostra i colori delle specie che hanno Fuoco fra i loro tipi, ciascuno una volta sola, in ordine alfabetico.',
    expectedQuery: `
      SELECT DISTINCT specie.colore
      FROM specie
      JOIN specie_tipi ON specie_tipi.specie_id = specie.id
      JOIN tipi ON specie_tipi.tipo_id = tipi.id
      WHERE tipi.nome = 'Fuoco'
      ORDER BY specie.colore`,
    hints: [
      'Collega le specie ai loro tipi passando per specie_tipi, poi tieni solo il tipo Fuoco.',
      'Molte specie di tipo Fuoco hanno lo stesso colore: serve la parola chiave che elimina le righe uguali.',
    ],
    tables: ['specie', 'specie_tipi', 'tipi'],
  },
  {
    id: 'ex-071',
    chapter: 'join',
    difficulty: 'medio',
    keywords: ['SELECT', 'FROM', 'JOIN', 'WHERE', 'AND', 'ORDER BY', 'DESC'],
    title: 'Duri come la roccia',
    prompt:
      'Mostra il nome e la difesa delle specie che hanno Roccia fra i loro tipi e una difesa di almeno 100, dalla difesa più alta alla più bassa. A parità di difesa, in ordine alfabetico di nome.',
    expectedQuery: `
      SELECT specie.nome, specie.difesa
      FROM specie
      JOIN specie_tipi ON specie_tipi.specie_id = specie.id
      JOIN tipi ON specie_tipi.tipo_id = tipi.id
      WHERE tipi.nome = 'Roccia'
        AND specie.difesa >= 100
      ORDER BY specie.difesa DESC, specie.nome`,
    hints: [
      'Il nome del tipo si raggiunge con due JOIN, attraverso la tabella specie_tipi.',
      'Scrivi i due filtri in WHERE, poi i due criteri in ORDER BY: solo il primo è decrescente.',
    ],
    tables: ['specie', 'specie_tipi', 'tipi'],
  },
  {
    id: 'ex-072',
    chapter: 'join',
    difficulty: 'difficile',
    keywords: ['SELECT', 'FROM', 'LEFT JOIN', 'AND', 'WHERE'],
    title: 'Il secondo tipo, se c’è',
    prompt:
      'Mostra il nome di tutte le specie leggendarie, ciascuna una volta sola, con il nome del secondo tipo. Se la specie ha un solo tipo, la seconda colonna deve essere NULL.',
    expectedQuery: `
      SELECT specie.nome, tipi.nome
      FROM specie
      LEFT JOIN specie_tipi ON specie_tipi.specie_id = specie.id
        AND specie_tipi.posizione = 2
      LEFT JOIN tipi ON specie_tipi.tipo_id = tipi.id
      WHERE specie.leggendario = 1`,
    hints: [
      'Le specie con un solo tipo devono restare nel risultato, quindi i due collegamenti vanno fatti con LEFT JOIN.',
      'Se filtri posizione = 2 in WHERE, le righe riempite di NULL vengono scartate. Sposta la condizione nell’ON del primo LEFT JOIN.',
    ],
    tables: ['specie', 'specie_tipi', 'tipi'],
  },
  {
    id: 'ex-073',
    chapter: 'join',
    difficulty: 'difficile',
    keywords: ['SELECT', 'FROM', 'AS', 'JOIN', 'WHERE'],
    title: 'Famiglie fra due generazioni',
    prompt:
      'Alcune specie si evolvono da una specie introdotta in una generazione diversa. Mostra il nome della specie di partenza e il nome di quella che si ottiene.',
    expectedQuery: `
      SELECT origine.nome, evoluta.nome
      FROM specie AS evoluta
      JOIN specie AS origine ON evoluta.evolve_da_id = origine.id
      WHERE evoluta.generazione_id <> origine.generazione_id`,
    hints: [
      'Unisci la tabella specie con sé stessa attraverso evolve_da_id, usando due alias.',
      'Le due copie hanno ciascuna la propria generazione_id: dopo il JOIN puoi confrontarle fra loro in WHERE.',
    ],
    tables: ['specie'],
  },
  {
    id: 'ex-074',
    chapter: 'join',
    difficulty: 'difficile',
    keywords: ['SELECT', 'FROM', 'JOIN', 'WHERE', 'AND'],
    title: 'Colpi bui a Johto',
    prompt:
      'Considera le specie introdotte nella generazione della regione Johto e le mosse fisiche di tipo Buio con potenza di almeno 60. Mostra il nome della specie, il nome della mossa e il livello a cui la specie la impara.',
    expectedQuery: `
      SELECT specie.nome, mosse.nome, apprendimento.livello
      FROM apprendimento
      JOIN specie ON apprendimento.specie_id = specie.id
      JOIN generazioni ON specie.generazione_id = generazioni.id
      JOIN mosse ON apprendimento.mossa_id = mosse.id
      JOIN tipi ON mosse.tipo_id = tipi.id
      WHERE generazioni.regione = 'Johto'
        AND tipi.nome = 'Buio'
        AND mosse.categoria = 'fisica'
        AND mosse.potenza >= 60`,
    hints: [
      'Parti da apprendimento, che collega specie e mosse. Da specie si raggiunge generazioni, da mosse si raggiunge tipi: in tutto cinque tabelle.',
      'Scrivi un JOIN alla volta e controlla il risultato prima di aggiungere il successivo. I quattro filtri vanno tutti in WHERE.',
    ],
    tables: ['apprendimento', 'specie', 'generazioni', 'mosse', 'tipi'],
  },
  {
    id: 'ex-075',
    chapter: 'join',
    difficulty: 'difficile',
    keywords: ['SELECT', 'FROM', 'AS', 'JOIN'],
    title: 'Evoluzioni in tre stadi',
    prompt:
      'In alcune famiglie una specie si evolve in una seconda, che a sua volta si evolve in una terza. Per ogni catena di questo tipo mostra i tre nomi, dal primo stadio all’ultimo.',
    expectedQuery: `
      SELECT primo.nome, secondo.nome, terzo.nome
      FROM specie AS primo
      JOIN specie AS secondo ON secondo.evolve_da_id = primo.id
      JOIN specie AS terzo ON terzo.evolve_da_id = secondo.id`,
    hints: [
      'I tre nomi vengono da tre righe diverse della tabella specie: servono tre copie della tabella, ciascuna con il proprio alias.',
      'Ogni JOIN collega uno stadio al precedente: evolve_da_id della seconda specie indica la prima, evolve_da_id della terza indica la seconda.',
    ],
    tables: ['specie'],
  },
  {
    id: 'ex-076',
    chapter: 'join',
    difficulty: 'difficile',
    keywords: ['SELECT', 'FROM', 'JOIN', 'AS', 'WHERE', 'AND'],
    title: 'Fra il mare e il cielo',
    prompt: 'Mostra il nome delle specie che hanno sia il tipo Acqua sia il tipo Volante, in qualunque ordine.',
    expectedQuery: `
      SELECT specie.nome
      FROM specie
      JOIN specie_tipi AS legame_acqua ON legame_acqua.specie_id = specie.id
      JOIN tipi AS acqua ON legame_acqua.tipo_id = acqua.id
      JOIN specie_tipi AS legame_volante ON legame_volante.specie_id = specie.id
      JOIN tipi AS volante ON legame_volante.tipo_id = volante.id
      WHERE acqua.nome = 'Acqua'
        AND volante.nome = 'Volante'`,
    hints: [
      'In una stessa riga tipi.nome non può valere sia Acqua sia Volante, e OR trova anche le specie con uno solo dei due tipi.',
      'Unisci due volte la coppia di tabelle specie_tipi e tipi, con alias diversi: una coppia serve per il tipo Acqua, l’altra per il tipo Volante.',
    ],
    tables: ['specie', 'specie_tipi', 'tipi'],
  },
  {
    id: 'ex-077',
    chapter: 'join',
    difficulty: 'difficile',
    keywords: ['SELECT', 'FROM', 'JOIN', 'AND', 'WHERE'],
    title: 'Mosse del proprio tipo',
    prompt:
      'Mostra il nome della specie, il nome della mossa e il livello per le mosse imparate al livello 60 o più tardi che sono di uno dei tipi della specie.',
    expectedQuery: `
      SELECT specie.nome, mosse.nome, apprendimento.livello
      FROM apprendimento
      JOIN specie ON apprendimento.specie_id = specie.id
      JOIN mosse ON apprendimento.mossa_id = mosse.id
      JOIN specie_tipi ON specie_tipi.specie_id = specie.id
        AND specie_tipi.tipo_id = mosse.tipo_id
      WHERE apprendimento.livello >= 60`,
    hints: [
      'I tipi della specie sono in specie_tipi, il tipo della mossa in mosse.tipo_id. Il nome del tipo non è richiesto, quindi la tabella tipi non serve.',
      'La riga di specie_tipi da collegare deve soddisfare due condizioni insieme: riguardare quella specie e avere lo stesso tipo della mossa.',
    ],
    tables: ['apprendimento', 'specie', 'mosse', 'specie_tipi'],
  },
  {
    id: 'ex-078',
    chapter: 'join',
    difficulty: 'difficile',
    keywords: ['SELECT', 'FROM', 'AS', 'LEFT JOIN', 'WHERE', 'AND', 'IS NULL'],
    title: 'Senza famiglia',
    prompt:
      'Mostra il nome delle specie non leggendarie che nel catalogo non hanno legami di evoluzione: non si evolvono da nessuna specie e nessuna specie si evolve da loro.',
    expectedQuery: `
      SELECT specie.nome
      FROM specie
      LEFT JOIN specie AS evoluta ON evoluta.evolve_da_id = specie.id
      WHERE specie.evolve_da_id IS NULL
        AND evoluta.id IS NULL
        AND specie.leggendario = 0`,
    hints: [
      'La prima condizione si legge nella riga della specie, in evolve_da_id. Per la seconda devi cercare, in una seconda copia della tabella, le righe che si evolvono da quella specie.',
      'Con un LEFT JOIN verso la seconda copia, le specie senza evoluzioni restano nel risultato con NULL in tutte le colonne di quella copia.',
    ],
    tables: ['specie'],
  },
  {
    id: 'ex-079',
    chapter: 'join',
    difficulty: 'difficile',
    keywords: ['SELECT', 'FROM', 'LEFT JOIN', 'AND', 'WHERE', 'IS NULL'],
    title: 'Tipi senza mosse speciali',
    prompt: 'Ogni tipo ha almeno una mossa nel catalogo. Mostra il nome dei tipi che non ne hanno nessuna di categoria «speciale».',
    expectedQuery: `
      SELECT tipi.nome
      FROM tipi
      LEFT JOIN mosse ON mosse.tipo_id = tipi.id
        AND mosse.categoria = 'speciale'
      WHERE mosse.id IS NULL`,
    hints: [
      'Il filtro mosse.categoria <> \'speciale\' non risponde alla domanda: trova i tipi che hanno anche mosse di altre categorie.',
      'Collega a ogni tipo soltanto le sue mosse speciali, scrivendo la condizione sulla categoria nell’ON di un LEFT JOIN. Poi cerca i tipi rimasti senza corrispondenza.',
    ],
    tables: ['tipi', 'mosse'],
  },
  {
    id: 'ex-080',
    chapter: 'join',
    difficulty: 'difficile',
    keywords: ['SELECT', 'FROM', 'AS', 'JOIN', 'WHERE', 'AND', 'ORDER BY'],
    title: 'Lezioni a confronto',
    prompt:
      'Squirtle e Blastoise imparano alcune mosse uguali, a volte a livelli diversi. Mostra il nome di ogni mossa che imparano entrambi, il livello a cui la impara Squirtle e quello a cui la impara Blastoise, in ordine alfabetico di mossa.',
    expectedQuery: `
      SELECT mosse.nome, lezione_squirtle.livello, lezione_blastoise.livello
      FROM mosse
      JOIN apprendimento AS lezione_squirtle ON lezione_squirtle.mossa_id = mosse.id
      JOIN specie AS squirtle ON lezione_squirtle.specie_id = squirtle.id
      JOIN apprendimento AS lezione_blastoise ON lezione_blastoise.mossa_id = mosse.id
      JOIN specie AS blastoise ON lezione_blastoise.specie_id = blastoise.id
      WHERE squirtle.nome = 'Squirtle'
        AND blastoise.nome = 'Blastoise'
      ORDER BY mosse.nome`,
    hints: [
      'I due livelli sono in due righe diverse della tabella apprendimento, che hanno in comune la mossa.',
      'Unisci due volte apprendimento e specie alla stessa mossa, con alias diversi: una coppia per Squirtle, l’altra per Blastoise.',
    ],
    tables: ['mosse', 'apprendimento', 'specie'],
  },

  // Aggregazioni
  {
    id: 'ex-081',
    chapter: 'aggregazioni',
    difficulty: 'facile',
    keywords: ['SELECT', 'COUNT', 'FROM'],
    title: 'Quante specie in catalogo',
    prompt: 'Conta le specie registrate nel catalogo della ludoteca.',
    expectedQuery: `
      SELECT COUNT(*)
      FROM specie`,
    hints: [
      'La tabella specie ha una riga per ogni specie: contare le specie significa contare le righe.',
      'Una funzione di aggregazione riassume molte righe in un solo valore. Quella che conta le righe è COUNT, con un asterisco fra le parentesi.',
    ],
    tables: ['specie'],
  },
  {
    id: 'ex-082',
    chapter: 'aggregazioni',
    difficulty: 'facile',
    keywords: ['SELECT', 'COUNT', 'FROM', 'WHERE'],
    title: 'Mosse che non colpiscono',
    prompt: 'Conta le mosse di categoria «stato».',
    expectedQuery: `
      SELECT COUNT(*)
      FROM mosse
      WHERE categoria = 'stato'`,
    hints: [
      'Il conteggio riguarda soltanto una parte delle righe della tabella mosse.',
      'WHERE sceglie le righe prima che COUNT le conti: scrivi il filtro sulla categoria come in una query senza aggregazioni.',
    ],
    tables: ['mosse'],
  },
  {
    id: 'ex-083',
    chapter: 'aggregazioni',
    difficulty: 'facile',
    keywords: ['SELECT', 'ROUND', 'AVG', 'FROM'],
    title: 'L’altezza media',
    prompt: 'Calcola l’altezza media delle specie in metri, arrotondata a due decimali.',
    expectedQuery: `
      SELECT ROUND(AVG(altezza_m), 2)
      FROM specie`,
    hints: [
      'La funzione AVG calcola la media dei valori di una colonna numerica.',
      'Una funzione può ricevere il risultato di un’altra: passa a ROUND la media come primo valore e il numero di decimali come secondo.',
    ],
    tables: ['specie'],
  },
  {
    id: 'ex-084',
    chapter: 'aggregazioni',
    difficulty: 'facile',
    keywords: ['SELECT', 'MIN', 'MAX', 'FROM'],
    title: 'Dal più leggero al più pesante',
    prompt: 'Mostra in una sola riga il peso minimo e il peso massimo registrati fra le specie.',
    expectedQuery: `
      SELECT MIN(peso_kg), MAX(peso_kg)
      FROM specie`,
    hints: [
      'Il valore più piccolo e quello più grande di una colonna si ottengono con due funzioni di aggregazione diverse.',
      'Le due funzioni sono MIN e MAX. Nella stessa SELECT ne puoi scrivere più d’una, separate da una virgola.',
    ],
    tables: ['specie'],
  },
  {
    id: 'ex-085',
    chapter: 'aggregazioni',
    difficulty: 'facile',
    keywords: ['SELECT', 'SUM', 'FROM', 'WHERE'],
    title: 'Leggende sulla bilancia',
    prompt: 'Calcola il peso complessivo in chilogrammi delle specie leggendarie, contando un esemplare per specie.',
    expectedQuery: `
      SELECT SUM(peso_kg)
      FROM specie
      WHERE leggendario = 1`,
    hints: [
      'La somma dei valori di una colonna si calcola con SUM. Il numero di righe, che si ottiene con COUNT, qui non serve.',
      'Tieni con WHERE le sole specie leggendarie, riconoscibili dal valore 1, e somma la colonna peso_kg.',
    ],
    tables: ['specie'],
  },
  {
    id: 'ex-086',
    chapter: 'aggregazioni',
    difficulty: 'facile',
    keywords: ['SELECT', 'COUNT', 'FROM'],
    title: 'Evoluzioni con un livello',
    prompt: 'Conta le specie per cui è registrato un livello di evoluzione.',
    expectedQuery: `
      SELECT COUNT(livello_evoluzione)
      FROM specie`,
    hints: [
      'In molte righe il livello di evoluzione è NULL: COUNT(*) conterebbe anche quelle.',
      'Se fra le parentesi di COUNT scrivi il nome di una colonna, le righe in cui la colonna è NULL non vengono contate.',
    ],
    tables: ['specie'],
  },
  {
    id: 'ex-087',
    chapter: 'aggregazioni',
    difficulty: 'facile',
    keywords: ['SELECT', 'COUNT', 'DISTINCT', 'FROM'],
    title: 'Quanti colori diversi',
    prompt: 'Conta i colori diversi che compaiono fra le specie.',
    expectedQuery: `
      SELECT COUNT(DISTINCT colore)
      FROM specie`,
    hints: [
      'Lo stesso colore compare in molte righe, ma va contato una volta sola.',
      'DISTINCT si può scrivere anche dentro le parentesi di COUNT, prima del nome della colonna.',
    ],
    tables: ['specie'],
  },
  {
    id: 'ex-088',
    chapter: 'aggregazioni',
    difficulty: 'facile',
    keywords: ['SELECT', 'COUNT', 'FROM', 'GROUP BY'],
    title: 'Un colore, tante specie',
    prompt: 'Per ogni colore mostra il colore e il numero di specie che lo hanno.',
    expectedQuery: `
      SELECT colore, COUNT(*)
      FROM specie
      GROUP BY colore`,
    hints: [
      'Serve un conteggio separato per ciascun colore: le righe vanno prima divise in gruppi.',
      'GROUP BY forma un gruppo per ogni valore della colonna indicata, e COUNT(*) conta le righe di ciascun gruppo.',
    ],
    tables: ['specie'],
  },
  {
    id: 'ex-089',
    chapter: 'aggregazioni',
    difficulty: 'facile',
    keywords: ['SELECT', 'SUM', 'FROM', 'GROUP BY'],
    title: 'La riserva di PP',
    prompt: 'Per ogni categoria di mosse mostra la categoria e la somma dei PP delle sue mosse.',
    expectedQuery: `
      SELECT categoria, SUM(pp)
      FROM mosse
      GROUP BY categoria`,
    hints: [
      'Il risultato ha una riga per categoria: le mosse vanno raggruppate su quella colonna.',
      'Dopo GROUP BY ogni funzione di aggregazione lavora sul singolo gruppo. Qui serve quella che somma i valori.',
    ],
    tables: ['mosse'],
  },
  {
    id: 'ex-090',
    chapter: 'aggregazioni',
    difficulty: 'facile',
    keywords: ['SELECT', 'MAX', 'FROM', 'GROUP BY', 'ORDER BY'],
    title: 'Il primato di ogni colore',
    prompt:
      'Per ogni colore mostra il colore e la velocità più alta raggiunta dalle sue specie, in ordine alfabetico di colore.',
    expectedQuery: `
      SELECT colore, MAX(velocita)
      FROM specie
      GROUP BY colore
      ORDER BY colore`,
    hints: [
      'Dividi le specie in gruppi con lo stesso colore e cerca il valore massimo dentro ciascun gruppo.',
      'ORDER BY si scrive dopo GROUP BY e ordina le righe del risultato, una per gruppo.',
    ],
    tables: ['specie'],
  },
  {
    id: 'ex-091',
    chapter: 'aggregazioni',
    difficulty: 'facile',
    keywords: ['SELECT', 'ROUND', 'AVG', 'FROM', 'GROUP BY'],
    title: 'Mosse precise e meno precise',
    prompt:
      'Per ogni categoria di mosse mostra la categoria e la precisione media, arrotondata a un decimale. Le mosse senza una precisione registrata non entrano nella media.',
    expectedQuery: `
      SELECT categoria, ROUND(AVG(precisione), 1)
      FROM mosse
      GROUP BY categoria`,
    hints: [
      'Serve una media per ciascuna categoria: raggruppa le mosse prima di calcolarla.',
      'AVG ignora da sola i valori NULL, quindi non occorre un filtro. Passa il suo risultato a ROUND.',
    ],
    tables: ['mosse'],
  },
  {
    id: 'ex-092',
    chapter: 'aggregazioni',
    difficulty: 'facile',
    keywords: ['SELECT', 'MIN', 'MAX', 'FROM'],
    title: 'La prima e l’ultima uscita',
    prompt:
      'Mostra in una sola riga la data di uscita giapponese più antica e quella più recente fra le generazioni.',
    expectedQuery: `
      SELECT MIN(uscita_giappone), MAX(uscita_giappone)
      FROM generazioni`,
    hints: [
      'Le date sono testi nella forma AAAA-MM-GG, che in ordine alfabetico sono anche in ordine cronologico.',
      'MIN e MAX funzionano anche sui testi: la data più antica è la minima, la più recente è la massima.',
    ],
    tables: ['generazioni'],
  },
  {
    id: 'ex-093',
    chapter: 'aggregazioni',
    difficulty: 'medio',
    keywords: ['SELECT', 'ROUND', 'AVG', 'FROM', 'JOIN', 'GROUP BY'],
    title: 'Pesi medi a confronto',
    prompt:
      'Per ogni regione con specie in catalogo mostra il nome della regione e il peso medio delle specie introdotte nella sua generazione, arrotondato a un decimale.',
    expectedQuery: `
      SELECT generazioni.regione, ROUND(AVG(specie.peso_kg), 1)
      FROM specie
      JOIN generazioni ON specie.generazione_id = generazioni.id
      GROUP BY generazioni.id, generazioni.regione`,
    hints: [
      'Il peso è nella tabella specie, la regione nella tabella generazioni: prima unisci le due tabelle, poi raggruppa.',
      'Dopo il JOIN ogni riga contiene una specie con la sua regione. Forma un gruppo per regione e calcola la media dei pesi.',
    ],
    tables: ['specie', 'generazioni'],
  },
  {
    id: 'ex-094',
    chapter: 'aggregazioni',
    difficulty: 'medio',
    keywords: ['SELECT', 'COUNT', 'FROM', 'JOIN', 'GROUP BY', 'ORDER BY', 'DESC'],
    title: 'I tipi più comuni',
    prompt:
      'Per ogni tipo mostra il nome e il numero di specie che lo hanno, come primo o come secondo tipo, dal tipo più comune al più raro. A parità di numero, in ordine alfabetico di tipo.',
    expectedQuery: `
      SELECT tipi.nome, COUNT(*)
      FROM tipi
      JOIN specie_tipi ON specie_tipi.tipo_id = tipi.id
      GROUP BY tipi.id, tipi.nome
      ORDER BY COUNT(*) DESC, tipi.nome`,
    hints: [
      'Ogni riga di specie_tipi collega una specie a un suo tipo: per ogni tipo basta contare queste righe, senza usare la tabella specie.',
      'In ORDER BY puoi scrivere la stessa funzione di aggregazione usata in SELECT, seguita da DESC, e poi il secondo criterio.',
    ],
    tables: ['tipi', 'specie_tipi'],
  },
  {
    id: 'ex-095',
    chapter: 'aggregazioni',
    difficulty: 'medio',
    keywords: ['SELECT', 'COUNT', 'FROM', 'JOIN', 'GROUP BY', 'HAVING'],
    title: 'Tipi con molte mosse',
    prompt: 'Mostra il nome dei tipi che hanno almeno 10 mosse nel catalogo, con il numero di mosse.',
    expectedQuery: `
      SELECT tipi.nome, COUNT(*)
      FROM mosse
      JOIN tipi ON mosse.tipo_id = tipi.id
      GROUP BY tipi.id, tipi.nome
      HAVING COUNT(*) >= 10`,
    hints: [
      'La condizione riguarda il numero di mosse di un gruppo, che si conosce solo dopo il raggruppamento.',
      'WHERE filtra le righe prima che si formino i gruppi. Per scartare gruppi interi serve HAVING, scritto dopo GROUP BY.',
    ],
    tables: ['mosse', 'tipi'],
  },
  {
    id: 'ex-096',
    chapter: 'aggregazioni',
    difficulty: 'medio',
    keywords: ['SELECT', 'ROUND', 'AVG', 'FROM', 'JOIN', 'WHERE', 'IS NOT NULL', 'GROUP BY'],
    title: 'Quanto picchia ogni tipo',
    prompt:
      'Per ogni tipo mostra il nome e la potenza media delle sue mosse, arrotondata a un decimale. Considera solo le mosse con una potenza registrata: i tipi che non ne hanno nessuna non devono comparire.',
    expectedQuery: `
      SELECT tipi.nome, ROUND(AVG(mosse.potenza), 1)
      FROM mosse
      JOIN tipi ON mosse.tipo_id = tipi.id
      WHERE mosse.potenza IS NOT NULL
      GROUP BY tipi.id, tipi.nome`,
    hints: [
      'AVG ignora i valori NULL, ma un tipo con sole potenze mancanti forma comunque un gruppo, con media NULL.',
      'Scarta le mosse senza potenza prima del raggruppamento, con un WHERE fra il JOIN e GROUP BY.',
    ],
    tables: ['mosse', 'tipi'],
  },
  {
    id: 'ex-097',
    chapter: 'aggregazioni',
    difficulty: 'medio',
    keywords: ['SELECT', 'COUNT', 'FROM', 'JOIN', 'GROUP BY', 'HAVING', 'ORDER BY', 'DESC'],
    title: 'Gli allievi migliori',
    prompt:
      'Mostra il nome delle specie che imparano almeno 14 mosse salendo di livello e il numero di mosse, dal più alto al più basso. A parità di numero, in ordine alfabetico di specie.',
    expectedQuery: `
      SELECT specie.nome, COUNT(*)
      FROM apprendimento
      JOIN specie ON apprendimento.specie_id = specie.id
      GROUP BY specie.id, specie.nome
      HAVING COUNT(*) >= 14
      ORDER BY COUNT(*) DESC, specie.nome`,
    hints: [
      'Nella tabella apprendimento ogni riga è una mossa imparata da una specie: raggruppa per specie e conta le righe.',
      'L’ordine delle clausole è GROUP BY, HAVING, ORDER BY. Il conteggio compare in SELECT, nella condizione e nell’ordinamento.',
    ],
    tables: ['apprendimento', 'specie'],
  },
  {
    id: 'ex-098',
    chapter: 'aggregazioni',
    difficulty: 'medio',
    keywords: ['SELECT', 'COUNT', 'FROM', 'JOIN', 'GROUP BY', 'ORDER BY', 'DESC', 'LIMIT'],
    title: 'Le mosse più insegnate',
    prompt:
      'Mostra il nome delle cinque mosse imparate dal maggior numero di specie, con il numero di specie, in ordine decrescente di numero.',
    expectedQuery: `
      SELECT mosse.nome, COUNT(*)
      FROM apprendimento
      JOIN mosse ON apprendimento.mossa_id = mosse.id
      GROUP BY mosse.id, mosse.nome
      ORDER BY COUNT(*) DESC
      LIMIT 5`,
    hints: [
      'Ogni specie compare al massimo una volta per ciascuna mossa: contare le righe di un gruppo equivale a contare le specie.',
      'Raggruppa per mossa, ordina i gruppi per conteggio decrescente e tieni solo le prime righe.',
    ],
    tables: ['apprendimento', 'mosse'],
  },
  {
    id: 'ex-099',
    chapter: 'aggregazioni',
    difficulty: 'medio',
    keywords: ['SELECT', 'COUNT', 'FROM', 'WHERE', 'IS NOT NULL', 'GROUP BY', 'HAVING', 'ORDER BY', 'DESC'],
    title: 'Livelli affollati',
    prompt:
      'Mostra i livelli di evoluzione comuni ad almeno quattro specie, con il numero di specie, dal livello più frequente al meno frequente. A parità di numero, dal livello più basso. Le specie senza un livello di evoluzione non vanno considerate.',
    expectedQuery: `
      SELECT livello_evoluzione, COUNT(*)
      FROM specie
      WHERE livello_evoluzione IS NOT NULL
      GROUP BY livello_evoluzione
      HAVING COUNT(*) >= 4
      ORDER BY COUNT(*) DESC, livello_evoluzione`,
    hints: [
      'GROUP BY riunisce in un solo gruppo tutte le righe in cui la colonna è NULL: senza un filtro quel gruppo entra nel risultato.',
      'Servono due filtri: quello sul valore mancante riguarda le singole righe e va in WHERE, quello sul conteggio riguarda i gruppi e va in HAVING.',
    ],
    tables: ['specie'],
  },
  {
    id: 'ex-100',
    chapter: 'aggregazioni',
    difficulty: 'medio',
    keywords: ['SELECT', 'COUNT', 'FROM', 'JOIN', 'GROUP BY', 'ORDER BY'],
    title: 'Colori per regione',
    prompt:
      'Per ogni combinazione di regione e colore presente fra le specie mostra la regione, il colore e il numero di specie. Ordina per regione e poi per colore, entrambi in ordine alfabetico.',
    expectedQuery: `
      SELECT generazioni.regione, specie.colore, COUNT(*)
      FROM specie
      JOIN generazioni ON specie.generazione_id = generazioni.id
      GROUP BY generazioni.regione, specie.colore
      ORDER BY generazioni.regione, specie.colore`,
    hints: [
      'Un gruppo può dipendere da due colonne insieme: le specie blu di Kanto e quelle blu di Johto formano due gruppi distinti.',
      'Scrivi le due colonne in GROUP BY, separate da una virgola, e le stesse due in SELECT e in ORDER BY.',
    ],
    tables: ['specie', 'generazioni'],
  },
  {
    id: 'ex-101',
    chapter: 'aggregazioni',
    difficulty: 'medio',
    keywords: ['SELECT', 'ROUND', 'AVG', 'JULIANDAY', 'FROM'],
    title: 'L’attesa media',
    prompt:
      'Calcola quanti giorni sono passati in media fra l’uscita di una generazione in Giappone e la sua uscita in Europa. Arrotonda la media a un decimale.',
    expectedQuery: `
      SELECT ROUND(AVG(JULIANDAY(uscita_europa) - JULIANDAY(uscita_giappone)), 1)
      FROM generazioni`,
    hints: [
      'Per ogni riga puoi calcolare i giorni di attesa come differenza fra due date convertite in numeri con JULIANDAY.',
      'AVG accetta anche un’espressione: fra le sue parentesi puoi scrivere l’intera sottrazione. L’arrotondamento si applica alla fine, alla media.',
    ],
    tables: ['generazioni'],
  },
  {
    id: 'ex-102',
    chapter: 'aggregazioni',
    difficulty: 'medio',
    keywords: ['SELECT', 'COUNT', 'FROM', 'AS', 'JOIN', 'GROUP BY', 'HAVING'],
    title: 'Strade che si dividono',
    prompt:
      'Mostra il nome delle specie che possono evolversi direttamente in almeno due specie diverse, con il numero di evoluzioni possibili.',
    expectedQuery: `
      SELECT origine.nome, COUNT(*)
      FROM specie AS evoluta
      JOIN specie AS origine ON evoluta.evolve_da_id = origine.id
      GROUP BY origine.id, origine.nome
      HAVING COUNT(*) >= 2`,
    hints: [
      'Unisci la tabella specie con sé stessa, con due alias: ottieni una riga per ogni evoluzione, con la specie di partenza e quella di arrivo.',
      'Raggruppa per specie di partenza. Il numero di righe del gruppo è il numero di evoluzioni possibili, da controllare in HAVING.',
    ],
    tables: ['specie'],
  },
  {
    id: 'ex-103',
    chapter: 'aggregazioni',
    difficulty: 'medio',
    keywords: ['SELECT', 'ROUND', 'AVG', 'FROM', 'WHERE', 'GROUP BY', 'HAVING'],
    title: 'Colori pesanti',
    prompt:
      'Senza considerare le specie leggendarie, mostra i colori le cui specie pesano in media più di 40 chilogrammi, con il peso medio arrotondato a un decimale.',
    expectedQuery: `
      SELECT colore, ROUND(AVG(peso_kg), 1)
      FROM specie
      WHERE leggendario = 0
      GROUP BY colore
      HAVING AVG(peso_kg) > 40`,
    hints: [
      'Le specie leggendarie vanno tolte prima di calcolare le medie, altrimenti le cambiano. Il limite di 40 chilogrammi si applica invece alla media del gruppo.',
      'Ti servono sia WHERE sia HAVING: il primo si scrive prima di GROUP BY, il secondo dopo.',
    ],
    tables: ['specie'],
  },
  {
    id: 'ex-104',
    chapter: 'aggregazioni',
    difficulty: 'medio',
    keywords: ['SELECT', 'MAX', 'FROM', 'JOIN', 'GROUP BY'],
    title: 'La difesa migliore di ogni tipo',
    prompt: 'Per ogni tipo mostra il nome e il valore di difesa più alto fra le specie che lo hanno, come primo o come secondo tipo.',
    expectedQuery: `
      SELECT tipi.nome, MAX(specie.difesa)
      FROM specie
      JOIN specie_tipi ON specie_tipi.specie_id = specie.id
      JOIN tipi ON specie_tipi.tipo_id = tipi.id
      GROUP BY tipi.id, tipi.nome`,
    hints: [
      'La difesa è in specie e il nome del tipo in tipi: le due tabelle si collegano attraverso specie_tipi.',
      'Dopo i due JOIN una specie con due tipi compare in due righe, quindi entra in entrambi i gruppi. Raggruppa per tipo e prendi il massimo.',
    ],
    tables: ['specie', 'specie_tipi', 'tipi'],
  },
  {
    id: 'ex-105',
    chapter: 'aggregazioni',
    difficulty: 'medio',
    keywords: ['SELECT', 'COUNT', 'FROM', 'JOIN', 'GROUP BY'],
    title: 'Presenti e mancanti',
    prompt:
      'La percentuale di femmine manca per le specie senza sesso. Per ogni regione con specie in catalogo mostra il nome della regione, il numero totale di specie e il numero di specie senza sesso.',
    expectedQuery: `
      SELECT generazioni.regione, COUNT(*), COUNT(*) - COUNT(specie.percentuale_femmine)
      FROM specie
      JOIN generazioni ON specie.generazione_id = generazioni.id
      GROUP BY generazioni.id, generazioni.regione`,
    hints: [
      'Un WHERE sulle specie senza sesso falserebbe il totale: i due conteggi devono partire dalle stesse righe.',
      'COUNT(*) conta tutte le righe del gruppo, COUNT di una colonna salta quelle in cui è NULL. La differenza fra i due conteggi è il numero dei valori mancanti.',
    ],
    tables: ['specie', 'generazioni'],
  },
  {
    id: 'ex-106',
    chapter: 'aggregazioni',
    difficulty: 'medio',
    keywords: ['SELECT', 'MIN', 'MAX', 'FROM', 'JOIN', 'WHERE', 'GROUP BY'],
    title: 'Quando si imparano le mosse Drago',
    prompt:
      'Per ogni mossa di tipo Drago che almeno una specie impara salendo di livello mostra il nome, il livello più basso e il livello più alto a cui viene imparata.',
    expectedQuery: `
      SELECT mosse.nome, MIN(apprendimento.livello), MAX(apprendimento.livello)
      FROM apprendimento
      JOIN mosse ON apprendimento.mossa_id = mosse.id
      JOIN tipi ON mosse.tipo_id = tipi.id
      WHERE tipi.nome = 'Drago'
      GROUP BY mosse.id, mosse.nome`,
    hints: [
      'Il livello è nella tabella apprendimento, il nome della mossa in mosse e il nome del tipo in tipi.',
      'Filtra il tipo con WHERE, poi forma un gruppo per mossa e calcola il minimo e il massimo del livello.',
    ],
    tables: ['apprendimento', 'mosse', 'tipi'],
  },
  {
    id: 'ex-107',
    chapter: 'aggregazioni',
    difficulty: 'medio',
    keywords: ['SELECT', 'COUNT', 'DISTINCT', 'FROM', 'JOIN', 'GROUP BY', 'ORDER BY', 'DESC'],
    title: 'I tipi più variopinti',
    prompt:
      'Per ogni tipo mostra il nome e il numero di colori diversi fra le specie che lo hanno, dal numero più alto al più basso. A parità di numero, in ordine alfabetico di tipo.',
    expectedQuery: `
      SELECT tipi.nome, COUNT(DISTINCT specie.colore)
      FROM specie
      JOIN specie_tipi ON specie_tipi.specie_id = specie.id
      JOIN tipi ON specie_tipi.tipo_id = tipi.id
      GROUP BY tipi.id, tipi.nome
      ORDER BY COUNT(DISTINCT specie.colore) DESC, tipi.nome`,
    hints: [
      'Se conti le righe di un gruppo ottieni le specie del tipo; due specie dello stesso colore vanno invece contate una volta sola.',
      'Scrivi DISTINCT dentro le parentesi di COUNT, davanti alla colonna colore, e usa la stessa espressione in ORDER BY.',
    ],
    tables: ['specie', 'specie_tipi', 'tipi'],
  },
  {
    id: 'ex-108',
    chapter: 'aggregazioni',
    difficulty: 'difficile',
    keywords: ['SELECT', 'COUNT', 'FROM', 'LEFT JOIN', 'GROUP BY', 'ORDER BY'],
    title: 'Lo stato del catalogo',
    prompt:
      'Per ogni generazione registrata mostra il numero della generazione, la regione e quante specie sono in catalogo, comprese le generazioni che non ne hanno ancora nessuna. Ordina per numero della generazione.',
    expectedQuery: `
      SELECT generazioni.id, generazioni.regione, COUNT(specie.id)
      FROM generazioni
      LEFT JOIN specie ON specie.generazione_id = generazioni.id
      GROUP BY generazioni.id, generazioni.regione
      ORDER BY generazioni.id`,
    hints: [
      'Con un JOIN semplice le generazioni senza specie spariscono: parti da generazioni e usa un LEFT JOIN.',
      'Per una generazione vuota il LEFT JOIN produce comunque una riga, che COUNT(*) conterebbe. Conta invece una colonna di specie che in quella riga è NULL.',
    ],
    tables: ['generazioni', 'specie'],
  },
  {
    id: 'ex-109',
    chapter: 'aggregazioni',
    difficulty: 'difficile',
    keywords: ['SELECT', 'COUNT', 'FROM', 'LEFT JOIN', 'AND', 'GROUP BY'],
    title: 'Mosse speciali, anche zero',
    prompt:
      'Per ogni tipo mostra il nome e il numero di mosse di categoria «speciale». I tipi che non ne hanno devono comparire con il valore 0.',
    expectedQuery: `
      SELECT tipi.nome, COUNT(mosse.id)
      FROM tipi
      LEFT JOIN mosse ON mosse.tipo_id = tipi.id
        AND mosse.categoria = 'speciale'
      GROUP BY tipi.id, tipi.nome`,
    hints: [
      'Un LEFT JOIN conserva tutti i tipi, ma un filtro sulla categoria scritto in WHERE elimina di nuovo quelli senza mosse speciali.',
      'Sposta la condizione sulla categoria nell’ON del LEFT JOIN e conta una colonna di mosse, che è NULL quando non c’è corrispondenza.',
    ],
    tables: ['tipi', 'mosse'],
  },
  {
    id: 'ex-110',
    chapter: 'aggregazioni',
    difficulty: 'difficile',
    keywords: ['SELECT', 'CASE', 'AS', 'COUNT', 'FROM', 'GROUP BY'],
    title: 'Quante specie per fascia di peso',
    prompt:
      'Dividi le specie in tre fasce di peso: «leggera» sotto i 10 chilogrammi, «media» da 10 chilogrammi compresi a 100 esclusi, «pesante» da 100 in su. Per ogni fascia mostra il nome e il numero di specie.',
    expectedQuery: `
      SELECT CASE
               WHEN peso_kg < 10 THEN 'leggera'
               WHEN peso_kg < 100 THEN 'media'
               ELSE 'pesante'
             END AS fascia,
             COUNT(*)
      FROM specie
      GROUP BY fascia`,
    hints: [
      'La fascia non è una colonna del database: costruiscila con CASE, come se dovessi mostrarla accanto a ogni specie.',
      'Si può raggruppare anche per un valore calcolato. In SQLite basta dargli un alias con AS e scrivere l’alias in GROUP BY.',
    ],
    tables: ['specie'],
  },
  {
    id: 'ex-111',
    chapter: 'aggregazioni',
    difficulty: 'difficile',
    keywords: ['SELECT', 'SUM', 'CASE', 'FROM', 'JOIN', 'GROUP BY'],
    title: 'Tre categorie, tre colonne',
    prompt:
      'Per ogni tipo mostra in una sola riga il nome, il numero di mosse fisiche, il numero di mosse speciali e il numero di mosse di stato. Se di una categoria non ce ne sono, il valore deve essere 0.',
    expectedQuery: `
      SELECT tipi.nome,
             SUM(CASE WHEN mosse.categoria = 'fisica' THEN 1 ELSE 0 END),
             SUM(CASE WHEN mosse.categoria = 'speciale' THEN 1 ELSE 0 END),
             SUM(CASE WHEN mosse.categoria = 'stato' THEN 1 ELSE 0 END)
      FROM mosse
      JOIN tipi ON mosse.tipo_id = tipi.id
      GROUP BY tipi.id, tipi.nome`,
    hints: [
      'Raggruppando per tipo e categoria otterresti fino a tre righe per tipo. Qui il gruppo è il tipo, e ogni colonna conta solo una parte delle sue mosse.',
      'Un CASE può valere 1 per le mosse della categoria cercata e 0 per le altre: la somma di questi valori è il conteggio. Scrivine uno per categoria.',
    ],
    tables: ['mosse', 'tipi'],
  },
  {
    id: 'ex-112',
    chapter: 'aggregazioni',
    difficulty: 'difficile',
    keywords: ['SELECT', 'COUNT', 'FROM', 'JOIN', 'LEFT JOIN', 'WHERE', 'GROUP BY', 'ORDER BY', 'DESC'],
    title: 'Chi impara a volare',
    prompt:
      'Per ogni mossa di tipo Volante mostra il nome e il numero di specie che la imparano salendo di livello, comprese le mosse che nessuna specie impara. Ordina dal numero più alto al più basso e, a parità di numero, per nome della mossa.',
    expectedQuery: `
      SELECT mosse.nome, COUNT(apprendimento.specie_id)
      FROM mosse
      JOIN tipi ON mosse.tipo_id = tipi.id
      LEFT JOIN apprendimento ON apprendimento.mossa_id = mosse.id
      WHERE tipi.nome = 'Volante'
      GROUP BY mosse.id, mosse.nome
      ORDER BY COUNT(apprendimento.specie_id) DESC, mosse.nome`,
    hints: [
      'Ogni mossa ha un tipo, quindi per tipi basta un JOIN. Una mossa può invece non comparire mai in apprendimento.',
      'Collega apprendimento con un LEFT JOIN e conta una sua colonna. Il filtro sul tipo può restare in WHERE, perché non riguarda la tabella di destra del LEFT JOIN.',
    ],
    tables: ['mosse', 'tipi', 'apprendimento'],
  },
  {
    id: 'ex-113',
    chapter: 'aggregazioni',
    difficulty: 'difficile',
    keywords: ['SELECT', 'COUNT', 'FROM', 'JOIN', 'WHERE', 'GROUP BY', 'HAVING'],
    title: 'Specialisti di un tipo',
    prompt:
      'Mostra le specie che imparano almeno 7 mosse di uno stesso tipo, escluse le mosse di tipo Normale: il nome della specie, il nome del tipo delle mosse e il loro numero.',
    expectedQuery: `
      SELECT specie.nome, tipi.nome, COUNT(*)
      FROM apprendimento
      JOIN specie ON apprendimento.specie_id = specie.id
      JOIN mosse ON apprendimento.mossa_id = mosse.id
      JOIN tipi ON mosse.tipo_id = tipi.id
      WHERE tipi.nome <> 'Normale'
      GROUP BY specie.id, specie.nome, tipi.id, tipi.nome
      HAVING COUNT(*) >= 7`,
    hints: [
      'Il tipo da considerare è quello della mossa, non quello della specie. Il conteggio va fatto per ogni coppia formata da specie e tipo di mossa.',
      'Unisci apprendimento, specie, mosse e tipi, poi raggruppa insieme per specie e per tipo. Il tipo Normale si esclude in WHERE, il numero minimo si controlla in HAVING.',
    ],
    tables: ['apprendimento', 'specie', 'mosse', 'tipi'],
  },
  {
    id: 'ex-114',
    chapter: 'aggregazioni',
    difficulty: 'difficile',
    keywords: ['SELECT', 'ROUND', 'SUM', 'COUNT', 'FROM', 'GROUP BY', 'HAVING'],
    title: 'Il colore delle leggende',
    prompt:
      'Per ogni colore con almeno una specie leggendaria mostra il colore e la percentuale di specie leggendarie sul totale delle specie di quel colore, arrotondata a un decimale.',
    expectedQuery: `
      SELECT colore, ROUND(100.0 * SUM(leggendario) / COUNT(*), 1)
      FROM specie
      GROUP BY colore
      HAVING SUM(leggendario) > 0`,
    hints: [
      'La colonna leggendario contiene solo 1 e 0: la sua somma in un gruppo è il numero di specie leggendarie. Un WHERE toglierebbe dal totale tutte le altre.',
      'La percentuale è la somma moltiplicata per 100 e divisa per il numero di righe del gruppo. Usa 100.0, altrimenti la divisione fra interi scarta i decimali. La condizione sul gruppo va in HAVING.',
    ],
    tables: ['specie'],
  },
  {
    id: 'ex-115',
    chapter: 'aggregazioni',
    difficulty: 'difficile',
    keywords: ['SELECT', 'COUNT', 'FROM', 'AS', 'JOIN', 'AND', 'GROUP BY', 'HAVING', 'ORDER BY', 'DESC'],
    title: 'Le coppie di tipi più frequenti',
    prompt:
      'Per le specie con due tipi considera la coppia formata dal primo e dal secondo tipo, in quest’ordine. Mostra il primo tipo, il secondo tipo e il numero di specie delle coppie comuni ad almeno quattro specie, dalla coppia più frequente. A parità di numero, ordina per primo tipo e poi per secondo tipo.',
    expectedQuery: `
      SELECT primo.nome, secondo.nome, COUNT(*)
      FROM specie_tipi AS legame_primo
      JOIN specie_tipi AS legame_secondo ON legame_secondo.specie_id = legame_primo.specie_id
        AND legame_primo.posizione = 1
        AND legame_secondo.posizione = 2
      JOIN tipi AS primo ON legame_primo.tipo_id = primo.id
      JOIN tipi AS secondo ON legame_secondo.tipo_id = secondo.id
      GROUP BY primo.id, primo.nome, secondo.id, secondo.nome
      HAVING COUNT(*) >= 4
      ORDER BY COUNT(*) DESC, primo.nome, secondo.nome`,
    hints: [
      'I due tipi di una specie sono in due righe di specie_tipi, una con posizione 1 e una con posizione 2: per averli affiancati unisci la tabella con sé stessa.',
      'Collega le due copie con lo stesso specie_id, poi ciascuna a una propria copia di tipi per ottenere il nome. Infine raggruppa per la coppia di tipi.',
    ],
    tables: ['specie_tipi', 'tipi'],
  },
  {
    id: 'ex-116',
    chapter: 'aggregazioni',
    difficulty: 'difficile',
    keywords: ['SELECT', 'ROUND', 'AVG', 'AS', 'FROM', 'JOIN', 'WHERE', 'GROUP BY', 'HAVING', 'COUNT', 'ORDER BY', 'DESC'],
    title: 'Evolversi e accelerare',
    prompt:
      'Il guadagno di velocità di un’evoluzione è la velocità della specie che si ottiene meno quella della specie di partenza. Raggruppa le evoluzioni per primo tipo della specie che si ottiene e considera solo i tipi con almeno cinque evoluzioni. Mostra il nome del tipo e il guadagno medio, arrotondato a due decimali, dal più alto al più basso.',
    expectedQuery: `
      SELECT tipi.nome, ROUND(AVG(evoluta.velocita - origine.velocita), 2) AS guadagno_medio
      FROM specie AS evoluta
      JOIN specie AS origine ON evoluta.evolve_da_id = origine.id
      JOIN specie_tipi ON specie_tipi.specie_id = evoluta.id
      JOIN tipi ON specie_tipi.tipo_id = tipi.id
      WHERE specie_tipi.posizione = 1
      GROUP BY tipi.id, tipi.nome
      HAVING COUNT(*) >= 5
      ORDER BY guadagno_medio DESC`,
    hints: [
      'Due copie della tabella specie affiancano la velocità prima e dopo l’evoluzione. Il tipo si raggiunge dalla copia che rappresenta la specie ottenuta.',
      'Filtra la posizione del tipo in WHERE, così ogni evoluzione compare una volta sola. AVG può ricevere la differenza fra le due velocità, HAVING controlla il numero di evoluzioni del gruppo.',
    ],
    tables: ['specie', 'specie_tipi', 'tipi'],
  },
  {
    id: 'ex-117',
    chapter: 'aggregazioni',
    difficulty: 'difficile',
    keywords: ['SELECT', 'COUNT', 'DISTINCT', 'FROM', 'JOIN', 'GROUP BY', 'HAVING'],
    title: 'Allievi versatili',
    prompt:
      'Mostra il nome delle specie che, salendo di livello, imparano mosse di almeno 7 tipi diversi, con il numero totale di mosse che imparano e il numero di tipi diversi di queste mosse.',
    expectedQuery: `
      SELECT specie.nome, COUNT(*), COUNT(DISTINCT mosse.tipo_id)
      FROM apprendimento
      JOIN specie ON apprendimento.specie_id = specie.id
      JOIN mosse ON apprendimento.mossa_id = mosse.id
      GROUP BY specie.id, specie.nome
      HAVING COUNT(DISTINCT mosse.tipo_id) >= 7`,
    hints: [
      'Il gruppo è la specie. Sulle stesse righe servono due conteggi: le mosse e i loro tipi senza ripetizioni.',
      'Il nome del tipo non è richiesto: basta contare i valori diversi di mosse.tipo_id con DISTINCT, sia in SELECT sia in HAVING.',
    ],
    tables: ['apprendimento', 'specie', 'mosse'],
  },

  // Sottoquery e viste
  {
    id: 'ex-118',
    chapter: 'sottoquery-viste',
    difficulty: 'facile',
    keywords: ['SELECT', 'FROM', 'WHERE'],
    title: 'Più duri di Onix',
    prompt: 'Mostra il nome e la difesa delle specie con una difesa più alta di quella di Onix.',
    expectedQuery: `
      SELECT nome, difesa
      FROM specie
      WHERE difesa > (SELECT difesa FROM specie WHERE nome = 'Onix')`,
    hints: [
      'La consegna non dice quanto vale la difesa di Onix: quel valore lo trova una seconda query, scritta dentro la prima.',
      'Una sottoquery che restituisce un solo valore può prendere il posto di un numero in un confronto. Scrivila fra parentesi, a destra dell’operatore.',
    ],
    tables: ['specie'],
  },
  {
    id: 'ex-119',
    chapter: 'sottoquery-viste',
    difficulty: 'facile',
    keywords: ['SELECT', 'FROM', 'WHERE', 'MIN'],
    title: 'Leggeri come il gas',
    prompt:
      'Mostra il nome e il peso delle specie più leggere del catalogo, cioè quelle che hanno il peso minimo. Le specie alla pari vanno mostrate tutte.',
    expectedQuery: `
      SELECT nome, peso_kg
      FROM specie
      WHERE peso_kg = (SELECT MIN(peso_kg) FROM specie)`,
    hints: [
      'Ordinare per peso e tenere una sola riga perderebbe le specie alla pari. Cerca prima il peso minimo, poi le specie che hanno quel peso.',
      'La sottoquery calcola il minimo della colonna peso_kg, la query esterna confronta ogni specie con quel valore.',
    ],
    tables: ['specie'],
  },
  {
    id: 'ex-120',
    chapter: 'sottoquery-viste',
    difficulty: 'facile',
    keywords: ['SELECT', 'FROM', 'WHERE'],
    title: 'Dello stesso colore di Lugia',
    prompt: 'Mostra il nome e i punti salute delle specie che hanno lo stesso colore di Lugia, Lugia compreso.',
    expectedQuery: `
      SELECT nome, ps
      FROM specie
      WHERE colore = (SELECT colore FROM specie WHERE nome = 'Lugia')`,
    hints: [
      'Il colore di Lugia è registrato nella stessa tabella specie, quindi si può ricavare con una sottoquery.',
      'La sottoquery deve restituire soltanto la colonna colore della riga di Lugia; la query esterna usa quel testo nel confronto.',
    ],
    tables: ['specie'],
  },
  {
    id: 'ex-121',
    chapter: 'sottoquery-viste',
    difficulty: 'facile',
    keywords: ['SELECT', 'FROM', 'WHERE'],
    title: 'Mosse affini a Surf',
    prompt: 'Mostra il nome e la categoria delle mosse che hanno lo stesso tipo di Surf, Surf compresa.',
    expectedQuery: `
      SELECT nome, categoria
      FROM mosse
      WHERE tipo_id = (SELECT tipo_id FROM mosse WHERE nome = 'Surf')`,
    hints: [
      'Per confrontare i tipi di due mosse basta il loro identificativo: il nome del tipo non serve.',
      'Ricava con una sottoquery il tipo_id di Surf, poi tieni le mosse che hanno lo stesso valore.',
    ],
    tables: ['mosse'],
  },
  {
    id: 'ex-122',
    chapter: 'sottoquery-viste',
    difficulty: 'facile',
    keywords: ['SELECT', 'FROM', 'WHERE', 'IN'],
    title: 'Mai smettere di imparare',
    prompt:
      'Mostra il nome delle specie che imparano almeno una mossa al livello 80 o più tardi, ciascuna una volta sola.',
    expectedQuery: `
      SELECT nome
      FROM specie
      WHERE id IN (SELECT specie_id FROM apprendimento WHERE livello >= 80)`,
    hints: [
      'Dalla tabella apprendimento puoi ricavare l’elenco dei numeri delle specie che imparano una mossa a quei livelli.',
      'L’operatore IN accetta una sottoquery al posto dei valori scritti a mano. Anche se un numero si ripete nell’elenco, la specie compare una volta sola.',
    ],
    tables: ['specie', 'apprendimento'],
  },
  {
    id: 'ex-123',
    chapter: 'sottoquery-viste',
    difficulty: 'facile',
    keywords: ['SELECT', 'FROM', 'WHERE', 'NOT IN'],
    title: 'L’eccezione',
    prompt:
      'Nel catalogo una sola specie non impara nessuna mossa al livello 1. Trova il suo nome.',
    expectedQuery: `
      SELECT nome
      FROM specie
      WHERE id NOT IN (SELECT specie_id FROM apprendimento WHERE livello = 1)`,
    hints: [
      'Il filtro livello <> 1 trova le specie che imparano qualcosa anche ad altri livelli. Ricava invece l’elenco di quelle che imparano una mossa al livello 1.',
      'La specie cercata è l’unica con un id assente da quell’elenco: usa NOT IN con la sottoquery fra parentesi.',
    ],
    tables: ['specie', 'apprendimento'],
  },
  {
    id: 'ex-124',
    chapter: 'sottoquery-viste',
    difficulty: 'facile',
    keywords: ['SELECT', 'FROM', 'WHERE', 'AVG'],
    title: 'Il triplo della media',
    prompt:
      'Mostra il nome e l’altezza in metri delle specie alte più del triplo dell’altezza media di tutte le specie.',
    expectedQuery: `
      SELECT nome, altezza_m
      FROM specie
      WHERE altezza_m > 3 * (SELECT AVG(altezza_m) FROM specie)`,
    hints: [
      'Una funzione di aggregazione non si può scrivere direttamente in WHERE: la media la calcola una sottoquery.',
      'Il risultato della sottoquery è un numero, quindi puoi moltiplicarlo per 3 prima del confronto.',
    ],
    tables: ['specie'],
  },
  {
    id: 'ex-125',
    chapter: 'sottoquery-viste',
    difficulty: 'facile',
    keywords: ['SELECT', 'FROM', 'WHERE', 'IN'],
    title: 'Tipi con colpi pesanti',
    prompt: 'Mostra il nome dei tipi che hanno almeno una mossa con potenza di 120 o più, ciascuno una volta sola.',
    expectedQuery: `
      SELECT nome
      FROM tipi
      WHERE id IN (SELECT tipo_id FROM mosse WHERE potenza >= 120)`,
    hints: [
      'La potenza è nella tabella mosse, il nome del tipo nella tabella tipi: una sottoquery sulla prima può fornire gli identificativi da cercare nella seconda.',
      'La sottoquery deve restituire una sola colonna, tipo_id. La query esterna tiene i tipi il cui id è IN quell’elenco.',
    ],
    tables: ['tipi', 'mosse'],
  },
  {
    id: 'ex-126',
    chapter: 'sottoquery-viste',
    difficulty: 'facile',
    keywords: ['SELECT', 'FROM', 'WHERE', 'MAX'],
    title: 'L’ultima arrivata in Europa',
    prompt: 'Mostra la regione e i videogiochi della generazione uscita in Europa più di recente.',
    expectedQuery: `
      SELECT regione, videogiochi
      FROM generazioni
      WHERE uscita_europa = (SELECT MAX(uscita_europa) FROM generazioni)`,
    hints: [
      'Cerca prima la data europea più recente, poi la generazione che ha quella data.',
      'Le date nella forma AAAA-MM-GG si confrontano come testi: la sottoquery può ricavare la più recente con MAX.',
    ],
    tables: ['generazioni'],
  },
  {
    id: 'ex-127',
    chapter: 'sottoquery-viste',
    difficulty: 'medio',
    keywords: ['SELECT', 'FROM', 'WHERE', 'AND', 'NOT IN', 'IS NOT NULL'],
    title: 'Grigi al capolinea',
    prompt: 'Mostra il nome delle specie di colore grigio da cui nessun’altra specie del catalogo si evolve.',
    expectedQuery: `
      SELECT nome
      FROM specie
      WHERE colore = 'grigio'
        AND id NOT IN (SELECT evolve_da_id FROM specie WHERE evolve_da_id IS NOT NULL)`,
    hints: [
      'La colonna evolve_da_id contiene i numeri delle specie da cui se ne evolve un’altra: quelle richieste non devono comparire in questo elenco.',
      'Se l’elenco di NOT IN contiene un NULL, nessuna riga supera il filtro. Molte specie hanno evolve_da_id mancante, quindi scarta i NULL nella sottoquery.',
    ],
    tables: ['specie'],
  },
  {
    id: 'ex-128',
    chapter: 'sottoquery-viste',
    difficulty: 'medio',
    keywords: ['SELECT', 'FROM', 'WHERE', 'EXISTS', 'JOIN', 'AND'],
    title: 'Tipi da leggenda',
    prompt: 'Mostra il nome dei tipi che appartengono ad almeno una specie leggendaria, ciascuno una volta sola.',
    expectedQuery: `
      SELECT tipi.nome
      FROM tipi
      WHERE EXISTS (
        SELECT 1
        FROM specie_tipi
        JOIN specie ON specie_tipi.specie_id = specie.id
        WHERE specie_tipi.tipo_id = tipi.id
          AND specie.leggendario = 1
      )`,
    hints: [
      'Per ogni tipo basta sapere se esiste una specie leggendaria che lo ha, senza contare quante sono. EXISTS è vero quando la sottoquery trova almeno una riga.',
      'La sottoquery unisce specie_tipi e specie, e nel suo WHERE deve fare riferimento al tipo esaminato dalla query esterna, con tipi.id.',
    ],
    tables: ['tipi', 'specie_tipi', 'specie'],
  },
  {
    id: 'ex-129',
    chapter: 'sottoquery-viste',
    difficulty: 'medio',
    keywords: ['SELECT', 'FROM', 'WHERE', 'NOT EXISTS', 'AND'],
    title: 'Mai al secondo posto',
    prompt: 'Mostra il nome dei tipi che nessuna specie ha come secondo tipo.',
    expectedQuery: `
      SELECT tipi.nome
      FROM tipi
      WHERE NOT EXISTS (
        SELECT 1
        FROM specie_tipi
        WHERE specie_tipi.tipo_id = tipi.id
          AND specie_tipi.posizione = 2
      )`,
    hints: [
      'Il filtro posizione = 1 trova i tipi usati come primi, che possono essere anche secondi in altre specie. Devi verificare che una riga con posizione 2 non esista.',
      'NOT EXISTS è vero quando la sottoquery non trova righe. Nella sottoquery servono due condizioni: il tipo è quello della query esterna e la posizione è 2.',
    ],
    tables: ['tipi', 'specie_tipi'],
  },
  {
    id: 'ex-130',
    chapter: 'sottoquery-viste',
    difficulty: 'medio',
    keywords: ['SELECT', 'FROM', 'WHERE', 'IN', 'JOIN', 'AND'],
    title: 'Prima addormentare, poi colpire',
    prompt:
      'La mossa Mangiasogni ha effetto solo su un avversario addormentato, e Ipnosi serve ad addormentarlo. Mostra il nome delle specie che le imparano entrambe salendo di livello.',
    expectedQuery: `
      SELECT nome
      FROM specie
      WHERE id IN (
          SELECT apprendimento.specie_id
          FROM apprendimento
          JOIN mosse ON apprendimento.mossa_id = mosse.id
          WHERE mosse.nome = 'Ipnosi'
        )
        AND id IN (
          SELECT apprendimento.specie_id
          FROM apprendimento
          JOIN mosse ON apprendimento.mossa_id = mosse.id
          WHERE mosse.nome = 'Mangiasogni'
        )`,
    hints: [
      'Le due mosse sono in righe diverse di apprendimento: una sola condizione su quella tabella non può richiederle entrambe.',
      'Prepara due sottoquery, una con le specie che imparano Ipnosi e una con quelle che imparano Mangiasogni. L’id della specie deve comparire in tutti e due gli elenchi.',
    ],
    tables: ['specie', 'apprendimento', 'mosse'],
  },
  {
    id: 'ex-131',
    chapter: 'sottoquery-viste',
    difficulty: 'medio',
    keywords: ['SELECT', 'FROM', 'WHERE', 'LIKE', 'UNION'],
    title: 'Specie o mossa?',
    prompt:
      'Per un gioco a squadre servono i nomi che iniziano con «Me», sia di specie sia di mosse. Mostra in un unico elenco ogni nome e, in una seconda colonna, il testo «specie» o «mossa» a seconda di che cosa indica.',
    expectedQuery: `
      SELECT nome, 'specie'
      FROM specie
      WHERE nome LIKE 'Me%'
      UNION
      SELECT nome, 'mossa'
      FROM mosse
      WHERE nome LIKE 'Me%'`,
    hints: [
      'I nomi vengono da due tabelle che non vanno collegate riga per riga: servono due SELECT, una dopo l’altra, riunite in un solo risultato.',
      'UNION mette insieme i risultati di due SELECT con lo stesso numero di colonne. Un testo fra apici, scritto fra le colonne di SELECT, si ripete uguale in ogni riga.',
    ],
    tables: ['specie', 'mosse'],
  },
  {
    id: 'ex-132',
    chapter: 'sottoquery-viste',
    difficulty: 'medio',
    keywords: ['SELECT', 'FROM', 'JOIN', 'WHERE', 'UNION', 'AS', 'ORDER BY'],
    title: 'I livelli importanti di Charmeleon',
    prompt:
      'Mostra in un’unica colonna i livelli a cui Charmeleon impara una mossa e il livello a cui si evolve in un’altra specie. Ogni livello deve comparire una volta sola, dal più basso al più alto.',
    expectedQuery: `
      SELECT apprendimento.livello AS livello
      FROM apprendimento
      JOIN specie ON apprendimento.specie_id = specie.id
      WHERE specie.nome = 'Charmeleon'
      UNION
      SELECT evoluta.livello_evoluzione
      FROM specie AS evoluta
      JOIN specie AS origine ON evoluta.evolve_da_id = origine.id
      WHERE origine.nome = 'Charmeleon'
      ORDER BY livello`,
    hints: [
      'I livelli delle mosse sono nella tabella apprendimento. Quello dell’evoluzione è nella riga della specie che deriva da Charmeleon, in specie.',
      'Riunisci le due SELECT con UNION, che elimina anche i livelli ripetuti. ORDER BY si scrive una volta sola, alla fine, e vale per l’intero risultato.',
    ],
    tables: ['apprendimento', 'specie'],
  },
  {
    id: 'ex-133',
    chapter: 'sottoquery-viste',
    difficulty: 'medio',
    keywords: ['SELECT', 'ROUND', 'AVG', 'FROM', 'COUNT', 'AS', 'GROUP BY'],
    title: 'Quante mosse a testa',
    prompt:
      'Calcola quante mosse impara in media una specie salendo di livello, arrotondando il risultato a due decimali.',
    expectedQuery: `
      SELECT ROUND(AVG(numero_mosse), 2)
      FROM (
        SELECT COUNT(*) AS numero_mosse
        FROM apprendimento
        GROUP BY specie_id
      ) AS conteggi`,
    hints: [
      'Servono due passaggi: prima il numero di mosse di ogni specie, poi la media di questi numeri. AVG(COUNT(*)) non è ammesso.',
      'Una sottoquery può stare anche in FROM, dove si comporta come una tabella. Dai un alias al conteggio e usalo nella query esterna.',
    ],
    tables: ['apprendimento'],
  },
  {
    id: 'ex-134',
    chapter: 'sottoquery-viste',
    difficulty: 'medio',
    keywords: ['WITH', 'AS', 'SELECT', 'COUNT', 'FROM', 'GROUP BY', 'WHERE', 'AVG'],
    title: 'Colori sopra la media',
    prompt:
      'Conta le specie di ogni colore e calcola la media di questi conteggi. Mostra i colori con un numero di specie superiore alla media, insieme al numero.',
    expectedQuery: `
      WITH conteggi AS (
        SELECT colore, COUNT(*) AS numero_specie
        FROM specie
        GROUP BY colore
      )
      SELECT colore, numero_specie
      FROM conteggi
      WHERE numero_specie > (SELECT AVG(numero_specie) FROM conteggi)`,
    hints: [
      'I conteggi per colore servono due volte: per calcolare la media e per confrontarli con la media.',
      'Con WITH puoi dare un nome al risultato di una SELECT e usarlo più volte nella query che segue, come se fosse una tabella.',
    ],
    tables: ['specie'],
  },
  {
    id: 'ex-135',
    chapter: 'sottoquery-viste',
    difficulty: 'medio',
    keywords: ['SELECT', 'FROM', 'AS', 'WHERE', 'MAX'],
    title: 'Il più pesante di ogni colore',
    prompt: 'Per ogni colore mostra il colore, il nome e il peso della specie più pesante.',
    expectedQuery: `
      SELECT specie.colore, specie.nome, specie.peso_kg
      FROM specie
      WHERE specie.peso_kg = (
        SELECT MAX(altra.peso_kg)
        FROM specie AS altra
        WHERE altra.colore = specie.colore
      )`,
    hints: [
      'Il peso massimo cambia da un colore all’altro: la sottoquery deve calcolarlo per il colore della specie che la query esterna sta esaminando.',
      'Dai un alias alla copia di specie usata nella sottoquery e confronta il suo colore con quello della query esterna. Una sottoquery di questo tipo si chiama correlata.',
    ],
    tables: ['specie'],
  },
  {
    id: 'ex-136',
    chapter: 'sottoquery-viste',
    difficulty: 'medio',
    keywords: ['CREATE TEMP VIEW', 'AS', 'SELECT', 'FROM', 'WHERE', 'DROP VIEW'],
    title: 'Una vista per i campioni',
    prompt:
      'Crea una vista temporanea chiamata valori_totali con il nome di ogni specie e la somma dei suoi sei valori di combattimento: punti salute, attacco, difesa, attacco speciale, difesa speciale e velocità. Interroga la vista per mostrare il nome e il totale delle specie che arrivano almeno a 600.',
    expectedQuery: `
      CREATE TEMP VIEW valori_totali AS
        SELECT nome,
               ps + attacco + difesa + attacco_speciale + difesa_speciale + velocita AS totale
        FROM specie;
      SELECT nome, totale
      FROM valori_totali
      WHERE totale >= 600;
      DROP VIEW valori_totali`,
    hints: [
      'Una vista dà un nome a una SELECT e si interroga come una tabella. Quella temporanea si crea con CREATE TEMP VIEW, seguito dal nome, da AS e dalla SELECT.',
      'Nella vista dai un alias alla somma: la query finale lo usa come una colonna qualunque. Separa le istruzioni con un punto e virgola.',
    ],
    tables: ['specie'],
  },
  {
    id: 'ex-137',
    chapter: 'sottoquery-viste',
    difficulty: 'medio',
    keywords: ['SELECT', 'ROUND', 'AVG', 'FROM', 'WHERE'],
    title: 'Leggende veloci e leggende lente',
    prompt:
      'Per ogni specie leggendaria mostra il nome, la velocità e la differenza fra la sua velocità e la velocità media delle specie leggendarie, arrotondata a un decimale. La differenza è negativa per le specie più lente della media.',
    expectedQuery: `
      SELECT nome, velocita,
             ROUND(velocita - (SELECT AVG(velocita) FROM specie WHERE leggendario = 1), 1)
      FROM specie
      WHERE leggendario = 1`,
    hints: [
      'Una sottoquery che restituisce un solo valore può comparire anche fra le colonne di SELECT, dentro un calcolo.',
      'La media deve riguardare le sole specie leggendarie: il filtro va scritto sia nella sottoquery sia nella query esterna.',
    ],
    tables: ['specie'],
  },
  {
    id: 'ex-138',
    chapter: 'sottoquery-viste',
    difficulty: 'medio',
    keywords: ['SELECT', 'COUNT', 'FROM', 'JOIN', 'GROUP BY', 'HAVING', 'WHERE'],
    title: 'Più mosse dell’Acqua',
    prompt:
      'Mostra il nome e il numero di mosse dei tipi che ne hanno in catalogo più di quante ne ha il tipo Acqua.',
    expectedQuery: `
      SELECT tipi.nome, COUNT(*)
      FROM mosse
      JOIN tipi ON mosse.tipo_id = tipi.id
      GROUP BY tipi.id, tipi.nome
      HAVING COUNT(*) > (
        SELECT COUNT(*)
        FROM mosse
        JOIN tipi ON mosse.tipo_id = tipi.id
        WHERE tipi.nome = 'Acqua'
      )`,
    hints: [
      'Il numero di mosse di tipo Acqua lo calcola una sottoquery; quello di ogni altro tipo si ottiene con un raggruppamento.',
      'Il confronto riguarda il conteggio di un gruppo, quindi va in HAVING. La sottoquery prende il posto del numero che scriveresti a destra del segno di maggiore.',
    ],
    tables: ['mosse', 'tipi'],
  },
  {
    id: 'ex-139',
    chapter: 'sottoquery-viste',
    difficulty: 'difficile',
    keywords: ['SELECT', 'FROM', 'AS', 'WHERE', 'AVG'],
    title: 'Fuori scala per il proprio colore',
    prompt:
      'Mostra il nome, il colore e i punti salute delle specie che hanno più del doppio dei punti salute medi delle specie del loro stesso colore.',
    expectedQuery: `
      SELECT specie.nome, specie.colore, specie.ps
      FROM specie
      WHERE specie.ps > 2 * (
        SELECT AVG(altra.ps)
        FROM specie AS altra
        WHERE altra.colore = specie.colore
      )`,
    hints: [
      'Ogni specie va confrontata con la media del proprio colore, non con quella dell’intero catalogo: la sottoquery deve dipendere dalla riga esterna.',
      'Usa un alias per la copia di specie nella sottoquery e filtrala con il colore della specie esterna. Moltiplica poi la media per 2.',
    ],
    tables: ['specie'],
  },
  {
    id: 'ex-140',
    chapter: 'sottoquery-viste',
    difficulty: 'difficile',
    keywords: ['SELECT', 'FROM', 'WHERE', 'NOT EXISTS', 'JOIN', 'AND', 'NOT IN'],
    title: 'Fedeli al proprio tipo',
    prompt:
      'Mostra il nome delle specie che, salendo di livello, imparano soltanto mosse di uno dei propri tipi.',
    expectedQuery: `
      SELECT specie.nome
      FROM specie
      WHERE NOT EXISTS (
        SELECT 1
        FROM apprendimento
        JOIN mosse ON apprendimento.mossa_id = mosse.id
        WHERE apprendimento.specie_id = specie.id
          AND mosse.tipo_id NOT IN (
            SELECT specie_tipi.tipo_id
            FROM specie_tipi
            WHERE specie_tipi.specie_id = specie.id
          )
      )`,
    hints: [
      '«Imparano soltanto mosse dei propri tipi» equivale a «non esiste una mossa imparata che sia di un altro tipo»: cerca l’eccezione e scarta le specie che ce l’hanno.',
      'Servono due sottoquery, una dentro l’altra. NOT EXISTS controlla le mosse imparate dalla specie; al suo interno NOT IN confronta il tipo della mossa con l’elenco dei tipi della stessa specie.',
    ],
    tables: ['specie', 'apprendimento', 'mosse', 'specie_tipi'],
  },
  {
    id: 'ex-141',
    chapter: 'sottoquery-viste',
    difficulty: 'difficile',
    keywords: ['WITH', 'AS', 'SELECT', 'COUNT', 'FROM', 'GROUP BY', 'JOIN'],
    title: 'Specie e mosse, tipo per tipo',
    prompt:
      'Per ogni tipo mostra il nome, il numero di specie che lo hanno, come primo o come secondo tipo, e il numero di mosse di quel tipo.',
    expectedQuery: `
      WITH specie_per_tipo AS (
        SELECT tipo_id, COUNT(*) AS numero_specie
        FROM specie_tipi
        GROUP BY tipo_id
      ),
      mosse_per_tipo AS (
        SELECT tipo_id, COUNT(*) AS numero_mosse
        FROM mosse
        GROUP BY tipo_id
      )
      SELECT tipi.nome, specie_per_tipo.numero_specie, mosse_per_tipo.numero_mosse
      FROM tipi
      JOIN specie_per_tipo ON specie_per_tipo.tipo_id = tipi.id
      JOIN mosse_per_tipo ON mosse_per_tipo.tipo_id = tipi.id`,
    hints: [
      'Se unisci tipi, specie_tipi e mosse in una sola query, ogni specie di un tipo si combina con ogni mossa dello stesso tipo e i conteggi si gonfiano.',
      'Calcola i due conteggi separatamente, uno per tabella, ciascuno raggruppato per tipo_id. Con WITH puoi definire più risultati, separati da una virgola, e unirli alla fine.',
    ],
    tables: ['tipi', 'specie_tipi', 'mosse'],
  },
  {
    id: 'ex-142',
    chapter: 'sottoquery-viste',
    difficulty: 'difficile',
    keywords: ['WITH', 'AS', 'SELECT', 'MAX', 'FROM', 'JOIN', 'GROUP BY', 'AND'],
    title: 'L’attacco più alto di ogni tipo',
    prompt:
      'Per ogni tipo mostra il nome del tipo, il nome della specie con l’attacco più alto fra quelle che lo hanno, come primo o come secondo tipo, e il valore dell’attacco. Se in un tipo più specie sono alla pari, mostrale tutte.',
    expectedQuery: `
      WITH attacco_massimo AS (
        SELECT specie_tipi.tipo_id, MAX(specie.attacco) AS attacco
        FROM specie
        JOIN specie_tipi ON specie_tipi.specie_id = specie.id
        GROUP BY specie_tipi.tipo_id
      )
      SELECT tipi.nome, specie.nome, specie.attacco
      FROM attacco_massimo
      JOIN tipi ON tipi.id = attacco_massimo.tipo_id
      JOIN specie_tipi ON specie_tipi.tipo_id = attacco_massimo.tipo_id
      JOIN specie ON specie.id = specie_tipi.specie_id
        AND specie.attacco = attacco_massimo.attacco`,
    hints: [
      'Un raggruppamento per tipo dà il valore massimo, ma di ogni gruppo restituisce una riga sola e perde le specie alla pari. Il nome va cercato in un secondo passaggio.',
      'Prepara con WITH l’attacco massimo di ogni tipo. Poi riparti dalle specie e dai loro tipi e tieni quelle il cui attacco è uguale al massimo del tipo.',
    ],
    tables: ['specie', 'specie_tipi', 'tipi'],
  },
  {
    id: 'ex-143',
    chapter: 'sottoquery-viste',
    difficulty: 'difficile',
    keywords: ['SELECT', 'COUNT', 'ROUND', 'AVG', 'FROM', 'GROUP BY', 'UNION'],
    title: 'La riga del totale',
    prompt:
      'Prepara un riepilogo delle mosse. Per ogni categoria mostra il nome, il numero di mosse e i PP medi, arrotondati a un decimale. Aggiungi una riga con il testo «totale» al posto della categoria e gli stessi due valori calcolati su tutte le mosse.',
    expectedQuery: `
      SELECT categoria, COUNT(*), ROUND(AVG(pp), 1)
      FROM mosse
      GROUP BY categoria
      UNION ALL
      SELECT 'totale', COUNT(*), ROUND(AVG(pp), 1)
      FROM mosse`,
    hints: [
      'Le righe delle categorie vengono da un raggruppamento, quella del totale da un’aggregazione su tutta la tabella: sono due SELECT distinte.',
      'Le due SELECT devono avere lo stesso numero di colonne, nello stesso ordine. Nella seconda metti il testo fisso al posto della categoria, poi riuniscile con UNION ALL.',
    ],
    tables: ['mosse'],
  },
  {
    id: 'ex-144',
    chapter: 'sottoquery-viste',
    difficulty: 'difficile',
    keywords: ['CREATE TEMP VIEW', 'AS', 'SELECT', 'COUNT', 'FROM', 'JOIN', 'GROUP BY', 'WHERE', 'MAX', 'DROP VIEW'],
    title: 'Il record di mosse in una vista',
    prompt:
      'Crea una vista temporanea chiamata mosse_per_specie con il nome di ogni specie e il numero di mosse che impara salendo di livello. Interroga la vista per mostrare il nome e il numero di mosse delle specie che ne imparano di più in assoluto, comprese quelle alla pari.',
    expectedQuery: `
      CREATE TEMP VIEW mosse_per_specie AS
        SELECT specie.nome AS nome, COUNT(*) AS numero_mosse
        FROM apprendimento
        JOIN specie ON apprendimento.specie_id = specie.id
        GROUP BY specie.id, specie.nome;
      SELECT nome, numero_mosse
      FROM mosse_per_specie
      WHERE numero_mosse = (SELECT MAX(numero_mosse) FROM mosse_per_specie);
      DROP VIEW mosse_per_specie`,
    hints: [
      'La vista contiene il raggruppamento, con una riga per specie. Dai un alias al conteggio, così la query finale può usarlo come una colonna.',
      'Nella query finale la vista serve due volte: in una sottoquery per trovare il numero più alto e nella query esterna per cercare le specie che lo raggiungono.',
    ],
    tables: ['apprendimento', 'specie'],
  },
  {
    id: 'ex-145',
    chapter: 'sottoquery-viste',
    difficulty: 'difficile',
    keywords: ['SELECT', 'FROM', 'WHERE', 'AND', 'NOT EXISTS', 'NOT IN', 'AS'],
    title: 'Evolversi senza dimenticare',
    prompt:
      'Considera le specie che si ottengono con un’evoluzione al livello 40 o più tardi. Mostra il nome di quelle che imparano, a qualunque livello, tutte le mosse imparate dalla specie da cui si evolvono.',
    expectedQuery: `
      SELECT evoluta.nome
      FROM specie AS evoluta
      WHERE evoluta.livello_evoluzione >= 40
        AND NOT EXISTS (
          SELECT 1
          FROM apprendimento AS lezione
          WHERE lezione.specie_id = evoluta.evolve_da_id
            AND lezione.mossa_id NOT IN (
              SELECT apprendimento.mossa_id
              FROM apprendimento
              WHERE apprendimento.specie_id = evoluta.id
            )
        )`,
    hints: [
      '«Impara tutte le mosse dell’altra» equivale a «non esiste una mossa dell’altra che non impara»: servono due negazioni, una dentro l’altra.',
      'NOT EXISTS esamina le mosse della specie di partenza, che ha come numero evolve_da_id. Fra queste cerca con NOT IN quelle assenti dall’elenco delle mosse della specie evoluta.',
    ],
    tables: ['specie', 'apprendimento'],
  },
  {
    id: 'ex-146',
    chapter: 'sottoquery-viste',
    difficulty: 'difficile',
    keywords: ['SELECT', 'FROM', 'JOIN', 'WHERE', 'COUNT', 'AS', 'AND', 'ORDER BY', 'DESC'],
    title: 'Il podio dei pesi',
    prompt:
      'Per ogni regione con specie in catalogo mostra le tre specie più pesanti introdotte nella sua generazione: il nome della regione, il nome della specie e il peso. Ordina per regione in ordine alfabetico e, dentro ogni regione, dalla specie più pesante alla più leggera.',
    expectedQuery: `
      SELECT generazioni.regione, specie.nome, specie.peso_kg
      FROM specie
      JOIN generazioni ON specie.generazione_id = generazioni.id
      WHERE (
        SELECT COUNT(*)
        FROM specie AS altra
        WHERE altra.generazione_id = specie.generazione_id
          AND altra.peso_kg > specie.peso_kg
      ) < 3
      ORDER BY generazioni.regione, specie.peso_kg DESC`,
    hints: [
      'LIMIT 3 taglia l’intero risultato, non ciascuna regione. Una specie è fra le prime tre se nella sua generazione ce ne sono meno di tre più pesanti.',
      'Conta le specie più pesanti con una sottoquery correlata, che confronta generazione e peso con quelli della riga esterna. Il conteggio va poi confrontato con 3 in WHERE.',
    ],
    tables: ['specie', 'generazioni'],
  },
];

export default exercises;
