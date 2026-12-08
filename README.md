# Guerra totale — 3INFO

Importazione tecnica iniziale del kit LAIKA; non è ancora il gioco sulla guerra totale.

- Piano: [docs/PIANO.md](docs/PIANO.md)
- Provenienza: [docs/RIUSO.md](docs/RIUSO.md)
- Avvio: Node 22+, Python 3; `npm run serve`, aprire http://localhost:4173/.
- Test: `npm test`; `npm install && npx playwright install chromium webkit`, poi `npm run test:browser` (anche KIT_BROWSER=webkit).
- Demo registrate temporaneamente per i test; sostituire la configurazione di produzione con il nuovo pack. Le scene in references/laika/ sono riferimenti da adattare, non parte del runtime.
- Non pubblicare prima di verificare le autorizzazioni per gli asset. Nessun test eseguito ancora sulla destinazione.
