-- Database del tema Stranger Things: tre tabelle.
-- Ordine di creazione: ogni tabella dopo quelle a cui rimanda.
-- Le date di uscita sono quelle italiane di Netflix, nel formato AAAA-MM-GG.

CREATE TABLE stagioni (
  id          INTEGER PRIMARY KEY,
  numero      INTEGER NOT NULL UNIQUE,
  anno_storia INTEGER NOT NULL, -- anno in cui è ambientata la stagione
  periodo     TEXT NOT NULL CHECK (periodo IN ('primavera', 'estate', 'autunno', 'inverno'))
);

CREATE TABLE episodi (
  id               INTEGER PRIMARY KEY,
  stagione_id      INTEGER NOT NULL REFERENCES stagioni (id),
  numero           INTEGER NOT NULL, -- numero dell’episodio nella sua stagione
  titolo           TEXT NOT NULL,    -- titolo italiano di Netflix
  titolo_originale TEXT NOT NULL,
  durata           INTEGER NOT NULL, -- minuti
  data_uscita      TEXT NOT NULL,
  regia            TEXT NOT NULL,
  sceneggiatura    TEXT NOT NULL,
  UNIQUE (stagione_id, numero)
);

CREATE TABLE personaggi (
  id           INTEGER PRIMARY KEY,
  nome         TEXT NOT NULL,
  cognome      TEXT,    -- NULL per chi non ne ha uno noto, come le creature
  anno_nascita INTEGER, -- NULL quando la serie non lo dice
  gruppo       TEXT NOT NULL CHECK (gruppo IN ('ragazzi', 'liceali', 'adulti', 'laboratorio', 'militari', 'creature', 'altri')),
  poteri       INTEGER NOT NULL CHECK (poteri IN (0, 1)),
  episodio_id  INTEGER NOT NULL REFERENCES episodi (id) -- episodio del debutto
);
