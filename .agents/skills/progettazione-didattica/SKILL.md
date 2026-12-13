---
name: progettazione-didattica
description: Progetta unità, lezioni e percorsi didattici per app, giochi e documenti (lingue straniere e L2, storia, materie tecniche, corsi sull'IA) con un catalogo di esercizi codificati, comprensioni a difficoltà crescente sul modello del metodo natura, ascolto con voce sintetica saltabile, ripasso e feedback; include il controllo qualità.
---

# Progettazione didattica — dall'obiettivo all'unità controllata

Skill per **progettare** come si impara, non solo per controllare gli esercizi. Va dalla situazione vera da affrontare alla scheda
dell'unità pronta da scrivere nei dati o nel documento, passando da un catalogo di esercizi con un codice ciascuno
(`references/PATTERN.md`). Il controllo finale riprende e amplia la skill `verifiche-didattiche`; se quella skill è presente, si
usano anche il suo script e la sua checklist.

## Use When
- Si progetta un corso, un modulo, un'unità, una lezione, un episodio di gioco didattico o una scheda da usare in classe.
- Si vuole capire perché un'unità annoia, si risolve copiando o non insegna e come rifarla.
- Si scelgono le tipologie di esercizio per un motore riusabile o per un documento.
- Si scrive un testo di lettura o di ascolto graduato oppure una serie di episodi con gli stessi personaggi.

## Don't Use When
- Serve solo controllare un quiz già scritto: basta `verifiche-didattiche` (o `references/QA.md`).
- Si chiede una spiegazione teorica senza progettare niente.
- Si deve certificare un livello o una competenza: questa skill non certifica.

## Workflow
1. **Contesto.** Destinatari (età, lingua, alfabetizzazione, dispositivo), tempo per sessione, modalità (da soli o in classe), vincoli
   del progetto (niente microfono, niente IA, audio facoltativo...). Leggi i documenti del progetto prima di tutto: le sue decisioni
   prevalgono su questa skill. Se mancano dati non bloccanti, dichiara le ipotesi e procedi.
2. **Profilo.** Scegli in `references/PROFILI.md`: lingua (L2 o straniera), disciplina (storia, filosofia), tecnico (laboratorio,
   simulatore), digitale e IA. Il profilo dice quali principi pesano di più e quali codici usare.
3. **Situazione vera e arco.** Che cosa saprà fare lo studente alla fine, detto come compito riconoscibile («scrivere al tutor che sei
   in ritardo», «decidere se fidarti della risposta del chatbot»). Poi l'arco: personaggi o caso che tornano di unità in unità, con
   una storia che va avanti (`PRINCIPI.md` §3).
4. **Input prima di tutto.** Scrivi il testo (da leggere, da ascoltare o tutti e due) prima degli esercizi. Controlla la densità
   del nuovo: lo studente conosce già quasi tutto il testo (`PRINCIPI.md` §2). Gli esercizi nascono dal testo, non il testo dagli
   esercizi.
5. **Sequenza della sessione.** Usa lo schema di `references/SCHEDA.md`: ripasso breve, input, comprensione a gradini, forma notata
   e scoperta, pratica, uso in una situazione nuova, sintesi. Blocchi da circa cinque minuti, ognuno chiudibile.
6. **Esercizi dal catalogo.** Per ogni blocco scegli i codici in `references/PATTERN.md`. Regole: le comprensioni salgono di gradino
   (`CO-1` → `CO-4`); dentro l'unità si riconosce, poi si sceglie, poi si scrive; ogni distrattore viene da un errore vero del
   catalogo degli errori del progetto; varia l'operazione, non solo le parole. **Mentre scrivi ogni esercizio applica
   `references/TRAPPOLE.md`**: lunghezze delle opzioni (0,85–1,15), posizioni mostrate, concordanza con tutte le opzioni, varianti
   giuste da telefono più le trappole proprie di ogni codice (per esempio `FO-ERRORE` a volte senza errore, `CO-VFN` con le tre
   risposte bilanciate).
7. **Feedback e aiuti.** Tre gradini (`FB-1`, `FB-2`, `FB-3`), mai «riprova» da solo, la soluzione vista non vale come prova.
   Grado di aiuto dichiarato (`guidato`, `passi`, `obiettivo`) e lingua di supporto che diminuisce.
8. **Ripasso.** Che cosa torna nelle unità successive, quando e in quale variante (`RI-*`).
9. **Controllo qualità.** Applica `references/QA.md` e `references/TRAPPOLE.md` §5 (i numeri da riportare) e, se presente, la skill `verifiche-didattiche` con il suo script. Fai le prove
   dell'allievo finto quando si può (`QA.md` §3) e scrivi chiaramente quelle non fatte.
10. **Consegna.** La scheda dell'unità di `SCHEDA.md` con i codici degli esercizi, il testo completo, le soluzioni separate, i
    feedback e il report QA (`bloccanti`, `da migliorare`, `verificati`, `limiti`). Se l'unità va in un motore, separa che cosa è
    contenuto, che cosa è configurazione del corso e che cosa richiederebbe codice (`PATTERN.md` §9).

## Rules
- **Prima il significato, poi la forma.** Nessuna regola spiegata prima che lo studente l'abbia incontrata in un testo che capisce.
- **Comprensione graduata.** In ogni testo almeno tre gradini di comprensione; il quarto (applicare o andare oltre il testo) nelle
  unità finali del modulo e nelle verifiche.
- **Si chiede solo quello che è stato mostrato** e nessun feedback usa forme o concetti non ancora visti.
- **Niente risposta copiabile** nella fase di uso: personaggio, situazione e almeno un elemento della forma sono nuovi.
- **La lingua di supporto non porta mai da sola un'informazione** necessaria per rispondere, se nessuno l'ha rivista.
- **L'audio è facoltativo per ogni studente.** Ogni esercizio d'ascolto ha un'alternativa da leggere e un salto («Non posso
  ascoltare ora»); l'alternativa non conta come prova di ascolto (`PATTERN.md`, `AS-SALTO`).
- **Niente trascinamento**: si tocca l'elemento, poi il posto. Una grammatica d'interazione sola per tutte le tipologie.
- **Piacere e riuscita**: lo studente deve riuscire quasi sempre, ma non sempre; sessioni brevi che si chiudono con un risultato;
  contenuti che parlano della sua vita; poche parole nelle consegne.
- **Nessun esercizio si risolve senza sapere**: non dalla lunghezza, dalla posizione, dalla grammatica, dal registro, dalle parole
  assolute, dalla domanda precedente, dalla consegna o dall'aspetto delle carte e delle tessere (`references/TRAPPOLE.md`). Questa
  regola non dipende dalla presenza di `verifiche-didattiche`.
- **Correzione deterministica** dove il progetto lo chiede: niente testo libero valutato, niente punteggi fittizi.
- Non inventare fonti, ricerche o decisioni del progetto. Le indicazioni di `PRINCIPI.md` hanno una forza dichiarata: non presentarle
  come più certe di così.
- Ogni scelta nuova si registra nei documenti del progetto, non solo nella conversazione.

## Examples
- «Progetta l'unità A2.02 del corso di italiano» → profilo L2, episodio della serie, testo con nuovo sotto il 5%, ascolto con salto,
  `CO-1`→`CO-3`, `FO-NOTA` e `FO-SCOPRI`, `PR-TESSERE`, ripasso da A2.01, scheda e QA.
- «Questa lezione di storia è noiosa, rifalla» → profilo disciplina, caso a puntate, fonte come input, `CO-VFN` e `CO-CHI`,
  `FO-SMISTA` per causa e conseguenza, `FO-ERRORE` sulla cronologia.
- «Esercizi per un corso sull'IA per docenti» → profilo digitale, risposte di un chatbot come input, `CO-3`, `FO-ERRORE` (trova la
  frase inventata), `FO-PERCHE`.
- «Quali tipologie deve avere il nostro motore?» → `PATTERN.md` con la tabella §9 motore, configurazione, contenuto.

## References
- `references/PRINCIPI.md`: che cosa funziona davvero e con quale forza, il metodo natura, il piacere, che cosa è specifico delle lingue.
- `references/PATTERN.md`: catalogo degli esercizi con codici, per famiglia, con esempi in più materie.
- `references/PROFILI.md`: lingua, disciplina, tecnico, digitale e IA.
- `references/SCHEDA.md`: schema della sessione e modello della scheda dell'unità.
- `references/TRAPPOLE.md`: le trappole da evitare mentre si scrive, comuni (lunghezze, posizioni, concordanza, distrattori) e proprie di ogni codice.
- `references/QA.md`: controllo qualità ampliato, severità, prove dell'allievo finto, report.
