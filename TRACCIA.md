# ELABORATO PROGETTUALE: REQUISITI E LINEE GUIDA

- **Ateneo**: Università degli Studi di Napoli Federico II
- **Corso di Laurea**: Bachelor of Science in Computer Science
- **Insegnamento**: Web Technologies Course – Spring 2026
- **Docente**: Luigi Libero Lucio Starace, Ph.D.
- **Data documento**: 20/04/2026

> *Trascrizione completa del PDF ufficiale della traccia allegato, salvata nel workspace per rapida consultazione. Nota: questo file è un riferimento di lavoro e non va confuso con il PDF di presentazione (max 1 pagina) richiesto in consegna (Sezione 5).*

---

## 1. INFORMAZIONI GENERALI SULLE MODALITÀ DI ESAME

Per superare l'esame di Tecnologie Web, come indicato nella Scheda dell'Insegnamento, è necessario:

1. Superare una prova scritta, con domande a risposta multipla e/o aperta;
2. Consegnare e discutere, con esito sufficiente, un elaborato progettuale, consistente nella realizzazione di un'applicazione web moderna. **L'elaborato progettuale dovrà essere realizzato singolarmente.**

A ciascuno dei due punti di cui sopra sarà assegnata una valutazione in trentesimi. Per superare l'esame, è necessaria una valutazione almeno sufficiente ($\ge 18$) per entrambi i punti. La valutazione finale sarà calcolata come media pesata delle due componenti: la prova scritta inciderà per il **60%**, mentre il progetto con relativa discussione inciderà per il restante **40%**.

---

## 2. VINCOLI E TEMPISTICHE

Non c'è alcun vincolo sulla partecipazione alle prove scritte. Nel caso si sia già superata una prova scritta con valutazione $\ge 18$, è possibile sostenere nuovamente la prova in un appello successivo per migliorare la propria valutazione. In ogni caso, il punteggio della prova scritta sarà il punteggio dell'ultima prova sostenuta, anche se questo è peggiorativo rispetto alla valutazione ottenuta in precedenza. Per esempio, se uno studente supera la prova scritta di giugno con 24/30, e sostiene nuovamente l'esame a luglio con valutazione insufficiente, la prova scritta si intenderà non superata.

È possibile, inoltre, superare la prova scritta anche partecipando e superando due prove intercorso che si svolgono, rispettivamente, a metà del corso e alla fine del corso. Svolgere e superare entrambe le prove intercorso equivale ad aver superato la prova scritta con una valutazione data dalla media delle valutazioni delle due prove intercorso. La valutazione ottenuta superando le prove intercorso può in ogni caso essere rifiutata, partecipando a una successiva prova scritta.

Non c'è alcun vincolo temporale sulla consegna dell'elaborato progettuale. Il progetto può essere consegnato prima della prova scritta, oppure dopo. **La discussione del progetto, invece, può essere sostenuta soltanto dopo aver consegnato il progetto e dopo aver superato la prova scritta.** Nel caso in cui uno studente voglia rifiutare la valutazione del progetto/discussione per ottenere una valutazione migliore, sarà necessario aggiungere nuove funzionalità alla traccia scelta, oppure cambiare traccia, a discrezione del docente.

---

## 3. REQUISITI GENERALI

Il progetto consiste nella progettazione e implementazione full-stack di un'applicazione web moderna e sicura. L'applicazione consisterà di un **back-end**, che espone un'API (per esempio, REST), e in un **front-end**, inteso come **Single Page Application**. Il front-end dovrà essere **responsive**, e adattarsi dinamicamente a dispositivi con viewport di dimensioni diverse.

È richiesta inoltre la realizzazione di **almeno dieci test End-to-End automatici**.

Back-end e Front-end devono essere realizzati utilizzando framework web. **Non è consentito l'utilizzo di CMS** (e.g.: Wordpress, Strapi, etc…). Quanto alle tecnologie da utilizzare, gli studenti hanno piena libertà di scelta. Oltre alle tecnologie e ai framework presentati durante il corso, è possibile (e incoraggiato) l'utilizzo di qualsiasi altro linguaggio di programmazione / framework / libreria o strumento allo stato dell'arte.

**Suggerimenti aggiuntivi.** Per integrare contenuti dinamici provenienti da enciclopedie online, un riferimento utile è la MediaWiki API. Per selezionare una voce casuale si può usare, ad esempio, la `action query + list=random`. Tra i parametri più interessanti si segnalano `rnnamespace` (per limitare il namespace, ad esempio alle sole voci enciclopediche), `rnfilterredir` (per escludere i redirect), `rnminsize` e `rnmaxsize` (per filtrare pagine troppo brevi o troppo lunghe). Per quanto riguarda invece la realizzazione di una semplice area di disegno, un buon punto di partenza potrebbe essere Signature Pad, una libreria leggera basata su HTML5 canvas, compatibile con browser desktop e mobile e priva di dipendenze esterne. In alternativa, si può considerare Fabric.js, che supporta anche una modalità di free drawing. I suggerimenti qui riportati sono da intendersi come punti di partenza: gli studenti sono invitati a valutare diverse alternative per implementare i requisiti dati e sono liberi di utilizzare qualsiasi tecnologia, libreria o strumento ritengano opportuno.

---

## 4. TRACCE

Gli studenti possono scegliere una delle tracce proposte dal docente e riportate di seguito, oppure concordare con il docente una diversa traccia personalizzata di loro interesse e di pari complessità. Per concordare una traccia personalizzata, è necessario contattare il docente via e-mail, riportando nel messaggio anche una descrizione testuale della traccia personalizzata che si propone, e attendere la risposta del docente. Se si sceglie una delle tracce proposte dal docente, non è necessaria alcuna comunicazione. **Nel caso delle tracce proposte dal docente, gli studenti possono utilizzare le proprie conoscenze dei diversi domini per derivare eventuali dettagli non esplicitati.**

### 4.A WEBTECH'S QUICKSKETCH

Si vuole realizzare **QuickSketch**, una piattaforma web ispirata al celebre gioco da tavolo Pictionary, in cui gli utenti registrati possono creare nuovi sketch scegliendo una parola da un insieme predefinito e rappresentandola attraverso un disegno realizzato su una canvas integrata. La fase di disegno avviene con un tempo limitato, così da rendere l'esperienza più dinamica e spontanea. Il sistema dovrà registrare autore, parola scelta, disegno e data di creazione dello sketch. Ogni sketch pubblicato diventa un contenuto visibile agli altri utenti della piattaforma, che potranno provare a indovinare la parola associata inserendo fino a 10 tentativi testuali. Se la parola non viene indovinata in 10 tentativi, l'utente "perde", visualizza la soluzione corretta, e non potrà più provare ad indovinare quello sketch.

Tutti gli utenti, anche quelli non registrati, potranno esplorare la raccolta degli sketch. Gli utenti autenticati, invece, potranno partecipare attivamente provando a indovinare i disegni pubblicati dagli altri, o creando dei disegni a loro volta. La piattaforma dovrà inoltre mostrare una classifica dei migliori disegnatori, basata sulla percentuale di sketch indovinati correttamente dagli utenti, e una classifica dei migliori giocatori, calcolata in base al numero di parole indovinate. Ogni utente, inoltre, potrà visualizzare le proprie statistiche dettagliate (e.g.: numero di disegni prodotti, numero di parole indovinate, numero di tentativi utilizzati per indovinare, numero di parole non indovinate).

### 4.B WEBTECH'S WIKIBLANK

Si vuole realizzare **WikiBlank**, una piattaforma web ispirata al gioco dell'impiccato e basata su articoli enciclopedici. Per ogni partita, il sistema seleziona casualmente un articolo da un insieme di pagine ottenute tramite API esterne (si veda Sezione 3. REQUISITI GENERALI) e ne mostra il contenuto testuale con le parole oscurate. Gli utenti registrati potranno avviare una nuova partita e provare a scoprire l'articolo inserendo parole come tentativi: ogni parola indovinata correttamente verrà rivelata in tutte le sue occorrenze nel testo. In qualsiasi momento, il giocatore potrà provare a indovinare il titolo dell'articolo; la partita termina quando il titolo viene individuato correttamente oppure quando il giocatore decide di abbandonare. Si sottolinea che è richiesto che lo stato di ogni partita sia salvato in maniera persistente lato server, così da consentire a un giocatore di riprendere la partita su un dispositivo diverso da quello su cui la partita è iniziata.

Tutti gli utenti, anche quelli non registrati, potranno consultare una raccolta delle partite concluse e visualizzarne i dettagli, come il testo parzialmente scoperto, il titolo corretto, il numero di tentativi effettuati e il tempo impiegato. Gli utenti autenticati, invece, potranno giocare nuove partite e comparire in una classifica basata sul tempo medio necessario a indovinare il titolo e sul numero di partite completate con successo.

Per rendere le partite più interessanti, si suggerisce di scegliere pagine non troppo brevi né troppo lunghe, e che abbiano titoli non troppo lunghi. Inoltre, è possibile anche scegliere la pagina iniziale casualmente da un pool più ristretto di pagine (e.g.: pagine di calciatori famosi, di squadre di calcio, di animali, personaggi storici, etc.), a scelta dello studente.

### 4.C WEBTECH'S ROADTOUNINA

Si vuole realizzare **RoadToUniNA**, una piattaforma web in cui gli utenti registrati possono avviare una nuova sfida partendo da una voce iniziale casuale (si veda Sezione 3. REQUISITI GENERALI) e cercando di raggiungere, nel minor numero possibile di passaggi, una pagina obiettivo prefissata. In particolare, il giocatore dovrà raggiungere la voce dedicata all'Università degli Studi di Napoli Federico II (o altra pagina a scelta dello studente), potendo avanzare esclusivamente attraverso i link presenti nella voce corrente. Il sistema dovrà registrare il percorso effettuato, il numero di passaggi, il tempo impiegato e l'esito della partita. Si sottolinea che è richiesto che lo stato di ogni partita sia salvato in maniera persistente lato server, così da consentire a un giocatore di riprendere la partita su un dispositivo diverso da quello su cui la partita è iniziata.

Tutti gli utenti, anche quelli non registrati, potranno esplorare una raccolta delle partite concluse e visualizzarne i dettagli, come pagina iniziale, sequenza di pagine visitate, numero di click e tempo totale. Gli utenti autenticati, invece, potranno avviare nuove partite e comparire in una classifica basata sul minor numero di passaggi necessari per raggiungere la pagina obiettivo e sul numero di sfide completate con successo.

### 4.D WEBTECH'S REGEXRIDDLE *(Traccia scelta per questo progetto)*

Si vuole realizzare **RegexRiddle**, una piattaforma web basata su sfide logiche e testuali, in cui gli utenti registrati possono creare enigmi definendo una espressione regolare segreta. Per ogni sfida, l'autore dovrà inserire una regex valida, un esempio di stringa che la soddisfa, e un esempio di stringa che non la soddisfa. Inoltre, l'utente che crea una sfida deve fornire fino a dieci stringhe di controllo positive (cioè che soddisfano la regex) e dieci stringhe di controllo negative (cioè che non la soddisfano). Queste stringhe di controllo (a differenza degli esempi positivi e negativi di cui sopra) rimarranno segrete e saranno utilizzate dal sistema soltanto per validare le regex proposte dagli utenti. Gli altri utenti potranno provare a risolvere la sfida proponendo una propria espressione regolare. Il sistema dovrà verificare la correttezza della soluzione confrontando il comportamento della regex proposta con quello della regex originale sulle stringhe di controllo associate alla sfida. A seguito di ogni tentativo, il sistema mostra il numero di stringhe di controllo positive e negative soddisfatte dalla regex.

Tutti gli utenti, anche quelli non registrati, potranno visualizzare la landing page dell'applicazione e una pagina dedicata che spiega il funzionamento del gioco. Gli utenti autenticati, invece, potranno personalizzare il proprio account (caricando eventualmente anche un'immagine da utilizzare come avatar), creare nuove sfide, provare a risolvere quelle pubblicate dagli altri e comparire in una classifica basata sul numero di enigmi risolti e sul minor numero medio di tentativi.

---

## 5. MODALITÀ DI CONSEGNA E OUTPUT ATTESI

È richiesta la consegna di **un singolo archivio ZIP** contenente i seguenti artefatti:

- Un **documento PDF di al più una pagina** dove lo studente indica il proprio nome, cognome, matricola, la traccia scelta, e le tecnologie utilizzate per back-end e front-end.
- **File sorgente e artefatti necessari all'esecuzione** per back-end e front-end, organizzati in **due directory distinte**.
- **File README** con istruzioni dettagliate per l'esecuzione di front-end e back-end.

L'archivio **non deve includere le dipendenze del progetto** (e.g.: la cartella `node_modules`, in caso di progetti che utilizzano Node.js), ma soltanto l'eventuale file descrittore delle dipendenze (e.g.: `package.json`, in caso di progetti che utilizzano Node.js). **Non saranno accettate consegne che violano questa condizione**, risultando in archivi estremamente pesanti. Si suggerisce agli studenti di utilizzare un repository git privato per lo sviluppo, di non versionare le dipendenze (usando `.gitignore`), e di ottenere i file da consegnare effettuando un clone del progetto in una nuova directory oppure scaricando il repository come archivio zip.

La consegna deve essere effettuata utilizzando il servizio **Filesender di Ateneo**, accessibile all'indirizzo `https://filesender.unina.it/`. Durante l'invio del file tramite Filesender, è necessario:

- Indicare come destinatario l'indirizzo: `luigiliberolucio.starace@unina.it`
- Specificare come oggetto: ``[TECWEB] Consegna progetto 25/26 - ${student.matricola} ${student.nome} ${student.cognome}`` (esempio in Figura 1: `[TECWEB] Consegna progetto 25/26 - N86001234 Mario Rossi`)
- Indicare nel corpo del messaggio quale traccia è stata svolta.
- Indicare una data di scadenza più lontana possibile (**un mese dalla data di invio**).
- Allegare un archivio in formato zip che contiene gli artefatti richiesti. Questo file **non deve contenere altri file compressi**, ma soltanto file e directory. Il file **deve** avere il seguente nome: ``${student.matricola}-${student.nome}-${student.cognome}.zip`` (esempio in Figura 1: `N86001234-mario-rossi.zip`).

A tutte le consegne farà seguito una risposta, via e-mail, di conferma della ricezione dei file. Qualora non si dovesse ricevere alcuna conferma entro una settimana, dopo aver verificato di aver seguito le semplici istruzioni sopra riportate, gli studenti sono invitati a contattare il docente via e-mail, indicando anche la data in cui la consegna è stata effettuata.

---

## 6. PRENOTAZIONE DELLA DISCUSSIONE DEL PROGETTO

Gli studenti che abbiano superato una prova scritta e consegnato il progetto come indicato in Sezione 5 possono prenotarsi per discutere il progetto in una delle sessioni che saranno organizzate dal docente e comunicate con congruo anticipo tramite avviso su piattaforma WebDocenti. Maggiori dettagli sulle modalità di prenotazione per una sessione saranno forniti contestualmente alla pubblicazione delle sessioni di discussione stesse.

---

## 7. DISCUSSIONE DEL PROGETTO

Durante la discussione, lo studente mostrerà una demo dell'applicazione realizzata, presentandone la struttura e le tecnologie utilizzate. Per semplificare le operazioni di set-up ed evitare spiacevoli malfunzionamenti, è consigliato che gli studenti mostrino l'applicazione in esecuzione su un proprio portatile (o sul portatile di un collega), dove l'applicazione è già stata messa in opera e provata. Inoltre, **si suggerisce agli studenti di inserire già dei dati di esempio nell'applicazione**.

Nel caso in cui uno studente non disponga di un proprio portatile su cui mostrare l'applicazione realizzata, sarà possibile utilizzare il portatile del docente. In questo caso, è richiesto l'invio di una mail al docente per segnalare la cosa, e che nella consegna siano presenti istruzioni dettagliate per l'esecuzione dell'applicazione. Se si sono utilizzate tecnologie diverse da quelle viste durante il corso, è preferibile inoltre che back-end e front-end siano messi in opera utilizzando **container Docker**.

Durante la dimostrazione, il docente porrà domande tecniche sulle scelte di progetto, interagirà personalmente con l'applicazione, e visionerà il codice sorgente.

---

## 8. MODALITÀ DI VALUTAZIONE

La valutazione dell'elaborato progettuale sarà determinata dalla qualità dell'applicazione web sviluppata e dalla discussione della stessa, tenendo in considerazione:
- la capacità di esposizione con terminologia appropriata,
- la capacità di organizzazione autonoma dell'esposizione,
- la capacità di motivare ed argomentare opportunamente le scelte di progetto.

Si terrà altresì conto dell'eventuale utilizzo di tecnologie/framework/strumenti diversi da quelli presentati durante il corso. In ogni caso, si sottolinea che non è necessario l'utilizzo di tecnologie/framework/strumenti diversi da quelli presentati durante il corso per ottenere la valutazione massima.

---

## 9. POLITICA ANTI-PLAGIO

Se, durante la discussione, ad insindacabile giudizio del docente, emergeranno elementi indicatori del fatto che uno studente non abbia realizzato in autonomia il proprio progetto (e.g.: il progetto è identico a un progetto già discusso in precedenza, lo studente non conosce l'organizzazione dei file sorgente e/o non sa spiegarne il funzionamento, lo studente non conosce quali tecnologie siano state utilizzate, etc.), il progetto svolto potrà essere annullato. Lo studente riceverà quindi una nuova traccia da realizzare, diversa dalla precedente.

---

## 10. VALIDITÀ DEL PROGETTO

Il presente progetto è valido per l'anno accademico 2025/2026, ovvero **fino al 31 marzo 2027**. Dopo questa data, non sarà più possibile discutere le tracce descritte in questo documento, ma soltanto quelle che saranno predisposte per l'edizione 2026/2027 dell'insegnamento di Tecnologie Web (che si svolgerà durante il primo semestre).
