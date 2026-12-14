import type { ErDiagram } from '../../src/themes/contract.ts';

const diagram: ErDiagram = {
  titolo: 'Schema ER di Rivafrequenza',
  cella: [230, 160],
  entita: [
    {
      id: 'artista', tabella: 'artisti', col: 0, riga: 0, latoAttributi: 'sopra',
      attributi: [{ nome: 'id', identificatore: true }, 'nome', 'paese', 'anno_esordio', 'genere_principale'],
    },
    {
      id: 'pubblicazione', tabella: 'album', col: 2, riga: 0, latoAttributi: 'sopra',
      attributi: [{ nome: 'id', identificatore: true }, 'titolo', 'data_uscita', 'tipo'],
    },
    {
      id: 'brano', tabella: 'brani', col: 4, riga: 0, latoAttributi: 'destra',
      attributi: [{ nome: 'id', identificatore: true }, 'titolo', 'durata_secondi', 'numero_traccia', 'esplicito'],
    },
    {
      id: 'utente', tabella: 'utenti', col: 0, riga: 2, latoAttributi: 'sinistra',
      attributi: [
        { nome: 'id', identificatore: true }, 'nome_utente', 'paese', 'data_iscrizione', 'abbonamento',
        { nome: 'data_fine_abbonamento', card: '(0,1)' },
      ],
    },
    {
      id: 'ascolto', tabella: 'ascolti', col: 2, riga: 2, latoAttributi: 'sotto',
      attributi: [{ nome: 'id', identificatore: true }, 'data_ora', 'secondi_ascoltati'],
    },
    {
      id: 'playlist', tabella: 'playlist', col: 4, riga: 4, latoAttributi: 'sotto',
      attributi: [{ nome: 'id', identificatore: true }, 'nome', 'data_creazione', 'pubblica'],
    },
  ],
  associazioni: [
    {
      id: 'firma', col: 1, riga: 0,
      tra: [{ entita: 'artista', card: '(0,N)' }, { entita: 'pubblicazione', card: '(1,1)' }],
    },
    {
      id: 'comprende', col: 3, riga: 0,
      tra: [{ entita: 'pubblicazione', card: '(1,N)' }, { entita: 'brano', card: '(1,1)' }],
    },
    {
      id: 'avvia', col: 1, riga: 2,
      tra: [{ entita: 'utente', card: '(0,N)' }, { entita: 'ascolto', card: '(1,1)' }],
    },
    {
      id: 'riguarda', col: 3, riga: 1,
      tra: [{ entita: 'ascolto', card: '(1,1)' }, { entita: 'brano', card: '(0,N)' }],
    },
    {
      id: 'possiede', col: 1, riga: 4,
      tra: [{ entita: 'utente', card: '(0,N)' }, { entita: 'playlist', card: '(1,1)' }],
    },
    {
      id: 'inserimento', tabella: 'brani_playlist', col: 4, riga: 2,
      tra: [{ entita: 'brano', card: '(0,N)' }, { entita: 'playlist', card: '(0,N)' }],
      attributi: ['posizione', 'data_aggiunta'], latoAttributi: 'destra',
    },
  ],
};

export default diagram;
