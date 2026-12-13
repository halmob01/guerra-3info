# Checklist di verifica — versione 1.0

## Preflight (non negoziabili)
1. Fonte disponibile e leggibile? Allineamento ad appunti/curricolo documentato? Le premesse sono state effettivamente insegnate?
2. Per ogni obiettivo: almeno un'evidenza osservabile? Il quesito rileva quella prestazione, non solo riconoscimento superficiale?
3. Unicità della soluzione verificata? Nei problemi autentici, varianti accettabili definite?
4. Tempo e carico di lettura sostenibili per età, alfabetizzazione e dispositivi? L'abilità di lettura non è un ostacolo non intenzionale in una prova su un'altra disciplina?
5. Nessun errore fattuale, norma tecnica erronea, anacronismo, traduzione fuorviante o terminologia non spiegata?

## Diagnosi automatica della scelta multipla
- Chiave risposta: esistenza, unicità ID, correttezza dei riferimenti.
- Ripetizioni: stesso testo, testi quasi identici, stesso scenario con meri cambi cosmetici, soluzioni già viste in attività formative riproposte tali e quali nella sommativa.
- Distrattori identici o semanticamente equivalenti; caratteri invisibili e differenze puramente ortografiche.
- Risposta giusta unica opzione sempre più lunga o più corta; controllo per ciascun quesito e pattern aggregato.
- Corrette in posizione A/B/C/D troppo concentrata nella *versione mostrata*, non semplicemente nei dati grezzi.
- Mescolamento riproducibile per domanda e risposta sempre legata all'ID stabile, anche al nuovo render.
- Correttezza delle alternative per completamenti, ordinamenti, associazioni e dialoghi a bivi; non ridurre questi formati a un controllo della lettera corretta.

## Diagnosi semantica obbligatoria dell'agente
- Distrattori **plausibili e diagnostici**: ogni errata riflette una confusione, un errore comune o un'inferenza ragionevole, non qualcosa di ridicolo.
- Grammatica dello stem concorda con **tutte** le opzioni (articolo, genere, numero, tempi). L'opzione giusta non è l'unica grammaticalmente possibile.
- Stile, registro, punteggiatura e grado di dettaglio paragonabili. Nessuna opzione spicca perché 'troppo precisa' rispetto alle altre.
- Gli avverbi assoluti (sempre, mai, soltanto) non tradiscono sistematicamente le errate.
- Nessun indizio nella domanda, nella risposta di una domanda precedente o nel contesto immediatamente visibile.
- Non si richiede un'abilità non insegnata o materiale esterno inatteso; le domande d'applicazione devono trasferire il sapere, non anticipare contenuti nuovi.
- Feedback corretto e scorretto spiegano il ragionamento e l'errore; evitare «riprova» senza indicazioni quando lo studente deve imparare in autonomia.
- **Risposte già visibili**: la soluzione non compare parola per parola nella spiegazione, negli esempi o nel testo della stessa unità, salvo nella pratica guidata dichiarata come imitazione del modello. Controllare item per item e riportare quanti lo violano.
- **Consegna che rivela la soluzione**: la consegna di un ordinamento o di un completamento non descrive già la risposta (per esempio «prima il lavoro, poi il pranzo» quando si chiede di ordinare lavoro e pranzo).
- **Etichetta coerente con l'operazione**: un'attività chiamata «applicazione» richiede di usare la regola in un caso nuovo; se basta rileggere un testo è comprensione e va etichettata così.
- **Risposte giuste rifiutate**: provare a mano le varianti realistiche da tastiera di telefono (accento mancante o sostituito da apostrofo, maiuscola iniziale, spazio doppio, parola in più come «ieri») e verificare che ognuna sia accettata oppure riceva un feedback che spiega l'errore.
- Le modalità accessibili permettono di completare e correggere l'esercizio; l'interazione non è parte involontaria della difficoltà.

## Progettazione dell'unità (aggiunta il 31 ottobre 2026)
Criteri della skill `progettazione-didattica` (versione completa in `references/QA.md` di quella skill), nati dal laboratorio elettrico e da LAIKA. Valgono per ogni corso che usa il motore, con esempi diversi.
- **Quattro perché**: la spiegazione dice a che cosa serve la forma o il concetto, come si fa, come si riconosce, che cosa cambia se si sbaglia. Se un esercizio chiede un perché che la lezione non dà: DA CORREGGERE.
- **Esposizione**: ogni forma o concetto chiesto e ogni forma usata nei feedback sono stati mostrati prima nell'unità o in un prerequisito dichiarato. Altrimenti: BLOCCANTE nella verifica finale, DA CORREGGERE nella pratica.
- **Lingua di supporto non rivista**: nessuna informazione necessaria per rispondere sta solo nella traduzione. Altrimenti: BLOCCANTE.
- **Modello, pratica, trasferimento**: la pratica cambia almeno verbo o soggetto rispetto agli esempi; l'applicazione cambia verbo, soggetto e situazione. Contare gli item che violano la regola.
- **Ordine di difficoltà**: dentro l'unità si riconosce, poi si sceglie, poi si scrive. Un completamento a digitazione come primo esercizio sulla forma nuova: DA RIVEDERE.
- **Distrattori dal catalogo**: ogni distrattore e ogni errore noto corrisponde a un codice del catalogo degli errori del corso; un distrattore senza errore reale dietro: DA RIVEDERE.
- **Il perché della risposta**: per la forma principale dell'unità c'è almeno un item che chiede il motivo, non solo la risposta.
- **Feedback in tre gradini**: nessun «Riprova» senza indicazione; l'indizio non rivela la soluzione al primo errore.
- **Prove con l'allievo finto** (da riportare nella PR quando eseguite): si risolve copiando gli esempi? si risolve con sola domanda e opzioni? la lezione basta per fare gli esercizi? Indicare se la prova è stata fatta o no: non dichiararla eseguita se non lo è.

## Difficoltà e varietà
1. Non usare una percentuale fissa di domande 'facili/medie/difficili' come sostituto di obiettivi e destinatari. Esplicitare la difficoltà prevista per ciascun item.
2. Alternare richiamo, comprensione, applicazione, diagnosi e trasferimento quando la disciplina e il livello lo richiedono. Non limitarsi a sinonimi o numeri diversi.
3. Almeno un compito vicino a una situazione realistica, se coerente con curricolo e tempo; in ambito professionale, distinguere scelta della procedura da spiegazione del perché.
4. Per la valutazione: non duplicare lo stesso obiettivo in molti item a scapito degli altri; valutare la copertura per obiettivo, non solo il conteggio delle domande.
5. Versioni equivalenti: stessa competenza, difficoltà comparabile, scenario o dati differenti; evitare copiature del set precedente.

## Severità del report
- **BLOCCANTE**: risposta errata/ambigua, chiave inesistente, fuori programma, consegna impossibile, abilità dichiarata non misurata, errore di sicurezza.
- **DA CORREGGERE**: indizi sistematici sulla risposta, duplicazione di competenze non giustificata, distrattori palesemente assurdi, scorretto bilanciamento su una banca ampia, feedback inadeguato.
- **DA RIVEDERE**: differenze isolate di lunghezza o di registro, somiglianze accettabili, distribuzione instabile su campione piccolo.
- **NON VERIFICABILE**: mancano gli appunti, non è nota la modalità di rendering, non è stato testato un dispositivo reale, traduzione non confrontata con un parlante competente.

## Report sintetico obbligatorio
- Contesto: classe/livello; tema; fonte; obiettivi; modalità; numero domande.
- Esito: pronto / pronto con revisioni / non pronto.
- Problemi: ID esercizio; osservazione; severità; correzione proposta.
- Metriche: duplicati; opzioni corrette per posizione (dati sorgente e UI se disponibile); lunghezze; obiettivi coperti; casi non verificabili.
- Evidenza: cosa ha davvero eseguito lo script, cosa è stato controllato soltanto dall'agente, cosa resta da provare con allievi o docenti.
