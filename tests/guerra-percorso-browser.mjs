// Percorso dopo la partita nel browser, con backend simulato (stessi campi di supabase/guerra-percorso.sql):
// lo studente completa le cinque tappe sulla propria partita; il docente vede risposte, scrive voto e commento, scarica i CSV.
import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {readFileSync} from 'node:fs';
const fixture=JSON.parse(readFileSync(new URL('./fixtures/guerra-rules1.json',import.meta.url)))[0];
const server=spawn('python3',['-m','http.server','4175'],{stdio:'ignore'});
const BASE='http://127.0.0.1:4175/games/guerra-totale/';
const SECRET='00000000-0000-4000-8000-000000000001',CODE='0123456789ABCDEF';
const overflow=page=>page.evaluate(()=>document.documentElement.scrollWidth-innerWidth);
try{
 await new Promise(r=>setTimeout(r,1200));
 const browser=await chromium.launch();
 const answers={},stages={},sent=[];
 {const ctx=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true});const page=await ctx.newPage();
  const errs=[];page.on('pageerror',e=>errs.push(e.message));
  await ctx.route('**/rpc/guerra_student',r=>r.fulfill({json:{ok:true,player:'p0',session:'s1',seed:fixture.seed,revision:20,cycle:20}}));
  await ctx.route('**/rpc/guerra_percorso_student',r=>{const {p_op,p_data}=r.request().postDataJSON();sent.push({op:p_op,...p_data});
   if(p_op==='load')return r.fulfill({json:{ok:true,alias:'3C-01',seed:fixture.seed,save:null,endedSave:{rules:1,commands:fixture.commands},answers:{},stages:{},comments:{R1:'Buon esempio, ora spiega il perché.'}}});
   if(p_op==='answer')answers[p_data.item]=p_data;
   if(p_op==='stage'){const g=stages[p_data.stage]??={seconds:0,done:false};g.seconds+=p_data.seconds;g.done||=p_data.done;}
   return r.fulfill({json:{ok:true}});});
  await page.goto(BASE+'percorso.html?classe='+CODE+'&codice=3C-01&chiave='+SECRET);
  assert.ok(await page.locator('.join input').evaluate(n=>n.readOnly),'codice modificabile con la chiave');
  await page.locator('.join .primary').click();
  await page.locator('.stages').waitFor();
  assert.equal(await page.locator('.note',{hasText:'partita di esempio'}).count(),0,'partita dello studente non usata');
  let steps=0;
  while(steps++<400){
   if(await page.locator('.stages').count()){const b=page.locator('.stage-row button',{hasText:/Comincia|Continua/});if(!await b.count())break;await b.first().click();continue;}
   const end=page.locator('.end button');if(await end.count()){await end.click();continue;}
   const item=page.locator('.item').last();
   const read=item.locator('button',{hasText:/^Ho letto|^Ho finito|^Avanti$/});if(await read.count()){await read.click();continue;}
   if(await item.locator('textarea').count()){
    const id=await item.getAttribute('data-item');
    if(id==='R1')assert.equal(await item.locator('.comment').count(),1,'commento del docente non visibile');
    await item.locator('textarea').fill('Risposta di prova a '+id+': nel 1917 il razionamento ha fatto salire la tensione.');
    await item.locator('button',{hasText:/Salva/}).click();continue;
   }
   const sol=item.locator('.actions button',{hasText:'Mostra la soluzione'});if(await sol.count()){await sol.click();continue;}
   const go=item.locator('.actions button',{hasText:/^Controlla$/});
   if(await go.count()){
    if(await item.locator('.sort-row').count()){for(const row of await item.locator('.sort-row').all())await row.locator('.group').first().click();}
    else if(await item.locator('.pool').count()){while(await go.isDisabled())await item.locator('.pool .tile').first().click();}
    else if(await item.locator('.segment').count()){await item.locator('.segment').first().click();await item.locator('.choice').first().click();}
    else if(await item.locator('.sentence').count())await item.locator('.sentence').first().click();
    else await item.locator('.choice').first().click();
    await go.click();continue;
   }
   throw Error('passo non riconosciuto nella domanda '+await item.getAttribute('data-item'));
  }
  assert.ok(steps<400,'percorso non concluso');
  assert.ok(await overflow(page)<=2,'overflow orizzontale');
  for(const id of ['R1','R2','R3','R4'])assert.match(String(answers[id]?.answer),/Risposta di prova/,'risposta aperta '+id+' non inviata');
  for(const id of ['T1.1','T1.2','T1.3','T2.1','T2.2','T2.3','T2.4','T3.1','T3.2','T3.3','T4.1','T4.4','T4.7','T5.1','T5.2'])assert.ok(answers[id],'domanda '+id+' non registrata');
  assert.ok(Object.values(answers).some(a=>a.correct===true)||Object.values(answers).some(a=>a.solutionSeen),'correzione non registrata');
  for(const st of [1,2,3,4,5])assert.ok(stages[st]?.done,'tappa '+st+' non conclusa');
  assert.ok(sent.every(x=>x.code===CODE&&x.secret===SECRET),'chiave dello studente non usata');
  assert.deepEqual(errs,[]);
  await ctx.close();}
 // Docente: pannello del percorso, voto e commento, CSV.
 {const ctx=await browser.newContext({viewport:{width:390,height:844},acceptDownloads:true});const d=await ctx.newPage();
  const errs=[];d.on('pageerror',e=>errs.push(e.message));const grades=[];
  const future=new Date(Date.now()+864e5).toISOString();
  await ctx.route('**/auth/v1/token**',r=>r.fulfill({json:{access_token:'tok',refresh_token:'ref'}}));
  await ctx.route('**/rpc/guerra_activate_owner',r=>r.fulfill({json:{ok:true}}));
  await ctx.route('**/rpc/guerra_teacher',r=>{const {p_op}=r.request().postDataJSON();
   if(p_op==='list')return r.fulfill({json:{ok:true,sessions:[{id:'11111111-1111-4111-8111-111111111111',label:'3C',code:CODE,expires:future,closed:null,enrollmentOpen:true}]}});
   if(p_op==='board')return r.fulfill({json:{ok:true,rows:[{player:'22222222-2222-4222-8222-222222222222',alias:'3C-01',cycle:20,status:'ended',ticket:SECRET}]}});
   return r.fulfill({json:{ok:true}});});
  await ctx.route('**/rpc/guerra_percorso_teacher',r=>{const {p_op,p_data}=r.request().postDataJSON();
   if(p_op==='grade'){grades.push(p_data);return r.fulfill({json:{ok:true}});}
   return r.fulfill({json:{ok:true,rows:[{player:'22222222-2222-4222-8222-222222222222',alias:'3C-01',answers:Object.fromEntries(Object.entries(answers).map(([k,v])=>[k,{stage:v.stage,answer:v.answer,correct:v.correct,attempts:v.attempts,solutionSeen:v.solutionSeen}])),stages,grades:{}}]}});});
  await d.goto(BASE+'docente.html');
  await d.fill('#login input[name=email]','docente@example.org');await d.fill('#login input[name=password]','password-di-prova');
  await d.locator('#login .primary').click();
  await d.locator('.percorso-panel').waitFor();
  await d.locator('.percorso-panel > summary').click();
  await d.locator('.percorso-table').waitFor();
  assert.equal(await d.locator('.percorso-table tbody tr td').first().innerText(),'✓','tappa 1 non completata nel pannello');
  await d.locator('.student-answers > summary').click();
  const first=d.locator('.open-answer').first();
  assert.match(await first.locator('.answer-text').innerText(),/Risposta di prova a R1/);
  await first.locator('input').fill('7½');await first.locator('textarea').fill('Manca il perché.');
  await first.locator('button',{hasText:'Salva'}).click();
  await d.waitForFunction(()=>document.querySelector('#status')?.textContent.includes('Salvato'));
  assert.deepEqual({item:grades[0].item,grade:grades[0].grade,comment:grades[0].comment},{item:'R1',grade:'7½',comment:'Manca il perché.'});
  const [dl1]=await Promise.all([d.waitForEvent('download'),d.locator('button',{hasText:'CSV per studente'}).click()]);
  const csv1=readFileSync(await dl1.path(),'utf8');
  assert.match(csv1,/R1 voto/);assert.match(csv1,/Risposta di prova a R4/);assert.match(csv1,/7½/,'voto non nel CSV');
  const [dl2]=await Promise.all([d.waitForEvent('download'),d.locator('button',{hasText:'CSV per risposta'}).click()]);
  const csv2=readFileSync(await dl2.path(),'utf8');
  assert.ok(csv2.trim().split('\n').length>=20,'CSV per risposta incompleto');
  assert.ok(await overflow(d)<=2,'overflow area docenti');
  assert.deepEqual(errs,[]);
  await ctx.close();}
 await browser.close();
 console.log('percorso: studente e docente superati');
}finally{server.kill();}
