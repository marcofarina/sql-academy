import type { LogicalLayout } from '../../src/themes/contract.ts';

// Modello logico del database di Stranger Things: le tre tabelle in fila,
// con episodi al centro: rimanda a stagioni e riceve il rimando da personaggi.

const layout: LogicalLayout = {
  tabelle: {
    stagioni: { col: 0, riga: 0 },
    episodi: { col: 1, riga: 0 },
    personaggi: { col: 2, riga: 0 },
  },
};

export default layout;
