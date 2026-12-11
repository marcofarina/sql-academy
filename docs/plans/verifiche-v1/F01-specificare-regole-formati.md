# F01 — Specificare regole e formati della verifica

- **Modello:** Claude Code → Opus · Codex → Sol, effort `medium`. Fissa formati versionati che non si potranno più cambiare e una macchina a stati: serve giudizio. Ripiego: effort `high`.
- **Revisione incrociata:** no. La fase scrive solo documentazione; i difetti si vedono nelle fasi che la applicano.
- **Dipendenze:** nessuna.
- **Consumo stimato:** medio. Lettura mirata del codice di consegna, sessioni e verifica; una specifica di qualche pagina; un giro di domande con Marco.
- **Incertezza:** bassa. Può crescere se le risposte di Marco alle domande aperte cambiano decisioni del piano.
- **Punto di ripresa:** `docs/verifiche.md` con le sezioni già scritte; le domande aperte ancora senza risposta sono segnate nel file.

## 1. Obiettivo e risultato atteso

Una specifica, `docs/verifiche.md`, che le fasi successive applicano senza dover decidere di nuovo: formato del link, regole della prova, eventi registrati, salvataggio nel browser, formato del file, punteggio, rilevamento di desktop e SEB. Le domande aperte qui sotto hanno una risposta di Marco, scritta nella specifica.

## 2. Contesto minimo

- Indice del piano, sezioni «Decisioni condivise» e «Vincoli».
- `src/consegna/consegna.ts` e `consegna.test.ts`: formato versionato del link di una consegna, da prendere a modello.
- `src/training/session.ts` (`SessionConfig`, `eligibleExercises`, `generateSession`) e `src/training/sessionStorage.ts`: estrazione e salvataggio di una sessione.
- `src/exercises/verify.ts` e `compare.ts`: verifica di una risposta.
- `src/points/points.ts`: premi per difficoltà e aiuti.
- `src/routing/route.ts`: forma degli indirizzi.
- Decisione «Dati nel browser» di `docs/plans/portale-v2/README.md`.

## 3. Perimetro

Dentro: `docs/verifiche.md`, l’indice e questo dettaglio.

Fuori: codice. Le tavole dell’interfaccia sono di F02.

## 4. Attività

1. Scrivi `docs/verifiche.md` con queste sezioni:
   - **Indirizzo della prova.** Proposta di partenza: `#/<tema>/verifica/<codice>/<titolo>`, fuori dal guscio delle sezioni, come la consegna ma con un proprio elemento. Il codice comincia con la versione (`1`) e porta: modalità (esercizi fissi o estrazione), esercizi o regole dell’estrazione (quanti per difficoltà, capitoli, parole chiave), durata in minuti o nessuna, aiuti (nessuno, primo, tutti), correzione (subito, fine), soglia del 6 in percentuale. Limite di lunghezza e di esercizi, come `CONSEGNA_MAX`.
   - **Identificativo della prova.** Un’impronta del codice e del titolo, per distinguere le prove nel browser e nei file, e per riconoscere nella ricorrezione un file di un’altra prova.
   - **Stati della prova.** Almeno: istruzioni, in corso, coperta (dopo un’uscita), chiusa (scadenza o consegna), sbloccata, chiusa dopo lo sblocco. Transizioni, chi le provoca, che cosa si registra.
   - **Registro degli eventi.** Tipi, campi (ora, durata, esercizio), regole per non duplicare (per esempio un’uscita dallo schermo intero che fa anche perdere il fuoco).
   - **Estrazione per studente.** Seme casuale generato all’inizio, esercizi estratti salvati subito e scritti nel file; stessa estrazione dopo una ricarica.
   - **Salvataggio nel browser.** Chiave, forma, quando si scrive, come si riprende, quando si cancella («Azzera i progressi», «Esci dallo zaino», e dopo quanto tempo una prova finita può sparire da sola, se deve).
   - **Punteggio.** Premi 10, 20, 30 per difficoltà; totale alla chiusura e totale finale dopo lo sblocco; soglia del 6 in punti, arrotondata come?
   - **File della prova.** Formato (JSON leggibile), nome del file, versione, campi: prova, nome dello studente, esercizi, query finali, esiti calcolati, aiuti, registro, orari. Il punteggio scritto nel file è solo informativo: la ricorrezione lo ricalcola.
   - **Desktop e SEB.** Criterio per riconoscere un desktop (larghezza minima, puntatore fine) e per riconoscere SEB (*user agent*, da confermare in F08). Comportamento in ciascun caso.
2. Porta a Marco queste domande aperte, con una proposta per ciascuna, e scrivi le risposte nella specifica:
   - registrare anche gli incolla nell’editor, con la lunghezza del testo incollato? Proposta: sì, perché segnala una query copiata da fuori;
   - con la correzione subito, lo studente può ritentare un esercizio sbagliato? Proposta: sì, registrando il numero di tentativi;
   - con la correzione alla fine, lo studente vede comunque il risultato delle sue query? Proposta: sì, vede le righe ma non l’esito;
   - se lo studente riapre il link di una prova già chiusa, vede il riepilogo e può scaricare di nuovo il file? Proposta: sì;
   - più prove dello stesso tema nello stesso browser (studenti che si alternano su un computer del laboratorio)? Proposta: una prova per identificativo; se la stessa prova risulta già chiusa con un altro nome, il nuovo studente può cominciare la sua dopo una conferma, e la precedente resta scaricabile.
3. Aggiorna l’indice e questo dettaglio.

## 5. Criteri di accettazione

- `docs/verifiche.md` esiste e copre tutte le sezioni dell’attività 1, con esempi di link e di file.
- Ogni domanda aperta ha una risposta di Marco, con la data.
- Controllo dei link interni del piano, dalla cartella `docs/plans/verifiche-v1/`, con i due comandi della skill `piani-multisessione` («Ancore e link interni»): nessun output.

## 6. Passaggio di consegne

Da compilare a fine fase: esito, verifiche, decisioni nuove, scostamenti dal dettaglio, limiti, lavoro residuo, strumento e modello usati.
