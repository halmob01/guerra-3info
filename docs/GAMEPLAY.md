# Specifica di implementazione — Guerra totale

Vincoli aggiornati: 45–60 minuti di gioco effettivo (Feudo I: 35 minuti riferiti dal docente), 20 turni, 6 livelli, due PR complessive. Durata da misurare con persone, non dedurre dai bot. Paese europeo immaginario; raccordo esplicito al caso italiano del Biennio rosso, senza determinismo. Salvataggio locale e ripresa fra lezioni.

## Campagna
| Livello | Turni | Meccaniche nuove |
|---|---:|---|
| 1914 Mobilitazione | 3 | tutorial giocato, allocazione lavoro, trasporti |
| 1915 Riconversione | 3 | scuola trasformabile in ospedale (alternative: ospedale provvisorio o mantenere scuola), fabbriche, depositi |
| 1916 Guerra industriale | 4 | catene produttive, investimenti pluriturno, credito |
| 1917 Crisi | 4 | prezzi, razioni, conflitto sociale, contrattazione |
| 1918 Esaurimento | 4 | manutenzione, crisi accumulate, preparazione pace |
| 1919 Pace difficile | 2 | smobilitazione, disoccupazione, riconversione civile, riapertura scuola |
Ogni turno: notizia e obiettivo, ispezione mappa, allocazione modificabile con preset, due ordini, risoluzione e ledger leggibile, conseguenze e progetti. Eventi storici contestuali distinti da eventi simulati. Nessun quiz o attesa obbligatoria per gonfiare durata. Obiettivi intermedi e finale comparativo 1914/1919; tensione non equivale a sconfitta.

## Riuso Feudo II
Fonte verificata halmob01/sito-anno-mille commit 5d11f18f7da6e50ae033226e54fd14ad3243d156. Consultati docs/ECONOMIA.md, AGENTS.md, economia.js (estratto), core/workforce.js, projects.js, market.js, relations.js, event-deck.js, campaign.js (estratti), session.js, locale.js. Prima di importare leggere integralmente API, dipendenze, test, inventario e matrice di riuso. Importare workforce, projects, market, relations, event-deck e test pertinenti; adattare wrapper UMD a ESM con test di equivalenza, mantenere provenienza. projects oggi gestisce un cantiere e non riconversioni: estendere genericamente solo se necessario. market oggi usa quantità intere e prezzi limitati; inflazione e debito nel dominio. economia.js medievale non copiare integralmente: recuperare principi contabili e funzioni realmente generiche dopo audit. campaign/session sono candidati alternativi, non un secondo orologio o salvataggio: LAIKA resta orchestratore unico salvo incompatibilità dimostrata; adapter puro fra turn_game e dominio economico, senza duplicare stato o risoluzione. Verificare anteprima non mutante, seed/replay, save, conservazione risorse, vincoli e assenza di doppio consumo.

## Economia
Stato canonico: scorte alimentari, materie prime, beni civili e rifornimenti; tesoreria, debito e prezzi; forza lavoro finita allocata, capacità produttive e logistiche, edifici e loro funzione, progetti e manutenzione; consenso, tensione sociale, organizzazione collettiva, relazioni per gruppo. Indicatori visibili sintetici e dettagli su richiesta; niente decine di contatori. Flussi per turno: lavoro e capacità -> produzione -> trasporto -> distribuzione/consumo -> bilancio -> effetti sociali e crisi. Ledger per risorsa apertura + entrate - uscite = chiusura, deficit esplicito; investimenti e debito separati dalle scorte. Coefficienti ipotetici, non dati storici. Tensione dipende da salari reali, scarsità, orari, requisizioni e aspettative; organizzazione dipende anche da concentrazione e reti, non solo disagio. Scelte di negoziazione e redistribuzione con effetti reali; nessun premio per repressione. Domanda militare esterna non punteggio di vittoria. Crisi recuperabili, eventuale collasso progressivo e spiegato.

## Multilingua nativo
Italiano e arabo (scelta iniziale coerente con Feudo II, estensibile). Chiavi stabili in JSON per tutti i testi UI, eventi, azioni, feedback, tutorial, esiti, accessibilità e verifiche; parametri strutturati, Intl per numeri/date, nessuna frase italiana nel core. Dizionari it/ar separati; fallback italiano solo in sviluppo con segnalazione, parità obbligatoria in CI. Adattare locale.js per registro lingue, chiave storage propria, cambio in qualsiasi fase senza reset o variazione seed/stato; lang/dir, CSS logical properties, RTL arabo, SVG/mappa non specchiati automaticamente, etichette leggibili, font con copertura araba. Test parità chiavi e placeholder, assenza stringhe hardcoded nel nuovo dominio, cambio lingua a metà turno e dopo reload, mobile RTL/LTR; revisione umana arabo prima di dichiarare traduzione approvata. Non tradurre ID, salvataggi o valori.

## PR1 esistente (#1) — partita verticale completa
A. Audit import e test LAIKA, dipendenze/fixture, licenze; import moduli Feudo II e test con provenienza.
B. Contratto i18n e adapter economico, ledger, preview, salvataggio; test unitari e integrazione.
C. Pack unico con tutti i 20 turni, sei livelli, eventi, azioni, scuola e riconversioni, tensione, pace; catalogo e scene LAIKA riusati; IT/AR fin dalla prima schermata. Tutorial e UI mobile con dettagli progressivi.
D. Partita completa da browser, test entrambe lingue, simulazioni preliminari, documentazione. Gate: nessun blocco, stato coerente, nessuna doppia simulazione, tutti i livelli raggiungibili, scelta scuola realmente funzionante. PR1 non chiusa con sola infrastruttura.

## PR2 — bilanciamento e candidato classe
E. Simulare almeno 200 seed per strategia (casuale, civile, industriale, equilibrata, miope), misurare esiti, recupero, varietà azioni e crisi; tuning con regressioni.
F. Playtest umani almeno tre, smartphone, misurare durata effettiva 45–60 minuti, comprensione primo turno, punti morti, ripetizioni, qualità delle decisioni. Correggere ritmo senza padding. Allievo finto per percorso e screenshot, non misura divertimento.
G. Rifinire asset riusati, accessibilità RTL/LTR, debrief e verifica breve con skill, raccordo Biennio rosso, guida docente, test Chromium/WebKit, CI, salvataggi e ripresa. Verifica storica e traduzioni. Nessuna pubblicazione senza consenso/licenze. Se manca playtest umano o revisione linguistica, dichiarare candidato, non prodotto approvato.

Nessuna nuova PR per ogni sottopasso: commit incrementali dentro le due PR. Registrare test realmente eseguiti e limiti. Nessun backend o dati studenti per default.

## Estensione richiesta — backend classe e verifica
Supabase connesso: un progetto attivo rilevato in eu-west-1; non modificare DB esistente prima di audit schema, autorizzazioni e isolamento. Feudo II contiene core/classroom.js, classe-studente.js, docente.js/html, packs/feudo/classroom-ui.js, verifica.js, classifica-quiz.js, supabase/campaign-classroom.sql, classroom-code-submission.sql, classroom-teacher-activation.sql e test DB/browser. Audit e riuso mirato, senza copiare credenziali o sovrascrivere tabelle Feudo. Un link/QR per sessione, docente autenticato, studenti con codice individuale pseudonimo preferito e sessione autenticata vincolata al partecipante; eventuali nominativi solo se autorizzati dalla scuola. Motore locale, sync checkpoint per livello e consegna finale idempotente; offline retry, no tracking dettagliato. Dashboard docente con avanzamento, risposte individuali, aggregati per concetto, risposte aperte e CSV. Quiz 10 chiuse + 2 aperte, 10–15 minuti oltre partita, IT/AR parità semantica, chiavi stabili, correzione chiuse server-side con chiavi non pubbliche, aperte docente con rubrica; punteggio gioco separato da apprendimento. Item legati a mobilitazione, riconversione scuola, interdipendenza, Stato, conflitto, dopoguerra; risposta aperta su scelta e conseguenze e trasferimento del concetto. Nessuna inferenza psicologica o voto automatico da condotta ludica. Tabelle logiche sessioni, partecipanti, checkpoint, tentativi e risposte, chiavi quiz private; RLS ownership e membership, test accessi incrociati e duplicati, nessuna service key nel client. Retention configurabile, cancellazione ed export docente, informativa e approvazione istituto prima di dati reali. PR1: contratto backend, adapter locale/mock e percorso quiz completo bilingue. PR2: audit riuso Feudo, migrazioni isolate, auth/RLS, dashboard, sync, test con dati fittizi, revisione didattica e privacy. Non creare progetto a pagamento né applicare migrazioni senza verifica del progetto target. Questa estensione sostituisce il precedente vincolo no backend; resta no tracking per default.

## Sequenza vincolante verifica
Prima completare e validare tutti i livelli e il gameplay. PR1: solo contratto e schermata segnaposto della verifica, nessuna banca domande. PR2: scrivere e validare gli item dopo il gate gameplay e playtest; questa sequenza prevale sulle precedenti indicazioni.


## Revisione del 9 dicembre 2026
Parametri in `games/guerra-totale/economy.js` (`params`), calendario in `campaign.js`. Tutti i coefficienti sono ipotesi di gioco.
- **Rifornimenti e spesa pubblica.** Ogni unità di capacità industriale rende 1.6 unità di rifornimenti o beni civili. Lo Stato paga ciò che consegna al fronte (0.3 per unità), più 4 di spesa fissa e un terzo dei lavoratori nei cantieri. Ciò che non riesce a pagare diventa debito, con interessi; il debito alza i prezzi e la tensione.
- **Mobilitazione e fronte.** Mobilitati 18, 23, 28, 32, 35 nei cinque anni di guerra, 8 nel 1919; richieste del fronte 15, 19, 24, 27, 29 con variazione del ±20% per seed.
- **Leve sul lavoro** (una sola per turno): priorità ai campi, ai trasporti, alla produzione o distribuzione equilibrata; ciascuna sposta lavoratori fra campi, fabbriche e trasporti. Il piano resta in vigore finché non cambia.
- **Consenso.** Perdite per carenze, razionamento, imposte e tensione alta; guadagni (sanità, negoziazione, aiuti salariali, turni calmi) con rendimenti decrescenti vicino a 100.
- **Allarme e collasso.** Un turno è di crisi se la tensione supera 85, il consenso è 10 o meno, oppure il cibo è esaurito con carenza di 15 o più. Tre turni consecutivi portano al collasso; un turno tranquillo riduce l'allarme di uno. L'interfaccia mostra l'allarme e la regola.
- **Finali.** Collasso, conflitto sociale (tensione 65 o organizzazione 70 o più), pace a debito (debito 70 o più), società provata, fronte interno resiliente (consenso 55 o più e tensione sotto 40). Descrivono la traiettoria, non un voto.
- **Interfaccia.** Sotto ogni ordine compare l'effetto stimato su cibo, rifornimenti, denaro, consenso e tensione rispetto al non darlo; scelti due ordini, gli indicatori in alto mostrano l'anteprima. La schermata finale ricostruisce la partita: 1914/1919, fatti, andamento anno per anno, nota sul carattere ipotetico del modello e una domanda per la discussione.

## Seconda revisione, giocabilità (9 dicembre 2026)
- **Obiettivi di capitolo** (`campaign.js`, `objectives`), verificati all'ultimo turno di ogni livello: 1914 consenso almeno 70; 1915 nessuna carenza di cibo nel capitolo; 1916 fronte rifornito per intero in almeno due turni su quattro; 1917 tensione sotto 50; 1918 tensione sotto 60 e consenso almeno 40; 1919 l'edificio torna scuola. Chi li raggiunge guadagna +3 di consenso; chi li manca prosegue senza penalità. Esito mostrato all'inizio del capitolo successivo e nel riepilogo finale.
- **Previsioni del turno**: richiesta del fronte, fabbisogno di cibo e raccolto atteso (scarso, medio, buono; mai il valore esatto). Nell'anteprima, tre barre mostrano quanto dei fabbisogni (cibo, fronte, beni civili) è coperto.
- **Costi che contano**: manutenzione a pagamento (6, richiede tesoreria), aiuti salariali (10) meno efficaci, negoziazione che toglie capacità industriale, entrate più basse e spese pubbliche più alte.
- **Scarsità crescente**: materie prime disponibili in calo dal 1914 al 1919 (9, 8, 7, 6, 5, 4 di base); logoramento (−1 consenso a turno dal 1916); la pressione persistente del fronte (tre turni di carenza) alza la tensione.
- **Investimenti**: ferrovia (+24 logistica), fabbrica (+10 capacità e +4 materie), ospedale (−1 tensione e +2 consenso a turno) ripagano nel medio periodo e costano debito (vedi PLAYTEST.md).
