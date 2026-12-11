# F04 — Costruire il motore della prova

- **Modello:** Claude Code → Opus · Codex → Sol, effort `medium`. Macchina a stati con salvataggio e ripresa: una forma decisa ma facile da sbagliare. Ripiego: effort `high`.
- **Revisione incrociata:** sì. La fase decide come nascono, cambiano e spariscono i dati della prova nel browser.
- **Dipendenze:** F01.
- **Consumo stimato:** medio. Codice puro, senza interfaccia, con molti test.
- **Incertezza:** media: dipende da quanti casi limite emergono nei test della ripresa.
- **Punto di ripresa:** gli stati e le transizioni con i loro test, anche senza il salvataggio.

## 1. Obiettivo e risultato atteso

Moduli puri in `src/verifica/`, senza React e senza API del browser oltre a `Storage`, che le fasi F05 e F06 collegano all’interfaccia:

- stato della prova e transizioni secondo `docs/verifiche.md` (avvio, uscita, rientro, verifica di una risposta, aiuto, scadenza, consegna, sblocco, chiusura dopo lo sblocco);
- registro degli eventi, con le regole contro i doppioni;
- estrazione degli esercizi con un seme, riproducibile;
- tempo residuo calcolato dagli orari salvati, non da un contatore in memoria, così sopravvive a ricariche e sospensioni;
- punteggio alla chiusura e finale;
- salvataggio e ripresa nel browser, con la propria chiave;
- cancellazione da «Azzera i progressi» e da «Esci dallo zaino».

## 2. Contesto minimo

- `docs/verifiche.md`, sezioni «Stati della prova», «Registro degli eventi», «Estrazione», «Salvataggio», «Punteggio».
- `src/training/session.ts` e `sessionStorage.ts`: estrazione e salvataggio di una sessione; `clearAllSessions` mostra come si cancella da «Azzera i progressi» e «Esci dallo zaino».
- `src/progress/store.ts`: dove si agganciano le cancellazioni.
- `src/exercises/verify.ts`: forma dell’esito.

## 3. Perimetro

Dentro: `src/verifica/` (motore e test), l’aggancio alle due cancellazioni.

Fuori: interfaccia, API dello schermo intero, file della prova (F06; qui solo i dati da cui si costruirà).

## 4. Attività

1. Scrivi il riduttore degli stati: una funzione pura `(stato, evento, ora) → stato`. L’ora entra come argomento, così i test non dipendono dall’orologio.
2. Estrazione con un generatore pseudocasuale con seme, deterministico e testato.
3. Tempo residuo e scadenza: la scadenza è un evento che il riduttore applica anche alla ripresa, se nel frattempo il tempo è finito.
4. Salvataggio dopo ogni transizione; ripresa con validazione (versione, identificativo della prova, esercizi esistenti); un salvataggio illeggibile non blocca il sito.
5. Cancellazione dai due punti del sito previsti.
6. Test: ogni transizione, uscita durante la copertura, ricarica a prova coperta, scadenza durante una ricarica, sblocco dopo la scadenza e dopo la consegna, punteggi, seme, cancellazioni.

## 5. Criteri di accettazione

Dalla radice del repo:

- `npm test` e `npm run lint` superati; i test nuovi coprono tutti i casi dell’attività 6.
- `npm run build` superato.

## 6. Passaggio di consegne

Da compilare a fine fase: esito, verifiche, decisioni nuove, scostamenti dal dettaglio, limiti, lavoro residuo, strumento e modello usati.

## Revisione

Da compilare dalla sessione di revisione incrociata.
