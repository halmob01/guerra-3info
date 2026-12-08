# Direzione artistica — Guerra totale

## Obiettivo
Un teatro di carta interattivo, non una dashboard scolastica. Motore e cinque indicatori invariati. Mobile-first, italiano/arabo, accessibilità e asset modulari.

## Moodboard ragionato
- [LAIKA](https://github.com/halmob01/laika): riferimento interno prioritario per composizione SVG, figure, scene e regia. Audit delle scene migliori prima di modificare il player.
- [11-11 Memories Retold](https://aardman.com/film-tv-games/11-11-memories-retold/): atmosfera pittorica e dimensione umana; non replicare il rendering 3D.
- [Manifesti 1914–1920, Library of Congress](https://www.loc.gov/pictures/collection/wwipos/): gerarchie tipografiche, campiture, silhouette, economia visiva.
- [Manifesti italiani, Europeana](https://pro.europeana.eu/data/italian-posters-from-the-first-world-war-period): prestiti, assistenza, mobilitazione civile.
- [Cartoline Europeana](https://www.europeana.eu/it/galleries/9048-propaganda-postcards-from-world-war-i): composizione e vita quotidiana.
- [Valiant Hearts](https://www.ubisoft.com/en-us/game/valiant-hearts): riferimento da verificare per leggibilità del racconto illustrato.

Non copiare asset commerciali; verificare licenze dei singoli materiali storici e degli studi Bottega. Riferimenti estetici non equivalgono a licenza.

## Sistema visivo proposto
Carta #E8DFC8, inchiostro #252724, rosso ossido #9C382D, blu ardesia #405B65, ocra #B68A48. Contrasto verificato, colore mai unico segnale. Titoli condensati, testo leggibile, fallback arabo con metriche adeguate. Texture leggera, niente seppia uniforme o decorazioni amministrative.

## Wireframe mobile
Testata anno/turno; fascia compatta con cibo, rifornimenti, denaro, consenso, tensione. Grande scena panoramica unica con campagna, fabbrica, stazione, scuola, amministrazione e fronte come hotspot. Didascalia contestuale. Pannello inferiore con dilemma o ordini e conferma; due ordini selezionati sempre visibili. Resoconto breve con delta e causa. Nessun overflow orizzontale. Desktop scena ampia e pannello laterale. RTL senza specchiare la geografia.

## Scene
1914 mobilitazione; 1915 scuola/ospedale; 1916 fabbrica e ferrovia; 1917 code e conflitto; 1918 esaurimento; 1919 riconversione. Stati derivati dal modello, non da animazioni arbitrarie. Riutilizzare Bottega, composizione a strati, personaggi, movimenti, oggetti. Animazioni brevi e interrompibili, reduced motion.

## Sequenza PR
1. Audit visivo LAIKA e raccolta moodboard con riferimenti e licenze.
2. Tre concept di un turno (teatro di carta, manifesto, diorama); scegliere prima di consolidare il frontend.
3. Design tokens, wireframe 390x844 e desktop, prototipo interattivo con dati reali.
4. Applicazione a tutti i turni, tutorial, salvataggio, RTL, feedback; separare scene e UI dal dominio.
5. Screenshot comparativi, Playwright Chromium/WebKit, 20 turni, IT/AR, errori console, focus e contrasto. Playtest umano prima di dichiarare validata la giocabilità.

Supabase e verifica restano successivi alla validazione del gioco. Non pubblicare asset con licenza incerta.
