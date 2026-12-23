/** Guida alla preparazione, allo svolgimento e alla correzione di una verifica. */
import { useRef, useState } from 'react';
import { Icon } from '../icons/Icon.tsx';
import { Segments } from './ui.tsx';
import './verifica.css';

const SECTIONS = [['preparare', 'Preparare'], ['correggere', 'Correggere'], ['seb', 'Safe Exam Browser'], ['limiti', 'Limiti']] as const;
type Section = typeof SECTIONS[number][0];

function Content({ section }: { section: Section }) {
  if (section === 'preparare') return <>
    <h3>Prepara e distribuisci la prova</h3>
    <ol>
      <li>Scegli il mondo e, se serve, scrivi un titolo.</li>
      <li>
        Con «Uguali per tutti» aggiungi gli esercizi dal catalogo e mettili nell’ordine in cui vuoi farli comparire.
        Con «Casuali per ogni studente» indica quanti esercizi vuoi per ciascuna difficoltà e da quali capitoli o parole chiave estrarli.
        Il sito fa un’estrazione per ogni tentativo, quindi due prove possono avere esercizi in comune.
      </li>
      <li>
        Imposta l’eventuale tempo limite, i suggerimenti disponibili, quando mostrare l’esito e la percentuale di punti che vale 6.
        Il riepilogo indica i punti e la soglia. Il voto lo decidi tu.
      </li>
      <li>
        Scegli come la classe svolgerà la prova. Con «Browser semplice» controlla le istruzioni con «Prova la verifica»,
        poi copia il link e condividilo con la classe. Con «Safe Exam Browser» scarichi un file .seb: segui la parte «Safe Exam Browser» di questa guida.
      </li>
      <li>
        Con Safe Exam Browser puoi scrivere una password di firma, perché i file della classe escano firmati: ti servirà per correggere.
        Usa la stessa per tutte le tue prove, lunga e diversa da quelle che usi altrove, e ricordala: il sito non la salva.
      </li>
    </ol>
    <h3>Che cosa vede lo studente</h3>
    <p>
      Su un computer, lo studente apre il link, legge le regole e scrive nome e cognome. Nel browser normale la prova parte a
      schermo intero. Dalla barra può consultare traccia, schema ER e modello logico. Il sito corregge le query che trova negli editor
      quando lo studente consegna o quando scade il tempo.
    </p>
    <p>
      Con «Solo alla fine» lo studente legge l’esito nel riepilogo. Con «Corretta o no» può premere «Verifica» mentre lavora
      e sapere se il risultato è corretto. Se scegli «Con la tabella attesa», al primo esito diverso da «Corretta» lo studente vede
      anche il risultato atteso. La tabella resta visibile per quell’esercizio anche se lo studente cambia esercizio o riapre la pagina.
    </p>
    <p>
      Se attivi «Ripresa dopo la consegna», lo studente può riaprire la prova dal riepilogo una volta, senza limite di tempo.
      L’opzione serve per rivedere la prova insieme allo studente alla fine e integrare il voto con una parte orale. Lo studente
      la riprende solo su tua indicazione. Nel riepilogo restano il punteggio alla chiusura e quello finale.
    </p>
  </>;
  if (section === 'correggere') return <>
    <h3>Raccogli e correggi le prove</h3>
    <p>
      Puoi leggere il riepilogo sullo schermo dello studente. Se vuoi ricorreggere la prova, chiedi allo studente di scaricare il file
      con «Scarica il file della prova» e di consegnartelo come fa di solito la classe. Il sito crea il file nel browser
      dello studente e non lo invia.
    </p>
    <p>
      In «Correggi le prove» puoi caricare insieme file di più verifiche. Il sito li legge nel tuo browser e riesegue le query per
      ricalcolare esiti e punti. Se hai caricato più verifiche, scegli quella da visualizzare. Scegli il nome di uno studente per vedere
      query e registro. Premi «Esporta CSV» per scaricare la tabella della verifica che stai visualizzando.
    </p>
    <p>
      Se la verifica usa un mondo tuo, carica anche il JSON originale in «Correggi le prove». Il sito usa l’impronta del mondo
      riportata nei file della prova per abbinarli al JSON. Le risposte restano in attesa di ricorrezione finché il sito non trova
      il mondo corrispondente.
    </p>
    <p>
      Se durante la prova era disponibile «Verifica», la tabella della classe, il dettaglio dello studente, il CSV e i documenti
      Word riportano quante volte lo studente ha verificato ogni esercizio e se ha visto la tabella attesa.
      Se la prova è stata ripresa dopo la consegna, il conteggio comprende anche le verifiche dopo la ripresa.
    </p>
    <p>
      Uno studente può riprodurre il risultato atteso inserendo nella query i valori che vede nella tabella. Se il sito riconosce
      valori fissi da controllare, nel dettaglio della ricorrezione mostra il frammento di query che ha fatto scattare l’avviso.
      Controlla se la query ricava il risultato dai dati. Il sito lascia i punti calcolati e puoi modificarli dopo il controllo.
    </p>
    <p>
      Per archiviare, stampare o restituire le prove, scarica i documenti Word. «Scarica .docx della classe» crea un solo documento
      con la prova corretta di ogni studente, uno per pagina; l’icona accanto al nome scarica il documento di un solo studente.
      Ogni documento riporta consegne, query, esiti, punti, voto indicativo e registro in sintesi, e lascia vuoti i campi «Voto» e
      «Giudizio» da compilare in Word. Le soluzioni compaiono solo se attivi «Soluzioni nei documenti .docx». Il sito crea i documenti
      nel tuo browser e non li invia. Per il primo download Word tieni attiva la connessione. Il browser potrebbe dover ancora
      scaricare il componente che genera i documenti.
    </p>
    <p>
      Con «Esporta per un LLM» scarichi un file Markdown con le risposte della verifica aperta, le soluzioni attese e i punti automatici.
      Puoi usare il file per chiedere un secondo parere a uno strumento di IA. Il sito nasconde i nomi per impostazione iniziale,
      ma nel testo libero possono restare iniziali, soprannomi o altri dati che identificano una persona. In una verifica con un mondo
      tuo, il Markdown contiene anche lo schema SQL del mondo. Prima di inviare il file controlla schema, consegne, query e messaggi
      di errore, e usa un servizio autorizzato dalla tua scuola. Lo stesso strumento
      può proporre punti diversi in due correzioni. Verifica le proposte, decidi il voto e riporta a mano i punti che vuoi cambiare.
    </p>
    <h3>Punti parziali</h3>
    <p>
      I punti parziali sono una parte dei punti di un esercizio che il sito assegna a una risposta sbagliata. Il sito li calcola
      confrontando il risultato della query dello studente con il risultato della query attesa, con la stessa regola per tutti
      gli esercizi. Una risposta corretta vale tutti i punti; una risposta vuota, con un errore SQL o interrotta perché impiegava
      troppo tempo vale zero.
    </p>
    <table className="teacher-guide-table">
      <thead><tr><th scope="col">Parte</th><th scope="col">Peso</th><th scope="col">Come viene misurata</th></tr></thead>
      <tbody>
        <tr><td>Esecuzione</td><td>10%</td><td>La query viene eseguita senza errori e restituisce un risultato.</td></tr>
        <tr><td>Colonne</td><td>20%</td><td>Colonne del risultato che corrispondono a quelle attese. Una colonna in più toglie quanto una colonna mancante.</td></tr>
        <tr><td>Righe</td><td>60%</td><td>Righe del risultato uguali a quelle attese, contando le ripetizioni. Una riga in più toglie quanto una riga mancante.</td></tr>
        <tr><td>Ordine</td><td>10%</td><td>Righe giuste che compaiono nell’ordine richiesto. Se la consegna non chiede un ordine, questo 10% si aggiunge alle righe.</td></tr>
      </tbody>
    </table>
    <p>
      Il sito non guarda i nomi delle colonne. Una colonna dello studente corrisponde a una colonna attesa quando le due colonne
      hanno almeno un valore in comune; fra gli abbinamenti possibili il sito sceglie quello che assegna più punti. Le righe e
      l’ordine valgono in proporzione alle colonne attese presenti nel risultato: se lo studente restituisce una colonna sulle sei
      richieste, riceve un sesto dei punti delle righe anche quando quella colonna è giusta in ogni riga. I punti sono
      arrotondati all’intero, e una risposta sbagliata riceve al massimo un punto in meno del valore dell’esercizio.
    </p>
    <p>
      Per esempio, la consegna chiede dieci righe senza un ordine e la query dello studente ne restituisce dodici, con le colonne
      giuste: otto righe sono quelle attese e quattro sono in più. La parte delle righe vale circa il 73% e la risposta circa l’81%
      dei punti, cioè 8 punti su 10, 16 su 20 o 24 su 30.
    </p>
    <p>La regola ha tre limiti di cui tenere conto.</p>
    <ul>
      <li>
        La regola premia un risultato vicino a quello atteso, non un ragionamento vicino. Una query giusta salvo una condizione
        può restituire zero righe e ricevere solo i punti dell’esecuzione e delle colonne.
      </li>
      <li>
        Il sito non assegna punti alla struttura della query, per esempio ai join o al <code>GROUP BY</code> usati, perché la
        stessa consegna si risolve in molti modi corretti.
      </li>
      <li>Una query sbagliata che sul database della prova restituisce per caso quasi lo stesso risultato riceve quasi tutti i punti.</li>
    </ul>
    <p>
      Per questo puoi cambiare i punti di ogni risposta. Apri il dettaglio dello studente: sotto ogni query il sito mostra il motivo
      dei punti e i punti, che puoi aumentare o diminuire fino al valore dell’esercizio. «Ripristina» riporta i punti calcolati dal
      sito. Totale, percentuale, voto indicativo, CSV e documenti .docx usano i punti dopo le tue modifiche. Le modifiche restano
      solo nella pagina aperta e vanno perse se la chiudi o la ricarichi: esporta il CSV o i documenti prima di lasciarla.
    </p>
    <h3>Controlla le firme</h3>
    <p>
      Se hai creato la prova con una password di firma, scrivila in «Correggi le prove». Il sito ricava la chiave dalla password
      e dai dati della prova scritti nel file: bastano i file e la password, da qualunque computer. La colonna «Firma» dice se il file
      è intatto («Valida»), se è stato modificato dopo la consegna («File modificato») o se qualcuno ha tolto la firma («Mancante»).
      Se nessun file risulta valido, ricontrolla la password.
    </p>
    <p>
      Accanto allo studente possono comparire avvisi sugli orari: un inizio lontano da quello dei compagni, una durata oltre il tempo,
      orari in ordine impossibile. Gli orari vengono dall’orologio del computer dello studente, quindi un avviso è un indizio e non una
      prova: confrontalo con l’ora di consegna su Classroom.
    </p>
  </>;
  if (section === 'seb') return <>
    <h3>Usa Safe Exam Browser</h3>
    <p>
      Safe Exam Browser (SEB) è un’app che limita l’uso delle altre applicazioni sul computer durante la prova. Prima della verifica,
      prova su una postazione della classe ad aprire il file .seb, salvare il file della prova e uscire dall’app.
    </p>
    <ol>
      <li>Scegli «Safe Exam Browser» accanto al riepilogo della prova. Scrivi la password di firma, se vuoi i file firmati, e una password di apertura, poi scarica il file .seb. Se vuoi l’uscita manuale, imposta anche una password di uscita diversa e tienila a portata di mano.</li>
      <li>
        Distribuisci il file .seb al posto del link. All’inizio della prova comunica la password di apertura alla classe.
        Se hai impostato la password di firma, distribuisci il file .seb solo all’inizio della prova, perché il file contiene la chiave della firma.
      </li>
      <li>A fine prova gli studenti attendono che il file sia salvato, poi usano «Chiudi Safe Exam Browser» dal riepilogo. Dopo aver chiuso l’app potrebbero non ritrovare il riepilogo.</li>
    </ol>
    <h3>Usa un mondo tuo</h3>
    <p>
      Un mondo tuo è un file JSON con il database e gli esercizi della verifica. La classe lo apre solo in Safe Exam Browser.
      Il file .seb trasporta il mondo nel link di avvio, così distribuisci un solo file e il sito non deve ospitare il mondo.
      Al primo avvio tieni attiva la connessione per caricare il sito.
    </p>
    <ol>
      <li>
        In «Crea una verifica» scegli «Un mondo tuo» e premi «Copia il prompt». Incolla il prompt nel tuo strumento di IA e
        completa la richiesta con argomento, classe e numero di esercizi. Chiedi solo dati inventati, senza nomi o altri dati
        personali reali.
      </li>
      <li>
        Carica il JSON ricevuto. Il sito controlla database ed esercizi nel tuo browser. Correggi gli errori per poter preparare
        la prova e leggi gli avvisi anche se il sito accetta il file. Se usi «Copia i messaggi per l’agente», rileggi i messaggi
        e rimuovi eventuali dati personali prima di condividerli.
      </li>
      <li>
        Se estrai tutti gli esercizi disponibili di una difficoltà, il sito ti avvisa che tutti gli studenti riceveranno gli stessi
        esercizi di quel gruppo. Se vuoi che l’estrazione possa variare, chiedi all’agente di aggiungere esercizi di quella
        difficoltà compatibili con il filtro scelto.
      </li>
      <li>
        Scarica il file .seb e distribuiscilo all’inizio della prova. Chi riesce a decifrarlo può leggere le soluzioni e, se
        hai attivato la firma, anche la chiave di firma. Conserva il JSON originale per «Correggi le prove».
      </li>
    </ol>
    <p>Se raccogli i file su Classroom, imposta la scadenza della consegna pochi minuti dopo la fine dell’ora: l’ora di consegna registrata da Google è il limite che lo studente non può spostare.</p>
  </>;
  return <>
    <h3>Limiti della verifica</h3>
    <p>
      La modalità verifica funziona tutta nel browser dello studente, senza un server che segua la prova. Per questo il sito non può
      garantire che la prova sia svolta senza aiuti esterni, né che il file consegnato sia quello prodotto alla fine della prova:
      anche se è improbabile, esistono modi per alterare lo svolgimento o il file e ottenere un punteggio che lo studente non ha meritato.
    </p>
    <p>
      Il registro delle uscite, la firma dei file e Safe Exam Browser rendono questi tentativi più difficili e più facili da notare,
      ma non li escludono. Durante la prova sorveglia la classe come faresti con una verifica su carta. In correzione, tratta gli
      avvisi e le firme non valide come indizi da chiarire con lo studente.
    </p>
    <p>Raccogli i file a fine ora e confronta il contatore delle uscite che vedi sullo schermo con gli orari del riepilogo.</p>
  </>;
}

/** Pulsante «Guida alle verifiche» e pannello laterale con la guida divisa in quattro parti. */
export function TeacherExamGuide() {
  const dialog = useRef<HTMLDialogElement>(null);
  const [section, setSection] = useState<Section>('preparare');
  return <>
    <button type="button" className="v-tertiary" aria-haspopup="dialog" onClick={() => dialog.current?.showModal()}>
      <Icon name="circle-question" /> Guida alle verifiche
    </button>
    <dialog ref={dialog} className="v-sheet vui" aria-labelledby="teacher-guide-title"
      onClick={(event) => { if (event.target === dialog.current) dialog.current?.close(); }}>
      <header className="v-sheet-head">
        <h2 id="teacher-guide-title" style={{ flex: 1 }}>Guida alle verifiche</h2>
        <button type="button" className="v-secondary" onClick={() => dialog.current?.close()}>Chiudi</button>
      </header>
      <div className="v-sheet-body teacher-guide">
        <div className="teacher-guide-tabs">
          <Segments label="Parti della guida" value={section} options={SECTIONS} onChange={setSection} />
        </div>
        <Content section={section} />
      </div>
    </dialog>
  </>;
}
