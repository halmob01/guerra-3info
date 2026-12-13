# Trappole — come non scrivere esercizi che si risolvono senza sapere

Queste regole si applicano **mentre si scrive**, non solo al controllo finale: un esercizio scritto male e corretto dopo costa il
doppio. Vengono da `verifiche-didattiche` (checklist e auditor) e dal laboratorio elettrico, dove la risposta giusta era la più
lunga in 63 previsioni su 80 e quella in mezzo in 64 su 80. La seconda parte aggiunge le trappole proprie dei tipi di questa skill,
che `verifiche-didattiche` non conosce.

Se `verifiche-didattiche` è installata, il suo script `audit_questions.py` controlla in automatico una parte del §1; il resto si
controlla a mano, esercizio per esercizio; nel report si riporta con i numeri (quanti item violano la regola).

## 1. Trappole di ogni scelta tra opzioni

| Trappola | Regola | Come si controlla |
|---|---|---|
| **La giusta è la più lunga** (o la più corta) | La giusta è lunga tra 0,85 e 1,15 volte la sbagliata più lunga. Se è troppo lunga si accorcia la giusta; se è troppo corta («Alle otto.») le si aggiunge il motivo oppure si allungano le altre con un dettaglio plausibile | Per item e su tutto il modulo: quante volte la giusta è la più lunga |
| **La giusta è sempre nella stessa posizione** | Le opzioni si mostrano mescolate, con un ordine fisso per tentativo; la risposta si riconosce dall'ID, non dalla posizione | Contare le posizioni **come le vede lo studente**, non nel file. Sotto gli otto item la distribuzione è solo indicativa |
| **La giusta è l'unica che concorda** | L'inizio della domanda concorda con **tutte** le opzioni: articolo, genere, numero, tempo | Rileggere la domanda con ogni opzione: deve suonare corretta in tutti i casi |
| **La giusta è l'unica precisa** | Stesso grado di dettaglio, stesso registro, stessa punteggiatura in tutte le opzioni | Togliere la domanda: si capisce lo stesso quale è la giusta? |
| **Le sbagliate dicono «sempre», «mai», «soltanto»** | Le parole assolute non devono comparire solo nelle sbagliate | Contare in quali opzioni compaiono |
| **Distrattori assurdi** | Ogni sbagliata è un errore vero, preso dal catalogo degli errori; meglio due sbagliate buone che tre di cui una ridicola | Per ogni distrattore: quale errore rappresenta? Se non c'è risposta, si toglie |
| **Due opzioni uguali o equivalenti** | Nessuna coppia di opzioni con lo stesso significato o con differenze solo ortografiche o di caratteri invisibili | Auditor e lettura |
| **Più risposte difendibili** | Se il formato ammette una sola risposta, una sola è giusta; altrimenti si cambia formato (scelta multipla) o si riscrive | Chiedersi: un esperto potrebbe difendere un'altra opzione? |
| **Lo stesso insieme di opzioni in domande diverse** | Ammesso solo se le domande misurano cose diverse e lo si dichiara | Auditor (`reused_option_set`) |
| **La stessa domanda con nomi diversi** | Varianti che cambiano solo nomi e numeri non contano come esercizi diversi | Contare le operazioni diverse, non le domande |
| **Domande binarie dominanti** | Vero/falso e sì/no ammessi, ma non la maggioranza: chi tira a caso indovina una volta su due | Contare per modulo |
| **L'indizio è nella domanda prima** | Una domanda non contiene la risposta di un'altra; la consegna non contiene la soluzione | Leggere in sequenza tutto ciò che lo studente vede |

## 2. Trappole dei completamenti e degli ordinamenti

| Trappola | Regola |
|---|---|
| **Risposta giusta rifiutata** | Provare a mano le varianti realistiche da telefono: maiuscola iniziale, spazio doppio, apostrofo tipografico, parola in più («ieri»), accento mancante o sostituito da apostrofo. Ognuna è accettata oppure riceve un feedback che spiega perché no |
| **Normalizzazione troppo larga** | Non si tolgono accenti, ausiliari o concordanze per «essere gentili»: si accetterebbero errori veri |
| **Ordinamento che parte risolto** | L'ordine iniziale non coincide mai con una soluzione |
| **Un solo ordine accettato** | Si accettano tutti gli ordini difendibili della lingua corrente, oppure la consegna li vincola senza scrivere la soluzione |
| **Ordine riconoscibile dalla punteggiatura** | Non affidarsi solo a maiuscola iniziale e punto finale per far capire dove va una tessera |
| **La consegna descrive la soluzione** | «Ordina: prima il lavoro, poi il pranzo» è una soluzione, non una consegna |

## 3. Trappole dei tipi di questa skill

| Codice | Trappola | Regola |
|---|---|---|
| `CO-VFN` | «Il testo non lo dice» è sempre (o mai) la risposta | Nel modulo le tre risposte compaiono con frequenze simili; «non lo dice» vale solo se dal testo non si può dedurre né il vero né il falso |
| `CO-VFN` | Le frasi vere ripetono il testo parola per parola, le false lo cambiano | Anche le vere sono riformulate (gradino `CO-2`) |
| `CO-1`, `CO-2` | La domanda usa le stesse parole del testo vicino alla risposta | Per `CO-2` e oltre, la domanda è riformulata: cercare la parola uguale non basta |
| `CO-TOCCA`, `FO-NOTA` | La frase da toccare è sempre la prima o l'ultima oppure le forme da toccare sono tutte in grassetto o tutte a inizio frase | Posizioni varie nel testo; nessuna evidenza grafica sulle parti da trovare; tra le parti da non toccare almeno una molto simile (`vado` accanto a `sono andato`) |
| `CO-ORDINE` | L'ordine dei fatti nel testo è lo stesso della soluzione e il testo è sullo schermo | Una di tre soluzioni: testo chiuso durante l'esercizio; fatti riformulati; fatti che il testo racconta in un ordine diverso (flashback, «prima di...») |
| `FO-SMISTA` | Gruppi di dimensioni diverse che si indovinano per esclusione; l'ultima carta è obbligata | Gruppi con un numero di carte non prevedibile; almeno una carta difficile alla fine; la carta si può spostare finché non si conferma |
| `FO-SMISTA` | Carte riconoscibili da un indizio di superficie (tutti i verbi con essere finiscono in -are) | Mescolare le terminazioni e le forme; la categoria si decide dal significato o dalla regola, non dall'aspetto |
| `FO-SCOPRI` | La regola giusta è la più lunga o la più tecnica | Le tre regole sono frasi corte, dello stesso registro; le sbagliate sono le regole che uno studente si inventa davvero («cambia perché è ieri») |
| `FO-PERCHE` | Il motivo giusto è sempre quello che contiene il nome tecnico | Motivi in parole semplici; il nome tecnico, se c'è, compare anche in un motivo sbagliato |
| `FO-ERRORE` | La parola sbagliata è sempre l'ausiliare oppure sempre la seconda parola | Errori di tipi diversi e in posizioni diverse; ogni tanto **nessun errore**, con il pulsante «È tutto giusto» (altrimenti si sa che un errore c'è sempre) |
| `FO-PREVEDI` | La previsione giusta è sempre «non succede quello che pensi» | Bilanciare: a volte l'intuizione è giusta |
| `PR-TESSERE` | Le tessere in più sono assurde o non concordano con nulla | Le tessere in più sono errori veri del catalogo (`ho` al posto di `sono`, `arrivata` al posto di `arrivato`) e concordano con almeno una parte della frase |
| `PR-TESSERE`, `PR-SLOT` | Una sola tessera ha la maiuscola, una sola il punto | Maiuscole e punteggiatura non indicano posizione, oppure ce l'hanno anche le tessere in più |
| `PR-BIVI` | La battuta giusta è sempre la più gentile o la più lunga | Le battute sbagliate sono anche gentili ma inadeguate per altri motivi (registro, informazione mancante) |
| `AS-COPPIE` | La parola giusta è sempre la prima o sempre quella «normale» | Posizione mescolata; a volte la parola da riconoscere è la meno comune |
| `AS-VOCALE`, `AS-BATTUTA` | Si risolve leggendo il testo già sullo schermo o la trascrizione aperta | La trascrizione si apre solo dopo la risposta |
| `AS-DETTATO` | Si accetta solo una grafia quando ce ne sono due corrette | Varianti ammesse; errori noti con codice (`accento`, `doppie`) |
| `LE-GLOSSA` | La glossa contiene la risposta di un esercizio dopo | Le glosse spiegano parole, non rispondono alle domande |
| `RI-*` | Il ripasso ripropone la stessa frase già sbagliata | Sempre una variante nuova: chi ricorda la soluzione a memoria non dimostra niente |

## 4. Trappole di sequenza

- **Tutte le risposte giuste di un blocco alla stessa posizione o con la stessa forma** (cinque completamenti tutti con `sono`): si
  risponde senza leggere. Mescolare (`RI-MISTO`).
- **L'esercizio di uso riprende le risposte degli esempi**: personaggio, situazione e almeno un elemento della forma sono nuovi.
- **Lo stesso tipo per tutto il blocco**: un codice oltre un terzo degli esercizi del modulo è un segnale (`SCHEDA.md` §3).
- **Feedback che rivela la risposta dell'esercizio successivo.**

## 5. Che cosa riportare

Per ogni unità: quante volte la giusta è la più lunga, distribuzione delle posizioni mostrate (con la dimensione del campione),
distribuzione delle risposte di `CO-VFN`, `FO-ERRORE` senza errore presenti sì o no, varianti provate a mano nei completamenti, numero
di item che violano una regola di questo file. Le eccezioni giustificate si dichiarano: se la giusta deve essere più lunga per essere
vera, non si altera la verità per pareggiare i caratteri; si cambia formato o si rende più specifica una sbagliata.
