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
      Dal riepilogo lo studente può riprendere una volta senza limite di tempo: chiedi di farlo solo su tua indicazione.
      Nel riepilogo restano il punteggio alla chiusura e quello finale.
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
        Con la password di firma, distribuisci il file .seb solo all’inizio della prova: chi lo apre fuori da SEB con la password
        di apertura può leggere il link e la chiave della firma.
      </li>
      <li>A fine prova gli studenti attendono che il file sia salvato, poi usano «Chiudi Safe Exam Browser» dal riepilogo. Dopo aver chiuso l’app potrebbero non ritrovare il riepilogo.</li>
    </ol>
    <p>Se raccogli i file su Classroom, imposta la scadenza della consegna pochi minuti dopo la fine dell’ora: l’ora di consegna registrata da Google è il limite che lo studente non può spostare.</p>
  </>;
  return <>
    <h3>Limiti della verifica</h3>
    <ul>
      <li>
        Nel browser normale lo studente può uscire dallo schermo intero, cambiare finestra o scheda e ricaricare la pagina:
        il registro mostra ora e durata di ogni episodio. Anche con SEB lo studente può usare un altro dispositivo.
        La dicitura «Safe Exam Browser rilevato» viene dal browser e non certifica l’ambiente della prova.
      </li>
      <li>
        Esercizi e soluzioni sono nel codice pubblico, anche per i mondi riservati alle verifiche.
        L’estrazione riduce la probabilità che due studenti abbiano gli stessi esercizi.
      </li>
      <li>
        Senza password di firma il file della prova si può modificare prima della consegna. La ricorrezione ricalcola i punti
        dalle query; nome, orari e registro sono quelli scritti nel file.
      </li>
      <li>
        La firma si imposta solo con SEB, perché fuori da SEB lo studente vede il link e può ricavarne la chiave. Anche con SEB, chi conosce la
        password di apertura può decifrare il file .seb e leggere la chiave prima o durante la prova. Dalla chiave si può tentare
        di indovinare la password per tentativi, fuori dal sito: per questo serve una password lunga.
      </li>
      <li>
        La firma non certifica gli orari, che vengono dall’orologio dello studente. Lo studente può anche rifare la prova da capo
        e consegnare il tentativo migliore, firmato come il primo: lo mostrano l’ora di inizio e il registro.
      </li>
      <li>Se lo studente cancella i dati del sito dal browser, può cominciare un nuovo tentativo con un altro orario di inizio.</li>
    </ul>
    <p>Raccogli i file a fine ora e confronta il contatore delle uscite sullo schermo con gli orari del riepilogo.</p>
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
