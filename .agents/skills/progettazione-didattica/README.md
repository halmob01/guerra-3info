# Progettazione didattica — Agent Skill

Skill portabile per progettare unità, lezioni e percorsi didattici in app, giochi e documenti, in qualunque materia. Comprende un
catalogo di esercizi con codici, la comprensione graduata sul modello del metodo natura, l'ascolto con voce sintetica saltabile, il
ripasso, il feedback e un controllo qualità che amplia la skill `verifiche-didattiche`.

## Contenuto
- `SKILL.md`: istruzioni e flusso di lavoro.
- `references/PRINCIPI.md`: che cosa funziona e con quale forza, metodo natura, piacere, specificità delle lingue.
- `references/PATTERN.md`: catalogo degli esercizi con codici (`IN`, `CO`, `FO`, `LE`, `AS`, `PR`, `RI`, `FM`, `FB`).
- `references/PROFILI.md`: lingua, disciplina, tecnico, digitale e IA.
- `references/SCHEDA.md`: schema della sessione e scheda dell'unità.
- `references/TRAPPOLE.md`: trappole da evitare mentre si scrive, comuni e proprie di ogni codice.
- `references/QA.md`: controllo qualità e prove dell'allievo finto.

## Origine
Scritta il 31 ottobre 2026 nella repository `corso-arabofoni` con il docente. Raccoglie regole già provate in `laboratorio-ele`
(quattro perché, allievo finto, aiuto che si riduce, previsioni), `laika` (esposizione obbligatoria, niente trascinamento,
repertorio di giochi), ISKRA (riordina o scrivi, voce Piper generata prima della pubblicazione) e `verifiche-didattiche`, più il
metodo natura di Ørberg e i risultati più solidi sull'apprendimento. Non contiene regole di un solo corso: le scelte del corso
arabofoni sono in `docs/curriculum/progettazione-didattica.md` di quella repository.

## Installazione
Copiare l'intera cartella in `.agents/skills/` o `.claude/skills/` di un'altra repository, oppure aggiungerla alle skill
dell'account. Da usare insieme a `verifiche-didattiche` quando è disponibile (per il suo script); le regole contro gli esercizi che si risolvono senza sapere sono comunque dentro questa skill, in `TRAPPOLE.md`.

**Stato**: da validare. Il docente non la installa nel suo account finché non è stata provata; per ora vale solo in questa repository.
