# Misure di bilanciamento e stato della prova

Stato: **pronto per playtest, non approvato.** Nessuna prova umana è stata effettuata. I bot misurano la struttura del modello, non il divertimento né la comprensione.

## Come è stato misurato
- Base: commit 33c704a più le modifiche di giocabilità del 9 dicembre 2026 non ancora committate al momento della misura. Registrare lo SHA definitivo al commit.
- `node scripts/simulate-guerra.js 200`: 200 seed per strategia, 6 strategie a un turno di orizzonte, sul motore reale (`games/guerra-totale/campaign.js`), nessun modello parallelo.
- `node scripts/planner-guerra.js 20 3`: bot con orizzonte di tre turni (valuta ogni coppia di ordini simulando i turni successivi), 20 seed.
- `node scripts/investimenti-guerra.js`: la strategia equilibrata a un turno con un investimento forzato (40 seed).
- Strategie a un turno: `civil` (consenso e carenze civili), `industry` (rifornimenti al fronte), `balanced` (punteggio composito con debito), `opportunist` (tesoreria e consenso immediato), `random` (legale casuale riproducibile), `idle` (prima combinazione legale ogni turno).
- Regressioni: `tests/guerra-balance.test.js` (40 seed), `guerra-economy`, `guerra-campaign`.

## Che cosa è stato cambiato per la giocabilità e perché
Problemi trovati con un audit sul motore (30 seed, scelta migliore a un turno):
- la tesoreria stava sempre intorno a 80-90: prestito, imposte, salari e manutenzione erano gratuiti di fatto;
- le materie prime si accumulavano senza limitare mai la produzione;
- la tensione scendeva a 0 con i soli aiuti salariali e la negoziazione;
- `maintenance` era una scelta di riempimento sempre conveniente (scelta nella coppia migliore in oltre la metà dei turni);
- circa 11 coppie di ordini su ~100 stavano entro 3 punti dalla migliore: molte scelte equivalenti;
- ferrovia, fabbrica e ospedale non venivano mai scelti.

Interventi (parametri in `economy.js`, `params`): entrate più basse e spese pubbliche più alte (la tesoreria ora si consuma e il debito conta); materie prime in calo dal 1914 al 1919 (blocco e usura) con la fabbrica che ne porta di nuove; logoramento (dal 1916 il consenso cala ogni turno); pressione persistente del fronte che alza la tensione; manutenzione a pagamento (6); aiuti salariali più costosi (10) e meno efficaci, negoziazione che costa capacità industriale; ospedale che riduce la tensione; ferrovia con più logistica.

Per rendere il gioco leggibile: il giocatore ora vede la richiesta del fronte, il fabbisogno di cibo e un'indicazione qualitativa del raccolto (scarso/medio/buono) prima di decidere, e nell'anteprima vede quanto dei tre fabbisogni è coperto. Sono stati aggiunti obiettivi misurabili per ogni capitolo, verificati all'ultimo turno, con +3 di consenso se raggiunti.

## Risultati (200 seed per strategia a un turno)
| Strategia | Crolli | Turni medi | Consenso | Tensione | Debito | Carenza cibo (somma unità) | Carenza fronte (somma) | SD consenso / tensione | Stati finali distinti | Finali |
|---|---|---|---|---|---|---|---|---|---|---|
| civil | 0% | 20 | 73.3 | 1.1 | 221 | 4.7 | 150.2 | 4.81 / 2.44 | 198 | debito 200 |
| industry | 90% | 18.97 | 47.2 | 97 | 281.3 | 73.7 | 44.6 | 6.68 / 6.32 | 197 | crollo 180, conflitto 20 |
| balanced | 5% | 19.97 | 51.5 | 64.3 | 60.6 | 13.7 | 85.9 | 10.07 / 17.81 | 200 | crollo 10, conflitto 94, debito 30, resiliente 9, provata 57 |
| opportunist | 0% | 20 | 40.6 | 47.3 | 100 | 16.8 | 218.7 | 7.91 / 10.49 | 192 | crollo 1, conflitto 17, debito 182 |
| random | 27% | 19.45 | 44.2 | 68.6 | 100.6 | 72.3 | 142.6 | 11.75 / 21.27 | 200 | crollo 54, conflitto 69, debito 61, resiliente 3, provata 13 |
| idle | 0% | 20 | 40.8 | 78.7 | 165 | 0 | 188.6 | 2.66 / 4.27 | 199 | conflitto 200 |

Bot con orizzonte di tre turni (20 seed): resiliente 18, pace a debito 2; consenso medio 69.6, tensione 12.0, debito 39.8; nessun crollo. Ordini più usati: aiuti salariali (134), priorità ai campi (115), razionamento (93), manutenzione (77), produzione bellica (77).

Investimenti (strategia equilibrata a un turno, 40 seed, un investimento forzato):
| Piano | Consenso | Tensione | Debito | Crolli |
|---|---|---|---|---|
| nessuno | 51.6 | 64.0 | 61.6 | 3 |
| ferrovia al turno 4 | 58.5 | 59.6 | 98.7 | 1 |
| fabbrica al turno 7 | 69.2 | 43.4 | 122.6 | 0 |
| ospedale al turno 4 | 52.1 | 61.0 | 87.4 | 3 |
| ferrovia + fabbrica + ospedale | 77.1 | 29.4 | 162.5 | 0 |

## Che cosa si può dire
Fatti misurati:
- Gli investimenti ripagano nel medio periodo ma costano debito: il piano completo porta consenso da 51.6 a 77.1 e tensione da 64.0 a 29.4, con debito da 61.6 a 162.5. Il bot a un turno non investe mai da solo (e quello a tre turni solo in 5 partite su 20): chi pianifica ha una via in più, con un prezzo.
- C'è un divario di competenza: la pianificazione a tre turni dà finali sostenibili nel 90% dei casi, i bot a un turno quasi mai. È voluto (la scelta pesa più del caso), ma è il rischio principale per chi gioca la prima volta.
- Le traiettorie sono diverse: privilegiare l'industria (`industry`) rifornisce il fronte ma esaurisce il cibo e crolla nel 90% dei casi; privilegiare i civili (`civil`) tiene bassa la tensione ma indebita lo Stato e lascia il fronte scoperto.
- Il seed conta (192-200 stati finali distinti su 200) ma meno delle scelte: la distanza fra strategie nel consenso medio (da 40.6 a 73.3) è molto maggiore della deviazione standard interna (2.7-11.8).
- Il collasso richiede tre turni consecutivi di crisi; è raro per il bot equilibrato (5%) e frequente per `industry` (90%) e `random` (27%).

Limiti e problemi aperti:
- Troppo punitivo per i principianti? Il bot equilibrato ottiene un finale sostenibile (resiliente o provata) solo nel 33% dei casi e `random` crolla nel 27%. Una persona attenta sta probabilmente fra il bot a un turno e quello a tre turni, ma non è misurato. Se i primi test umani mostrano troppi crolli, ammorbidire le soglie dell'allarme o la pressione del fronte, non aggiungere meccaniche.
- Gli aiuti salariali sono l'ordine più usato dai bot (134 scelte su 400 ordini del bot a tre turni): rischio di ordine "sempre giusto". Da osservare nel playtest.
- Il finale "debito" è molto frequente nei bot ingenui (civil 100%, opportunist 91%): il bilancio dello Stato pesa molto per chi non lo controlla.
- Gli obiettivi di capitolo non sono tutti ugualmente difficili: il primo e il secondo sono quasi sempre raggiunti (rampa d'ingresso), "esaurimento" lo è raramente dal bot equilibrato, "pace" richiede di scegliere esplicitamente di riaprire la scuola (i bot non lo fanno). Distribuzione per bot nei test, non per persone.
- Nessun controllo di durata: la stima 45-60 minuti non è verificata.
- Le soglie del collasso, dei finali e degli obiettivi sono ipotesi di gioco, non dati storici.

## Prova umana (da fare)
Non effettuata. Prima di dichiarare G4 approvato: almeno tre partite di persone non coinvolte nello sviluppo, una da smartphone, con registrazione di comprensione iniziale, tempo, punti morti, scelte spontanee, volontà di rigiocare; prova docente. Domande specifiche da verificare: si capisce perché il fronte non viene rifornito? Il pannello "Questo turno" aiuta a scegliere? Gli obiettivi di capitolo motivano o frustrano? Quante persone crollano al primo tentativo? Il browser è stato provato solo con test automatici (vedi docs/COLLAUDO.md).

## Regole 2: imprevisti e abitudine (13 dicembre 2026)
Misure sul motore reale dopo la modifica (vedi GAMEPLAY.md, "Regole 2"); prima e dopo con gli stessi script e seed. Nessuna prova umana.

`node scripts/simulate-guerra.js 200` (200 seed per strategia; prima → dopo):
| Strategia | Crolli | Consenso | Tensione | Debito | Finali dopo |
|---|---|---|---|---|---|
| civil | 0% → 0% | 73.3 → 78.0 | 1.1 → 1.3 | 221 → 227.5 | debito 200 |
| industry | 90% → 93% | 47.2 → 48.3 | 97 → 97.9 | 281.3 → 286.7 | crollo 186, conflitto 14 |
| balanced | 5% → 6.5% | 51.5 → 55.5 | 64.3 → 63 | 60.6 → 67.3 | crollo 13, conflitto 80, debito 44, provata 56, resiliente 7 |
| opportunist | 0.5% → 8% | 40.6 → 38.1 | 47.3 → 72 | 100 → 107.8 | crollo 16, conflitto 128, debito 56 |
| random | 27% → 16.5% | 44.2 → 48.3 | 68.6 → 64.1 | 100.6 → 119.9 | crollo 33, conflitto 66, debito 95, provata 5, resiliente 1 |
| idle | 0% → 0% | 40.8 → 46.8 | 78.7 → 70.5 | 165 → 201 | conflitto 162, debito 38 |

`node scripts/planner-guerra.js 20 3`: resiliente 19, debito 1 (prima 18 e 2); consenso 73.0, tensione 18.6, debito 38.1. Aiuti salariali scelti 90 volte su 400 ordini (prima 134): l'ordine "sempre giusto" pesa meno. Ordini più usati: priorità ai campi 133, produzione bellica 96, aiuti salariali 90, razionamento 88, manutenzione 84.

Lettura: i finali sostenibili della strategia equilibrata restano simili (31.5% contro 33%); la strategia che ripete sempre gli stessi ordini (`opportunist`) peggiora, come voluto; il gioco casuale crolla meno spesso. Una prima taratura degli imprevisti aumentava troppo debito e crolli (equilibrata 13.5% di crolli): opzioni riequilibrate e due imprevisti favorevoli aggiunti prima di questa misura. La sensazione di monotonia e la leggibilità degli imprevisti vanno verificate con persone.
