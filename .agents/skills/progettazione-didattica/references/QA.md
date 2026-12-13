# Controllo qualità

Due parti: le **trappole** degli esercizi (`TRAPPOLE.md`: lunghezze, posizioni, concordanza, distrattori, varianti e le trappole
proprie di ogni codice), che valgono anche senza altre skill; i **controlli di progettazione** qui sotto. Se `verifiche-didattiche` è
installata, usare anche il suo script `audit_questions.py`, che misura in automatico una parte delle trappole.

## 1. Controlli sull'unità

**Input e comprensione**
- Il testo viene prima degli esercizi e basta da solo a rispondere ai blocchi 2 e 3.
- Densità del nuovo dichiarata; parole nuove spiegate da contesto, disegno o glossa.
- Almeno tre gradini di comprensione per testo; nessun `CO-1` che si risolve cercando la parola uguale della domanda quando il
  gradino dichiarato è `CO-2` o `CO-3`.
- `CO-VFN`: «non lo dice» vale solo se dal testo non si può dedurre né il vero né il falso.

**Esposizione e trasferimento**
- Ogni forma o concetto chiesto e ogni forma usata nei feedback sono stati mostrati prima. Altrimenti: BLOCCANTE nella verifica
  finale, DA CORREGGERE nella pratica.
- Nel blocco «tocca a te» personaggio, situazione e almeno un elemento della forma sono nuovi; nessuna risposta si trova nei blocchi
  precedenti. Contare gli item che violano la regola.
- La consegna non contiene la soluzione (per esempio non descrive l'ordine giusto).
- La lingua di supporto non rivista non porta informazioni necessarie per rispondere: BLOCCANTE.

**Esercizi**
- Tutte le righe di `TRAPPOLE.md` §1–§4 per i tipi presenti nell'unità, con i numeri di §5.
- Ogni esercizio ha un codice del catalogo; il gradino dichiarato corrisponde all'operazione vera (un'«applicazione» che si risolve
  rileggendo è comprensione).
- Dentro l'unità: riconoscere, poi scegliere, poi scrivere.
- Ogni distrattore e ogni errore noto corrisponde a un errore reale del catalogo; distrattori assurdi: DA CORREGGERE.
- Varianti giuste realistiche accettate (ordini equivalenti, maiuscole) o con feedback che spiega perché non lo sono.
- Varietà del modulo secondo `SCHEDA.md` §3.

**Ascolto**
- Ogni ascolto ha l'alternativa da leggere e funziona con `AS-SALTO`; l'alternativa non vale come prova di ascolto.
- Ogni file è stato ascoltato da una persona (pronuncia, accenti, nomi); se no, scriverlo tra i limiti.
- Nessun esercizio d'ascolto si risolve leggendo il testo già visibile sulla stessa schermata.

**Feedback**
- `FB-OK` con il perché; `FB-1` non rivela la soluzione; nessun «riprova» da solo; `FB-3` registra la soluzione vista.

**Piacere e carico**
- Blocchi da circa cinque minuti; consegne brevi e sempre uguali; ci si riconosce nelle situazioni.
- Stima degli errori al primo tentativo: se si prevede che più di un terzo sbagli un blocco, rivedere spiegazione o difficoltà.

## 2. Severità

Come in `verifiche-didattiche`: **BLOCCANTE** (risposta errata o ambigua, prova di ciò che non è stato mostrato, supporto non rivisto
necessario per rispondere), **DA CORREGGERE** (risposte copiabili, indizi, distrattori assurdi, feedback inadeguato), **DA RIVEDERE**
(varietà, lunghezze, carico), **NON VERIFICABILE** (audio non ascoltato, nessuna prova con studenti o su telefono).

## 3. Prove dell'allievo finto

Un agente diverso da chi ha scritto l'unità riceve **solo quello che vede lo studente**, non le soluzioni.

| Prova | Che cosa gli si dà | Se riesce, vuol dire |
|---|---|---|
| Prima e dopo | L'unità intera | Si confronta quante risposte sa **motivare** con la regola, non solo quante indovina |
| Si risolve senza il testo? | Solo domande e opzioni | Ci sono indizi nelle opzioni |
| Si risolve copiando? | Solo esempi e consegne, senza la regola | Il «tocca a te» non misura il trasferimento |
| La lezione basta? | Solo l'input e la spiegazione | Se **non** riesce, manca una spiegazione |

Nel report si scrive quali prove sono state fatte, con quale modello e su quale versione; mai dichiararle fatte se non lo sono.

## 4. Con studenti veri

Nessuna prova automatica sostituisce venti minuti con gli studenti. Dopo un'unità: dove si fermano, che cosa saltano, se ascoltano,
e tre domande «perché» a voce o su carta. Gli errori osservati aggiornano il catalogo degli errori.

## 5. Report

`bloccanti`, `da migliorare`, `verificati`, `limiti`; in più i numeri di `TRAPPOLE.md` §5, codici usati e varietà, densità del nuovo, prove dell'allievo finto
fatte e non fatte, file audio ascoltati e no.
