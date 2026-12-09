# Inventario operativo del riuso — prototipo in due PR

Verifica 8 dicembre 2026. Fonte principale: halmob01/laika, main al commit 413de4bb0008593e6d96ec00aeca2120a5863b9a (ref verificato). Albero completo: 709 voci; src/ 21 file, 196460 byte; bottega/ 30 file, 1384073 byte; catalogo 141 simboli (104 pronti, 37 bozze). Nessuna copia di codice ancora effettuata.

## Importare per intero, senza riscrivere
- src/ (core, runner, storage, assessment, interactions, shell, visual, validation); play.html.
- bottega/ (catalogo, temi, generati/studi.json, scena, movimenti, formazioni, figura, strumenti, esempi, galleria e contratto). Conservare il kit anche se il primo gioco usa pochi simboli. Compilare solo quelli usati nel manifest servito.
- Prototipi sorgente effettivamente richiesti da bottega/strumenti/importa-studi.js (prototypes/laika-studi-originali/ e prototypes/kit-*/ pertinenti): servono per rigenerare il catalogo e i test di equivalenza, non caricarli nel player. Verificare autorizzazioni e dipendenze prima dell'import; catalogo dichiara licenza di ridistribuzione ancora da confermare.
- scripts/create-game.js, packs.js, validate-games.js, build-home.js, allievo-finto.cjs; adattare build-laika.js (accetta root, ma default e schema specifici da verificare) e script di browser necessari. Conservare package.json come base, togliere comandi specifici LAIKA dal nuovo package. Config.json con un solo gioco. Test/CI generici con dipendenze chiuse; test specifici del corso non sono automaticamente trasferibili.
- docs/CREARE-UN-GIOCO.md, MOTION.md, RIG-AUTHORING.md, SVG-AUTHORING.md; .agents/skills/verifiche-didattiche/ completa (già presente in LAIKA, non occorre import duplicato).
- site/laika/theme.css come base adattata; font PT Serif/PT Mono con relative licenze OFL, se necessari. Escludere Propaganda finché non autorizzato; fallback di sistema nel prototipo.
- Test generici: tests/turns.test.js, chain.test.js, queue.test.js, kit.test.js, units.test.js, visual.test.js, rig.test.js, choreography.test.js, browser-contract.cjs, browser-motion.cjs, browser-rig.cjs, browser.cjs: verificare fixture e riferimenti prima di attivarli. games/biblioteca, quartiere, messaggio come fixture se i test le richiedono; non registrarle nel player pubblico. tests/bottega.test.js dipende anche dagli studi originali e da games/laika/: separare i controlli generici da quelli specifici del corso. Adattare scripts/allievo-finto.cjs e tests/laika-pane-guerra.test.js al nuovo gioco.

## Gioco preesistente da prendere come base
LAIKA games/laika/source/acts/atto-3.json, episodio pane-guerra, scheda docs/laika/giochi/pane-guerra.md: cinque stagioni, budget di punti azione, richiesta del fronte, catena, code, conseguenze. Copiare la struttura dichiarativa e il test di strategie, non i coefficienti, le vicende russe o i testi senza adattamento. turns.js supporta market con points/cost/repeat/when, rules, upkeep, events, crisi, catena e code. Spike per verificare due ordini, flussi interdipendenti, risorse, fine anticipata: eventuale lacuna è un'estensione generica con test, non un motore nuovo.
Primo Feudo (sito-feudo/index.html): un evento e due ordini, ordini contestuali, previsione costi, tutorial reale, mappa dominante, feedback. Prendere pattern e frammenti compatibili, non il monolite. Autocorso docs/INVENTARIO-RIUSO.md e AGENTS.md: provenienza, motori puri, confini, niente duplicazioni o segreti.

## Asset verificati nel catalogo e nelle scene
- Industria: ambiente-fabbrica, luogo-fabbrica, infra-ciminiera, atmo-fumo; scena citta-fabbrica.json.
- Campagna: ambiente-rurale, luogo-pianura, campagna-sacchi, campagna-granaio, campagna-carro; archetipo russo, verificare epoca e luogo.
- Trasporti: ambiente-stazione, infra-binari, mezzo-treno, campagna-sacchi; pane-guerra-treni.json e otto-giorni-treno.json.
- Famiglie e razioni: ambiente-strada, ambiente-panetteria, ambiente-isba-interno (russo), formazione coda, figure cappotto/scialle/donna/bambino; pane-guerra-pane.json. Evitare scritte cirilliche e insegne nazionali se il paese resta immaginario.
- Stato e informazione: ambiente-ufficio, ambiente-sala (archetipo Tauride), oggetto-giornale, oggetto-volantini, oggetto-cartello-vuoto; oggetto-manifesto-prestito in bozza.
- Fronte come sfondo non tattico: ambiente-trincea, ambiente-parapetto, infra-filo-spinato; pane-guerra-trincea.json. Figure con abiti compatibili, nessuna arma necessaria. Non usare iconografia anacronistica.
- Animazioni esistenti: walk, work, queue, transfer, reveal, replace, transform, gather, disperse; formazioni fila, coda, gruppo, statica. Comporre un tabellone nuovo via scheda JSON, senza disegnare SVG a mano. Riutilizzare le scene come ingredienti (non introdurre nomi/episodi LAIKA nel gioco).
- Le scene e simboli sono archetipi orientali/russi, non documenti iconografici universali. Licenza di redistribuzione ancora non confermata nel catalogo; verifica prima di rendere pubblici gli asset. Per prototipo privato import autorizzato dal proprietario, rispettando materiali di terzi.

## Escludere
Corso LAIKA completo, game.json del corso come prodotto, docs/evidence/ (circa 60 MB), references/ e originali non richiesti, home e branding LAIKA, canone/piano del corso e script/tests esclusivamente specifici. Niente login, backend, libreria UI nuova, quiz aggiuntivi o asset nuovi nella PR1. Niente classifica per prestazioni militari.

## Due PR del prototipo
PR1 — Kit + partita verticale già completa. Import dal commit fissato, documentare licenza e modifiche, configurare pack unico, definire gameplay, bilanciare preliminarmente, creare un tabellone con simboli esistenti e tema minimale. Partita 1914–18 con eventi, due ordini, risorse interdipendenti, tutorial, esito e salvataggio. Test core e browser, simulazioni iniziali. G1–G3 in una PR; deve essere giocabile dall'inizio alla fine, non solo infrastruttura.
PR2 — Prototipo candidato alla prova in classe. Simulazioni 200+ seed per strategia, tuning e test regressione sul motore vero, allievo finto, mobile, feedback e scene riusate, debrief e verifica minima. Prova umana se possibile; se manca, dichiarare pronto per playtest e non approvato. G4 indispensabile prima di interventi grafici personalizzati. G5–G8 del piano restano criteri del rilascio, non nuove PR obbligatorie del prototipo. Nessun deploy o cambio visibilità senza consenso.


## Scene e font del gioco (9 dicembre 2026)
- `games/guerra-totale/scenes.js` genera schede scena (oggetti JSON secondo lo schema di `bottega/scena.js`) con solo simboli e figure già presenti nel catalogo: nessun SVG disegnato a mano (la vecchia scuola disegnata in `board.js` è stata eliminata). Il compilatore e il motore sono quelli della Bottega, senza modifiche.
- Simboli usati, tutti in stato "pronto": ambiente-rurale, campagna-granaio/sacchi/carro, ambiente-fabbrica, infra-ciminiera, atmo-fumo, luogo-fabbrica, ambiente-stazione, infra-binari, mezzo-treno, luogo-tenuta, ambiente-ufficio, oggetto-giornale/cassa/cartello-vuoto, ambiente-trincea, infra-filo-spinato, suolo. Figure: varianti nessuna, donna, cappello, scialle, zaino, borsa, cappotto, bambino, bastone; pose lavora, zappa, si_stringe, cammina_1, tiene_cartello, seduto, scrive, in_piedi.
- Esclusi: i simboli `palazzo-*` (edilizia brutalista, "non usare prima del 1945"; erano stati usati in una prima versione e sono stati tolti) e le bozze. `tests/guerra-scenes.test.js` verifica che nessuna scena usi simboli non pronti, fuori catalogo o posteriori al 1945.
- Limite noto: ambienti come granaio, tenuta e ciminiera sono archetipi dell'Europa orientale/russa, non documenti iconografici del paese immaginario; nessuna scritta cirillica è visibile nelle scene. La licenza di redistribuzione del catalogo resta da confermare prima della pubblicazione.
- Font autoospitati in `games/guerra-totale/fonts/` (Barlow Condensed, Literata, IBM Plex Sans Arabic; SIL OFL 1.1, sottoinsiemi latin e arabic da Google Fonts, 9 dicembre 2026), così non c'è alcuna richiesta a servizi esterni. Vedi `fonts/README.md`; i testi di licenza ufficiali vanno ancora aggiunti.
