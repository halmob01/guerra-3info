import { chromium, webkit } from 'playwright';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
const server=spawn('python3',['-m','http.server','4173'],{stdio:'ignore'});
try {
 await new Promise(r=>setTimeout(r,1500));
 for(const engine of [chromium,webkit]){
 const browser=await engine.launch({headless:true});
 try {
 const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('http://127.0.0.1:4173/games/guerra-totale/');
 await page.locator('.narrative-page .primary').click();
 for(let i=0;i<4;i++)await page.locator('.narrative-page .primary').click();
 await page.locator('.decision-panel button').first().click();
 await page.locator('.orders button:not(:disabled)').first().click();
 await page.locator('.orders button:not(:disabled):not([aria-pressed=true])').first().click();
 await page.locator('#game > .primary').click();
 await page.locator('#home-link').click();
 await page.locator('.narrative-page .primary').click();
 assert.match(await page.locator('.turn-kicker').innerText(),/2/);
 await page.reload();
 await page.locator('.narrative-page .primary').click();
 assert.match(await page.locator('.turn-kicker').innerText(),/2/);
 await page.locator('#ar').click();
 assert.equal(await page.locator('html').getAttribute('dir'),'rtl');
 assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'RTL overflow');
 await page.locator('#it').click();
 assert.equal(await page.locator('html').getAttribute('dir'),'ltr');
 assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'LTR overflow');
 assert.deepEqual(errors,[]);
 }finally{await browser.close();}
 }
}finally{server.kill();}
