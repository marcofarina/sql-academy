import type { ErDiagram } from '../../src/themes/contract.ts';

// Schema ER del database di Stranger Things: tre entità disposte a L, legate da
// due associazioni uno a molti. Ogni episodio appartiene a una stagione;
// ogni personaggio debutta in un episodio.
// La griglia ha celle di 240 × 170 px; `col` e `riga` partono da 0.

const diagram: ErDiagram = {
  titolo: 'Schema ER del database di Stranger Things',
  cella: [240, 170],
  entita: [
    {
      id: 'stagione',
      tabella: 'stagioni',
      col: 0,
      riga: 1,
      latoAttributi: 'sotto',
      attributi: [{ nome: 'id', identificatore: true }, 'numero', 'anno_storia', 'periodo'],
    },
    {
      id: 'episodio',
      tabella: 'episodi',
      col: 2,
      riga: 1,
      latoAttributi: 'sopra',
      attributi: [
        { nome: 'id', identificatore: true },
        'numero',
        'titolo',
        'titolo_originale',
        'durata',
        'data_uscita',
        'regia',
        'sceneggiatura',
      ],
    },
    {
      id: 'personaggio',
      tabella: 'personaggi',
      col: 2,
      riga: 3,
      latoAttributi: 'sotto',
      attributi: [
        { nome: 'id', identificatore: true },
        'nome',
        { nome: 'cognome', card: '(0,1)' },
        { nome: 'anno_nascita', card: '(0,1)' },
        'gruppo',
        'poteri',
      ],
    },
  ],
  associazioni: [
    {
      id: 'contiene',
      col: 1,
      riga: 1,
      tra: [
        { entita: 'stagione', card: '(1,N)' },
        { entita: 'episodio', card: '(1,1)' },
      ],
    },
    {
      id: 'debutta',
      col: 2,
      riga: 2,
      tra: [
        { entita: 'personaggio', card: '(1,1)' },
        { entita: 'episodio', card: '(0,N)' },
      ],
    },
  ],
};

export default diagram;
