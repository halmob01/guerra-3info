import { chromium, webkit } from 'playwright';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
const server=spawn('python3',['-m','http.server','4173'],{stdio:'ignore'});
const URL='http://127.0.0.1:4173/games/guerra-totale/';
const overflow=page=>page.evaluate(()=>document.documentElement.scrollWidth-innerWidth);
async function chooseOrders(page){
 if(await page.locator('.decision-panel').count())await page.locator('.decision-panel button').first().click();
 let n=await page.locator('.confirm-bar .chosen-order').count();
 while(n<2){await page.locator('.orders .explained-order:not(:disabled):not([aria-pressed=true])').first().click();n=await page.locator('.confirm-bar .chosen-order').count();}
}
try {
 await new Promise(r=>setTimeout(r,1500));
 // GUERRA_ENGINES=chromium consente di provare un solo motore dove WebKit non è installato; in CI girano entrambi.
 for(const engine of ({chromium,webkit}[process.env.GUERRA_ENGINES]?[{chromium,webkit}[process.env.GUERRA_ENGINES]]:[chromium,webkit])){
 const browser=await engine.launch({headless:true});
 try {
 for(const [w,h] of [[390,844],[360,800]]){
 const context=await browser.newContext({viewport:{width:w,height:h},isMobile:true,hasTouch:true});
 const page=await context.newPage();
 const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
 await page.goto(URL);
 // Accesso all'area docenti dalla testata e dalla home.
 assert.ok(await page.locator('#teacher').isVisible(),'link docenti assente');
 assert.equal(await page.locator('.teacher-box a[href="docente.html"]').count(),1,'riquadro docenti assente');
 // Introduzione in quattro schermate (con indicatori spiegati) e capitolo, poi il primo turno con tutorial guidato.
 await page.locator('.narrative-page .primary').click();
 assert.match(await page.locator('.narrative-kicker').innerText(),/1 \/ 4/);
 await page.locator('.narrative-page .primary').click();
 assert.equal(await page.locator('.demo .effect').count(),2,'esempio di ordine assente');
 await page.locator('.narrative-page .primary').click();
 assert.equal(await page.locator('.indicator-help dt').count(),5,'indicatori non spiegati');
 await page.locator('.narrative-page .primary').click();
 await page.locator('.narrative-page .primary').click();
 await page.locator('.narrative-page .primary').click();
 assert.equal(await page.locator('.step-tip').count(),1,'tutorial del primo turno assente');
 assert.equal(await page.locator('.step-card.is-active').count(),1,'un solo passo aperto');
 assert.equal(await page.locator('.step-card.is-active').getAttribute('data-step'),'decide');
 // Passi del turno e pulsante che dice cosa manca.
 assert.equal(await page.locator('.step-card[aria-current=step]').count(),1,'passo corrente assente');
 assert.ok(await page.locator('.confirm-bar .primary').isDisabled());
 // scena composta con la Bottega e barra di conferma sempre dentro lo schermo
 await page.locator('.panorama svg').waitFor();
 assert.equal(await page.locator('.panorama[data-error=true]').count(),0,'scena non caricata');
 const bar=await page.locator('.confirm-bar .primary').boundingBox();
 assert.ok(bar&&bar.y+bar.height<=h+1,'conferma fuori dallo schermo');
 await page.locator('.decision-panel button').first().click();
 assert.equal(await page.locator('.step-card.is-active').getAttribute('data-step'),'orders');
 assert.ok(await page.locator('.effect').count()>0,'effetti per ordine mancanti');
 await chooseOrders(page);
 assert.equal(await page.locator('.confirm-bar .primary').innerText(),'Conferma ordini');
 assert.equal(await page.locator('.step-card.is-active').getAttribute('data-step'),'confirm','passo di conferma non aperto');
 assert.equal(await page.locator('.preview-reasons').count(),1,'riepilogo prima della conferma assente');
 assert.ok(await page.locator('.confirm-bar .live-effect .effect').count()>0,'conto degli ordini assente');
 assert.ok(await page.locator('.metrics-grid.is-preview').count()===1,'anteprima negli indicatori mancante');
 await page.locator('.confirm-bar .primary').click();
 // Resoconto del turno: cinque righe prima/dopo e passaggio al turno successivo.
 await page.locator('.report-page').waitFor();
 assert.equal(await page.locator('.report-row').count(),5,'resoconto incompleto');
 assert.ok(await overflow(page)<=2,'overflow resoconto');
 await page.locator('.report-page .primary').click();
 assert.match(await page.locator('.turn-kicker').first().innerText(),/2/);
 await page.locator('#brand').click();
 await page.locator('.narrative-page .primary').click();
 assert.match(await page.locator('.turn-kicker').first().innerText(),/2/);
 await page.reload();
 await page.locator('.narrative-page .primary').click();
 assert.match(await page.locator('.turn-kicker').first().innerText(),/2/);
 await page.locator('#ar').click();
 assert.equal(await page.locator('html').getAttribute('dir'),'rtl');
 assert.ok(await overflow(page)<=2,'RTL overflow');
 assert.match(await page.locator('.year').innerText(),/^\d{4}$/,'anno senza separatore');
 await page.locator('#it').click();
 assert.equal(await page.locator('html').getAttribute('dir'),'ltr');
 assert.ok(await overflow(page)<=2,'LTR overflow');
 assert.deepEqual(errors,[]);
 await context.close();
 }
 // Area docenti: modulo di accesso leggibile e ritorno al gioco; in modalità classe il link sparisce.
 {const ctx=await browser.newContext({viewport:{width:360,height:800}});const d=await ctx.newPage();
  await d.goto(URL+'docente.html');assert.ok(await d.locator('#login input[name=email]').isVisible());
  assert.ok(await overflow(d)<=2,'overflow area docenti');
  await d.locator('#back').click();await d.locator('#teacher').waitFor();
  await d.goto(URL+'?classe=TEST');await d.locator('.join-form input').waitFor();assert.ok(await d.locator('#teacher').isHidden(),'link docenti visibile agli studenti');
  await ctx.close();}
 // Area docenti con backend simulato (stessi campi di supabase/guerra-classroom.sql e guerra-classroom-roster.sql):
 // classe creata con gli studenti, studenti salvati con chiave personale, schede QR, ingresso studente con la chiave.
 {const ctx=await browser.newContext({viewport:{width:390,height:844}});const d=await ctx.newPage();const errs=[];d.on('pageerror',e=>errs.push(e.message));
  const future=new Date(Date.now()+864e5).toISOString(),sessions=[],players={};let joined=null,oldDatabase=false;
  const uuid=i=>'00000000-0000-4000-8000-'+String(i).padStart(12,'0');
  await ctx.route('**/auth/v1/token**',r=>r.fulfill({json:{access_token:'tok',refresh_token:'ref'}}));
  await ctx.route('**/rpc/guerra_activate_owner',r=>r.fulfill({json:{ok:true}}));
  await ctx.route('**/rpc/guerra_teacher',r=>{const {p_op,p_data}=r.request().postDataJSON();
   if(p_op==='list')return r.fulfill({json:{ok:true,sessions}});
   if(p_op==='add-players'&&oldDatabase)return r.fulfill({status:200,json:{ok:false,error:'invalid-operation'}});
   if(p_op==='create'){const id='s'+(sessions.length+1);sessions.unshift({id,label:p_data.label,code:p_data.code,expires:future,closed:null,enrollmentOpen:true});players[id]=[];return r.fulfill({json:{ok:true,id}});}
   if(p_op==='add-players'){const list=players[p_data.id];let added=0;for(const alias of p_data.aliases)if(!list.some(x=>x.alias===alias)){list.push({player:'p'+list.length,alias,cycle:0,status:'joined',ticket:uuid(list.length+1)});added++;}return r.fulfill({json:{ok:true,added,rows:list}});}
   if(p_op==='board')return r.fulfill({json:{ok:true,rows:players[p_data.id]??[]}});
   return r.fulfill({json:{ok:true}});});
  const studentOps=[];
  await ctx.route('**/rpc/guerra_student',r=>{const {p_op,p_data}=r.request().postDataJSON();studentOps.push({op:p_op,...p_data});
   if(p_op==='restart')return r.fulfill({json:{ok:true,revision:9,restarts:1}});
   if(p_op==='update')return r.fulfill({json:{ok:true}});
   joined=p_data;return r.fulfill({json:{ok:true,player:'p0',session:'s1',seed:7,revision:0}});});
  await d.goto(URL+'docente.html');
  await d.fill('#login input[name=email]','docente@example.org');await d.fill('#login input[name=password]','password-di-prova');
  await d.locator('#login .primary').click();
  await d.locator('#create').waitFor();
  assert.ok(await d.locator('#login').isHidden(),'modulo di accesso ancora visibile');
  await d.fill('#create input[name=label]','3C');await d.fill('#create input[name=count]','12');
  await d.locator('#generate').click();
  assert.match(await d.locator('#create textarea').inputValue(),/^3C-01\n/);
  await d.locator('#create .primary').click();
  const first=d.locator('.session').first();
  await first.locator('.students tbody tr').nth(11).waitFor();
  assert.equal(await first.locator('.students tbody tr').count(),12,'studenti non salvati');
  await first.locator('.actions button',{hasText:'Schede con QR'}).click();
  assert.equal(await first.locator('.cards .card').count(),12,'schede QR non create');
  // Link personale accanto al QR: nella scheda e copiabile dalla tabella.
  assert.match(await first.locator('.cards .card-link').first().innerText(),/classe=.*codice=3C-01.*chiave=/);
  // Lettura degli appunti solo in Chromium: WebKit di Playwright non conosce i permessi clipboard.
  if(engine===chromium){
   await ctx.grantPermissions(['clipboard-read','clipboard-write'],{origin:'http://127.0.0.1:4173'});
   await first.locator('.students tbody tr').first().locator('button',{hasText:'Link'}).click();
   assert.match(await d.evaluate(()=>navigator.clipboard.readText()),/codice=3C-01&chiave=/,'link personale non copiato');
   await first.locator('.actions button',{hasText:'Copia tutti i link'}).click();
   assert.equal((await d.evaluate(()=>navigator.clipboard.readText())).split('\n').length,12,'elenco dei link incompleto');
  }
  // aggiunta successiva dalla scheda della classe
  await first.locator('.roster summary',{hasText:'Aggiungi studenti'}).click();
  await first.locator('.roster textarea').fill('3C-13');
  await first.locator('.roster button',{hasText:'Salva studenti'}).click();
  await first.locator('.students tbody tr').nth(12).waitFor();
  assert.ok(await overflow(d)<=2,'overflow pannello docente');
  // Ricaricando la pagina l'accesso resta e la classe con gli studenti è ancora lì.
  await d.reload();
  await d.locator('.session .students tbody tr').nth(12).waitFor();
  assert.ok(await d.locator('#login').isHidden(),'accesso non ricordato');
  // Database senza migrazione: avviso visibile e elenco studenti conservato nel modulo.
  oldDatabase=true;
  await d.fill('#create input[name=label]','4A');await d.fill('#create textarea','4A-01\n4A-02');
  await d.locator('#create .primary').click();
  await d.locator('#status[data-kind=error]').waitFor();
  assert.match(await d.locator('#status').innerText(),/NON sono stati salvati/);
  assert.equal(await d.locator('#create textarea').inputValue(),'4A-01\n4A-02','elenco studenti perso');
  await d.reload();await d.locator('#db-warning').waitFor();
  oldDatabase=false;
  await d.goto(URL+'?classe=0123456789ABCDEF&codice=3C-01&chiave='+uuid(1));
  assert.equal(await d.locator('.join-form input').inputValue(),'3C-01','codice non precompilato');
  assert.ok(await d.locator('.join-form input').evaluate(n=>n.readOnly),'codice modificabile con la chiave');
  await d.locator('.join-form .primary').click();
  await d.locator('.narrative-page').waitFor();
  assert.equal(joined.secret,uuid(1),'lo studente non usa la chiave del QR');
  // Ricomincia in classe: un turno giocato, poi nuova partita registrata dal server e progresso che riparte dalla nuova revisione.
  await d.locator('.narrative-page .primary').click();
  while(await d.locator('.narrative-page').count())await d.locator('.narrative-page .primary').click();
  await chooseOrders(d);await d.locator('.confirm-bar .primary').click();
  await d.locator('.report-page').waitFor();
  await d.waitForFunction(()=>true);
  assert.ok(studentOps.some(o=>o.op==='update'&&o.cycle===1&&o.revision===1),'primo turno non sincronizzato');
  assert.ok(studentOps.some(o=>o.op==='update'&&o.cycle===1&&o.save?.rules===2&&o.save.commands.length===1),'partita non inviata al server');
  await d.locator('.report-page .primary').click();
  d.once('dialog',x=>x.accept());
  await d.locator('button',{hasText:'Ricomincia'}).click();
  await d.locator('.narrative-page').waitFor();
  assert.ok(studentOps.some(o=>o.op==='restart'&&o.secret===uuid(1)),'Ricomincia non inviato al server');
  assert.equal(JSON.parse(await d.evaluate(()=>localStorage.getItem('guerra-3info:replay:v3:0123456789ABCDEF'))).base,9,'revisione della nuova partita non salvata');
  await d.locator('.narrative-page .primary').click();
  while(await d.locator('.narrative-page').count())await d.locator('.narrative-page .primary').click();
  await chooseOrders(d);await d.locator('.confirm-bar .primary').click();
  await d.locator('.report-page').waitFor();
  await d.waitForFunction(()=>true);
  assert.ok(studentOps.some(o=>o.op==='update'&&o.cycle===1&&o.revision===10),'progresso dopo Ricomincia non sincronizzato con la nuova revisione');
  assert.deepEqual(errs,[]);await ctx.close();
  // Altro dispositivo: il server ha tre turni salvati, la partita riprende dal quarto.
  const {start,current,available,advance}=await import('../games/guerra-totale/campaign.js');
  let g=start(7);const commands=[];
  for(let i=0;i<3;i++){const t=current(g),a=available(g).map(x=>x.id),ids=[a[0],a.find(x=>x!==a[0]&&!['farm-first','transport-first','industry-first','balanced'].includes(x))],decision=t.dilemma?.options[0].id??null;g=advance(g,ids,decision);commands.push({ids,decision});}
  const other=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
  await other.route('**/rpc/guerra_student',r=>{const {p_op}=r.request().postDataJSON();
   if(p_op==='join')return r.fulfill({json:{ok:true,player:'p0',session:'s1',seed:7,revision:3,cycle:3,save:{rules:2,commands}}});
   return r.fulfill({json:{ok:true}});});
  const o=await other.newPage();const oerr=[];o.on('pageerror',e=>oerr.push(e.message));
  await o.goto(URL+'?classe=0123456789ABCDEF&codice=3C-01&chiave='+uuid(1));
  await o.locator('.join-form .primary').click();
  await o.waitForFunction(()=>{const x=JSON.parse(localStorage.getItem('guerra-3info:replay:v3:0123456789ABCDEF')||'null');return x?.commands?.length===3;});
  assert.equal(JSON.parse(await o.evaluate(()=>localStorage.getItem('guerra-3info:replay:v3:0123456789ABCDEF'))).base,0,'revisione di partenza sbagliata');
  assert.deepEqual(oerr,[]);await other.close();}
 // Partita completa fino al finale (desktop), con controllo di overflow a ogni turno.
 const desk=await browser.newContext({viewport:{width:1280,height:800}});
 const page=await desk.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto(URL);
 let turns=0;
 while(turns<25&&!(await page.locator('.final-page').count())){
  if(await page.locator('.narrative-page').count()){await page.locator('.narrative-page .primary').click();continue;}
  if(await page.locator('.report-page').count()){await page.locator('.report-page .primary').click();continue;}
  await chooseOrders(page);
  assert.ok(await overflow(page)<=2,'overflow al turno '+turns);
  await page.locator('.confirm-bar .primary').click();turns++;
 }
 await page.locator('.final-page').waitFor();
 assert.ok(turns>=3&&turns<=20);
 assert.ok(await page.locator('.final-page h1').innerText());
 assert.deepEqual(errors,[]);
 await desk.close();
 }finally{await browser.close();}
 }
}finally{server.kill();}
