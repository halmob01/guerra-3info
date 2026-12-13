# Catalogo degli esercizi — codici

Ogni esercizio ha un **codice** di famiglia e numero o nome breve. Il codice si usa nelle schede delle unità, nei documenti e, se il
progetto lo vuole, in un campo dei dati (`pattern`), così si può contare quanto è vario un modulo e dove si sbaglia.

Per ogni codice: che cosa fa lo studente, che cosa misura, come si corregge senza IA, un esempio in una lingua e uno in un'altra
materia. **Tutte le correzioni sono deterministiche.** Niente trascinamento: «tocca» vuol dire tocca l'elemento, poi il posto.

## 1. Input (`IN`)

| Codice | Che cosa fa lo studente | Note |
|---|---|---|
| `IN-LEGGI` | Legge un testo continuo; tocca una parola per la glossa | Glossa prima nella lingua da imparare (sinonimo, disegno), poi la traduzione a richiesta |
| `IN-ASCOLTA-LEGGI` | Ascolta e il testo si illumina parola per parola; velocità lenta e normale | Il miglior aiuto per chi legge con fatica; richiede i tempi delle parole nel file audio |
| `IN-ASCOLTA` | Ascolta senza testo, con il testo da aprire dopo | Solo dopo che lo stesso tipo di testo è stato letto |
| `IN-EPISODIO` | Un episodio della storia a puntate (testo, audio, immagini) | L'unità comincia sempre con un episodio |
| `IN-FONTE` | Un documento vero o adattato (avviso, messaggio, fonte storica, risposta di un chatbot) | Dichiarare se è adattato o inventato |

## 2. Comprensione (`CO`)

I gradini `CO-1`…`CO-4` sono in `PRINCIPI.md` §3. Le forme di risposta:

| Codice | Forma | Correzione | Esempio lingua | Esempio altra materia |
|---|---|---|---|---|
| `CO-SCEGLI` | Una risposta tra tre | Opzione giusta | «A che ora è arrivato?» | «Chi ha firmato?» |
| `CO-VFN` | Vero, falso, il testo non lo dice | Una delle tre | «Sami era in ritardo» → non lo dice | IA: «La fonte citata esiste» → non lo sappiamo |
| `CO-TOCCA` | Tocca nel testo la frase che risponde | Intervalli prevalidati | «Tocca dove dice che cosa ha fatto nel pomeriggio» | Storia: tocca la frase della fonte che lo prova |
| `CO-CHI` | Chi lo dice o chi lo fa? | Personaggio giusto | «Chi ha lavorato con Luca?» | Storia: chi lo sostiene, il re o i contadini? |
| `CO-ORDINE` | Rimetti in ordine i fatti del testo; la consegna non dice l'ordine | Uno o più ordini ammessi | La giornata di Sami | Gli eventi di una crisi |
| `CO-RISPONDI` | Rispondi con le parole del testo, a tessere o completando | Sequenza o varianti ammesse | «Dove ha mangiato Sami? — Sami ha mangiato ___» | Tecnico: «Che cosa protegge il differenziale? — Protegge ___» |
| `CO-COLLOQUIO` | Una serie di domande e risposte sul testo, come un dialogo | Ogni battuta | Domande del tutor sulla giornata | Intervista a un personaggio storico |

## 3. Forma (`FO`) — grammatica, regole, concetti

| Codice | Che cosa fa lo studente | Che cosa misura | Esempio lingua | Esempio altra materia |
|---|---|---|---|---|
| `FO-NOTA` | Tocca nel testo tutte le forme di un tipo | Accorgersi della forma | «Tocca le azioni di ieri» | IA: tocca le frasi dette con troppa sicurezza |
| `FO-SCOPRI` | Guarda tre esempi del testo e sceglie la regola tra tre | Ricavare la regola | «andato / andata: che cosa cambia?» | Elettrico: tre circuiti, quale regola li spiega? |
| `FO-SMISTA` | Tocca una carta, poi il gruppo | Distinguere categorie | con avere / con essere | Storia: causa / conseguenza; IA: fatto / opinione / inventato |
| `FO-SCEGLI` | Sceglie la forma giusta tra tre nella frase | Riconoscere la forma | «Luca (è tornato / ha tornato / è tornata)» | Tecnico: quale sezione del cavo? |
| `FO-TERMINA` | Completa solo la fine della parola (come Ørberg) | La forma senza il lessico | «Sara è andat_» | — |
| `FO-PAROLA` | Completa la parola che manca (come Ørberg) | Il lessico in contesto | «Ho ___ italiano» (studiato) | Storia: il termine giusto |
| `FO-TRASFORMA` | Riscrive cambiando un elemento (persona, tempo) | Applicare la regola | «Io sono andato. E Sara?» | — |
| `FO-ERRORE` | Tocca la parola sbagliata, poi sceglie la correzione | Rileggere e correggere | «Ieri io ho andato» | IA: tocca la frase inventata; elettrico: il filo sbagliato nello schema |
| `FO-PERCHE` | Dopo una risposta giusta sceglie il motivo tra tre | Capire, non indovinare | «Perché andata?» | IA: «Perché è inaffidabile?» |
| `FO-PREVEDI` | Prima di vedere, sceglie che cosa succederà | Mettere in gioco l'idea sbagliata | «Come dirà Sara: andato o andata?» | Elettrico: la luce si accende? |

## 4. Lessico (`LE`)

| Codice | Che cosa fa | Note |
|---|---|---|
| `LE-GLOSSA` | Tocca la parola nel testo e vede sinonimo, disegno o contrario | Come le note a margine di Ørberg |
| `LE-IMMAGINE` | Ascolta o legge la parola e tocca il disegno | Buono per A1 e per chi legge poco |
| `LE-FAMIGLIA` | Parole della stessa famiglia (lavoro, lavorare, lavoratore) | Dal livello A2 |
| `LE-CONTRARI` | Abbina contrari o coppie | Solo se le coppie sono vere, non per riempire |

## 5. Ascolto (`AS`)

Audio preregistrato, anche con voce sintetica generata prima della pubblicazione (per esempio Piper, come in ISKRA) e ascoltato da
una persona prima dell'uso: il controllo del numero di file non certifica la pronuncia.

| Codice | Che cosa fa lo studente | Correzione | Esempio |
|---|---|---|---|
| `AS-VOCALE` | Ascolta un messaggio vocale e risponde (`CO-VFN`, `CO-SCEGLI`) | Come la comprensione | Il tutor: «Domani si comincia alle nove, porta le scarpe antinfortunistiche» |
| `AS-DETTATO` | Ascolta e scrive una parola o una frase breve | Varianti ammesse, errori noti | «è andata»: allena anche gli accenti |
| `AS-COPPIE` | Ascolta e sceglie tra due parole che si confondono | Una delle due | pane o bane? sono o sonno? |
| `AS-BATTUTA` | Ascolta la domanda e sceglie la risposta giusta | Opzione | «Scusi, dov'è il laboratorio?» |
| `AS-ORDINA` | Ascolta un dialogo e rimette in ordine le battute | Ordine | Una telefonata al tutor |
| `AS-RIPETI` | Ascolta, ripete a voce, riascolta per confrontare | **Nessuna**: non si registra e non si valuta | Allenamento di pronuncia senza microfono |
| `AS-SALTO` | Regola, non esercizio: «Non posso ascoltare ora» salta gli ascolti per il resto della sessione e li sostituisce con la versione da leggere | L'alternativa non vale come prova di ascolto | Come il salto dell'ascolto in Duolingo |

## 6. Produzione guidata (`PR`)

| Codice | Che cosa fa | Correzione | Esempio |
|---|---|---|---|
| `PR-TESSERE` | Compone la frase toccando tessere; ci sono tessere in più che non servono | Una o più sequenze ammesse | [Ieri] [sono] [arrivato] + [ho] [arrivata] in più |
| `PR-SLOT` | Completa un messaggio a caselle, ogni casella con scelte o tessere | Ogni casella | Messaggio al tutor per un ritardo |
| `PR-BIVI` | Dialogo in cui sceglie la battuta e l'altro reagisce | Stati prevalidati | Chiedere un permesso al tutor con tu o Lei |
| `PR-MIO` | Risponde per sé (`CO-4`) con tessere o caselle | Varianti ammesse, nessun «giusto» sui contenuti personali: si corregge solo la forma | «E tu, a che ora sei arrivato ieri?» |

## 7. Ripasso e formule (`RI`, `FM`)

| Codice | Che cosa è |
|---|---|
| `RI-INIZIO` | Due o tre esercizi delle unità prima, all'inizio dell'unità |
| `RI-DISTANZIATO` | Ciò che si è sbagliato o risolto con la soluzione torna dopo uno, tre, sette giorni, in variante nuova |
| `RI-MISTO` | Esercizi che mescolano forme diverse da scegliere |
| `FM-FORMULA` | Una frase fissa da imparare intera, con l'audio e la situazione in cui si usa; torna in molte unità |

## 8. Feedback (`FB`)

| Codice | Quando | Che cosa dice |
|---|---|---|
| `FB-OK` | Risposta giusta | Il perché in una riga («Ho studiato: con studiare si usa avere») |
| `FB-1` | Primo errore | L'errore riconosciuto (codice del catalogo degli errori) oppure dove guardare, senza dare la soluzione |
| `FB-2` | Secondo errore | Un indizio più preciso |
| `FB-3` | Terzo errore o «Mostra la soluzione» | Soluzione e perché; l'esercizio risulta visto con soluzione, non vale come prova e torna nel ripasso |

## 9. Dove vive ogni codice in un motore riusabile

| Che cosa | Motore (uguale per tutti i corsi) | Configurazione del corso | Contenuto |
|---|---|---|---|
| Tipi di interazione (`SCEGLI`, `TOCCA`, `SMISTA`, `TESSERE`, `ORDINE`, `ERRORE`, `BIVI`) | Renderer ed evaluator | — | Testi, opzioni, soluzioni |
| Gradini `CO-1`…`CO-4` e codici | Campo `pattern` facoltativo, conteggi | — | Il codice di ogni esercizio |
| Glosse | Toccare una parola e mostrare la nota | Lingua delle glosse, traduzione sì o no | Le note |
| Audio, illuminazione delle parole, velocità | Lettore audio, tempi delle parole | Se l'audio esiste | I file e i tempi |
| `AS-SALTO` | Stato della sessione e sostituzione | Durata del salto | La versione da leggere di ogni ascolto |
| Errore vicino (accenti, caratteri simili) | Il confronto «differisce solo per…» | Quali regole (à è é…, ё/е, nessuna) | I testi dei feedback |
| Catalogo degli errori | Campo `code` negli errori noti e conteggio | — | Codici e feedback del corso |
| Ripasso | Coda degli item sbagliati o visti con soluzione | Intervalli e quanti item | Le varianti |
| Feedback in tre gradini | Sequenza e stato «visto con soluzione» | — | Indizi |
| Esposizione | Controllo nel validatore | — | Che cosa ogni item richiede di aver visto |

Una forma si può fare spesso con un tipo già esistente: `CO-VFN` è una scelta tra tre, `FO-TRASFORMA` è un completamento,
`FO-PERCHE` è una scelta legata alla precedente. Prima di chiedere codice nuovo, verificare se basta il contenuto.
