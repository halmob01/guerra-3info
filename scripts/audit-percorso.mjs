// Estrae le domande a scelta del percorso nel formato di audit della skill verifiche-didattiche (non è il formato di produzione).
// Uso: node scripts/audit-percorso.mjs > docs/percorso-audit.json && python3 .agents/skills/verifiche-didattiche/scripts/audit_questions.py docs/percorso-audit.json
import {readFileSync} from 'node:fs';
const C=JSON.parse(readFileSync(new URL('../games/guerra-totale/percorso/it.json',import.meta.url)));
const questions=C.stages.flatMap(s=>s.items.filter(i=>(i.type==='choice'||i.type==='error')&&!i.fixedOrder).map(i=>({
 id:i.id,type:'choice',prompt:i.prompt,objective:i.code,source:i.document??'percorso',options:i.options,answer:i.answer,rationale:i.why})));
console.log(JSON.stringify({title:'Percorso dopo la partita — domande a scelta (formato di audit)',questions},null,1));
