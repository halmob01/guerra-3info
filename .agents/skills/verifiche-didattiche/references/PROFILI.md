# Profili di utilizzo

## A. Verifica scolastica da appunti (Italiano, Storia, materie tecniche)
- Definisci argomenti effettivamente presenti, capacità, classe ed eventuali strumenti consentiti.
- Distingui una verifica di conoscenze da una prova di comprensione o applicazione; anche a parità di numero di domande i due scopi non coincidono.
- Proponi un tempo coerente, una consegna utilizzabile dagli studenti, e una chiave separata con spiegazioni e punteggio per item.
- Per correzione con voto, somma esattamente 100 punti oppure dichiara esplicitamente la conversione a 0–100. Per quesiti aperti, definisci indicatori osservabili di rubrica, non una risposta chiusa mascherata.
- Per classi con bisogni differenti, considera chiarezza, layout, leggibilità e adattamenti previsti dall'utente; non sottrarre obiettivi essenziali senza una scelta consapevole.
- Non inserire termini o eventi non comparsi negli appunti senza segnalare che sono conoscenze di base presupposte.

## B. Corso di italiano L2 per arabofoni (repo `corso-arabofoni`)
- Lingua iniziale: **italiano**; arabo standard solo come supporto opzionale nel contenuto multilingue. La scelta della lingua non deve alterare la chiave corretta.
- Profilo: studenti della formazione professionale (IeFP), molti minorenni e con alfabetizzazione variabile anche in arabo standard. Situazioni di classe, scuola, tirocinio, laboratorio, servizi e vita quotidiana. Difficoltà riferita ad A1, A2, B1, B2; nessun «certificato QCER» prodotto dall'app.
- App autonoma e mobile-first: consegna, feedback e progressione devono essere comprensibili senza docente né audio obbligatorio.
- Durante le unità: pratica con feedback formativo, XP secondo le regole del progetto, **nessun voto 0–100 mostrato**.
- Solo verifica finale del modulo: risultato privato **0–100**, varianti equivalenti e situazioni nuove, non riuso degli item svolti. Non modificare premi, rubriche, `gradingVersion` e stato dei tentativi senza richiesta specifica.
- Tipi implementati su main (29 ottobre 2026): `choice`, `multi-choice`, `gap`, `order`, `match`. Le altre famiglie di `docs/curriculum/proposta-esercizi-valutazione.md` (selezione nel testo, composizione guidata, dialogo a bivi, simulazione operativa) sono roadmap, non contenuto utilizzabile.
- `gap`: varianti ortografiche e morfosintattiche ammesse vanno elencate in `accepted`. Il correttore normalizza Unicode, spazi, apostrofi tipografici e maiuscole, **ma non gli accenti**. Su telefono gli studenti scrivono spesso `e'` o `e` al posto di `è`. **Decisione del docente (31 ottobre 2026): gli accenti si insegnano, non si accettano.** `e'` ed `e` vanno in `knownErrors` con un feedback che spiega la differenza e come si scrive la lettera sul telefono; l'unità deve contenere il blocco che lo insegna prima del primo completamento con `è` (`docs/curriculum/progettazione-didattica.md` §6). Una risposta giusta rifiutata senza spiegazione è un errore grave per uno studente autonomo.
- `order`: considerare tutti gli ordini difendibili dell'italiano corrente, anche quelli marcati del parlato; se si vuole escluderne qualcuno, vincolarlo nella consegna senza scrivere la soluzione.
- `choice` e `multi-choice`: verificare prima il testo italiano delle opzioni e poi la traduzione, non la sola chiave JSON. Le posizioni nel JSON non contano: il motore mescola a ogni tentativo con Fisher-Yates e seme stabile.
- `match`: i distrattori devono essere forme plausibili (stesso verbo con altra persona, altro ausiliare), non elementi estranei.
- **Trasferimento**: le risposte delle fasi di pratica e soprattutto di applicazione non devono comparire parola per parola negli esempi della microlezione o nel testo di lettura della stessa unità. La pratica può riprendere da vicino il modello; l'applicazione usa almeno un elemento nuovo (verbo, soggetto, contesto).
- Per competenze produttive non deterministiche (scrittura spontanea, conversazione) non dichiarare padronanza automatica fondata su completamenti o scelte.
- Esempio di trasferimento: dopo esercizi sul passato prossimo riferiti a «Sami a scuola», la verifica può presentare un nuovo diario di tirocinio, con lo stesso obiettivo linguistico ma dati e domande differenti.
- **Progettazione** (dal 31 ottobre 2026): prima di scrivere o revisionare un'unità usare la skill `progettazione-didattica` e leggere `docs/curriculum/progettazione-didattica.md`. Controllare in particolare: quattro perché della forma nella microlezione; ordine riconoscere → scegliere → scrivere; distrattori e `knownErrors` presi dal catalogo degli errori con il loro codice; nessuna forma chiesta o usata nel feedback che non sia stata mostrata prima; arabo mai necessario per rispondere (non è rivisto da nessuno).
- Documento complementare del corso: `docs/curriculum/qualita-esercizi.md`.

## C. Simulatore tecnico / laboratorio elettrico
- Verificare quattro aspetti: a cosa serve, come funziona, perché quel collegamento/comando, che cosa succede se è sbagliato.
- Distinguere comprensione concettuale e saper fare su schermo: la demo deve permettere l'azione reale senza sapere in anticipo la soluzione dal codice.
- Sottoporre la dimostrazione a un «allievo finto» che vede interfaccia e materiali studente, non le soluzioni interne.
- Per scelte multiple, `test/opzioni.test.js` del laboratorio è il precedente esistente: preservarne i test di regressione senza esportare regole elettriche nel validatore universale.
