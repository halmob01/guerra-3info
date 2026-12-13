# Percorso dopo la partita — «Indagine sulla tua partita»

Stato: **implementato, da provare in classe.** Pagina studente `games/guerra-totale/percorso.html`, contenuti `games/guerra-totale/percorso/it.json`, logica `percorso-core.js`, pannello docente `teacher-percorso.js`, backend `supabase/guerra-percorso.sql` (non applicato al database reale). Progettata con le skill `progettazione-didattica` e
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
- **Il voto lo dà il docente**, sulle quattro risposte aperte di riflessione (R1–R4). Il sistema non calcola né propone voti: raccoglie le risposte e lascia al docente un campo per il voto e uno per il commento.
- Le domande chiuse sono formative: aiuti in tre gradini, nessun punteggio mostrato. Al docente arrivano risposte, tentativi e
  soluzioni viste, come informazione, non come voto.
- Il risultato della partita (finale, consenso, crollo) **non entra nel voto**: si valuta come lo studente ragiona sulla partita,
  non come l'ha giocata. Una partita crollata può dare una riflessione ottima.
- La correttezza linguistica dell'italiano non entra nel voto (proposta da confermare): si valuta il contenuto anche se scritto con
  errori. Risposta in arabo: da decidere con il docente (oggi nessuno la rivede).

### Griglia di riferimento (solo per il docente)
Promemoria facoltativo nella pagina docente, accanto a ogni risposta aperta. Non è visibile agli studenti e non produce un voto.

| Indicatore | 0 | 1 | 2 | 3 |
|---|---|---|---|---|
| Concetti | assenti o sbagliati | un concetto, generico | concetti giusti, poco precisi | concetti giusti e usati al posto giusto |
| Cause e conseguenze | solo elenco di fatti | un «perché» accennato | un collegamento causa → conseguenza chiaro | una catena di almeno due passaggi |
| Prove | nessun esempio | un esempio vago | un esempio concreto (turno, ordine, documento) | due o più esempi concreti e pertinenti |


## Tappe
Codici dal catalogo di `progettazione-didattica` (`PATTERN.md`). «Personale» = domanda costruita sui dati della partita dello
studente, corretta dal motore; si usa l'ultima partita finita, altrimenti quella in corso (salvate sul server).

### Tappa 1 — Il tuo diario di guerra (circa 15 min)
| ID | Codice | Che cosa chiede | Risposta | FB-1 |
|---|---|---|---|---|
| T1.0 | `IN-EPISODIO` | Il riepilogo della propria partita: andamento anno per anno di consenso, tensione, cibo; ordini più usati; dilemmi e imprevisti; finale | — | — |
| T1.1 | `CO-SCEGLI` personale | «In quale anno la tensione è stata più alta nella tua partita?» (tre anni) | l'anno del massimo; a parità vale il primo | «Guarda la colonna della tensione nel diario.» |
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
| **R2** | aperta, **valutata** | «Scegli un gruppo (contadini, operaie e operai, famiglie, studenti). Come è cambiata la loro vita nella tua partita, anche se non erano al fronte?» (5–8 righe) | griglia | — |

### Tappa 3 — Dare un nome a quello che hai visto (circa 15 min)
| ID | Codice | Che cosa chiede | Risposta | FB-1 |
|---|---|---|---|---|
| T3.1 | `FO-SCOPRI` | Tre situazioni della partita: la scuola diventa ospedale; donne assunte nelle fabbriche; cibo distribuito con il razionamento. Quale regola le spiega tutte? a) la guerra coinvolge tutta la società, non solo l'esercito ✔ b) la guerra si combatte con più soldati e con armi più grandi c) la guerra riguarda soprattutto chi abita vicino al fronte | a | «In quali delle tre situazioni c'è un soldato?» |
| T3.2 | `FO-SMISTA` | Guerra totale o no? lo Stato decide che cosa producono le fabbriche (sì); il cibo è razionato per tutti (sì); i giornali devono tenere alto il morale (sì); un piccolo esercito pagato dal re combatte lontano e la vita nei villaggi continua uguale (no); lavoratrici e lavoratori non possono lasciare la fabbrica perché serve alla guerra (sì); i soldati combattono al confine, ma fabbriche, scuole e mercati restano come prima (no) | indicato | «Chiediti: chi vive lontano dal fronte deve cambiare vita?» |
| T3.3 | `FO-ERRORE` | «Nella guerra totale **solo i soldati** sono coinvolti: lo Stato organizza lavoro, cibo e informazione per vincere.» Tocca la parte sbagliata e scegli la correzione: anche i civili ✔ / solo i generali / solo i governi | «anche i civili» | «La seconda parte della frase dice chi viene organizzato.» |
| **R3** | aperta, **valutata** | «Con parole tue: che cos'è una guerra totale? Usa almeno due esempi della tua partita.» (5–8 righe) | griglia | — |

### Tappa 4 — Gioco o storia? (circa 20 min)
Tre testi brevi (`IN-FONTE`), **scritti per il percorso** e dichiarati come testi adattati; nessuna citazione e nessun numero
che le fonti non confermino. Testi completi e fonti nella sezione «Testi dei documenti».

| ID | Codice | Che cosa chiede | Risposta |
|---|---|---|---|
| T4.1 | `CO-VFN` | D1: «Nelle fabbriche ausiliarie gli operai potevano cambiare lavoro quando volevano» | falso |
| T4.2 | `CO-VFN` | D2: «Durante la guerra le donne lavoravano anche negli ospedali» | il testo non lo dice |
| T4.3 | `CO-VFN` | D3: «Per pagare la guerra lo Stato chiedeva denaro anche ai cittadini» | vero |
| T4.4 | `CO-TOCCA` | D1: «Tocca la frase che mostra che lo Stato decide che cosa si produce» | «In queste fabbriche lo Stato controlla che cosa si produce…» |
| T4.5 | `CO-TOCCA` | D2: «Tocca la frase che mostra che il lavoro delle donne non era trattato come quello degli uomini» | «Le paghe delle donne però restano più basse…» |
| T4.6 | `CO-TOCCA` | D3: «Tocca la frase che spiega perché i prezzi salgono» | «Lo Stato stampa anche nuova moneta, e i prezzi salgono.» |
| T4.7 | `FO-SMISTA` | Solo nel gioco / nella storia documentata / in entrambi: il paese del gioco è immaginario (gioco); il consenso è un numero da 0 a 100 (gioco); le donne lavorano nelle fabbriche (entrambi); lo Stato dirige la produzione (entrambi); il cibo con le tessere (entrambi); gli operai sotto disciplina militare (storia) | indicato |

### Tappa 5 — Usarlo da solo (circa 18 min)
Caso nuovo (`IN-FONTE`, testo adattato, vedi «Testi dei documenti»): il dopoguerra 1919–1920. Nessuna risposta è presente nelle
tappe 1–4.
| ID | Codice | Che cosa chiede | Risposta |
|---|---|---|---|
| T5.1 | `FO-PREVEDI` | «Che cosa succede alle fabbriche quando lo Stato smette di comprare armi?» a) devono cambiare produzione e molti perdono il lavoro ✔ b) continuano a produrre armi per i magazzini dello Stato c) assumono i soldati che tornano dal fronte | a |
| T5.2 | `CO-SCEGLI` (`CO-3`) | «Perché le tensioni continuano anche dopo la pace?» a) lavoro, prezzi e debiti creati dalla guerra restano anche dopo la pace ✔ b) dopo la pace lo Stato decide di razionare ancora di più il cibo c) i soldati tornano e chiedono di ricominciare subito la guerra | a |
| **R4** | aperta, **valutata** | «Perché in una guerra totale anche chi non combatte è coinvolto? Usa un esempio della tua partita e uno dei documenti.» (8–10 righe, 10–12 min) | griglia |
| T5.3 | `PR-MIO`, non valutata | «Che cosa ti ha sorpreso di più?» (facoltativa) | nessuna |

### Sintesi finale (dopo R4, da leggere, non valutata)
Parafrasi della cornice di E. J. Hobsbawm, *Il secolo breve*, cap. I «L'epoca della guerra totale», con il rimando al libro per chi
vuole approfondire. Compare **dopo** che lo studente ha scritto R3 e R4: conferma quello che ha scoperto, non lo anticipa.

> Uno storico inglese, Eric Hobsbawm, ha scritto che dal 1914 le guerre diventano **guerre di massa**:
> 1. coinvolgono quasi tutta la popolazione, non solo l'esercito;
> 2. servono armi in quantità mai viste, quindi tutta l'economia deve cambiare: fabbriche, campi e trasporti lavorano per la guerra;
> 3. servono tutte le braccia: chi non combatte, e soprattutto le donne, fa lavori nuovi;
> 4. lo Stato dirige: decide che cosa produrre, chiede prestiti, raziona il cibo, cerca il consenso;
> 5. la guerra cambia la vita dei paesi anche dopo la pace.
>
> È quello che hai visto nella tua partita. Per saperne di più: E. J. Hobsbawm, *Il secolo breve*, capitolo I.

Nota per il docente: Hobsbawm chiama la prima guerra mondiale «guerra di massa» e scrive che con la seconda la guerra di massa si
allarga in «guerra totale». Il percorso usa «guerra totale» per il 1914–1918 come fanno i manuali; la sfumatura può diventare una
domanda di approfondimento in classe («Quanto era "totale" la prima guerra mondiale?»).

## Testi dei documenti
Lingua semplice (livello indicativo A2–B1), circa 100–120 parole. Ogni testo porta in fondo «Testo adattato da …» con il link.
Le fonti «per il docente» servono a verificare, non vanno date agli studenti.

**D1 — Fabbriche al servizio della guerra.**
Giugno 1915. L'Italia è in guerra da un mese. Il governo firma un decreto: le fabbriche utili alla guerra possono diventare
«stabilimenti ausiliari». In queste fabbriche lo Stato controlla che cosa si produce: proiettili, armi, camion, divise. Gli operai
che ci lavorano sono sottoposti alla disciplina militare. Non possono lasciare il posto di lavoro e non possono scioperare. Chi
sbaglia può essere punito come un soldato. Molti operai esperti non partono per il fronte, perché servono in fabbrica. L'ufficio
che dirige tutto questo si chiama «Mobilitazione industriale».
- Adattato da: decreto n. 993 del 26 giugno 1915, [Gazzetta Ufficiale, 5 luglio 1915](https://www.gazzettaufficiale.it/eli/gu/1915/07/05/167/sg/pdf).
- Per il docente: [1914-1918-online, Militarized workers (Italy)](https://encyclopedia.1914-1918-online.net/article/militarized_workers_italy);
  [Industrial mobilization (Italy)](https://encyclopedia.1914-1918-online.net/article/organization_of_war_economies_industrial_mobilization_italy).

**D2 — Al posto degli uomini.**
Gli uomini partono per il fronte. Chi lavora al loro posto? Nelle campagne le donne arano i campi, raccolgono il grano, curano gli
animali. In città guidano i tram e portano la posta. Molte entrano nelle fabbriche di armi: riempiono proiettili e bombe. È un
lavoro faticoso e pericoloso. Prima della guerra pochi pensavano che le donne potessero fare questi lavori. Le paghe delle donne
però restano più basse di quelle degli uomini. Quando la guerra finisce, molte donne devono lasciare il posto agli uomini che
tornano.
- Adattato da: [Storia e memoria di Bologna, «Il lavoro femminile»](https://www.storiaememoriadibologna.it/sites/default/files/2024-01/Il%2520lavoro%2520femminile.pdf).
- Per il docente: [Ministero della Difesa, atti del convegno 2016 sulle donne nel primo conflitto mondiale](https://www.difesa.it/assets/allegati/43027/atti_2016_le_donne_primo_conflitto_mondiale.pdf).
- Foto d'archivio (donne che producono bombe, Archivio Tracce di una Storia): solo con permesso; fino ad allora nessuna immagine.

**D3 — Pagare e nutrire la guerra.**
Per pagare armi e soldati lo Stato ha bisogno di moltissimo denaro. Chiede soldi in prestito ai cittadini: sono i «prestiti
nazionali». I manifesti invitano tutti a fare «il proprio dovere». Lo Stato stampa anche nuova moneta, e i prezzi salgono. Il cibo
diventa scarso. Nel 1917 arriva il razionamento: ogni famiglia riceve una tessera annonaria con il nome del capofamiglia, quante
persone vivono in casa, la loro età e il loro lavoro. Con la tessera si può comprare solo una quantità fissa di pane, pasta e riso.
- Adattato da: [Storia Tifernate, «Razionamento»](https://www.storiatifernate.it/wp-content/uploads/2023/01/01-d-razionamento.pdf);
  [MuseoTorino](https://www.museotorino.it/resources/pdf/books/149/files/assets/common/downloads/page0084.pdf).
- Immagine proposta: manifesto di A. L. Mauzan «Fate tutti il vostro dovere!», IV prestito nazionale, 1917
  ([Europeana](https://europeana.eu/sl/item/9200297/BibliographicResource_3000073825849_source),
  [Google Arts & Culture](https://artsandculture.google.com/asset/EgGb28hH_BEN6A)). Data indicata solo come «1917» (i cataloghi
  non concordano sul mese). Usarla solo dopo aver controllato la licenza della scheda.
- Per il docente: [1914-1918-online, Food and nutrition (Italy)](https://encyclopedia.1914-1918-online.net/article/food_and_nutrition_italy).

**Caso 1919 — La pace difficile.**
Novembre 1918: la guerra finisce. Milioni di soldati tornano a casa e cercano lavoro. Lo Stato non compra più armi: molte fabbriche
devono cambiare produzione e licenziano. I prezzi restano alti e lo Stato ha grandi debiti. Nel 1919 e nel 1920 ci sono molti
scioperi. Nelle campagne i contadini occupano le terre. Nel settembre 1920 gli operai occupano le fabbriche del Nord. Questi due
anni si chiamano «Biennio rosso». La pace è arrivata, ma i problemi creati dalla guerra no.
- Per il docente: [Biennio Rosso (Wikipedia, inglese)](https://en.wikipedia.org/wiki/Biennio_Rosso) per orientarsi;
  [Bollettino ADAPT, settembre 1920](https://bollettinoadapt.it/politically-incorrect-settembre-1920-loccupazione-delle-fabbriche-un-evento-cruciale-nella-storia-del-movimento-operaio-e-del-paese/?pdf=158078).
  Nessun numero di partecipanti nel testo: le fonti non concordano (400.000 o 500.000).

Fonti scartate: Skuola.net, Sapere.it (riassunti), Libcom (punto di vista militante), Meer.com (razioni senza fonte).
Libri del docente consultati solo come cornice (nessun brano copiato): Hobsbawm, *Il secolo breve*; Traverso, *Il secolo armato*
(brutalizzazione e dopoguerra, oltre il livello del percorso).

## Feedback e aiuti
Domande chiuse: FB-1 (dove guardare, tabella), FB-2 (indizio più preciso), FB-3 o «Mostra la soluzione» (soluzione e perché;
registrata come vista con soluzione). Mai «riprova» da solo. Risposte aperte: nessun feedback automatico; il docente può lasciare un
commento che lo studente vede.

## Che cosa vede e scarica il docente
- Avanzamento per tappa e tempo passato in ogni tappa.
- Risposte aperte: testo dello studente, griglia di riferimento a scomparsa, campo voto e campo commento compilati dal docente.
- CSV per studente: tappe completate, tempi, aiuti e soluzioni viste, R1–R4 (testo, voto e commento del docente se inseriti).
- CSV per risposta: una riga per ogni risposta (studente, domanda, risposta, tentativi, soluzione vista).

## Da decidere con il docente
1. Se ammettere risposte aperte in arabo.
2. Testi D1–D3 e caso del 1919: rilettura del docente (fonti indicate sotto ogni testo).

## QA (prima stesura)
- Bloccanti: nessuno. Testi D1–D3 e caso 1919 scritti; da rileggere dal docente prima dell'uso; licenza del manifesto da controllare.
- Da migliorare: le domande personali vanno provate
  su partite molto diverse (crollo al turno 8, partita senza dilemmi difficili).
- Verificati (13 dicembre 2026, dopo l'implementazione):
  - audit automatico: `node scripts/audit-percorso.mjs > docs/percorso-audit.json` e `audit_questions.py`: 5 domande a scelta, 0 errori,
    0 avvisi; la corretta è l'unica più lunga in 2 casi su 5 (T2.3 e T5.2, rapporti dentro 0,85–1,15): da rivedere, non sistematico;
  - posizioni a schermo: le opzioni sono mescolate con seme stabile per studente; su 90 studenti simulati la corretta cade in ognuna
    delle tre posizioni almeno 15 volte (`tests/guerra-percorso.test.js`); le tre domande vero/falso/non lo dice hanno ordine fisso e
    risposte V, F, N una per tipo;
  - revisione semantica: T5.1 risultava già scritta nel testo del caso 1919 (etichettata «prevedi» ma risolvibile rileggendo):
    corretta spostandola **prima** del testo; nessuna altra risposta compare parola per parola prima della domanda; ogni concetto
    chiesto è mostrato prima (la parola «guerra totale» compare la prima volta nella consegna di T3.2, dopo T3.1);
  - domande personali costruite e corrette su 5 partite registrate e sulla partita di esempio; salvataggio non rigiocabile scartato.
- Limiti: nessuna prova con studenti né con l'allievo finto della skill (il test browser risponde a caso e usa «Mostra la
  soluzione»: verifica il funzionamento, non la comprensione); distrattori ricavati dalle idee sbagliate attese (guerra «più grande»,
  guerra «solo vicino al fronte»), non da un catalogo di errori osservati; percorso solo in italiano; durata stimata, non misurata
  (la misura il pannello docente).
