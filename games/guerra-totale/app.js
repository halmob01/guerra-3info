import {code as classCode,ticket,join,sync,restart} from './classroom.js?v=rc14';
import {catalogue} from './economy.js?v=r2';
import {board,plate,sceneState} from './board.js?v=rc12';
import {start,current,available,preview,previewOrder,advance,summary,calendar,outlook,repeated,rulesOf} from './campaign.js?v=rc7';
import {translator,applyLanguage} from '../../src/i18n/index.js';

const dictionaries=Object.fromEntries(await Promise.all(['it','ar'].map(async l=>[l,await (await fetch('./locales/'+l+'.json?v=rc17')).json()])));
const key='guerra-3info:replay:v3'+(classCode?':'+classCode:'');
const root=document.querySelector('#game');
const PROLOGUE=4;
const INDICATORS=['food','supplies','cash','consent','tension'];
// Ordini mostrati nella vista di un settore (possono comparire in più settori) e settore principale per il raggruppamento.
const sectorActions={farm:['farm-first','balanced','imports','ration'],industry:['industry-first','factory','military','civil','peace-production','wages','negotiate'],transport:['transport-first','rail','balanced','maintenance'],school:['school-hospital','keep-school','restore-school','build-hospital'],state:['loan','balanced','negotiate','wages','tax','ration'],army:['military','civil','peace-production','build-hospital']};
const primary={'farm-first':'farm',imports:'farm',ration:'farm','industry-first':'industry',factory:'industry',military:'industry',civil:'industry','peace-production':'industry','transport-first':'transport',balanced:'transport',rail:'transport',maintenance:'transport','school-hospital':'school','keep-school':'school','restore-school':'school','build-hospital':'school',loan:'state',tax:'state',negotiate:'state',wages:'state'};
const groupOrder=['farm','industry','transport','school','state'];

// base: revisione del server all'inizio della partita in corso (cresce a ogni Ricomincia in classe).
let base=0,owner=null,identity=null,lang='it',s=start(),selected=[],decision=null,last=null,warning=false,t,sector='all',screen='home',prologue=0,skipTutorial=false,editOrders=false,activeStep=null,nextScreen='game';
try{
 lang=localStorage.getItem(key+':lang')==='ar'?'ar':'it';
 skipTutorial=localStorage.getItem(key+':tutorial')==='skip';
 const raw=localStorage.getItem(key);
 if(raw){
  const data=JSON.parse(raw);
  if(data.version!==3||!Array.isArray(data.commands)||data.commands.length>20)throw Error('save');
  s=replay(data.seed,data.rules??1,data.commands); // salvataggi senza regole: partite iniziate con le regole 1
  base=Number.isSafeInteger(data.base)&&data.base>=0?data.base:0;
  owner=typeof data.owner==='string'?data.owner:null;
 }
}catch{warning=true;}

// Rigioca una partita salvata (seed, regole, ordini) con il motore: un comando non valido rende nullo il salvataggio.
function replay(seed,rules,commands){let r=start(seed,rules);for(const cmd of commands)r=advance(r,cmd.ids,cmd.decision);return r;}
const commandsOf=x=>x.history.map(h=>({ids:h.ids,decision:h.decision}));

function el(tag,txt,parent=root){const e=document.createElement(tag);if(txt!==null&&txt!==undefined)e.textContent=txt;parent.append(e);return e;}
function button(txt,fn,parent=root,disabled=false){const b=el('button',txt,parent);b.type='button';b.disabled=disabled;b.addEventListener('click',fn);return b;}
function save(){
 if(identity&&s.index>0)sync(identity,s.index,!current(s),base+s.index,{rules:rulesOf(s),commands:commandsOf(s)}).catch(()=>{warning=true;render();});
 storeLocal();
}
function storeLocal(){
 try{localStorage.setItem(key,JSON.stringify({version:3,rules:rulesOf(s),seed:s.seed,base,commands:commandsOf(s),...(identity?{owner:identity.player}:{})}));warning=false;}catch{warning=true;}
}
const number=n=>new Intl.NumberFormat(lang).format(n);
const yearText=y=>String(y); // gli anni non hanno separatore delle migliaia
// Segno e numero restano uniti anche in arabo (isolamento bidirezionale sinistra-destra).
const signed=n=>'\u2066'+(n>0?'+':n<0?'−':'')+number(Math.abs(n))+'\u2069';
// Per la tensione un aumento è un peggioramento.
const tone=(id,delta)=>delta===0?'neutral':((id==='tension')===(delta<0))?'good':'bad';
const value=(state,id)=>state.stocks[id]??state[id];

// Soglie di allerta mostrate con un segno testuale oltre al colore.
const danger=(id,n)=>({food:n<20,supplies:n<8,cash:n<10,consent:n<30,tension:n>=55}[id]);
// Cinque indicatori; con `before` mostra la variazione (anteprima o resoconto).
function metrics(state,parent,before=null,{preview:isPreview=false,needs={}}={}){
 const g=el('div',null,parent);g.className='metrics-grid'+(isPreview?' is-preview':'');g.setAttribute('role','group');g.setAttribute('aria-label',t(isPreview?'preview':'title'));
 for(const id of INDICATORS){
  const a=el('div',null,g),n=value(state,id);
  el('small',t(id),a);el('strong',number(n),a);
  if(!before&&danger(id,n)){a.classList.add('danger');el('span','!',a).className='danger-mark';a.title=t('danger.'+id);}
  if(before){const d=n-value(before,id);el('span',d?signed(d):'\u00a0',a).className='delta '+tone(id,d);}
  if(needs[id]!==undefined){const need=el('span',t('need.'+id,{n:number(needs[id])}),a);need.className='need'+(n<needs[id]?' short':'');}
 }
}

// Elenco delle cause di un turno, al massimo quattro, in ordine di importanza.
function feedback(result,parent,{stocks=result.state?.stocks,consentChange=result.consentChange}={}){
 const messages=[];
 for(const [id,n] of Object.entries(result.gaps??{}))if(n>0)messages.push(t('reason.'+id,{n}));
 if(result.unpaid>0)messages.push(t('reason.unpaid',{n:result.unpaid}));
 if(consentChange)messages.push(t(consentChange<0?'reason.consentDown':'reason.consentUp',{n:Math.abs(consentChange)}));
 if(result.health>0)messages.push(t('reason.health'));
 if(result.completed?.length||typeof result.completed==='string')messages.push(t('reason.project'));
 if(stocks){if(stocks.food<15)messages.push(t('reason.lowFood'));if(stocks.supplies<8&&!(result.gaps?.front>0))messages.push(t('reason.lowSupplies'));}
 if(!messages.length)messages.push(t('reason.stable'));
 const list=el('ul',null,parent);list.className='feedback-list';
 for(const msg of messages.slice(0,4))el('li',msg,list);
}

function effectChips(effect,parent){
 const row=el('span',null,parent);row.className='effect-row';
 const items=effect?INDICATORS.filter(id=>effect[id]!==0):[];
 if(!items.length){el('span',t('effects.none'),row).className='effect-none';return;}
 for(const id of items){const chip=el('span',t(id)+' '+signed(effect[id]),row);chip.className='effect '+tone(id,effect[id]);}
}

// Variazioni di un imprevisto (scorte, debito, consenso, tensione): i numeri vengono dai dati, non dai testi.
function shockChips(shock,parent){
 const row=el('span',null,parent);row.className='effect-row';
 for(const [id,n] of Object.entries(shock)){const chip=el('span',t(id)+' '+signed(n),row);chip.className='effect '+(((id==='tension'||id==='debt')===(n<0))?'good':'bad');}
}

function workPlan(parent){
 const chosen=available(s).filter(a=>selected.includes(a.id));
 const work=chosen.find(a=>a.policy.work)?.policy.work??s.policy.work;
 const panel=el('details',null,parent);panel.className='work-detail';
 el('summary',t('workPlan')+' · '+t('plan.current',s.policy.work),panel);
 for(const id of ['farm','industry','transport','construction']){
  const row=el('div',null,panel);row.className='work-row';el('span',t(id),row);
  const meter=el('meter',null,row);meter.min=0;meter.max=100;meter.value=work[id];el('strong',number(work[id]),row);
 }
 el('p',t('plan.persist'),panel);
}
function projectPanel(parent){
 const site=s.economy.projects.site;
 if(site){
  const panel=el('section',null,parent);panel.className='project-progress';
  el('strong',t('projectProgress')+' · '+t(site.id),panel);
  const progress=el('progress',null,panel);progress.max=catalogue[site.id].work;progress.value=progress.max-site.remaining;
  el('span',t('projectRemaining',{n:site.remaining}),panel);
 }
}

function socialPanel(parent){
 const e=s.economy;
 const voices=[['families',e.relations.families<60||e.stocks.food<25,'food'],['workers',e.tension>=40||e.relations.workers<60,'work'],['soldiers',e.relations.soldiers<60||e.stocks.supplies<15,'front']].filter(v=>v[1]);
 if(!voices.length)return;
 const panel=el('section',null,parent);panel.className='social-dispatch';el('h2',t('social.title'),panel);
 const [group,,kind]=voices[0],item=el('div',null,panel);item.className='social-voice';
 el('strong',t('social.group.'+group),item);el('p',t('social.request.'+kind),item);
 if((e.pressure?.[kind==='work'?'civil':kind]??0)>=3)el('p',t('social.persistent'),item);
 const target=kind==='food'?'farm':kind==='work'?'industry':'army';
 button(t('social.inspect'),()=>{sector=target;render();document.querySelector('#orders-heading')?.scrollIntoView({block:'start'});},item);
}

// Quanto dei tre fabbisogni del turno viene coperto: barre con testo, così il risultato non dipende dal colore.
function coverage(result,parent){
 if(!result.needs)return;
 const box=el('div',null,parent);box.className='coverage';
 for(const id of ['food','front','civil']){
  const need=result.needs[id],got=Math.max(0,need-(result.gaps[id]??0));
  const row=el('div',null,box);row.className='cover-row'+(got<need?' short':'');
  el('span',t('cover.'+id,{a:number(got),b:number(need)}),row);
  const m=el('meter',null,row);m.min=0;m.max=Math.max(1,need);m.value=got;
 }
}

function orderCard(a,parent,chosen,disabled,blocker=null){
 const wrap=el('div',null,parent);wrap.className='order-card'+(chosen?' chosen':'');
 const b=button('',()=>{selected=chosen?selected.filter(x=>x!==a.id):[...selected,a.id];if(selected.length===2)editOrders=false;render();},wrap,disabled);
 b.classList.add('explained-order');b.setAttribute('aria-pressed',String(chosen));
 el('span',t('action.'+a.id),b).className='order-title';
 const effect=previewOrder(s,a.id,decision);
 if(a.policy.project)el('span',t('projectCost',{n:catalogue[a.policy.project].cost}),b).className='order-cost';
 if(repeated(s,a.id))el('span',t('order.repeated'),b).className='order-repeated';
 effectChips(effect,b);
 if(disabled&&!chosen){b.title=t(selected.length===2?'ordersSelected':'unavailable',{n:selected.length});if(blocker)el('span',t('order.conflict',{name:t('action.'+blocker)}),b).className='order-blocked';}
 // La spiegazione resta a portata di tocco ma non allunga la lista: si apre senza ridisegnare la pagina.
 const desc=el('p',t('action.desc.'+a.id),wrap);desc.className='order-description';desc.hidden=true;desc.id='desc-'+a.id;
 const info=el('button','?',wrap);info.type='button';info.className='info-toggle';info.setAttribute('aria-label',t('order.why')+' '+t('action.'+a.id));info.setAttribute('aria-expanded','false');info.setAttribute('aria-controls',desc.id);
 info.onclick=()=>{desc.hidden=!desc.hidden;info.setAttribute('aria-expanded',String(!desc.hidden));};
 wrap.insertBefore(info,desc);
}

function narrative(){
 const page=el('section',null);page.className='narrative-page';
 const turn=current(s)??{year:1919,id:'peace',level:5};
 const home=screen==='home',intro=screen==='prologue';
 const id=home?'home':intro?'prologue.'+prologue:'chapter.'+turn.id;
 el('div',home?'1914 — 1919':intro?number(prologue+1)+' / '+number(PROLOGUE):yearText(turn.year),page).className='narrative-kicker';
 if(intro){const dots=el('div',null,page);dots.className='dots';dots.setAttribute('role','img');dots.setAttribute('aria-label',number(prologue+1)+' / '+number(PROLOGUE));for(let i=0;i<PROLOGUE;i++)el('span',null,dots).className=i<=prologue?'on':'';}
 el('h1',t(id+'.title'),page);
 const art=el('div',null,page);art.className='narrative-art';
 const plateHost=el('div',null,art);plateHost.className='panorama';plateHost.setAttribute('role','img');plateHost.setAttribute('aria-label',t('board'));
 plate(plateHost,s,home?'all':intro?['transport','farm','all','state'][prologue]:['transport','school','industry','farm','state','army'][turn.level]);
el('p',t(id+'.body'),page).className='narrative-copy';
 if(intro&&prologue===1)demo(page);
 if(intro&&prologue===2){const dl=el('dl',null,page);dl.className='indicator-help';for(const i of INDICATORS){el('dt',t(i),dl);el('dd',t('indicator.help.'+i),dl);}}
 if(home)el('p',t('home.how'),page).className='how-to';
 const done=screen==='chapter'?s.history.at(-1)?.chapter:null;
 if(done){const box=el('section',null,page);box.className='chapter-result '+(done.met?'met':'missed');el('strong',t('chapter.resultTitle')+' · '+t('level.'+done.id),box);el('p',t(done.met?'chapter.met':'chapter.missed'),box);}
 const b=button(t(home?(s.index?'home.resume':'home.start'):'continue'),()=>{
  if(home){screen=s.index?'game':'prologue';if(!s.index)prologue=0;}
  else if(intro){if(prologue<PROLOGUE-1)prologue++;else screen='chapter';}
  else screen='game';
  render();window.scrollTo(0,0);
 },page);b.className='primary';
 if(home&&s.index)button(t('restart'),reset,page);
 if(intro)button(t('intro.skip'),()=>{screen='chapter';render();window.scrollTo(0,0);},page).className='quiet';
 if(home&&!classCode){const box=el('aside',null,page);box.className='teacher-box';el('strong',t('teacher.home.title'),box);el('p',t('teacher.home.body'),box);const a=el('a',t('teacher.link'),box);a.href='docente.html';}
}

// Stato stimato sommando gli effetti dei singoli ordini scelti (usato finché non sono due).
function estimated(ids){
 const e=s.economy,out={...e,stocks:{...e.stocks}};
 for(const id of INDICATORS){
  const d=ids.reduce((n,o)=>n+(previewOrder(s,o,decision)?.[id]??0),0);
  if(id in e.stocks)out.stocks[id]=Math.max(0,e.stocks[id]+d);else out[id]=Math.max(0,Math.min(100,e[id]+d));
 }
 return out;
}
// Resoconto del turno appena giocato: prima e dopo, fabbisogni coperti, cause. Rende visibile la conseguenza degli ordini.
function report(){
 const page=el('section',null);page.className='report-page';
 el('div',t('report.kicker',{n:number(last.turnIndex+1),year:yearText(last.year)}),page).className='narrative-kicker';
 el('h1',t('report.title'),page);
 const chosen=el('p',null,page);chosen.className='report-orders';
 el('span',t('report.orders')+' ',chosen);el('strong',last.ids.map(id=>t('action.'+id)).join(' + '),chosen);
 const grid=el('div',null,page);grid.className='report-grid';
 for(const id of INDICATORS){
  const a=value(last.before,id),b=value(last.after,id),d=b-a;
  const row=el('div',null,grid);row.className='report-row '+tone(id,d);
  el('span',t(id),row).className='report-name';
  el('span',number(a),row).className='report-before';
  el('span',lang==='ar'?'\u2190':'\u2192',row).className='report-arrow';
  el('strong',number(b),row).className='report-after';
  el('span',d?signed(d):t('report.same'),row).className='report-delta';
  if(danger(id,b)){row.classList.add('danger');el('span',t('danger.'+id),row).className='report-warn';}
 }
 el('h2',t('report.needs'),page);coverage(last,page);
 el('h2',t('report.why'),page);feedback(last,page,{stocks:last.after.stocks});
 if(s.alarm>0){const a=el('section',null,page);a.className='alarm-note';a.setAttribute('role','status');el('strong',t('alarm.warn',{n:s.alarm}),a);el('p',t('alarm.why'),a);}
 const art=el('div',null,page);art.className='narrative-art';
 const host=el('div',null,art);host.className='panorama';host.setAttribute('role','img');host.setAttribute('aria-label',t('board'));plate(host,s,'all');
 const next=current(s);
 const b=button(next?(nextScreen==='chapter'?t('report.chapter'):t('report.next',{n:number(s.index+1)})):t('report.final'),()=>{screen=next?nextScreen:'game';render();window.scrollTo(0,0);},page);b.className='primary';
}
// Esempio nel prologo: un ordine vero con i suoi effetti e il risultato sui numeri.
function demo(page){
 const box=el('div',null,page);box.className='demo';box.setAttribute('aria-label',t('demo.label'));
 el('strong',t('demo.label'),box).className='demo-label';
 const card=el('div',null,box);card.className='order-card demo-card';
 const inner=el('div',null,card);inner.className='explained-order';
 el('span',t('action.farm-first'),inner).className='order-title';
 effectChips({food:12,supplies:-4,cash:0,consent:0,tension:0},inner);
 const res=el('p',null,box);res.className='demo-result';
 const arrow=lang==='ar'?' \u2190 ':' \u2192 ';el('span',t('food')+' 80'+arrow,res);el('strong','92',res).className='good';el('span','  ·  '+t('supplies')+' 30'+arrow,res);el('strong','26',res).className='bad';
 el('p',t('demo.note'),box).className='demo-note';
}

// Schermata finale: finale qualitativo, confronto 1914/1919, fatti della propria partita.
function finalScreen(){
 const r=summary(s),f=r.facts,page=el('section',null);page.className='final-page';
 el('div',t('finished'),page).className='turn-kicker';
 el('h1',t('ending.'+r.ending+'.title'),page);
 el('p',t('ending.'+r.ending+'.body'),page).className='narrative-copy';
 el('p',t('ending.note'),page).className='project-note';
 el('h2',t('summary.compare'),page);
 el('p','1914',page).className='year-label';metrics(r.initial,page);
 el('p','1919',page).className='year-label';metrics(r.final,page,r.initial);
 el('h2',t('summary.facts'),page);
 const list=el('ul',null,page);list.className='feedback-list';
 el('li',t('fact.food',{n:f.foodShortTurns}),list);el('li',t('fact.front',{n:f.frontShortTurns}),list);el('li',t('fact.civil',{n:f.civilShortTurns}),list);
 el('li',t('fact.tension',{n:f.peakTension}),list);el('li',t('fact.consent',{n:f.lowestConsent}),list);el('li',t('fact.debt',{n:f.finalDebt}),list);
 el('li',t('fact.school.'+f.school),list);
 el('li',f.built.length?t('fact.built',{list:f.built.map(x=>t(x)).join(', ')}):t('fact.builtNone'),list);
 if(f.topOrders.length)el('li',t('fact.orders',{list:f.topOrders.map(x=>t('action.'+x)).join(', ')}),list);
 el('h2',t('summary.chapters'),page);
 const chapters=el('ul',null,page);chapters.className='feedback-list';
 for(const c of f.chapters)el('li',t('level.'+c.id)+': '+t(c.met?'summary.met':'summary.missed'),chapters);
 el('h2',t('summary.years'),page);
 const table=el('table',null,page);const head=el('tr',null,table);
 for(const h of [t('summary.year'),t('consent'),t('tension'),t('food')])el('th',h,head);
 const lastOf=new Map();calendar.forEach((c,i)=>{if(f.series[i])lastOf.set(c.year,f.series[i]);});
 for(const [year,v] of lastOf){const tr=el('tr',null,table);el('th',yearText(year),tr);for(const x of [v.consent,v.tension,v.food])el('td',number(x),tr);}
 el('p',t('summary.model'),page).className='project-note';
 el('p',t('summary.question'),page).className='news-context';
 button(t('restart'),reset,page).className='primary';
}

function render(){
 root.className='';
 t=translator(dictionaries,lang);applyLanguage(document.documentElement,lang);
 document.querySelector('#brand').textContent=t('title');document.title=t('title');
 for(const l of ['it','ar'])document.querySelector('#'+l).setAttribute('aria-pressed',String(lang===l));
 const teacher=document.querySelector('#teacher');teacher.textContent=t('teacher.link');teacher.hidden=Boolean(classCode);
 const login=document.querySelector('#login');login.textContent=t('login.link');login.hidden=Boolean(classCode&&identity);
 root.replaceChildren();
 if(classCode&&!identity){
  const p=el('section',null);p.className='join-page';
  el('h1',t('join.title'),p);
  el('p',t('join.body'),p);
  const form=el('form',null,p);form.className='join-form';
  const label=el('label',t('join.label'),form);
  const field=el('input',null,label);field.maxLength=24;field.required=true;field.autocomplete='off';
  field.value=new URLSearchParams(location.search).get('codice')??'';
  if(ticket&&field.value){field.readOnly=true;el('p',t('join.ticket'),p).className='hint';p.append(form);}
  const status=el('p','',p);status.setAttribute('role','status');
  const go=el('button',t('join.go'),form);go.className='primary';
  if(!ticket){const a=el('a',t('join.login'),p);a.className='login-hint';a.href='accedi.html?dopo=gioco';}
  form.onsubmit=async e=>{
   e.preventDefault();go.disabled=true;status.textContent=t('join.wait');
   try{identity=await join(field.value.trim());claimLocal();if(!s.index)s=start(identity.seed);restoreFromServer();if(base+s.index<identity.revision){base=identity.revision;save();}else if(s.index&&base+s.index>identity.revision)await sync(identity,s.index,!current(s),base+s.index).catch(()=>{warning=true;});screen='home';render();}
   catch(err){const k='join.error.'+err.message;status.textContent=dictionaries[lang][k]?t(k):t('join.error.generic');go.disabled=false;}
  };
  return;
 }
 if(warning)el('p',t('saveWarning'));
 if(screen==='report'&&last){report();return;}
 if(screen!=='game'){narrative();return;}
 const turn=current(s);
 if(!turn){finalScreen();return;}
 let result=null;
 if(selected.length===2&&(!turn.dilemma||decision!==null)){try{result=preview(s,selected,decision).result;}catch{result=null;}}
 situation(turn,result);
 flow(turn,result);
 columns();
}

// Colonna della situazione: in tono minore, ciò che serve sapere per decidere.
function situation(turn,result){
 const mast=el('section',null);mast.className='turn-mast';
 el('div',t('turn',{n:s.index+1,total:20}),mast).className='turn-kicker';
 const heading=el('div',null,mast);heading.className='turn-heading';
 el('span',yearText(turn.year),heading).className='year';el('h1',t('level.'+turn.id),heading);
 const news=el('details',null,mast);news.className='news';
 el('summary',t(turn.news),news).className='news-title';
 el('p',t('context.'+turn.index),news).className='news-context';
 const goal=el('p',null,mast);goal.className='goal';
 el('strong',t('goal.label'),goal);el('span',' '+t('objective.'+turn.id).replace(/^[^:]*:\s*/,''),goal);
 el('small',t('objective.reward'),goal);
 if(s.alarm>0){const a=el('section',null);a.className='alarm-note';a.setAttribute('role','status');el('strong',t('alarm.warn',{n:s.alarm}),a);el('p',t('alarm.why'),a);}
 if(turn.crisis)el('p',t('crisis.'+turn.crisis)).className='crisis-note';
 const o=outlook(s),needs=o?{food:o.foodNeed,supplies:o.frontDemand}:{};
 // Appena scegli un ordine i numeri grandi mostrano il valore stimato e la variazione.
 const estimate=selected.length&&(!turn.dilemma||decision!==null)?estimated(selected):null;
 if(result)metrics(result.state,root,s.economy,{preview:true,needs});
 else if(estimate)metrics(estimate,root,s.economy,{preview:true,needs});
 else metrics(s.economy,root,null,{needs});
 if(o)el('p',t('outlook.harvest.'+o.harvest)).className='harvest-note harvest-'+o.harvest;
 board(root,s,sector,t,id=>{sector=id;render();});
}

// Colonna dell'azione: tre passi numerati, uno solo aperto alla volta.
function flow(turn,result){
 const tutorial=s.index===0&&!skipTutorial;
 const needDecision=Boolean(turn.dilemma)&&decision===null;
 const ordersOpen=!needDecision&&(selected.length<2||editOrders);
 const active=needDecision?'decide':ordersOpen?'orders':'confirm';
 const list=el('ol',null);list.className='flow';list.setAttribute('aria-label',t('flow.label'));
 let n=0;
 const card=(id,title,summary,onChange)=>{
  const li=el('li',null,list);li.className='step-card '+(id===active?'is-active':summary?'is-done':'is-locked');li.dataset.step=id;
  if(id===active)li.setAttribute('aria-current','step');
  const head=el('div',null,li);head.className='step-head';
  el('span',number(++n),head).className='step-n';
  const h=el('h2',title,head);h.className='step-title';
  if(id!==active&&summary){el('span',summary,head).className='step-summary';if(onChange)button(t('step.change'),onChange,head).className='step-change';}
  const body=el('div',null,li);body.className='step-body';
  if(tutorial&&id===active){
   const tipIndex=id==='decide'?0:id==='orders'?(selected.length?2:1):3;
   const tip=el('p',null,body);tip.className='step-tip';tip.setAttribute('role','status');
   el('strong',t('guide.step',{n:tipIndex+1})+' ',tip);el('span',t('guide.'+tipIndex),tip);
   button(t('tutorial.skip'),()=>{skipTutorial=true;try{localStorage.setItem(key+':tutorial','skip');}catch{/* ignorato */}render();},tip).className='step-skip';
  }
  return {li,body};
 };
 if(turn.dilemma){
  const d=turn.dilemma,c=card('decide',t('step.decide'),decision!==null?t('dilemma.'+d.id+'.'+decision):'',()=>{decision=null;render();});
  if(active==='decide'){
   if(d.kind==='event')el('p',t('event.tag'),c.body).className='event-tag';
   el('p',t('dilemma.'+d.id),c.body).className='step-question';
   const options=el('div',null,c.body);options.className='decision-panel';
   for(const o of d.options){
    const b=button('',()=>{decision=o.id;render();},options);b.className='choice';
    b.setAttribute('aria-pressed',String(decision===o.id));
    el('span',t('dilemma.'+d.id+'.'+o.id),b).className='order-title';
    el('span',t('dilemma.desc.'+d.id+'.'+o.id),b).className='order-description';
    if(o.shock)shockChips(o.shock,b);
   }
  }
 }
 const chosenNames=selected.map(id=>t('action.'+id)).join(' · ');
 const o=card('orders',t('step.orders'),selected.length===2?chosenNames:'',()=>{editOrders=true;render();});
 if(active==='orders')ordersBody(o.body);
 else if(needDecision)el('p',t('step.locked.orders'),o.body).className='step-locked';
 const c=card('confirm',t('step.confirm'),'',null);
 if(result){
  const p=el('section',null,c.body);p.className='preview-reasons';
  el('strong',t('preview.heading'),p);
  effectChips(Object.fromEntries(INDICATORS.map(id=>[id,value(result.state,id)-value(s.economy,id)])),p);
  coverage(result,p);feedback(result,p);
 }else if(active==='confirm')el('p',t('unavailable'),c.body).className='step-locked';
 const bar=el('div',null,c.body);bar.className='confirm-bar';
 const chips=el('div',null,bar);chips.className='chosen-row';
 if(selected.length&&!needDecision){
  const sum=result?Object.fromEntries(INDICATORS.map(id=>[id,value(result.state,id)-value(s.economy,id)])):Object.fromEntries(INDICATORS.map(id=>[id,selected.reduce((n,o)=>n+(previewOrder(s,o,decision)?.[id]??0),0)]));
  const live=el('div',null,bar);live.className='live-effect';live.setAttribute('aria-live','polite');
  el('strong',t(result?'bar.result':'bar.partial'),live);effectChips(sum,live);
 }
 for(const id of selected)button(t('action.'+id)+' ×',()=>{selected=selected.filter(x=>x!==id);editOrders=false;render();},chips).className='chosen-order';
 const need=needDecision?'confirm.need.dilemma':selected.length===0?'confirm.need.two':selected.length===1?'confirm.need.one':null;
 const confirm=button(t(need??'confirm'),()=>{
  const before=s.economy,oldLevel=current(s).level,done=preview(s,selected,decision).result;
  last={...done,before,after:done.state,ids:[...selected],decision,turnIndex:s.index,year:current(s).year};
  s=advance(s,selected,decision);
  nextScreen=current(s)&&current(s).level!==oldLevel?'chapter':'game';screen='report';
  selected=[];decision=null;sector='all';editOrders=false;activeStep=null;save();render();window.scrollTo(0,0);
 },bar,!result);confirm.className='primary';
 button(t('restart'),reset).className='quiet';
 // Porta in vista il passo appena aperto, una sola volta per passo.
 if(activeStep!==active){
  const first=activeStep===null;activeStep=active;
  if(!first)requestAnimationFrame(()=>{const node=document.querySelector('.step-card.is-active');const r=node?.getBoundingClientRect();if(r&&(r.top<0||r.top>innerHeight*.6))node.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});});
 }
}

function ordersBody(body){
 el('p',t('effects.hint'),body).className='step-sub';
 socialPanel(body);
 if(sector!=='all'){
  const f=el('p',null,body);f.className='filter-note';
  el('span',t('filter.on',{name:t(sector==='school'?s.economy.school:sector)})+' ',f);
  button(t('filter.all'),()=>{sector='all';render();},f).className='step-change';
 }
 const orders=available(s);
 const keyOf=id=>Object.keys(orders.find(x=>x.id===id).policy)[0];
 const groups=sector==='all'?groupOrder:[sector];
 for(const g of groups){
  const items=sector==='all'?orders.filter(a=>primary[a.id]===g):orders.filter(a=>sectorActions[sector].includes(a.id)||selected.includes(a.id));
  if(!items.length)continue;
  if(sector==='all')el('h3',t(g==='school'?s.economy.school:g),body).className='order-group';
  const grid=el('div',null,body);grid.className='orders';if(!document.querySelector('#orders-heading'))grid.id='orders-heading';
  for(const a of items){
   const chosen=selected.includes(a.id),conflict=selected.some(id=>id!==a.id&&keyOf(id)===keyOf(a.id));
   const blocker=selected.find(id=>id!==a.id&&keyOf(id)===keyOf(a.id));
   orderCard(a,grid,chosen,!chosen&&(selected.length===2||conflict),selected.length<2?blocker:null);
  }
 }
 const more=el('details',null,body);more.className='more-detail';
 el('summary',t('details.more'),more);
 projectPanel(more);workPlan(more);
}

// Su schermi larghi: situazione a sinistra, azione a destra. Su mobile le colonne si impilano (ordine in CSS).
function columns(){
 root.className='game';
 const left=document.createElement('div'),right=document.createElement('div');left.className='col-left';right.className='col-right';
 const lead=['.turn-mast','.metrics-grid','.harvest-note','.poster-scene','.turn-feedback','.alarm-note','.crisis-note'];
 for(const n of [...root.children])(lead.some(sel=>n.matches(sel))?left:right).append(n);
 root.append(left,right);
}

// Il server ha una partita più avanti di questo dispositivo (giocata altrove): si riprende da lì.
// Computer condiviso: la partita sul dispositivo vale solo se è di questo studente. Un salvataggio senza proprietario
// (versioni precedenti) si tiene solo se coincide con i progressi registrati sul server; altrimenti si riparte dal server.
function claimLocal(){
 const mine=owner?owner===identity.player:base+s.index===identity.revision;
 if(!mine){s=start(identity.seed);base=0;selected=[];decision=null;last=null;}
 owner=identity.player;storeLocal();
}
function restoreFromServer(){
 const saved=identity?.save;
 if(!saved||!Array.isArray(saved.commands)||identity.revision<=base+s.index)return;
 try{const r=replay(identity.seed,saved.rules,saved.commands);s=r;base=identity.revision-r.index;selected=[];decision=null;last=null;save();}catch{/* salvataggio del server non rigiocabile: resta la partita locale */}
}
async function reset(){
 if(!confirm(t('restartConfirm')))return;
 // In classe il server registra la nuova partita (i progressi precedenti restano visibili al docente).
 if(classCode&&identity){
  try{base=(await restart(identity)).revision;}
  catch(err){if(err.message!=='session-unavailable'){alert(t('restartError'));return;}}
 }
 s=start(identity?.seed);selected=[];decision=null;last=null;editOrders=false;screen='home';prologue=0;sector='all';save();render();
}
document.querySelector('#brand').onclick=()=>{screen='home';render();window.scrollTo(0,0);};
for(const l of ['it','ar'])document.querySelector('#'+l).onclick=()=>{lang=l;try{localStorage.setItem(key+':lang',l);}catch{warning=true;}render();};
render();
