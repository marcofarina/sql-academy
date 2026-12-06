-- Database del tema Dragon Ball: tre tabelle.
-- Ordine di creazione: ogni tabella dopo quelle a cui rimanda.
-- Gli episodi seguono la numerazione giapponese, che riparte da 1 in ogni serie;
-- le date sono quelle della prima messa in onda in Giappone, nel formato AAAA-MM-GG.

CREATE TABLE saghe (
  id              INTEGER PRIMARY KEY,
  serie           TEXT NOT NULL CHECK (serie IN ('Dragon Ball', 'Dragon Ball Z', 'Dragon Ball Super')),
  numero          INTEGER NOT NULL, -- posizione della saga nella sua serie
  nome            TEXT NOT NULL UNIQUE,
  episodio_inizio INTEGER NOT NULL,
  episodio_fine   INTEGER NOT NULL,
  data_inizio     TEXT NOT NULL,    -- messa in onda del primo episodio della saga
  UNIQUE (serie, numero),
  CHECK (episodio_fine >= episodio_inizio)
);

CREATE TABLE combattenti (
  id            INTEGER PRIMARY KEY,
  nome          TEXT NOT NULL UNIQUE, -- nome del doppiaggio italiano
  razza         TEXT NOT NULL CHECK (razza IN ('saiyan', 'terrestre', 'namecciano', 'cyborg', 'razza di Freezer', 'divinità', 'altro')),
  pianeta       TEXT,                 -- NULL quando la serie non dice da quale pianeta viene
  schieramento  TEXT NOT NULL CHECK (schieramento IN ('alleato', 'avversario', 'neutrale')), -- rispetto a Goku, al debutto
  saga_id       INTEGER NOT NULL REFERENCES saghe (id) -- saga del debutto
);

CREATE TABLE trasformazioni (
  id             INTEGER PRIMARY KEY,
  combattente_id INTEGER NOT NULL REFERENCES combattenti (id),
  nome           TEXT NOT NULL,
  ordine         INTEGER NOT NULL, -- 1 per la prima forma raggiunta dal combattente nell’anime, poi 2, 3…
  capelli        TEXT,             -- colore dei capelli nella forma; NULL per le forme senza capelli
  UNIQUE (combattente_id, ordine)
);
