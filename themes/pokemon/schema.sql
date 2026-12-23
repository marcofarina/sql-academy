-- Database del tema Pokémon: sei tabelle.
-- Ordine di creazione: ogni tabella dopo quelle a cui rimanda.
-- I valori sono quelli dei videogiochi Pokémon Ultrasole e Ultraluna (2017).

CREATE TABLE generazioni (
  id              INTEGER PRIMARY KEY, -- il numero della generazione
  regione         TEXT NOT NULL,
  videogiochi     TEXT NOT NULL,
  uscita_giappone TEXT NOT NULL, -- AAAA-MM-GG
  uscita_europa   TEXT NOT NULL  -- AAAA-MM-GG
);

CREATE TABLE tipi (
  id   INTEGER PRIMARY KEY,
  nome TEXT NOT NULL UNIQUE
);

CREATE TABLE specie (
  id                  INTEGER PRIMARY KEY, -- il numero del Pokédex nazionale
  nome                TEXT NOT NULL UNIQUE,
  generazione_id      INTEGER NOT NULL REFERENCES generazioni (id),
  -- La specie da cui questa si evolve; NULL se non c’è o non è registrata.
  evolve_da_id        INTEGER REFERENCES specie (id),
  -- NULL anche quando l’evoluzione non dipende dal livello (pietre, scambi…).
  livello_evoluzione  INTEGER,
  altezza_m           REAL NOT NULL,
  peso_kg             REAL NOT NULL,
  colore              TEXT NOT NULL,
  ps                  INTEGER NOT NULL,
  attacco             INTEGER NOT NULL,
  difesa              INTEGER NOT NULL,
  attacco_speciale    INTEGER NOT NULL,
  difesa_speciale     INTEGER NOT NULL,
  velocita            INTEGER NOT NULL,
  tasso_cattura       INTEGER NOT NULL, -- da 3 (difficile) a 255 (facile)
  percentuale_femmine REAL, -- NULL per le specie senza sesso
  leggendario         INTEGER NOT NULL CHECK (leggendario IN (0, 1))
);

-- I tipi di ogni specie: uno o due, in ordine.
CREATE TABLE specie_tipi (
  specie_id INTEGER NOT NULL REFERENCES specie (id),
  tipo_id   INTEGER NOT NULL REFERENCES tipi (id),
  posizione INTEGER NOT NULL CHECK (posizione IN (1, 2)),
  PRIMARY KEY (specie_id, tipo_id)
);

CREATE TABLE mosse (
  id         INTEGER PRIMARY KEY,
  nome       TEXT NOT NULL UNIQUE,
  tipo_id    INTEGER NOT NULL REFERENCES tipi (id),
  categoria  TEXT NOT NULL CHECK (categoria IN ('fisica', 'speciale', 'stato')),
  potenza    INTEGER, -- NULL se la mossa non ha una potenza fissa
  precisione INTEGER, -- percentuale; NULL se la mossa non può mancare
  pp         INTEGER NOT NULL -- quante volte si può usare
);

-- Le mosse che una specie impara salendo di livello.
-- Se la stessa mossa compare a più livelli, si registra il più basso.
CREATE TABLE apprendimento (
  specie_id INTEGER NOT NULL REFERENCES specie (id),
  mossa_id  INTEGER NOT NULL REFERENCES mosse (id),
  livello   INTEGER NOT NULL,
  PRIMARY KEY (specie_id, mossa_id)
);
