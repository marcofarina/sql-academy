/** Rigenera dati.sql su stdout a partire dal catalogo e dagli iscritti esistenti. */
import { readFileSync } from 'node:fs';
import initSqlJs from 'sql.js';

const marker = '-- Ascolti generati da genera-ascolti.mjs (seme 20261214).';
const leggi = (nome) => readFileSync(new URL(nome, import.meta.url), 'utf8');
const catalogo = leggi('dati.sql').split(marker)[0].trimEnd();

const SQLite = await initSqlJs();
const db = new SQLite.Database();
const inRighe = (query) => db.exec(query)[0].values;
const inSecondi = (giorno) => Date.parse(`${giorno}T00:00:00Z`) / 1000;

let stato = 20261214;
function casuale() {
  // xorshift32 con seme fisso, indipendente da Math.random().
  stato ^= stato << 13;
  stato ^= stato >>> 17;
  stato ^= stato << 5;
  return (stato >>> 0) / 2 ** 32;
}

let utenti;
let brani;
try {
  db.run('PRAGMA foreign_keys=ON;');
  db.run(leggi('schema.sql'));
  db.run(catalogo);
  utenti = inRighe('SELECT id, data_iscrizione FROM utenti WHERE id % 11 <> 0 ORDER BY id')
    .map(([id, giorno]) => ({ id, iscrizione: inSecondi(giorno) }));
  brani = inRighe(`SELECT brani.id, durata_secondi, data_uscita
    FROM brani JOIN album ON album.id = brani.album_id
    WHERE brani.id % 17 <> 0 ORDER BY brani.id`)
    .map(([id, durata, giorno]) => ({ id, durata, uscita: inSecondi(giorno) }));
} finally {
  db.close();
}

const inizio = inSecondi('2024-01-01');
const fine = inSecondi('2026-12-01');
const ascolti = [];
for (let i = 0; i < 2400; i++) {
  const quando = inizio + Math.floor(casuale() * (fine - inizio));
  const iscritti = utenti.filter(({ iscrizione }) => iscrizione <= quando);
  const disponibili = brani.filter(({ uscita }) => uscita <= quando);
  const utente = iscritti[Math.floor(casuale() * iscritti.length)];
  // I primi brani del catalogo sono in media più ascoltati dei successivi.
  const brano = disponibili[Math.floor(casuale() ** 1.5 * disponibili.length)];
  const secondi = casuale() < 0.62 ? brano.durata : 1 + Math.floor(casuale() * (brano.durata - 1));
  ascolti.push({ utente: utente.id, brano: brano.id, quando, secondi });
}

ascolti.sort((a, b) => a.quando - b.quando);
const righe = ascolti.map(({ utente, brano, quando, secondi }, indice) => {
  const data = new Date(quando * 1000).toISOString().slice(0, 19).replace('T', ' ');
  return `(${indice + 1}, ${utente}, ${brano}, '${data}', ${secondi})`;
});
process.stdout.write(`${catalogo}\n\n${marker}\nINSERT INTO ascolti (id, utente_id, brano_id, data_ora, secondi_ascoltati) VALUES\n${righe.join(',\n')};\n`);
