# Collaudo PR1

Baseline commit 400b47c73b0ed4e4c9113b2623c513bb3dca9542, Actions run 48135220619: 83/83 test, 800/800 simulazioni completate.

Medie (consenso, tensione, debito, deficit cumulati): civile 34/0/100/328; industriale 54/100/100/320; equilibrata 39/16/0/340; casuale 18.07/58.86/69.4/352.44. Le strategie non casuali hanno medie identiche ai valori interi osservati: verificare dispersione esplicitamente. Non sono misure di divertimento o accuratezza storica.

Correzione successiva: raccolti variabili deterministici per seed, dinamica tensione attenuata. Da rieseguire CI e confrontare. Cinque indicatori principali vincolanti: cibo, rifornimenti, denaro, consenso, tensione sociale. Nessun altro indicatore principale. Browser e playtest umano ancora da effettuare.

## Revisione del 9 dicembre 2026 (gameplay, interfaccia, scene)
Esito dell'analisi: nel modello precedente i rifornimenti al fronte restavano a 0 dal quarto turno per qualunque strategia, la tesoreria cresceva senza usi, il consenso scendeva comunque, i finali erano indistinguibili e le strategie non casuali davano risultati identici per tutti i seed.

Modifiche: rifornimenti raggiungibili (resa industriale 1.6, richieste del fronte 15-29 invece di 18-30, ma con mobilitazione crescente 18-35), spese dello Stato (salari, cantieri, forniture al fronte) con debito per le spese non pagate, consenso con rendimenti decrescenti e possibile ripresa, domanda e raccolto variabili per seed con un hash migliore, nuova leva "Priorità alla produzione", collasso dopo tre turni consecutivi di crisi, cinque finali spiegati, effetto stimato per ogni ordine prima della scelta, anteprima negli indicatori, barra di conferma sempre visibile, scene composte con la Bottega e legate allo stato, font autoospitati.

Prima/dopo (200 seed, stesso script): consenso civile 34 -> 78.8 (non più identico fra seed: SD 4.6), industriale tensione 100 -> 65.2, equilibrata 60.1 -> 19.8; carenza di rifornimenti per l'industriale 345.8 -> 0.8. Dati completi e limiti in [PLAYTEST.md](PLAYTEST.md).

Test eseguiti il 9 dicembre 2026: `npm test` (95/95), `GUERRA_ENGINES=chromium node tests/guerra-browser.mjs` (partita completa fino al finale a 1280x800, 390x844 e 360x800, IT/AR, nessun overflow, nessun errore in console). **WebKit non è stato eseguito localmente** (non installato); gira in CI. Nessuna prova su dispositivo reale, nessuna prova umana, arabo non rivisto da una persona.

## Giocabilità, 9 dicembre 2026 (seconda revisione)
Audit sul motore: tesoreria sempre alta, materie prime mai limitanti, tensione azzerata dagli aiuti salariali, ordine di riempimento sempre conveniente, investimenti mai scelti. Interventi e misure in [PLAYTEST.md](PLAYTEST.md). Nuovi elementi di gioco: previsioni del turno (richiesta del fronte, fabbisogno di cibo, raccolto atteso), copertura dei fabbisogni nell'anteprima, obiettivi di capitolo con bonus di consenso e schermata di esito. Nessun nuovo indicatore e nessun nuovo ordine oltre alla leva "Priorità alla produzione" già introdotta.

Test: `npm test` (101/101) e `GUERRA_ENGINES=chromium node tests/guerra-browser.mjs` (esito positivo, partita completa fino al finale a 1280x800, 390x844 e 360x800, IT/AR). WebKit non eseguito localmente. Su mobile la barra di conferma è fissa in basso; sotto i 1000 px di larghezza la pagina lascia spazio per non coprire gli ordini. Nessuna prova umana.

## Interfaccia e area docenti, 9 dicembre 2026
Accesso all'area docenti: link "Area docenti" nella testata e riquadro "Sei un docente?" nella home, nascosti in modalità classe (`?classe=`). `docente.html` riorganizzata: ritorno al gioco, quattro passi spiegati (accedi, crea sessione, condividi link o QR, segui i progressi), moduli leggibili su mobile. La pagina docenti resta solo in italiano; backend Supabase non provato in questa revisione (nessun accesso reale effettuato).

Turno più immediato: striscia dei passi (decisione, due ordini, conferma) con il passo corrente evidenziato; il pulsante di conferma dice cosa manca ("Prima rispondi alla decisione", "Scegli ancora 1 ordine"); obiettivo e premio in un solo blocco; su mobile ordini prima della scena; barra di conferma più compatta.

Test: `npm test` e `GUERRA_ENGINES=chromium node tests/guerra-browser.mjs` (esito positivo, con nuove verifiche su link docenti, assenza del link in modalità classe, pagina docenti senza overflow a 360 px, passi del turno, etichetta del pulsante). WebKit non eseguito localmente. Nessuna prova umana.

## Gerarchia del turno, 9 dicembre 2026
Analisi: sei segnali ripetevano la stessa istruzione, il contesto (titolo, scena) pesava più dell'azione, il rosso indicava insieme selezione, errore e pulsante, la barra copriva gli ordini, fabbisogni e indicatori erano separati. Nuova struttura: a sinistra la situazione in tono minore (testata compatta, obiettivo, indicatori con il fabbisogno del turno, raccolto atteso, esito del turno precedente, scena); a destra tre passi numerati con un solo passo aperto alla volta (decisione, due ordini, controllo e conferma). I passi completati si chiudono in una riga con "Cambia". Il riepilogo prima della conferma mostra variazioni, fabbisogni coperti e cause. Tutorial dentro il passo attivo; tolti striscia dei passi, riquadro scuro, contatore e contorno tratteggiato. Colori: selezione in inchiostro con spunta, verde e rosso solo per gli effetti, rosso pieno solo per la conferma attiva, ocra per la guida, grigio per il pulsante disattivato. Piano della manodopera e cantieri in "Dettagli".

Test: `npm test` (101/101) e `GUERRA_ENGINES=chromium node tests/guerra-browser.mjs` (esito positivo; nuove verifiche: un solo passo aperto, passaggio decisione, ordini, conferma, riepilogo presente). WebKit non eseguito localmente. Nessuna prova umana.

## Area docenti: QR e studenti, 9 dicembre 2026
Difetto trovato nel codice: la funzione `list` del backend (supabase/guerra-classroom.sql) restituisce `expires`, `closed` ed `enrollmentOpen`, mentre `teacher.js` leggeva `expires_at` e `closed_at`. Ogni sessione risultava scaduta, quindi il QR non compariva mai. Corretto, con lettura compatibile di entrambi i nomi.

Nuove funzioni senza modifiche al database: elenco studenti facoltativo nella creazione della sessione (codici pseudonimi, uno per riga, oppure generati come 3B-01, 3B-02…), una scheda con QR personale per ogni codice, stampabile; il QR personale apre il gioco con il codice già inserito (`?classe=…&codice=…`). L'elenco resta solo nel browser del docente (localStorage); nel database entra il codice solo quando lo studente entra. Inoltre: sospensione e riapertura delle iscrizioni, rimozione di uno studente, eliminazione di sessioni chiuse, tabella progressi con barra, uscita, messaggi di errore in italiano per docente e studente (IT/AR).

Test: `npm test` (101/101) e `GUERRA_ENGINES=chromium node tests/guerra-browser.mjs` con backend **simulato** (risposte con gli stessi campi della SQL): accesso, creazione sessione con 12 codici, 12 schede QR, progressi, ingresso studente con codice precompilato. Il backend Supabase reale non è stato raggiunto da questo ambiente (rete bloccata): la prova con un account vero resta da fare.

## Conseguenze visibili e prologo esplicativo, 9 dicembre 2026
Problemi segnalati: dopo la conferma il turno successivo sembrava uguale al precedente; il prologo raccontava la storia ma non spiegava il meccanismo. Interventi: schermata di resoconto dopo ogni turno (ordini dati, cinque indicatori prima e dopo con variazione, fabbisogni coperti, cause, allarme, scena aggiornata, pulsante per il turno successivo o il capitolo); i numeri grandi della situazione cambiano già al primo ordine scelto (stima come somma degli effetti dei singoli ordini, poi anteprima esatta con due ordini); conto degli ordini scelti nella barra di conferma; ordini non combinabili spiegati ("Non combinabile con…"). Prologo riscritto: ruolo del giocatore, esempio concreto di ordine con effetti e risultato, cinque indicatori e regola dei fabbisogni, durata, capitoli, crollo e finale. Guida del primo turno riscritta.

Test: `npm test` (101/101) e `GUERRA_ENGINES=chromium node tests/guerra-browser.mjs` (esito positivo; nuove verifiche: esempio nel prologo, conto degli ordini, resoconto con cinque righe, passaggio al turno 2, partita completa attraverso i resoconti). WebKit non eseguito localmente. Nessuna prova umana: la chiarezza va verificata con persone.

## Classi e studenti creati dal sito, 9 dicembre 2026
Richiesta: creare classi e studenti direttamente dall'area docenti, salvati sul sito. Prima gli studenti esistevano nel database solo dopo il loro primo ingresso e l'elenco dei codici restava nel browser del docente.

Migrazione nuova `supabase/guerra-classroom-roster.sql` (da applicare dopo guerra-classroom.sql e guerra-owner-activation.sql; idempotente, non cancella dati): colonna `ticket` (chiave personale uuid v4) in `guerra_players`; elenco studenti con la chiave restituito solo al docente proprietario; operazioni `add-players` (fino a 60 codici per classe, duplicati ignorati) ed `extend` (proroga di 30 giorni); limite della richiesta docente portato a 4096 byte. Il gioco riconosce lo studente con l'hash della chiave, come già faceva con la chiave generata sul dispositivo: la funzione dello studente non cambia.

Pagina docenti: "Le tue classi"; nuova classe valida 30 giorni con elenco studenti facoltativo; per ogni classe tabella studenti (codice, turno, stato, QR, rimozione), aggiunta di studenti, schede con QR personali e stampa, QR unico della classe per l'ingresso libero, proroga, chiusura, CSV. Se la migrazione manca, la pagina lo dice. Lato studente: il QR personale porta codice e chiave, il codice è bloccato e basta premere "Entra".

Test eseguiti: `scripts/test-sql-guerra.sh` su PostgreSQL 16 locale con stub di Supabase (auth.uid, ruoli anon/authenticated, tabelle docenti): creazione, aggiunta con duplicato ignorato, chiave uuid v4, proroga, isolamento fra docenti, anonimo senza accesso alla funzione docente, ingresso con chiave a iscrizioni sospese, codice diverso rifiutato, salvataggio del progresso: tutto superato. `npm test` (101/101) e `GUERRA_ENGINES=chromium node tests/guerra-browser.mjs` con backend simulato: superati. **Non provato sul progetto Supabase reale** (non raggiungibile da questo ambiente) e migrazione **non applicata**.
Aggiornamento: la scuola (il docente titolare) ha autorizzato l'uso dei nomi degli studenti. Il pannello ora suggerisce nome e iniziale del cognome oppure un codice, con l'invito a non inserire dati non necessari. L'ingresso libero dal QR unico della classe continua a chiedere un codice senza nome e cognome.

## Classe che "non resta in memoria", 9 dicembre 2026
Segnalazione: la classe creata con gli studenti non resta. Cause trovate nel codice (il database reale non è raggiungibile da qui per confermare quale si verifica): accesso del docente non ricordato (ricaricando la pagina tornava il login e le classi sembravano sparite); errore di salvataggio degli studenti mostrato in cima alla pagina mentre la pagina scorreva altrove, con l'elenco cancellato (caso tipico se la migrazione roster non è applicata); `classroom.js` caricato senza versione e quindi esposto a copie vecchie nella cache.
Correzioni: accesso ricordato sul dispositivo con il refresh token di Supabase (non la password) e rinnovo automatico del token scaduto; messaggi fissi in alto, in rosso per gli errori; se gli studenti non si salvano la pagina lo dice esplicitamente e conserva l'elenco nel modulo; dopo la creazione la classe viene riletta dal database prima di confermare; avviso "Database da aggiornare" se manca la migrazione; versione su `classroom.js`.
Test: `npm test` (101/101), `GUERRA_ENGINES=chromium node tests/guerra-browser.mjs` con backend simulato (ricarica della pagina con classe e studenti presenti, database senza migrazione con avviso ed elenco conservato): superati. Non provato sul database reale.
