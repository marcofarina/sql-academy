# L’archivio di Rivafrequenza

Rivafrequenza, un servizio di musica in streaming di fantasia, chiede di progettare un archivio per il proprio catalogo, le playlist degli iscritti e le riproduzioni dei brani.

Di ogni **artista** si registrano il nome, il paese, l’anno di esordio e il genere musicale principale. Un artista può essere registrato **prima di avere pubblicazioni in catalogo**. Ogni **pubblicazione** è attribuita a **un solo artista principale**. Ha un titolo, una data di uscita e un tipo, scelto fra album, EP e singolo. Un EP è una pubblicazione in genere più breve di un album.

Ogni pubblicazione comprende **uno o più brani** e ogni **brano** appartiene a **una sola pubblicazione**. Del brano si registrano il titolo, la durata in secondi, l’eventuale presenza di contenuti espliciti e il numero di traccia. Due brani della stessa pubblicazione hanno numeri di traccia diversi.

Ogni **utente** ha un nome utente univoco. L’archivio conserva anche il paese, la data d’iscrizione e il piano attuale, che può essere gratuito, studenti o premium. Se un piano a pagamento scadrà senza rinnovarsi, si registra la data fino alla quale rimarrà valido. La data di fine **manca** per il piano gratuito e per un piano a pagamento che si rinnova.

Un utente può creare **più playlist o nessuna**. Ogni **playlist** ha un solo proprietario, un nome e una data di creazione. Il proprietario sceglie se tenerla privata o renderla pubblica. Una playlist può essere **vuota** e lo stesso brano può comparire **in più playlist, una volta per ciascuna**. Per ogni inserimento si registrano la data di aggiunta e la posizione, che distingue il brano dagli altri nella stessa playlist.

Per ogni **ascolto** si registrano l’utente, il brano, la data e l’ora in UTC e il numero di secondi riprodotti. Se l’utente interrompe la riproduzione, l’archivio conserva i secondi ascoltati fino a quel momento. Se lo stesso utente riproduce di nuovo il brano, l’archivio registra **un altro ascolto**. Alcuni utenti possono **non avere ascolti registrati** e alcuni brani possono **non essere mai stati riprodotti**.
