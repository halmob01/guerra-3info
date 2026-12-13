# Percorso dopo la partita — «Indagine sulla tua partita»

Stato: **bozza da rivedere con il docente.** Nessuna parte è implementata. Progettata con le skill `progettazione-didattica` e
`verifiche-didattiche` (repo `halmob01/corso-arabofoni`, commit 88a9b02). Non è stata provata con studenti.

## Scopo e contesto
- Destinatari: classe terza IeFP, molti studenti non madrelingua, telefono. Hanno giocato a Guerra totale e **non hanno studiato
  altro** sull'argomento.
- Situazione vera: lo studente sa spiegare con parole sue, e con esempi, perché nella guerra 1914–1918 «anche chi non combatte è
  coinvolto».
- Obiettivo osservabile: definisce la guerra totale e la sostiene con almeno due esempi presi dalla propria partita e uno da un
  documento; distingue che cosa è simulato nel gioco da che cosa è documentato.
- Concetti nuovi (al massimo tre): fronte interno; mobilitazione di tutta la società (lavoro, Stato, risorse, informazione);
  dopoguerra difficile.
- Profilo D (disciplina, storia). Si scopre prima, si nomina dopo: la parola «guerra totale» compare solo nella tappa 3.
- Durata stimata: **80–90 minuti**, in cinque tappe da 15–20 minuti. Ogni tappa si salva e si riprende anche nella lezione dopo.
  Il sistema registra il tempo per tappa: la durata reale va misurata, non questa stima.

## Che cosa vale il voto
- **Il voto riguarda solo le quattro risposte aperte di riflessione** (R1–R4), corrette dal docente con la griglia qui sotto.
- Le domande chiuse sono formative: aiuti in tre gradini, nessun punteggio mostrato. Al docente arrivano risposte, tentativi e
  soluzioni viste, come informazione, non come voto.
- Il risultato della partita (finale, consenso, crollo) **non entra nel voto**: si valuta come lo studente ragiona sulla partita,
  non come l'ha giocata. Una partita crollata può dare una riflessione ottima.
- La correttezza linguistica dell'italiano non entra nel voto (proposta da confermare): si valuta il contenuto anche se scritto con
  errori. Risposta in arabo: da decidere con il docente (oggi nessuno la rivede).

### Griglia comune (ogni risposta aperta, 0–9)
| Indicatore | 0 | 1 | 2 | 3 |
|---|---|---|---|---|
| Concetti | assenti o sbagliati | un concetto, generico | concetti giusti, poco precisi | concetti giusti e usati al posto giusto |
| Cause e conseguenze | solo elenco di fatti | un «perché» accennato | un collegamento causa → conseguenza chiaro | una catena di almeno due passaggi |
| Prove | nessun esempio | un esempio vago | un esempio concreto (turno, ordine, documento) | due o più esempi concreti e pertinenti |

Totale 36 punti. Conversione proposta in decimi: `voto = 4 + 6 × punti / 36`, arrotondato al mezzo voto (0 punti → 4, 36 → 10).
Risposta vuota: 0 punti per quella domanda. Il docente può cambiare la conversione nella pagina docenti; il CSV riporta sempre i
punti per indicatore.

## Tappe
Codici dal catalogo di `progettazione-didattica` (`PATTERN.md`). «Personale» = domanda costruita sui dati della partita dello
studente, corretta dal motore; si usa l'ultima partita finita, altrimenti quella in corso (salvate sul server).

### Tappa 1 — Il tuo diario di guerra (circa 15 min)
| ID | Codice | Che cosa chiede | Risposta | FB-1 |
|---|---|---|---|---|
| T1.0 | `IN-EPISODIO` | Il riepilogo della propria partita: andamento anno per anno di consenso, tensione, cibo; ordini più usati; dilemmi e imprevisti; finale | — | — |
| T1.1 | `CO-SCEGLI` personale | «In quale anno la tensione è stata più alta nella tua partita?» (tre anni) | l'anno del massimo; a parità vale il primo | «Guarda la linea della tensione nel grafico.» |
| T1.2 | `CO-ORDINE` personale | Rimetti in ordine tre scelte che hai fatto (dilemmi o imprevisti della partita) | ordine dei turni | «Il diario è in ordine di anno: cerca l'anno di ogni scelta.» |
| T1.3 | `CO-VFN` personale | «Nella tua partita il fronte è rimasto almeno una volta senza tutti i rifornimenti» V/F | dai dati | «Cerca i turni con la richiesta del fronte non coperta.» |
| **R1** | aperta, **valutata** | «Scegli il turno più difficile della tua partita. Che cosa hai deciso? Che cosa è successo dopo, e perché?» (5–8 righe, 8–10 min) | griglia | — |

### Tappa 2 — Chi ha pagato la guerra? (circa 18 min)
| ID | Codice | Che cosa chiede | Risposta | FB-1 |
|---|---|---|---|---|
| T2.1 | `FO-SMISTA` | Tocca un ordine del gioco, poi il gruppo che tocca per primo: razionamento → famiglie; priorità alla produzione → operai e fabbriche; scuola trasformata in ospedale → studenti e feriti; mobilitazione estesa → famiglie contadine; prestito → cittadini e Stato | abbinamenti indicati | «Chi deve cambiare abitudini quando dai questo ordine?» |
| T2.2 | `FO-PREVEDI` personale | Si torna a un turno della propria partita del 1916. «Se avessi dato priorità alla produzione e produzione bellica, che cosa sarebbe successo al cibo?» cala / resta uguale / cresce. Dopo la risposta il motore simula davvero e mostra il risultato | calcolata dal motore | dopo la simulazione: «Guarda quanti lavoratori sono passati dai campi alle fabbriche.» |
| T2.3 | `FO-PERCHE` | «Perché cambia il cibo, se l'ordine riguarda le fabbriche?» | a) i lavoratori spostati nelle fabbriche mancano nei campi ✔ b) le fabbriche comprano il cibo destinato alle famiglie c) i soldati al fronte mangiano il cibo dei magazzini | a | «Da dove arrivano i lavoratori delle fabbriche?» |
| T2.4 | `PR-TESSERE` | Costruisci la catena: [più uomini al fronte] → [meno lavoratori nei campi] → [meno cibo] → [prezzi più alti] → [più tensione]; tessere in più: [più raccolto], [prezzi più bassi] | la sequenza | «Parti da chi lascia il lavoro per andare al fronte.» |
| **R2** | aperta, **valutata** | «Scegli un gruppo (contadini, operaie e operai, famiglie, studenti). Come è cambiata la sua vita nella tua partita, anche se non era al fronte?» (5–8 righe) | griglia | — |

### Tappa 3 — Dare un nome a quello che hai visto (circa 15 min)
| ID | Codice | Che cosa chiede | Risposta | FB-1 |
|---|---|---|---|---|
| T3.1 | `FO-SCOPRI` | Tre situazioni della partita: la scuola diventa ospedale; donne assunte nelle fabbriche; cibo distribuito con il razionamento. Quale regola le spiega tutte? a) la guerra coinvolge tutta la società, non solo l'esercito ✔ b) la guerra si combatte con più soldati e con armi più grandi c) la guerra riguarda soprattutto chi abita vicino al fronte | a | «In quali delle tre situazioni c'è un soldato?» |
| T3.2 | `FO-SMISTA` | Guerra totale o no? lo Stato decide che cosa producono le fabbriche (sì); il cibo è razionato per tutti (sì); i giornali devono tenere alto il morale (sì); un piccolo esercito pagato dal re combatte lontano e la vita nei villaggi continua uguale (no); lavoratrici e lavoratori non possono lasciare la fabbrica perché serve alla guerra (sì); i soldati combattono al confine, ma fabbriche, scuole e mercati restano come prima (no) | indicato | «Chiediti: chi vive lontano dal fronte deve cambiare vita?» |
| T3.3 | `FO-ERRORE` | «Nella guerra totale **solo i soldati** sono coinvolti: lo Stato organizza lavoro, cibo e informazione per vincere.» Tocca la parte sbagliata e scegli la correzione: anche i civili ✔ / solo i generali / solo i governi | «anche i civili» | «La seconda parte della frase dice chi viene organizzato.» |
| **R3** | aperta, **valutata** | «Con parole tue: che cos'è una guerra totale? Usa almeno due esempi della tua partita.» (5–8 righe) | griglia | — |

### Tappa 4 — Gioco o storia? (circa 20 min)
Tre testi brevi (`IN-FONTE`, circa 120 parole ciascuno), **scritti per il percorso** sulla base di fatti documentati, dichiarati
come testi adattati, senza citazioni né numeri. Da verificare dal docente sul manuale prima dell'uso.
- D1 Fabbriche al servizio della guerra (Italia, dal 1915: lo Stato coordina le fabbriche utili alla guerra, la «mobilitazione
  industriale»; in quelle fabbriche gli operai sono sottoposti a disciplina militare e non possono licenziarsi).
- D2 Donne al lavoro (le donne sostituiscono gli uomini partiti: fabbriche di munizioni, trasporti, campagne).
- D3 Pagare e nutrire la guerra (lo Stato chiede prestiti ai cittadini e stampa moneta, i prezzi salgono; negli ultimi anni di
  guerra il cibo viene distribuito con le tessere).

| ID | Codice | Che cosa chiede | Risposta |
|---|---|---|---|
| T4.1–T4.3 | `CO-VFN` | un'affermazione per documento: vero, falso, il testo non lo dice (le tre risposte bilanciate) | per documento |
| T4.4–T4.6 | `CO-TOCCA` | «Tocca la frase che lo dimostra» (una per documento) | intervalli prevalidati |
| T4.7 | `FO-SMISTA` | Solo nel gioco / nella storia documentata / in entrambi: il paese del gioco è immaginario (gioco); il consenso è un numero da 0 a 100 (gioco); le donne lavorano nelle fabbriche (entrambi); lo Stato dirige la produzione (entrambi); il cibo con le tessere (entrambi); gli operai sotto disciplina militare (storia) | indicato |

### Tappa 5 — Usarlo da solo (circa 18 min)
Caso nuovo (`IN-FONTE`, testo adattato): 1919, i soldati tornano, finiscono le commesse dello Stato, i prezzi restano alti; nel
1919–1920 scioperi e occupazioni delle fabbriche (il «Biennio rosso»). Nessuna risposta è presente nelle tappe 1–4.
| ID | Codice | Che cosa chiede | Risposta |
|---|---|---|---|
| T5.1 | `FO-PREVEDI` | «Che cosa succede alle fabbriche quando lo Stato smette di comprare armi?» a) devono cambiare produzione e molti perdono il lavoro ✔ b) continuano a produrre armi per i magazzini dello Stato c) assumono i soldati che tornano dal fronte | a |
| T5.2 | `CO-SCEGLI` (`CO-3`) | «Perché le tensioni continuano anche dopo la pace?» a) lavoro, prezzi e debiti creati dalla guerra restano anche dopo la pace ✔ b) dopo la pace lo Stato decide di razionare ancora di più il cibo c) i soldati tornano e chiedono di ricominciare subito la guerra | a |
| **R4** | aperta, **valutata** | «Perché in una guerra totale anche chi non combatte è coinvolto? Usa un esempio della tua partita e uno dei documenti.» (8–10 righe, 10–12 min) | griglia |
| T5.3 | `PR-MIO`, non valutata | «Che cosa ti ha sorpreso di più?» (facoltativa) | nessuna |

## Feedback e aiuti
Domande chiuse: FB-1 (dove guardare, tabella), FB-2 (indizio più preciso), FB-3 o «Mostra la soluzione» (soluzione e perché;
registrata come vista con soluzione). Mai «riprova» da solo. Risposte aperte: nessun feedback automatico; il docente può lasciare un
commento che lo studente vede.

## Che cosa vede e scarica il docente
- Avanzamento per tappa e tempo passato in ogni tappa.
- Correzione delle risposte aperte: testo, griglia a tre indicatori, commento; voto calcolato con la conversione scelta.
- CSV per studente: tappe completate, tempi, aiuti e soluzioni viste, R1–R4 (testo e punti per indicatore), totale, voto.
- CSV per risposta: una riga per ogni risposta (studente, domanda, risposta, tentativi, soluzione vista).

## Da decidere con il docente
1. Conversione del voto (proposta 4–10) e se l'italiano scritto conta.
2. Se ammettere risposte aperte in arabo.
3. Testi D1–D3 e caso del 1919: verifica sul manuale della classe.

## QA (prima stesura)
- Bloccanti: nessuno nella struttura; i documenti D1–D3 e il caso 1919 non sono ancora scritti per intero né verificati, quindi
  T4.1–T4.6 non sono pronti.
- Da migliorare: le domande personali vanno provate
  su partite molto diverse (crollo al turno 8, partita senza dilemmi difficili).
- Verificati: audit automatico (`audit_questions.py`) delle 5 domande a scelta fisse in `docs/percorso-audit.json`: 0 errori, 0 avvisi dopo due correzioni di lunghezza (T3.3, T5.2). Nel file la corretta è sempre la prima: le opzioni vanno mescolate a schermo con seme stabile e la distribuzione va controllata nell'interfaccia, non nel JSON. T3.2 ha ora quattro «sì» e due «no».
- Limiti: nessuna prova con studenti; traduzione araba non scritta; durata stimata, non misurata.
