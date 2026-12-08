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
