CREATE TABLE artisti (
  id                INTEGER PRIMARY KEY,
  nome              TEXT NOT NULL,
  paese             TEXT NOT NULL,
  anno_esordio      INTEGER NOT NULL,
  genere_principale TEXT NOT NULL
);

CREATE TABLE album (
  id          INTEGER PRIMARY KEY,
  artista_id  INTEGER NOT NULL REFERENCES artisti (id),
  titolo      TEXT NOT NULL,
  data_uscita TEXT NOT NULL,
  tipo        TEXT NOT NULL CHECK (tipo IN ('album', 'EP', 'singolo'))
);

CREATE TABLE brani (
  id             INTEGER PRIMARY KEY,
  album_id       INTEGER NOT NULL REFERENCES album (id),
  titolo         TEXT NOT NULL,
  durata_secondi INTEGER NOT NULL CHECK (durata_secondi > 0),
  numero_traccia INTEGER NOT NULL CHECK (numero_traccia > 0),
  esplicito      INTEGER NOT NULL CHECK (esplicito IN (0, 1)),
  UNIQUE (album_id, numero_traccia)
);

CREATE TABLE utenti (
  id             INTEGER PRIMARY KEY,
  nome_utente    TEXT NOT NULL UNIQUE,
  paese          TEXT NOT NULL,
  data_iscrizione TEXT NOT NULL,
  abbonamento    TEXT NOT NULL CHECK (abbonamento IN ('gratuito', 'studenti', 'premium')),
  data_fine_abbonamento TEXT,
  CHECK (data_fine_abbonamento IS NULL OR
         (abbonamento <> 'gratuito' AND data_fine_abbonamento >= data_iscrizione))
);

CREATE TABLE playlist (
  id            INTEGER PRIMARY KEY,
  utente_id     INTEGER NOT NULL REFERENCES utenti (id),
  nome          TEXT NOT NULL,
  data_creazione TEXT NOT NULL,
  pubblica      INTEGER NOT NULL CHECK (pubblica IN (0, 1))
);

CREATE TABLE brani_playlist (
  playlist_id  INTEGER NOT NULL REFERENCES playlist (id),
  brano_id     INTEGER NOT NULL REFERENCES brani (id),
  posizione    INTEGER NOT NULL CHECK (posizione > 0),
  data_aggiunta TEXT NOT NULL,
  PRIMARY KEY (playlist_id, brano_id),
  UNIQUE (playlist_id, posizione)
);

CREATE TABLE ascolti (
  id                INTEGER PRIMARY KEY,
  utente_id         INTEGER NOT NULL REFERENCES utenti (id),
  brano_id          INTEGER NOT NULL REFERENCES brani (id),
  data_ora          TEXT NOT NULL, -- AAAA-MM-GG HH:MM:SS, in UTC
  secondi_ascoltati INTEGER NOT NULL CHECK (secondi_ascoltati > 0)
);
