/** Vettori di riferimento della specifica F01 per i test del formato. */
import type { WorldData } from "./format.ts";

export const sampleWorld: WorldData = {
  "formato": "sql-academy-mondo",
  "versione": 1,
  "titolo": "Archivio",
  "descrizione": "Un catalogo di libri.",
  "traccia": "# Archivio\n\nÈ il catalogo della sala.",
  "schema": "CREATE TABLE libri (id INTEGER PRIMARY KEY, titolo TEXT NOT NULL);",
  "dati": "INSERT INTO libri (id, titolo) VALUES (1, 'Il mare'), (2, 'Il bosco');",
  "esercizi": [
    {
      "id": "ex-001",
      "chapter": "una-tabella",
      "difficulty": "facile",
      "keywords": [],
      "title": "Titoli in catalogo",
      "prompt": "Mostra i titoli dei libri del catalogo.",
      "expectedQuery": "SELECT titolo FROM libri;",
      "hints": [],
      "tables": [
        "libri"
      ]
    }
  ]
};

export const sampleDigest = "78f64a0976b57075a0b9ab4658ba8041ad066e10a716857e09e52a57ba085245";
export const sampleHash = "#/verifica-docente/1/H4sIAAAAAAAAE01Ry07DMBD8lZU5tJVSRDnCKSCDKtIW0hSBgINrb-kKJy62CxTEnf_ix1iT8jhEcjyzMzueN2FUJHEghuOpLCsYjqsJWJp7gi6ZDCJFZ10PLvNiJqfQHWTQGVqolcdOL4Pufvs_d0G7Tu9QZMJg0J5eyTXIsrMGtIrKunsHhlrlXWZhQK-ZJQ5u3oReqlVEz_R1o_pRzdFalaRosSC9tnHD0EJpsphGX1aoI5qLNfoETGUhj6vtpnBSTkatTVpmSU0M7HGXCTLMxZf-3t6AgQfcPDtvttjKu3oVGR-5EL0CatUIDG535pP9TZIC8JYW07j4xgWr8IxNmat2lv6ii3eGF87XKjomhEfbV1oZrDf92jXGsV7QS6wVg8elzCsJVX5UyL8mUjHyVJZwXg5HeXkNZ_L6px2o5FUF4wl_s6L4LqEFWC33eklPlBw4mNaULHbg5_q2uW0-P4Dsv5bS40NQVqWYT-hDW-Xg_Qss_i86LAIAAA/2.f.0.n.f.60.1~juEOK5jgztKqyaCFmLfEVV3yA6DUlZtu13sJ-y6RJB8/Sala%20A";
