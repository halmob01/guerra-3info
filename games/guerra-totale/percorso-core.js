// Percorso dopo la partita: logica pura (senza DOM). Ricostruisce la partita dello studente con il motore del gioco,
// costruisce le domande personali e corregge le domande chiuse. Contenuti in percorso/it.json, schema in docs/PERCORSO.md.
import {start,advance,preview,available,current,calendar,dilemmas,summary} from './campaign.js?v=rc7';

// Partita da usare: l'ultima finita, altrimenti quella in corso; con meno di 7 turni si usa la partita di esempio.
export const MIN_TURNS=7;
export function replay(seed,save){let s=start(seed,save.rules??1);for(const c of save.commands)s=advance(s,c.ids,c.decision);return s;}
export function gameFrom(data){
 for(const save of [data?.endedSave,data?.save]){
  if(!save||!Array.isArray(save.commands)||save.commands.length<MIN_TURNS)continue;
  try{return {state:replay(Number(data.seed),save),example:false};}catch{/* salvataggio non rigiocabile: si prova il successivo */}
 }
 return {state:examplePlay(),example:true};
}
// Partita di esempio deterministica: ordini prudenti, prima opzione dei dilemmi. Arriva al 1919 (verificato nei test).
const PLAN=[['farm-first','ration'],['balanced','civil'],['farm-first','wages'],['balanced','maintenance'],['balanced','tax'],['farm-first','loan']];
export function examplePlay(seed=7){
 let s=start(seed,2);
 while(current(s)){
  const t=current(s),ids=available(s).map(a=>a.id),dec=t.dilemma?t.dilemma.options[0].id:null;
  const pair=PLAN.find(p=>p.every(id=>ids.includes(id))&&!s.history.at(-1)?.ids.includes(p[1]))??PLAN.find(p=>p.every(id=>ids.includes(id)));
  s=advance(s,pair,dec);
 }
 return s;
}

// Diario: andamento per anno (valore alla fine dell'anno), scelte fatte nei dilemmi e negli imprevisti, fatti principali.
export function diary(state){
 const sum=summary(state),years=[];
 for(const h of state.history){
  const year=calendar[h.index].year;let y=years.find(x=>x.year===year);
  if(!y){y={year,tension:0,consent:0,food:0};years.push(y);}
  Object.assign(y,{tension:h.after.tension,consent:h.after.consent,food:h.after.food});
 }
 return {years,choices:choicesOf(state),facts:sum.facts,ending:sum.ending,turns:state.index,collapsed:state.collapsed};
}
export function choicesOf(state){
 return state.history.filter(h=>h.decision!==null).map(h=>({index:h.index,year:calendar[h.index].year,dilemma:h.event??dilemmas.find(d=>d.index===h.index)?.id,option:h.decision}));
}

// Mescolamento stabile: stesso studente e stessa domanda danno sempre lo stesso ordine (anche dopo un ridisegno).
export function hash(text){let x=2166136261;for(const c of text)x=Math.imul(x^c.codePointAt(0),16777619)>>>0;return x;}
export function shuffle(list,key){
 const out=[...list];let x=hash(key)||1;
 for(let i=out.length-1;i>0;i--){x=Math.imul(x^x>>>15,2246822519)>>>0;x=(x^x>>>13)>>>0;const j=x%(i+1);[out[i],out[j]]=[out[j],out[i]];}
 return out;
}

// Domande personali: opzioni e risposta calcolate dalla partita.
export function personal(item,state,key){
 if(item.type==='p-peak'){
  const {years}=diary(state),peak=years.reduce((a,b)=>b.tension>a.tension?b:a,years[0]);
  const others=shuffle(years.filter(y=>y.year!==peak.year),key+':years').slice(0,2);
  const options=shuffle([peak,...others],key).map(y=>({id:String(y.year),text:String(y.year)}));
  return {options,answer:String(peak.year)};
 }
 if(item.type==='p-front'){
  return {options:[{id:'v',text:'Vero'},{id:'f',text:'Falso'}],answer:diary(state).facts.frontShortTurns>0?'v':'f'};
 }
 if(item.type==='p-order'){
  const c=choicesOf(state);if(c.length<3)return null;
  const picked=[c[0],c[Math.floor(c.length/2)],c.at(-1)].filter((x,i,a)=>a.indexOf(x)===i);
  if(picked.length<3)return null;
  return {cards:shuffle(picked,key).map(x=>({id:String(x.index),dilemma:x.dilemma,option:x.option})),answer:picked.map(x=>String(x.index))};
 }
 if(item.type==='p-predict')return predict(state);
 return null;
}
// Primo turno del 1916: si confronta la scelta dello studente con un'alternativa, simulata dal motore.
export function predict(state){
 const index=calendar.findIndex(t=>t.year===1916);
 const h=state.history[index];if(!h)return null;
 let before=start(state.seed,state.rules??1);
 for(const x of state.history.slice(0,index))before=advance(before,x.ids,x.decision);
 const ids=available(before).map(a=>a.id);
 const alternatives=[['industry-first','military'],['farm-first','civil']].filter(p=>p.every(id=>ids.includes(id))&&!(p.every(id=>h.ids.includes(id))));
 for(const alt of alternatives){
  try{
   const mine=preview(before,h.ids,h.decision).result,other=preview(before,alt,h.decision).result;
   const d=other.state.stocks.food-mine.state.stocks.food;
   return {chosen:h.ids,alternative:alt,answer:d<0?'down':d>0?'up':'same',
    mine:{food:mine.state.stocks.food,farm:mine.allocation.farm,industry:mine.allocation.industry},
    other:{food:other.state.stocks.food,farm:other.allocation.farm,industry:other.allocation.industry}};
  }catch{/* combinazione non valida in quel turno: si prova l'altra */}
 }
 return null;
}

// Correzione delle domande chiuse (formative): true se giusta.
export function check(item,built,response){
 const answer=built?.answer??item.answer;
 if(response===null||response===undefined)return false;
 if(['choice','p-peak','p-front','p-predict'].includes(item.type))return response===answer;
 if(item.type==='touch')return response===item.answer;
 if(item.type==='p-order'||item.type==='chain')return Array.isArray(response)&&response.length===answer.length&&response.every((x,i)=>x===answer[i]);
 if(item.type==='sort')return item.cards.every(c=>response?.[c.id]===c.group);
 if(item.type==='error')return response?.segment===item.wrong&&response?.option===item.answer;
 return false;
}
export const closed=item=>!['diary','documents','open','synthesis'].includes(item.type);
