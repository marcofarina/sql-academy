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
        Con «Estratti per ogni studente» indica quanti esercizi vuoi per ciascuna difficoltà e da quali capitoli o parole chiave estrarli.
        Il sito fa un’estrazione per ogni tentativo, quindi due prove possono avere esercizi in comune.
      </li>
      <li>
        Imposta l’eventuale tempo limite, i suggerimenti disponibili, quando mostrare l’esito e la percentuale di punti che vale 6.
        Il riepilogo indica i punti e la soglia. Il voto lo decidi tu.
      </li>
      <li>Controlla le istruzioni con «Prova la verifica», poi copia il link e condividilo con la classe.</li>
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
      In «Correggi le prove» carica insieme i file della stessa verifica. Il sito li legge nel tuo browser e riesegue le query per
      ricalcolare esiti e punti. Scegli il nome di uno studente per vedere query e registro. Premi «Esporta CSV» per scaricare la
      tabella della classe da aprire in un foglio di calcolo.
    </p>
  </>;
  if (section === 'seb') return <>
    <h3>Usa Safe Exam Browser</h3>
    <p>
      Safe Exam Browser (SEB) è un’app che limita l’uso delle altre applicazioni sul computer durante la prova. Prima della verifica,
      prova su una postazione della classe ad aprire il file .seb, salvare il file della prova e uscire dall’app.
    </p>
    <ol>
      <li>Scegli una password di apertura e scarica il file .seb. Se vuoi l’uscita manuale, imposta anche una password di uscita diversa e tienila a portata di mano.</li>
      <li>Distribuisci il file .seb al posto del link. All’inizio della prova comunica la password di apertura alla classe.</li>
      <li>A fine prova gli studenti attendono che il file sia salvato, poi usano «Chiudi Safe Exam Browser» dal riepilogo. Dopo aver chiuso l’app potrebbero non ritrovare il riepilogo.</li>
    </ol>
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
        Il file della prova si può modificare prima della consegna. La ricorrezione ricalcola i punti dalle query;
        nome, orari e registro sono quelli scritti nel file.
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
