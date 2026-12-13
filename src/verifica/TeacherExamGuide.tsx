/** Guida alla preparazione, allo svolgimento e alla correzione di una verifica. */

/** Mostra la guida accanto al modulo, in un riquadro apribile. */
export function TeacherExamGuide() {
  return (
    <details className="zaino-scheda">
      <summary>Guida alle verifiche</summary>
      <h2>Prepara e distribuisci la prova</h2>
      <ol>
        <li>Scegli il tema e, se serve, scrivi un titolo.</li>
        <li>
          Con «Uguali per tutti» aggiungi gli esercizi dal catalogo e mettili nell’ordine in cui vuoi farli comparire.
          Con «Estratti per ogni studente» indica quanti esercizi vuoi per ciascuna difficoltà e da quali capitoli o parole chiave estrarli.
          Il sito fa un’estrazione per ogni tentativo, quindi due prove possono avere esercizi in comune.
        </li>
        <li>
          Imposta l’eventuale durata, i suggerimenti disponibili, quando mostrare l’esito e la percentuale di punti che vale 6/10.
          Il riepilogo indica i punti e la soglia. Il voto lo decidi tu.
        </li>
        <li>Controlla le istruzioni con «Prova la verifica», poi copia il link e condividilo con la classe.</li>
      </ol>
      <h2>Che cosa vede lo studente</h2>
      <p>
        Su un computer, lo studente apre il link, legge le regole e scrive nome e cognome. Nel browser normale la prova parte a
        schermo intero. Dalla barra può consultare traccia, schema ER e modello logico. Il sito corregge le query che trova negli editor
        quando lo studente consegna o quando scade il tempo. Dal riepilogo lo studente può riprendere una volta senza limite di tempo.
        Chiedi di usare lo sblocco solo su tua indicazione. Nel riepilogo rimangono il punteggio alla chiusura e quello finale.
      </p>
      <h2>Raccogli e correggi le prove</h2>
      <p>
        Puoi leggere il riepilogo sullo schermo dello studente. Se vuoi ricorreggere la prova, chiedi allo studente di scaricare il file
        JSON con «Scarica il file della prova» e consegnartelo secondo le modalità della classe. Il sito crea il file nel browser
        dello studente e non lo invia.
      </p>
      <p>
        In «Correggi le prove» carica insieme i file della stessa verifica. Il sito li legge nel tuo browser e riesegue le query per
        ricalcolare esiti e punti. Seleziona il nome di uno studente per vedere query e registro. Premi «Esporta CSV» per scaricare una
        tabella della classe da aprire in un foglio di calcolo.
      </p>
      <h2>Usa Safe Exam Browser</h2>
      <p>
        Safe Exam Browser (SEB) è un’app che limita l’uso delle altre applicazioni sul computer durante la prova. Prima della verifica,
        prova su una postazione della classe ad aprire il file .seb, salvare il JSON e uscire dall’app.
      </p>
      <ol>
        <li>
          Una volta configurata la verifica, scegli una password di apertura e scarica il file con «Scarica il file per Safe Exam Browser».
          Se vuoi abilitare l’uscita manuale, imposta anche una password di uscita diversa e tienila a portata di mano.
        </li>
        <li>Distribuisci il file .seb al posto del link. All’inizio della prova comunica la password di apertura alla classe.</li>
        <li>
          Gli studenti aprono il file con SEB. A fine prova attendono che il JSON sia stato salvato, poi usano «Chiudi Safe Exam Browser»
          dal riepilogo. Dopo aver chiuso l’app potrebbero perdere l’accesso al riepilogo.
        </li>
      </ol>
      <h2>Limiti della verifica</h2>
      <ul>
        <li>
          Nel browser normale lo studente può uscire dallo schermo intero, cambiare finestra o scheda e ricaricare la pagina.
          Il registro mostra l’ora e la durata degli episodi rilevati. Anche con SEB lo studente può usare un altro dispositivo.
          La dicitura «Safe Exam Browser rilevato» è un’indicazione che proviene dal browser e non certifica l’ambiente della prova.
        </li>
        <li>
          Esercizi e soluzioni sono nel codice pubblico, anche per i mondi riservati alle verifiche.
          Preferisci l’estrazione se vuoi ridurre la probabilità che due studenti ricevano gli stessi esercizi.
        </li>
        <li>
          Il file della prova si può modificare prima della consegna. La ricorrezione ricalcola i punti dalle query nel file.
          Nome, orari e registro sono quelli dichiarati nel file.
        </li>
        <li>Se lo studente cancella i dati del sito dal browser, può avviare un nuovo tentativo con un altro orario di inizio.</li>
      </ul>
      <p>Raccogli i file a fine ora e controlla il contatore delle uscite sullo schermo insieme agli orari nel riepilogo.</p>
    </details>
  );
}
