import type { Exercise } from '../../src/themes/contract.ts';

// Esercizi del tema Pokémon, verificati su SQLite: ex-001–ex-080 dalla fase F26 del piano mondi-v1,
// aggregazioni e sottoquery dalla fase F27.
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
];

export default exercises;
