# Piano di sviluppo — Guerra totale (3INFO)

Stato: proposta iniziale, 8 dicembre 2026. Nessuna fase implementata.
Obiettivo: prodotto finito utilizzabile in una lezione di storia di classe terza, non una sequenza di schede con pulsanti.
Prima guerra mondiale (1914–1918), società immaginaria ispirata ai paesi belligeranti; distinguere sempre modello e storia documentata.

## 0. Vincoli e metodo
- Prima il gameplay e il codice, poi grafica e contenuti. La prima versione completa deve essere divertente anche con interfaccia provvisoria.
- Durata bersaglio 20–25 minuti, 10–12 turni (ipotesi da testare); ingresso alla prima decisione entro 60 secondi; una partita conclusa lascia tempo per il confronto in classe. Tutorial di un turno pratico, non una serie di schermate.
- Evitare il difetto di Feudo II: avanzamento lineare, scelte decorative, scarsa leggibilità e partita esaurita senza tensione. Non confondere numero di schermate, test passati e qualità ludica.
- Il giocatore amministra il fronte interno; niente combattimento tattico, punteggi per vittime, glorificazione della guerra o premi per la repressione. L'esito riguarda sostenibilità economico-sociale e comprensione delle trasformazioni, non la vittoria militare.
- Progetto statico, mobile-first, senza dipendenze runtime/backend non necessari. Italiano semplice; testi e dati separati dal motore, predisposizione a nuove lingue senza traduzione obbligatoria per il primo rilascio.
- Le fasi sono gate sequenziali, ciascuna con PR, evidenze, stato e limiti. Se un gate fallisce si corregge la fase, non si compensa con grafica o contenuti. Nessuna pubblicazione o servizio a pagamento senza consenso. Repository privata all'avvio.
- Usare skill verifiche didattiche del corso-arabofoni prima di validare gli item. Non assegnare voto dal risultato gestionale.

## 1. Game design (G1)
Scrivere docs/GAMEPLAY.md: una pagina di regole leggibili, diagramma del ciclo, modello delle risorse, catalogo azioni/eventi, ipotesi e tabella delle interazioni. Base da discutere e verificare:
- Cinque indicatori visibili: cibo, industria (capacità), denaro, consenso, pressione della mobilitazione; distinguere risorse accumulate, flussi per turno, vincoli e indicatori. Trasporti e forza lavoro possono essere parametri interni resi leggibili quando contano.
- Due ordini per turno, scelte contestuali, costi e conseguenze dichiarati. Un evento/dilemma per turno con risposta breve; alternare investimenti permanenti, emergenze e azioni di mantenimento.
- Ciclo: notizia/pressione esterna -> scelta dell'evento -> due ordini -> regolamento di produzione e consumi -> esito e cause -> anticipazione del prossimo turno. Evitare click inutili.
- Vincoli crescenti fra 1914 e 1918: mobilitazione della forza lavoro, conversione industriale, razionamento, debito e pressione sul lavoro. Le scelte di un turno modificano il successivo; investimenti con ritardi, costi di opportunità e azioni che diventano disponibili.
- Esempio: conversione industriale sottrae risorse all'economia civile; la scarsità alimentare incide sul consenso; scioperi e carenza di lavoro incidono sulla produzione. Ogni scelta deve avere una motivazione e un costo leggibile.
- Almeno tre strategie non equivalenti (protezione civile, industrializzazione, compromesso), nessuna ottimale in ogni scenario. Crisi recuperabili con avvisi; collasso possibile per incapacità prolungata di sostenere servizi essenziali, mai una punizione arbitraria. Finali differenziati e spiegati. Nessun giudizio morale basato su un numero.
- Definire condizioni iniziali, soglie, eventi storici fissi vs imprevisti simulati, azioni ripetibili, regole sui costi e risoluzione di effetti concorrenti. Nessuna statistica inventata presentata come dato storico.
Gate: ciclo comprensibile in tre frasi, obiettivo concreto, ogni ordine ha un costo-opportunità; almeno tre traiettorie qualitative distinte e un possibile recupero. Non fissare parametri definitivi prima di G4.

## 2. Riuso e motore economico (G2)
Creare docs/RIUSO.md con repo, path, commit effettivo, licenza/autorizzazione, dipendenze, file copiati, modifiche e test. Non copiare segreti, materiale privato o asset di terzi non autorizzati.
Fonti già ispezionate:
- Autocorso: docs/INVENTARIO-RIUSO.md e AGENTS.md; estratti mirati con provenienza, motori neutri, dipendenze minime e confini verificati.
- sito-feudo/index.html: gioco con evento e due ordini, disponibilità contestuale, previsione costi, tutorial pratico, mappa e feedback. Prendere i principi e le parti compatibili, non il monolite. Nel sorgente sono presenti otto capitoli; verificare costanti e flusso quando si importa.
- LAIKA: docs/CREARE-UN-GIOCO.md, src/core/turns.js (caso deterministico, turn_game, workers, projects, crises, market), src/core/chain.js e queue.js; docs/laika/giochi/pane-guerra.md (catene e code durante la guerra, riferimento storico e tecnico). Verificare anche la variante a soli punti azione. Non imporre tutte le meccaniche insieme.
- Prima scelta: usare il contratto LAIKA con dati del nuovo gioco e renderer esistente/adattato. Spike: rappresentare due ordini, flussi, costi e stato persistente; se serve un'estensione, implementarla nel core generico con test, senza fork di logiche duplicate. Documentare la decisione.
- Bottega LAIKA e player solo dopo G4, salvo minimo necessario per il prototipo; allievo-finto.cjs e test browser per G3/G4/G8; corso-arabofoni per skill verifiche e, solo se utile, valutazione.
Struttura indicativa da adattare al contratto realmente copiato:
src/core/ (motore neutro); src/ui/ (renderer); games/guerra-totale/ (dati, eventi, testi); site/ (tema); scripts/ (simulazioni, build, verifiche); tests/; docs/. Non inventare un secondo schema se quello LAIKA basta.
API concettuale: inizializza(seed, configurazione), azioniDisponibili(stato), anteprima(stato, azioni), transizione(stato, azioni), riepilogo(stato). Nucleo puro e senza DOM, casualità riproducibile, versionamento salvataggi, log delle mosse e delle cause. Validare input e configurazione; nessun saldo negativo non previsto, nessuna duplicazione di effetti, nessuno stallo. Nessun nuovo motore se il kit lo consente.
Gate: partita dall'inizio al finale eseguibile in Node; stessi dati e seed producono stesso log; test sulle transizioni, costo/limiti, produzione/consumi, crisi, ritardi, salvataggio/ripresa e confini del core. Testare sequenze normali e limite.

## 3. Prototipo giocabile (G3)
- Una schermata semplice con data/turno, obiettivo, cinque indicatori, ordini disponibili, evento e anteprima.
- Un turno tutorial annullabile, istruzioni mentre si gioca. Azioni non disponibili spiegate, costi noti prima della conferma, nessun click obbligatorio per contenuti non essenziali.
- Un riepilogo immediato per turno: cosa è successo, perché, quali effetti restano; prossimo turno senza schermate ridondanti. Fine partita con ricostruzione delle conseguenze.
- Salvataggio locale e riavvio esplicito, partita rigiocabile, seed registrato. Niente login.
Gate: partita completa nel browser e su viewport mobile 390x844 e 360x800, controlli raggiungibili, refresh non perde dati; un tester non istruito riesce a fare il primo turno senza aiuto. Se manca un tester umano, indicare G3 provvisorio.

## 4. Bilanciamento e giocabilità (G4, blocca grafica)
- Script di simulazione sul motore effettivo: almeno 200 seed per strategia (casuale legale, prudente, industria, civile, opportunista/greedy, inattiva se legale). Registrare versione, parametri, distribuzioni, tempi di collasso, risorse, ordini usati, crisi e ripetizioni. Verificare casi estremi e sequenze exploit; non usare un modello economico parallelo nei test.
- Confrontare traiettorie e non solo un punteggio. Nessuna strategia deve dominare tutte le altre su tutti gli esiti; ogni azione utile in almeno un contesto. Verificare che gli imprevisti non rendano inevitabile la sconfitta in un singolo turno e che le scelte abbiano più peso del seed.
- Obiettivi indicativi da calibrare: strategia informata sostenibile nella maggior parte delle partite; casuale/inattiva nettamente peggiore; alcune sconfitte recuperabili prima del collasso; assenza di partite tutte uguali. Documentare soglie numeriche e ragioni dopo la prima misurazione.
- Playtest umano: almeno tre partite di persone non coinvolte nello sviluppo, almeno una da smartphone; registrare comprensione iniziale, tempo, decisioni spontanee, punti morti, ripetizioni e volontà di rigiocare. Distinguere osservazioni da ipotesi; il bot non misura divertimento. Prova docente prima dell'approvazione; prova classe se disponibile.
- Ciclo di tuning: correggere una variabile alla volta, rieseguire regressioni e confrontare prima/dopo. Se troppo facile o noioso, rivedere il modello/ordini, non aggiungere letture, animazioni o turni vuoti.
Gate: report docs/PLAYTEST.md con simulazioni reali, nessuna strategia dominante, scelta significativa nella maggioranza dei turni, durata bersaglio compatibile con lezione, niente stalli, prova umana documentata. Senza prova umana: pronto per playtest, non dichiarato approvato. Grafica definitiva dopo approvazione della giocabilità.

## 5. Interfaccia e direzione visiva (G5)
- Tabellone unico: campi, fabbrica, stazione/trasporti, case, Stato, informazione e fronte come destinazione astratta. Visibile ciò che cambia (conversione, code, carenza, lavoro), non ornamento.
- Riusare bottega LAIKA, schede scena e animazioni SVG; palette e identità specifiche del gioco, niente asset incongruenti o licenze dubbie. Inventariare prima di creare nuovi disegni.
- Mobile: mappa leggibile, azioni raggiungibili, indicatori con testo e non solo colore, contrasto AA, reduced-motion, navigazione da tastiera; nessuna animazione obbligatoria.
Gate: test Chromium/WebKit, mobile e desktop, nessun overflow, nessuna regressione su G4. Screenshot/clip e prova reale dove disponibile.

## 6. Contenuti storici e verifica (G6)
- Obiettivi: distinguere guerra totale da semplice guerra di dimensioni maggiori; spiegare mobilitazione della popolazione e dell'economia, fronte interno, ruolo dello Stato e interdipendenza fra civili e fronte. Riconoscere differenze fra paesi, fasi e gruppi sociali.
- Fonti affidabili per ogni evento documentato; separare dati storici da indici di simulazione e distinguere contesto europeo da singoli esempi nazionali. Inserire testo breve nel momento in cui serve, non prologo lungo. Nessun fatto o citazione inventata.
- Debrief in 3–5 minuti: storia della propria partita, effetti sociali delle decisioni, confronto con fonti; 4–6 item di comprensione verificati con skill verifiche-didattiche, più una domanda di trasferimento: perché anche chi non combatte è coinvolto? Feedback argomentato. Il voto non dipende dal risultato simulato.
Gate: audit storico, item verificati e raggiungibili dopo esposizione, confronto didattico completabile senza alterare la giocabilità.

## 7. Impiego in classe (G7)
- URL diretto e QR solo dopo hosting approvato; nessun account obbligatorio, nessun dato personale, salvataggio locale.
- Scheda docente di una pagina: obiettivi, istruzioni in 60 secondi, durata, domande finali, soluzione concettuale, modalità alternativa a coppie e piano senza rete (se fattibile).
- Riepilogo individuale copiabile o esportabile, nessuna classifica di successo militare. Dashboard/backend solo se richiesta separatamente.
Gate: avvio su più telefoni, riavvio, ripresa, riepilogo e conclusione entro la lezione; nessun dato inviato senza decisione esplicita.

## 8. Rilascio (G8)
- Test unitari e integrazione; simulazioni di bilanciamento; allievo finto; Playwright Chromium/WebKit; controllo accessibilità, asset e licenze. CI riproducibile; verificare dipendenze, sicurezza, URL relativi e carico iniziale.
- Documenti README, AGENTS, STATO, RIUSO, GAMEPLAY, PLAYTEST, FONTI, guida docente, note di rilascio. Registrare comandi eseguiti, SHA, esiti, limitazioni, dati e asset di provenienza; test mancanti espliciti.
- Hosting statico (GitHub Pages se disponibile per la visibilità scelta, altrimenti opzione gratuita autorizzata). Non rendere pubblica la repo privata né attivare servizi senza approvazione. Tag v1.0 solo dopo gate; verifica URL da utente anonimo se il rilascio è destinato alla classe.
Gate: prodotto finito, giocabilità verificata con umani, contenuti verificati, URL funzionante e autorizzato, documentazione e test riproducibili. Fino a quel momento lo stato è prototipo o candidato al rilascio.

## Ordine delle PR

Il prototipo va chiuso in due PR secondo [RIUSO.md](RIUSO.md), che contiene il manifest di importazione dal kit LAIKA e gli asset già pronti. Le otto fasi restano gate qualitativi, non otto PR obbligatorie.

1. Kit riusato, specifica gameplay, motore e partita verticale già completa con player e asset esistenti (G1–G3, bilanciamento preliminare).
2. Bilanciamento, regressioni, prova mobile, affinamento con asset esistenti, debrief minimo e candidato al playtest (G4 e parti di G5–G7). Prova umana indispensabile per approvare G4; se manca, dichiarare candidato, non prodotto finito.

Dopo il prototipo completare soltanto i gate di rilascio mancanti G5–G8. Nessuna grafica su misura prima di G4; gli asset esistenti possono essere usati fin dalla PR1 senza ritardare la partita. Ogni PR indica provenienza, test realmente eseguiti, rischi, evidenze e gate aperti.

## Riferimenti
- https://github.com/halmob01/autocorso/blob/main/docs/INVENTARIO-RIUSO.md
- https://github.com/halmob01/autocorso/blob/main/AGENTS.md
- https://github.com/halmob01/sito-feudo/blob/main/index.html
- https://github.com/halmob01/laika/blob/main/docs/CREARE-UN-GIOCO.md
- https://github.com/halmob01/laika/blob/main/src/core/turns.js
- https://github.com/halmob01/laika/blob/main/docs/laika/giochi/pane-guerra.md
- https://github.com/halmob01/laika/blob/main/docs/laika/METODO.md

Il piano stabilisce il percorso, non approva automaticamente la specifica o la pubblicazione. Parametri, numero di turni e soglie sono ipotesi da verificare.

## Aggiornamento vincolante — 8 dicembre

[GAMEPLAY.md](GAMEPLAY.md) sostituisce le precedenti ipotesi di durata, turni, economia e lingue: 45–60 minuti, 20 turni, sei livelli, italiano/arabo nativi, riuso Feudo II, due PR. Gli altri gate rimangono validi.
