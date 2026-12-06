import type { LogicalLayout } from '../../src/themes/contract.ts';

// Modello logico del database di Dragon Ball: le tre tabelle in fila,
// con combattenti al centro: rimanda a saghe e riceve il rimando da trasformazioni.

const layout: LogicalLayout = {
  tabelle: {
    saghe: { col: 0, riga: 0 },
    combattenti: { col: 1, riga: 0 },
    trasformazioni: { col: 2, riga: 0 },
  },
};

export default layout;
