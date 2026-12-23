/** L’informativa sui dati del portale e sui servizi che li conservano. */
import { useEffect } from 'react';
import { Icon } from '../icons/Icon.tsx';
import { formatRoute } from '../routing/route.ts';

/** La privacy policy del libro: titolare, zaino, trasferimento dei dati tecnici. */
const PRIVACY_DEL_LIBRO = 'https://python.rainbowbits.cloud/legale/privacy-policy';

/** La pagina `#/informativa`: quali dati salva il portale, dove, per quanto tempo (F17). */
export function InformativaPage() {
  useEffect(() => {
    document.title = 'I tuoi dati · SQL Academy';
  }, []);

  return (
    <main className="page informativa-page">
      <h1>
        <Icon name="shield-check" />I tuoi dati
      </h1>
      <p className="lead">
        Puoi usare SQL Academy senza un account o un indirizzo email. Quando svolgi una verifica, il sito ti chiede nome e cognome.
      </p>

      <section className="zaino-scheda" aria-labelledby="dati-browser">
        <h2 id="dati-browser">Nel tuo browser</h2>
        <p>
          Ogni browser riserva a ciascun sito un piccolo archivio sul tuo dispositivo, chiamato <i lang="en">localStorage</i>: il sito lo
          usa per scrivere e leggere i dati che restano anche quando chiudi la pagina. In questo archivio SQL Academy salva i progressi di
          ogni tema: esercizi
          risolti, tentativi, suggerimenti e soluzioni aperti, punti guadagnati e spesi, l’ultima query scritta in ogni esercizio. Salva
          anche lo schema di colori scelto per ogni tema. Puoi salvare una copia dei progressi nello zaino e scegliere di condividere
          la query di un esercizio quando segnali un problema.
        </p>
        <p>
          Restano finché non azzeri i progressi di un tema, non esci dallo zaino o non cancelli i dati del sito dalle impostazioni del browser.
        </p>
        <p>
          Alla prima visita il browser scarica anche una copia dei file pubblici di SQL Academy. Con quei file puoi aprire i mondi,
          usare la sandbox e fare gli esercizi quando manca la rete. Per accedere allo zaino in rete e consultare la classifica serve una connessione.
        </p>
      </section>

      <section className="zaino-scheda" aria-labelledby="dati-verifiche">
        <h2 id="dati-verifiche">Nelle verifiche</h2>
        <p>
          Quando cominci una verifica, SQL Academy salva nel browser nome e cognome, esercizi, query e risultati. Salva anche il registro
          della prova, che comprende gli orari, gli aiuti aperti e gli eventi rilevati, come le uscite dallo schermo intero.
          Il sito conserva il tentativo a parte dai progressi che puoi salvare nello zaino.
        </p>
        <p>
          Alla fine puoi scaricare un file JSON con questi dati. Il file contiene anche lo <i lang="en">user agent</i>, una stringa
          fornita dal browser che può indicare il programma e il sistema operativo usati. SQL Academy non invia il file o i dati della
          verifica a un server. Il docente riceve il file quando glielo consegni tu e può ricorreggerlo nel proprio browser. Dal file il docente
          può creare, sempre nel proprio browser, un documento Word con la prova corretta e il tuo nome, da archiviare o da restituirti.
        </p>
        <p>
          Il docente può creare nel proprio browser anche un file Markdown con le risposte della classe e i punteggi per chiedere
          un secondo parere a uno strumento di IA. Alla prima esportazione i nomi sono nascosti. Se il docente sceglie di condividere
          il file con un servizio esterno, è il docente a inviarlo.
        </p>
        <p>
          Quando riapri il sito, SQL Academy rimuove i tentativi chiusi da più di 30 giorni e quelli ancora aperti e inattivi da più di 30 giorni.
          Puoi cancellarli prima con «Azzera i progressi», con «Esci dallo zaino» o cancellando i dati del sito dal browser.
          I file già scaricati restano sui dispositivi in cui sono stati salvati.
        </p>
        <h3>Mondi preparati dal docente</h3>
        <p>
          Il docente può preparare un database e degli esercizi per una verifica in Safe Exam Browser. Il mondo è incluso nel
          link di avvio dentro il file .seb, nella parte dopo il simbolo #. Il sito usa quella parte del link nel browser e non la
          invia al server. In una nuova sessione può servire la rete per caricare il sito.
        </p>
        <p>
          Durante la prova la pagina tiene il mondo in memoria. Il link completo può restare nella cronologia del browser.
          Il tentativo è salvato nel profilo di Safe Exam Browser in uso e può sparire quando chiudi l’app. La cancellazione
          dei tentativi descritta sopra riguarda il profilo in cui usi il sito. Per rimuovere un indirizzo dalla cronologia,
          usa i comandi del browser.
        </p>
        <p>
          Il JSON del mondo resta al docente. Il file della prova che scarichi contiene il titolo e l’impronta del mondo,
          un codice che permette al docente di riconoscere il JSON da usare per ricorreggere. Il file .seb e i file che
          scarichi restano sul dispositivo finché non li rimuovi.
        </p>
      </section>

      <section className="zaino-scheda" aria-labelledby="dati-zaino">
        <h2 id="dati-zaino">Nello zaino</h2>
        <p>
          Lo <a href={formatRoute({ page: 'zaino' })}>zaino</a> è una copia dei tuoi progressi salvata su un servizio in rete, cioè un
          programma che funziona su un server e conserva i dati che riceve. Ti permette di ritrovare i progressi su un altro computer, per esempio
          a casa dopo una lezione in laboratorio. Lo zaino si apre con un codice di quattro parole,
          senza account. È lo stesso zaino del libro <cite>Python Doesn’t Byte</cite>, e usarlo è una tua scelta.
        </p>
        <p>
          Prima di mandare i progressi al servizio, il browser li cifra con il codice, cioè li trasforma in una sequenza di byte che si
          riporta in chiaro solo con quel codice: il servizio conserva il contenuto cifrato e non può leggerlo. Senza il codice non lo legge nessuno, nemmeno chi gestisce il sito. Se partecipi alla classifica, nello zaino c’è anche
          il codice con cui la classifica ti riconosce.
        </p>
        <p>
          Lo zaino resta finché non lo cancelli dalla pagina dello zaino nel libro; il servizio cancella da sé gli zaini non usati da 18 mesi.
          I dettagli sono nella <a href={PRIVACY_DEL_LIBRO}>
            <i lang="en">privacy policy</i> del libro
          </a>
          , la pagina che descrive come il libro tratta i dati.
        </p>
      </section>

      <section className="zaino-scheda" aria-labelledby="dati-classifica">
        <h2 id="dati-classifica">Nella classifica</h2>
        <p>
          La <a href={formatRoute({ page: 'classifica' })}>classifica</a> è una pagina pubblica che mette in ordine gli studenti per i punti
          guadagnati negli esercizi, in generale e tema per tema. Per comparire in classifica devi avere uno zaino aperto e scegliere «Partecipa».
        </p>
        <p>
          Per riconoscerti senza sapere chi sei, il servizio della classifica usa un <i lang="en">token</i>: un codice casuale di 43 caratteri
          che il tuo browser crea quando entri in classifica e manda insieme a ogni aggiornamento dei punti.
        </p>
        <ul>
          <li>il servizio conserva solo un’impronta del token, cioè un valore calcolato dal token da cui non si può risalire al token stesso;</li>
          <li>
            al servizio arriva solo ciò che serve a calcolare i punti: per ogni esercizio, se l’hai risolto, quanti suggerimenti hai aperto, se
            hai visto la soluzione prima di risolverlo e quanti punti hai speso;
          </li>
          <li>
            il servizio ti assegna un nome scelto a caso, per esempio «Lontra Tenace 42», che non si può cambiare, e conserva il nome, i punti
            di ogni tema e le date dell’iscrizione e dell’ultimo invio.
          </li>
        </ul>
        <p>
          Nome e punti sono <strong>pubblici</strong>: li vede chiunque apra la classifica. Dal nome nessuno può risalire a te, a meno che non
          sia tu a dirlo.
        </p>
        <p>
          Quando confermi «Esci dalla classifica», il servizio cancella nome e punti. Se per 18 mesi non arrivano punti nuovi, li cancella da sé.
          «Esci dallo zaino» toglie il token solo da quel browser: nello zaino il token resta, e riaprendo lo zaino ritrovi lo stesso nome.
        </p>
      </section>

      <section className="zaino-scheda" aria-labelledby="dati-segnalazioni">
        <h2 id="dati-segnalazioni">Segnalazioni sugli esercizi</h2>
        <p>
          Quando segnali un problema, puoi aprire una bozza nel tuo programma di posta o su GitHub. La bozza contiene il tema,
          l’identificativo dell’esercizio, la versione del sito e la tua query, se scegli di includerla.
        </p>
        <p>
          Se invii l’e-mail, chi la riceve vede il tuo indirizzo. Quando apri la bozza su GitHub, GitHub riceve il testo precompilato.
          Quando pubblichi l’issue, il testo e il tuo nome utente sono visibili a tutti.
        </p>
      </section>

      <section className="zaino-scheda" aria-labelledby="dati-servizi">
        <h2 id="dati-servizi">Dove sono i servizi</h2>
        <p>
          I servizi dello zaino e della classifica sono ospitati da Cloudflare, un’azienda che offre server in affitto in tutto il mondo
          (i prodotti Workers e D1). Nessuno dei due
          servizi conserva registri delle richieste. Cloudflare usa l’indirizzo IP, il numero che identifica la tua connessione in rete, per
          consegnare le richieste; i due servizi lo usano solo per limitare quante richieste arrivano in un minuto e non lo salvano. Cloudflare
          è una società statunitense: come avviene il trasferimento dei dati tecnici lo spiega la{' '}
          <a href={PRIVACY_DEL_LIBRO}>privacy policy del libro</a>.
        </p>
        <p>
          Per domande o richieste sui tuoi dati scrivi a <a href="mailto:privacy@rainbowbits.cloud">privacy@rainbowbits.cloud</a>.
        </p>
      </section>
    </main>
  );
}
