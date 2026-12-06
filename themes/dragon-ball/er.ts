import type { ErDiagram } from '../../src/themes/contract.ts';

// Schema ER del database di Dragon Ball: tre entità disposte a L, legate da
// due associazioni uno a molti. Ogni combattente debutta in una saga;
// ogni trasformazione appartiene a un combattente.
// La griglia ha celle di 240 × 170 px; `col` e `riga` partono da 0.

const diagram: ErDiagram = {
  titolo: 'Schema ER del database di Dragon Ball',
  cella: [240, 170],
  entita: [
    {
      id: 'saga',
      tabella: 'saghe',
      col: 0,
      riga: 1,
      latoAttributi: 'sotto',
      attributi: [
        { nome: 'id', identificatore: true },
        'serie',
        'numero',
        'nome',
        'episodio_inizio',
        'episodio_fine',
        'data_inizio',
      ],
    },
    {
      id: 'combattente',
      tabella: 'combattenti',
      col: 2,
      riga: 1,
      latoAttributi: 'sopra',
      attributi: [
        { nome: 'id', identificatore: true },
        'nome',
        'razza',
        { nome: 'pianeta', card: '(0,1)' },
        'schieramento',
      ],
    },
    {
      id: 'trasformazione',
      tabella: 'trasformazioni',
      col: 2,
      riga: 3,
      latoAttributi: 'sotto',
      attributi: [
        { nome: 'id', identificatore: true },
        'nome',
        'ordine',
        { nome: 'capelli', card: '(0,1)' },
      ],
    },
  ],
  associazioni: [
    {
      id: 'debutta',
      col: 1,
      riga: 1,
      tra: [
        { entita: 'saga', card: '(0,N)' },
        { entita: 'combattente', card: '(1,1)' },
      ],
    },
    {
      id: 'raggiunge',
      col: 2,
      riga: 2,
      tra: [
        { entita: 'trasformazione', card: '(1,1)' },
        { entita: 'combattente', card: '(0,N)' },
      ],
    },
  ],
};

export default diagram;
