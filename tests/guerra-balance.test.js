// Regressioni strutturali di bilanciamento sul motore reale. Soglie tarate sulla misura del 9 dicembre 2026
// (vedi docs/PLAYTEST.md). I bot non misurano il divertimento: verificano che la struttura non degeneri.
import test from 'node:test';import assert from 'node:assert/strict';
import {simulate,strategies} from '../scripts/simulate-guerra.js';
const N=40;
const runs=Object.fromEntries(strategies.map(k=>[k,Array.from({length:N},(_,i)=>simulate(i+1,k))]));
const share=(k,f)=>runs[k].filter(f).length/N;
const mean=(k,f)=>runs[k].reduce((a,r)=>a+f(r),0)/N;

test('every strategy finishes or collapses without deadlock',()=>{
 for(const k of strategies)for(const r of runs[k]){assert.ok(r.turns>=3&&r.turns<=20);assert.ok(r.collapsed?r.turns<=20:r.turns===20);}
});
test('informed play is sustainable in most games and never collapses',()=>{
 assert.ok(share('balanced',r=>r.ending==='resilient')>=.8);assert.equal(share('balanced',r=>r.collapsed),0);
});
test('random play is clearly worse and sometimes collapses',()=>{
 assert.ok(share('random',r=>r.collapsed)>0);
 assert.ok(mean('random',r=>r.gapFood+r.gapFront)>mean('balanced',r=>r.gapFood+r.gapFront)*1.5);
 assert.ok(share('random',r=>r.ending==='resilient')<.3);
});
test('inactive play is worse than informed play on consent and tension',()=>{
 assert.ok(mean('idle',r=>r.consent)<mean('balanced',r=>r.consent));
 assert.ok(mean('idle',r=>r.tension)>mean('balanced',r=>r.tension));
});
test('strategies lead to different qualitative endings and none dominates every dimension',()=>{
 const endings=new Set(strategies.flatMap(k=>runs[k].map(r=>r.ending)));assert.ok(endings.size>=3);
 const dominant=(a,b)=>mean(a,r=>r.gapFood)<=mean(b,r=>r.gapFood)&&mean(a,r=>r.gapFront)<=mean(b,r=>r.gapFront)&&mean(a,r=>r.tension)<=mean(b,r=>r.tension)&&mean(a,r=>r.debt)<=mean(b,r=>r.debt)&&mean(a,r=>r.consent)>=mean(b,r=>r.consent);
 for(const a of ['civil','industry','balanced'])for(const b of ['civil','industry','balanced'])if(a!==b)assert.equal(dominant(a,b),false,a+' domina '+b);
 assert.ok(mean('industry',r=>r.gapFront)<mean('civil',r=>r.gapFront));
 assert.ok(mean('civil',r=>r.gapFood)<mean('industry',r=>r.gapFood));
});
