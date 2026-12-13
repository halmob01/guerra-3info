# Schema della sessione e scheda dell'unità

## 1. Schema della sessione

Blocchi da circa cinque minuti. Ogni blocco si chiude con un risultato e si può riprendere dopo. Un'unità da 30 minuti ne ha cinque
o sei; un'unità da 15 minuti ne ha tre (episodio, comprensione, uso).

| Blocco | Che cosa succede | Codici di solito |
|---|---|---|
| 0. Ripasso | Due o tre esercizi delle unità prima, in variante nuova | `RI-INIZIO`, `RI-MISTO` |
| 1. Episodio | Input: testo, audio con il testo che si illumina, glosse | `IN-EPISODIO`, `IN-ASCOLTA-LEGGI`, `LE-GLOSSA` |
| 2. Ho capito? | Comprensione a gradini, dal trovare al ricavare | `CO-1`, `CO-2`, `CO-3`, `CO-VFN`, `CO-ORDINE` |
| 3. Guarda come si dice | Notare la forma nel testo, scoprire la regola, poi una spiegazione breve con i suoi perché | `FO-NOTA`, `FO-SCOPRI`, `FO-PREVEDI` |
| 4. Prova | Pratica dal riconoscere allo scrivere | `FO-SMISTA`, `FO-SCEGLI`, `FO-TERMINA`, `FO-PAROLA`, `FO-TRASFORMA`, `FO-PERCHE` |
| 5. Ascolta | Ascolto su un testo nuovo e breve, saltabile | `AS-VOCALE`, `AS-DETTATO`, `AS-COPPIE`, `AS-BATTUTA`, `AS-SALTO` |
| 6. Tocca a te | Situazione nuova: un altro personaggio, un'altra situazione | `FO-ERRORE`, `PR-TESSERE`, `PR-SLOT`, `PR-MIO`, `CO-4` |
| 7. Sintesi | 3–5 regole con il perché; vanno nel Quaderno | — |

Regole della sequenza: la difficoltà sale dentro ogni blocco e tra i blocchi; il blocco 6 non contiene risposte presenti nei blocchi
1–4; ogni forma usata nel 6 è stata vista nel 3.

## 2. Scheda dell'unità (da compilare prima di scrivere i dati)

```
## <codice> — <titolo>
Profilo: L / D / T / G
Situazione vera (una frase): ...
Episodio della serie: n. ..., che cosa succede: ...
Prerequisiti (unità o forme già viste): ...
Obiettivo osservabile: lo studente sa ... (prova: esercizio ...)
Forme o concetti nuovi (al massimo 2-3): ...
Parole nuove (elenco) e densità del nuovo nel testo: ...%
Formule nuove: ...
Errori attesi (codici del catalogo): ...
Fili rossi richiamati: ...

| Blocco | ID esercizio | Codice | Gradino | Che cosa chiede | Risposta e varianti | Errori noti (codice) | Feedback FB-1 |
|---|---|---|---|---|---|---|---|

Ascolto: file, voce, alternativa da leggere, chi l'ha ascoltato
Supporto nella lingua d'origine: dove e se rivisto
Ripasso: che cosa torna, in quale unità, in quale variante
Sintesi: 3-5 regole con il perché
QA: bloccanti / da migliorare / verificati / limiti; prove dell'allievo finto fatte e non fatte
```

## 3. Varietà di un modulo

Su un modulo intero si contano i codici. Segnali da guardare: un codice oltre un terzo degli esercizi; nessun `CO-3`; nessun
`FO-PERCHE` sulla forma principale; nessun ascolto; nessun `PR-*` prima della verifica finale; nessun ripasso.
