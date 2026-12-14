// Accesso con codice e PIN nel browser, con backend simulato (stessi campi di supabase/guerra-login.sql),
// e computer condiviso: la partita lasciata sul dispositivo da un altro studente non viene usata né inviata al server.
import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {readFileSync} from 'node:fs';
const fixture=JSON.parse(readFileSync(new URL('./fixtures/guerra-rules1.json',import.meta.url)))[0];
const server=spawn('python3',['-m','http.server','4176'],{stdio:'ignore'});
const BASE='http://127.0.0.1:4176/games/guerra-totale/';
const CODE='0123456789ABCDEF',SECRET='00000000-0000-4000-8000-000000000002',PIN='ABCD2345';
const SAVE_KEY='guerra-3info:replay:v3:'+CODE;
try{
 await new Promise(r=>setTimeout(r,1200));
 const browser=await chromium.launch();
 // Server simulato: studente 3C-02, al turno 3 sul server, senza partita salvata.
 const setup=async(ctx,sent)=>{
  await ctx.route('**/rpc/guerra_login',r=>{const {p_data}=r.request().postDataJSON();sent.push({op:'login',...p_data});
   const ok=p_data.alias.toLowerCase()==='3c-02'&&p_data.pin.replace(/[\s-]/g,'').toUpperCase()===PIN;
   r.fulfill({json:ok?{ok:true,code:CODE,alias:'3C-02',secret:SECRET}:{ok:false,error:'login-failed'}});});
  await ctx.route('**/rpc/guerra_student',r=>{const {p_op,p_data}=r.request().postDataJSON();sent.push({op:p_op,...p_data});
   r.fulfill({json:p_op==='join'?{ok:true,player:'p2',session:'s1',seed:fixture.seed,revision:3,cycle:3,save:null,endedSave:null}:{ok:true}});});
 };
 // 1. Accesso: PIN sbagliato, poi giusto (minuscole e trattino), scelta, ingresso nel gioco.
 {const ctx=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true});const page=await ctx.newPage();
  const errs=[],sent=[];page.on('pageerror',e=>errs.push(e.message));await setup(ctx,sent);
  await page.goto(BASE);
  await page.locator('#login').click();
  await page.waitForURL(/accedi\.html/);
  await page.getByLabel('Il tuo codice').fill('3C-02');await page.getByLabel(/PIN/).fill('ZZZZ9999');
  await page.getByRole('button',{name:'Entra'}).click();
  await page.locator('[role=status]',{hasText:'non corretti'}).waitFor();
  await page.getByLabel(/PIN/).fill('abcd-2345');await page.getByRole('button',{name:'Entra'}).click();
  await page.getByText('Ciao 3C-02').waitFor();
  assert.equal(await page.getByRole('link',{name:'Percorso dopo la partita'}).getAttribute('href').then(h=>new URL(h,BASE).pathname.endsWith('percorso.html')),true);
  await page.getByRole('link',{name:'Gioca la simulazione'}).click();
  await page.locator('.join-form input').waitFor();
  assert.ok(await page.locator('.join-form input').evaluate(n=>n.readOnly&&n.value==='3C-02'),'codice non inserito dal login');
  await page.locator('.join-form .primary').click();
  await page.locator('.join-page').waitFor({state:'detached'});
  const saved=JSON.parse(await page.evaluate(k=>localStorage.getItem(k),SAVE_KEY));
  assert.equal(saved.owner,'p2','salvataggio senza proprietario');assert.equal(saved.base,3);
  // Lingua araba nella pagina di accesso.
  await page.goto(BASE+'accedi.html');await page.locator('#ar').click();
  assert.equal(await page.evaluate(()=>document.documentElement.dir),'rtl');
  await page.locator('#it').click();
  assert.deepEqual(errs,[]);await ctx.close();}
 // 2. Computer condiviso: partita di un altro studente (proprietario diverso) e partita vecchia senza proprietario.
 for(const [label,data,keep] of [
  ['altro studente',{version:3,rules:1,seed:fixture.seed,base:0,commands:fixture.commands.slice(0,8),owner:'p1'},false],
  ['vecchia, non coincide',{version:3,seed:fixture.seed,base:0,commands:fixture.commands.slice(0,8)},false],
  ['vecchia, coincide',{version:3,seed:fixture.seed,base:0,commands:fixture.commands.slice(0,3)},true]]){
  const ctx=await browser.newContext();const page=await ctx.newPage();const errs=[],sent=[];page.on('pageerror',e=>errs.push(e.message));await setup(ctx,sent);
  await ctx.addInitScript(([k,v])=>{if(!sessionStorage.getItem('seeded')){localStorage.setItem(k,v);sessionStorage.setItem('seeded','1');}},[SAVE_KEY,JSON.stringify(data)]);
  await page.goto(BASE+'?classe='+CODE+'&codice=3C-02&chiave='+SECRET);
  await page.locator('.join-form .primary').click();
  await page.locator('.join-page').waitFor({state:'detached'});
  await page.waitForTimeout(300);
  const saved=JSON.parse(await page.evaluate(k=>localStorage.getItem(k),SAVE_KEY));
  const updates=sent.filter(x=>x.op==='update');
  assert.equal(updates.length,0,label+': partita inviata al server');
  if(keep){assert.equal(saved.commands.length,3,label);assert.equal(saved.owner,'p2',label);}
  else{assert.equal(saved.commands.length,0,label+': partita di un altro tenuta');assert.equal(saved.base,3,label);}
  assert.deepEqual(errs,[],label);await ctx.close();
 }
 await browser.close();
 console.log('Accesso con PIN e computer condiviso: superati');
}finally{server.kill();}
