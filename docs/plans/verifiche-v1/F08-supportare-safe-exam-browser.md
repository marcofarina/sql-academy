# F08 — Supportare Safe Exam Browser

- **Modello:** Claude Code → Opus · Codex → Sol, effort `medium`. Ricerca sulla documentazione e integrazione con un programma che la sessione potrebbe non poter eseguire. Ripiego: effort `high`.
- **Revisione incrociata:** no. Il file `.seb` contiene solo la configurazione della prova.
- **Dipendenze:** F06 (lo scaricamento del file della prova va provato anche in SEB).
- **Consumo stimato:** medio.
- **Incertezza:** alta: i dettagli del formato `.seb`, del link di uscita e dei download vanno verificati, e la prova reale richiede SEB installato.
- **Punto di ripresa:** la sezione «Fonti» compilata e il generatore del file `.seb` con i test, anche senza la prova reale.

## 1. Obiettivo e risultato atteso

- Nella pagina del docente, per ogni prova, «Scarica il file per Safe Exam Browser»: un file `.seb` non cifrato con l’indirizzo della prova, i permessi necessari (scaricamento del file della prova, se SEB lo blocca di serie) e, se il docente la imposta, la password di uscita. Se la password finisce nel file in chiaro o solo come impronta, la pagina lo dice.
- Il portale riconosce SEB e, in quel caso, non chiede lo schermo intero e non registra le uscite come sospette; il riepilogo e il file dicono che la prova si è svolta in SEB, con la nota che il riconoscimento si può falsificare.
- Nella schermata finale, se SEB prevede un link di uscita, un pulsante «Chiudi Safe Exam Browser» dopo lo scaricamento del file.
- Una sezione «Fonti» in questo dettaglio, con gli URL della documentazione ufficiale consultata e la data.

## 2. Contesto minimo

- `docs/verifiche.md`, sezione «Desktop e SEB».
- Documentazione ufficiale di Safe Exam Browser (safeexambrowser.org): file di configurazione, impostazioni di avvio, link di uscita, download, *user agent*. Da leggere con un subagent economico, con citazione e URL di ogni affermazione.
- Pagina del docente (F03) e schermata finale (F06).

## 3. Perimetro

Dentro: generatore del file `.seb` e test, riconoscimento di SEB, pulsante di uscita, sezione «Fonti».

Fuori: file cifrati, Browser Exam Key e Config Key (richiedono un server per essere controllati), integrazione con Moodle.

## 4. Attività

1. Ricerca: formato del file non cifrato (plist XML), chiavi minime (indirizzo iniziale, password di uscita, download e cartella, link di uscita), link `seb://` e `sebs://`, *user agent*, differenze fra Windows, macOS e iPad.
2. Generatore del file con i test, che producono un file confrontabile con la documentazione.
3. Riconoscimento di SEB e adattamento di avvio, registro, riepilogo e file.
4. Pulsante di uscita, se previsto.
5. Procedura per Marco: installare SEB su macOS, aprire un file generato, svolgere una prova breve, scaricare il file della prova, uscire.

## 5. Criteri di accettazione

Dalla radice del repo:

- `npm test`, `npm run lint`, `npm run build` superati.
- Sezione «Fonti» compilata: ogni chiave usata nel file `.seb` ha la sua fonte.
- Procedura manuale in SEB su macOS: se la sessione non può eseguirla, la lascia a Marco nel passaggio di consegne e la fase resta `in corso` finché Marco non la conferma.

## 6. Passaggio di consegne

Da compilare a fine fase: esito, verifiche, decisioni nuove, scostamenti dal dettaglio, limiti, lavoro residuo, strumento e modello usati.

## Fonti

Da compilare in questa fase.
