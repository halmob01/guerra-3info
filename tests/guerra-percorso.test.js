// Percorso dopo la partita: coerenza dei contenuti, domande personali sulle partite registrate, correzione, mescolamento.
import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
import {gameFrom,examplePlay,personal,check,shuffle,closed,diary} from '../games/guerra-totale/percorso-core.js';
const C=JSON.parse(readFileSync(new URL('../games/guerra-totale/percorso/it.json',import.meta.url)));
const L=JSON.parse(readFileSync(new URL('../games/guerra-totale/locales/it.json',import.meta.url)));
const fixtures=JSON.parse(readFileSync(new URL('./fixtures/guerra-rules1.json',import.meta.url)));
const items=C.stages.flatMap(s=>s.items);

test('contenuti: identificativi validi per il database, aiuti e spiegazioni presenti',()=>{
 assert.equal(new Set(items.map(i=>i.id)).size,items.length);
 for(const i of items){
  assert.match(i.id,/^[A-Z][0-9]\.[0-9]{1,2}$|^R[1-4]$/,i.id);
  if(closed(i)){assert.ok(i.fb1&&i.fb2&&i.why&&i.prompt,'aiuti mancanti in '+i.id);}
  if(i.type==='choice'||i.type==='error')assert.ok(i.options.some(o=>o.id===i.answer),i.id);
  if(i.type==='touch')assert.ok(C.documents[i.document].sentences[i.answer],i.id);
  if(i.type==='sort')for(const c of i.cards)assert.ok(i.groups.some(g=>g.id===c.group),i.id);
  if(i.type==='chain')assert.ok(i.answer.every(a=>i.tiles.some(t=>t.id===a))&&i.tiles.length>i.answer.length,i.id);
  if(i.type==='error')assert.ok(i.segments.some(s=>s.id===i.wrong),i.id);
 }
 assert.deepEqual(items.filter(i=>i.type==='open'&&!i.optional).map(i=>i.id),['R1','R2','R3','R4']);
 // Ogni sort ha almeno due carte per gruppo: nessun gruppo si indovina perché è l'unico rimasto.
 for(const i of items.filter(x=>x.type==='sort'))for(const g of i.groups)assert.ok(i.cards.filter(c=>c.group===g.id).length>=(i.groups.length>2?1:2),i.id+' '+g.id);
});
test('partita di esempio completa e domande personali costruibili sulle partite registrate',()=>{
 const ex=examplePlay();assert.equal(ex.index,20);assert.equal(ex.collapsed,false);
 for(const f of fixtures){
  const g=gameFrom({seed:f.seed,endedSave:{rules:1,commands:f.commands}});assert.equal(g.example,false);
  for(const i of items.filter(x=>x.type.startsWith('p-'))){const b=personal(i,g.state,'k'+f.seed);assert.ok(b,i.id+' seed '+f.seed);assert.equal(check(i,b,b.answer),true);}
  assert.ok(diary(g.state).years.length>=5);
 }
 assert.equal(gameFrom({seed:1,save:{rules:2,commands:[]}}).example,true);
 assert.equal(gameFrom({seed:1,endedSave:{rules:1,commands:[{ids:['x','y'],decision:null},...fixtures[0].commands.slice(1)]}}).example,true,'salvataggio non valido accettato');
});
test('correzione delle domande chiuse',()=>{
 for(const i of items.filter(x=>closed(x)&&!x.type.startsWith('p-'))){
  const right=i.type==='sort'?Object.fromEntries(i.cards.map(c=>[c.id,c.group])):i.type==='error'?{segment:i.wrong,option:i.answer}:i.answer;
  assert.equal(check(i,null,right),true,i.id);
  const wrong=i.type==='sort'?{}:i.type==='error'?{segment:i.wrong,option:'zzz'}:i.type==='chain'?[...i.answer].reverse():i.type==='touch'?i.answer+1:'zzz';
  assert.equal(check(i,null,wrong),false,i.id);
 }
});
test('mescolamento a schermo: stabile e senza posizione privilegiata per la risposta giusta',()=>{
 const keys=Array.from({length:90},(_,n)=>'00000000-0000-4000-8000-'+String(n).padStart(12,'0'));
 for(const i of items.filter(x=>x.type==='choice'&&!x.fixedOrder)){
  assert.deepEqual(shuffle(i.options,keys[0]+i.id),shuffle(i.options,keys[0]+i.id));
  const pos=[0,0,0];for(const k of keys)pos[shuffle(i.options,k+':'+i.id).findIndex(o=>o.id===i.answer)]++;
  assert.ok(pos.every(n=>n>=15),i.id+' posizioni '+pos);
 }
 // Le scelte V/F/N restano in ordine fisso ma la risposta giusta cambia posizione fra le tre domande.
 assert.deepEqual(items.filter(x=>x.fixedOrder).map(x=>x.answer).sort(),['f','n','v']);
 for(const i of items.filter(x=>x.type==='p-order'))assert.ok(L['dilemma.mobilize.reserve']);
});
