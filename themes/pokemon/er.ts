import type { ErDiagram } from '../../src/themes/contract.ts';

// Schema ER del database di Pokémon. Ha tipo e impara sono molti a molti, con
// le loro tabelle (specie_tipi, apprendimento) e i loro attributi. Si evolve da
// collega la specie a sé stessa: due linee verso lo stesso rombo.
// La griglia ha celle di 240 × 170 px; `col` e `riga` partono da 0.

const diagram: ErDiagram = {
  titolo: 'Schema ER del database di Pokémon',
  cella: [240, 170],
  entita: [
    {
      id: 'specie',
      etichetta: 'specie di Pokémon', // il nome lungo allarga il riquadro e distanzia le cardinalità
      col: 2,
      riga: 1.3,
      latoAttributi: 'sinistra',
      attributi: [
        { nome: 'id', identificatore: true },
        'nome',
        { nome: 'livello_evoluzione', card: '(0,1)' },
        'altezza_m',
        'peso_kg',
        'colore',
        'leggendario',
        { nome: 'ps', lato: 'destra' },
        { nome: 'attacco', lato: 'destra' },
        { nome: 'difesa', lato: 'destra' },
        { nome: 'attacco_speciale', lato: 'destra' },
        { nome: 'difesa_speciale', lato: 'destra' },
        { nome: 'velocita', lato: 'destra' },
        { nome: 'tasso_cattura', lato: 'destra' },
        { nome: 'percentuale_femmine', card: '(0,1)', lato: 'destra' },
      ],
    },
    {
      id: 'generazione',
      tabella: 'generazioni',
      col: 0,
      riga: 4,
      latoAttributi: 'sinistra',
      attributi: [
        { nome: 'id', identificatore: true },
        'regione',
        'videogiochi',
        'uscita_giappone',
        'uscita_europa',
      ],
    },
    {
      id: 'mossa',
      tabella: 'mosse',
      col: 2,
      riga: 4,
      latoAttributi: 'sinistra',
      attributi: [
        { nome: 'id', identificatore: true },
        'nome',
        'categoria',
        { nome: 'potenza', card: '(0,1)' },
        { nome: 'precisione', card: '(0,1)' },
        'pp',
      ],
    },
    {
      id: 'tipo',
      tabella: 'tipi',
      col: 4,
      riga: 4,
      latoAttributi: 'destra',
      attributi: [{ nome: 'id', identificatore: true }, 'nome'],
    },
  ],
  associazioni: [
    {
      id: 'si_evolve_da',
      etichetta: 'si evolve da',
      col: 2,
      riga: 0.1,
      tra: [
        { entita: 'specie', card: '(0,1)' },
        { entita: 'specie', card: '(0,N)' },
      ],
    },
    {
      id: 'appartiene',
      col: 0,
      riga: 2.4,
      tra: [
        { entita: 'specie', card: '(1,1)' },
        { entita: 'generazione', card: '(0,N)' },
      ],
    },
    {
      id: 'impara',
      tabella: 'apprendimento',
      col: 2,
      riga: 3,
      tra: [
        { entita: 'specie', card: '(1,N)' },
        { entita: 'mossa', card: '(0,N)' },
      ],
      attributi: ['livello'],
      latoAttributi: 'destra',
    },
    {
      id: 'ha',
      tabella: 'specie_tipi',
      col: 4,
      riga: 2.4,
      tra: [
        { entita: 'specie', card: '(1,2)' },
        { entita: 'tipo', card: '(0,N)' },
      ],
      attributi: ['posizione'],
      latoAttributi: 'destra',
    },
    {
      id: 'e_di',
      etichetta: 'è di',
      col: 3,
      riga: 4,
      tra: [
        { entita: 'mossa', card: '(1,1)' },
        { entita: 'tipo', card: '(0,N)' },
      ],
    },
  ],
};

export default diagram;
