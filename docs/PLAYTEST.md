# Misure di bilanciamento e stato della prova

Stato: **pronto per playtest, non approvato.** Nessuna prova umana è stata effettuata. I bot misurano la struttura del modello, non il divertimento né la comprensione.

## Come è stato misurato
- Comando: `node scripts/simulate-guerra.js 200` (200 seed per strategia, 6 strategie, sul motore reale `games/guerra-totale/campaign.js`; nessun modello parallelo).
- Data: 9 dicembre 2026. Base: commit c1b8b82 più modifiche non ancora committate al momento della misura (modello economico, campagna, scene, interfaccia). Registrare lo SHA definitivo al commit.
- Strategie: `civil` (consenso e carenze civili), `industry` (rifornimenti al fronte), `balanced` (punteggio composito con debito), `opportunist` (tesoreria e consenso immediato), `random` (legale casuale riproducibile), `idle` (prima combinazione legale ogni turno). Ogni bot sceglie a un solo turno di orizzonte; nessuno pianifica investimenti.
- Regressioni automatiche: `tests/guerra-balance.test.js` (40 seed per strategia), `tests/guerra-economy.test.js`, `tests/guerra-campaign.test.js`.

## Risultati (200 seed per strategia)
| Strategia | Crolli | Turni medi | Consenso | Tensione | Debito | Carenza cibo (somma unità) | Carenza fronte (somma) | SD consenso / tensione | Stati finali distinti | Finali |
|---|---|---|---|---|---|---|---|---|---|---|
| civil | 0% | 20 | 78.8 | 0.3 | 107.2 | 3.3 | 125 | 4.59 / 1.03 | 194 | debito 195, resiliente 5 |
| industry | 8% | 19.8 | 64.3 | 65.2 | 198.7 | 96.6 | 0.8 | 4.78 / 15.18 | 200 | crollo 15, conflitto 108, debito 77 |
| balanced | 0% | 20 | 64.6 | 19.8 | 2.4 | 10.3 | 64.8 | 7.54 / 12.64 | 199 | resiliente 176, provata 24 |
| opportunist | 1% | 19.97 | 52.1 | 10.5 | 100 | 20.3 | 190.4 | 4.45 / 9.05 | 193 | crollo 2, debito 198 |
| random | 10% | 19.61 | 49.8 | 43.2 | 74.7 | 70.5 | 129 | 9.87 / 23.86 | 199 | crollo 21, conflitto 36, debito 88, resiliente 10, provata 45 |
| idle | 0% | 20 | 55.6 | 47 | 100 | 0 | 183.9 | 1.34 / 0 | 167 | debito 200 |

Le colonne "carenza" sommano le unità mancanti sui turni giocati (cibo: unità; fronte: unità di rifornimenti). "Debito" è il valore finale medio; 100 è il limite oltre il quale il prestito non è più disponibile, ma lo Stato può accumulare altro debito pagando in ritardo.

## Che cosa si può dire
Fatti misurati dal simulatore:
- Le traiettorie sono diverse: privilegiare l'industria (`industry`) rifornisce il fronte (carenza 0.8) ma esaurisce il cibo (96.6) e porta a conflitto o debito; privilegiare i civili (`civil`) tiene alta la pace sociale (tensione 0.3) ma lascia il fronte scoperto e indebita lo Stato. Nessuna delle tre strategie principali domina le altre su tutte le dimensioni (verificato in `guerra-balance.test.js`).
- Giocare in modo informato (`balanced`) non fa mai crollare le istituzioni ed è resiliente nell'88% delle partite; `random` è nettamente peggiore (consenso 49.8 contro 64.6, crollo nel 10%, resiliente nel 5%).
- Il seed conta: gli stati finali sono quasi tutti distinti (193-200 su 200 per cinque strategie su sei). Le scelte contano di più: la distanza fra strategie nel consenso medio (78.8 contro 49.8) supera la deviazione standard dentro una stessa strategia (4.5-9.9).
- Il collasso richiede tre turni consecutivi di crisi (tensione sopra 85, consenso a 10 o meno, oppure cibo esaurito con carenza di 15 o più): è raro per le strategie sensate (0-1% per quattro su sei) e possibile per `industry` (8%) e `random` (10%).

Limiti e problemi aperti:
- `balanced` è resiliente nell'88% dei casi: potrebbe essere troppo facile per chi gioca con attenzione. Solo persone possono dirlo.
- Quattro strategie su sei finiscono "debito": la voce del bilancio dello Stato (spesa per i rifornimenti al fronte) pesa molto per chi non la controlla. Il finale "debito" è quindi il più frequente nei bot ingenui; non è detto che lo sia per persone.
- I bot non costruiscono quasi mai opere (ferrovia, fabbrica, ospedale): il valore degli investimenti a lungo termine non è misurato.
- Nessun controllo di durata: la stima 45-60 minuti non è verificata.
- Le soglie del collasso e dei finali sono ipotesi di gioco, non dati storici.

## Prova umana (da fare)
Non effettuata. Prima di dichiarare G4 approvato: almeno tre partite di persone non coinvolte nello sviluppo, una da smartphone, con registrazione di comprensione iniziale, tempo, punti morti, scelte spontanee, volontà di rigiocare; prova docente. Il browser è stato provato solo con test automatici (vedi docs/COLLAUDO.md).
