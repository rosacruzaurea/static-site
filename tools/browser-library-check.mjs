import {spawn} from 'node:child_process';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'/usr/lib/node_modules/openclaw/node_modules/playwright-core/index.mjs');
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
const root=path.resolve(path.dirname(new URL(import.meta.url).pathname),'..'),dir=process.env.EVIDENCE_DIR||path.join(root,'docs/previews/biblioteca-piloto'),site=path.join(root,'site'),live=process.argv.includes('--live');
fs.mkdirSync(dir,{recursive:true});
const server=!!process.env.SERVER;
const base=server?'http://127.0.0.1:4197/':live?'https://rosacruzaurea.github.io/static-site/':'https://static-site.test/static-site/';
let http;
if(server){http=spawn(process.execPath,[path.join(root,'tools/serve.mjs')],{env:{...process.env,PORT:'4197'},stdio:['ignore','pipe','pipe']});await new Promise((resolve,reject)=>{http.stdout.once('data',resolve);http.once('error',reject);http.once('exit',code=>reject(Error('Server exited '+code)));});}
const b=await chromium.connectOverCDP(process.env.CDP_URL||'http://127.0.0.1:18800');const report=[];
try{for(const width of (process.env.WIDTH?[Number(process.env.WIDTH)]:[320,390,1025,1365]))for(const js of [true,false]){
 const mem=Number(fs.readFileSync('/proc/meminfo','utf8').match(/MemAvailable:\s+(\d+)/)[1]);if(mem<401000)throw Error('Memory checkpoint before next browser context');
 const c=await b.newContext({viewport:{width,height:900},javaScriptEnabled:js,locale:'pt-BR'}),p=await c.newPage();const errors=[],external=[];p.setDefaultTimeout(15000);p.on('console',m=>{if(m.type()==='error')errors.push(m.text())});p.on('pageerror',e=>errors.push(e.message));
 try{
 await c.route('**/*',async r=>{const u=r.request().url();if(!u.startsWith(base)){external.push(u);return r.abort();}if(live||server)return r.continue();const name=decodeURIComponent(u.slice(base.length).split(/[?#]/)[0]);const file=path.join(site,name,(name.endsWith('/')||!name)?'index.html':'');return r.fulfill({path:file,contentType:name.endsWith('.mjs')?'text/javascript':undefined});});
 await p.goto(base+'biblioteca-de-palestras/',{waitUntil:'networkidle'});
 assert(await p.evaluate(()=>document.documentElement.scrollWidth)<=width,'library overflow');
 const count=()=>p.locator('.lib-card:visible').count();
 if(js){
  await p.locator('#library-search').waitFor({state:'visible'});
  const submit=p.locator('#library-search button[type=submit]');
  for(const state of ['rest','hover','focus']){
   if(state==='hover')await submit.hover();if(state==='focus'){await p.keyboard.press('Tab');await submit.focus();}
   const colors=await submit.evaluate(el=>{const s=getComputedStyle(el);return {fg:s.color,bg:s.backgroundColor}});
   const lum=c=>c.match(/[0-9.]+/g).slice(0,3).map(Number).map(x=>x/255).map(x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4).reduce((a,x,i)=>a+x*[.2126,.7152,.0722][i],0);
   const a=lum(colors.fg),b=lum(colors.bg);assert((Math.max(a,b)+.05)/(Math.min(a,b)+.05)>=4.5,'button contrast '+state);
  }
  assert.equal(await count(),12);await p.locator('#library-more').click();assert.equal(await count(),19);
  if([390,1365].includes(width)){await p.evaluate(()=>window.scrollTo(0,0));await p.screenshot({path:path.join(dir,(live?'public':'local')+'-library-'+width+'.png'),fullPage:false});}
  const q=p.locator('[name=q]');await q.fill('"bússola"');await p.getByRole('button',{name:'Buscar',exact:true}).click();assert(await count()>=1);assert(await p.locator('.lib-hits a').count()>0);
  const link=p.locator('.lib-hits a').first();const href=await link.getAttribute('href');assert(href.includes('?t=')&&href.includes('#fala-'));
  await link.click();await p.waitForURL(/fala-/);assert(await p.locator('#transcricao').getAttribute('open')!==null);assert.equal(await p.locator('.lib-active').count(),1);assert((await p.locator('#external-video').getAttribute('href')).includes('&t='));
  assert(await p.evaluate(()=>document.documentElement.scrollWidth)<=width,'lecture overflow');
  if([390,1365].includes(width)){await p.evaluate(()=>window.scrollTo(0,0));await p.screenshot({path:path.join(dir,(live?'public':'local')+'-lecture-'+width+'.png'),fullPage:false});}
  await p.getByRole('link',{name:'← Voltar à biblioteca',exact:true}).click();await p.locator('#library-search').waitFor({state:'visible'});
  await p.locator('[name=speaker]').selectOption('Carlos César');await p.waitForTimeout(200);assert.equal(await count(),1);
  await p.getByRole('button',{name:'Limpar filtros',exact:true}).click();await p.waitForTimeout(200);
  await p.locator('[name=from]').fill('2026-12-15');await p.locator('[name=to]').fill('2026-12-15');await p.getByRole('button',{name:'Buscar',exact:true}).click();assert.equal(await count(),1);
  await p.locator('[name=dateType]').selectOption('publication');await p.waitForTimeout(200);assert.equal(await count(),0);
  await p.locator('[name=from]').fill('2027-01-01');await p.getByRole('button',{name:'Buscar',exact:true}).click();assert((await p.locator('#library-status').textContent()).includes('data inicial'));
  await p.getByRole('button',{name:'Limpar filtros',exact:true}).click();await p.waitForTimeout(200);assert.equal(await count(),12);
  await p.locator('[name=tag]').selectOption('Pioneirismo espiritual');await p.waitForTimeout(200);assert.equal(await count(),1);
  await p.locator('[name=q]').fill('<script>bad()</script>');await p.getByRole('button',{name:'Buscar',exact:true}).click();assert.equal(await count(),0);assert(await p.locator('#library-empty').isVisible());assert.equal(await p.locator('script:not([src]):not([type="application/ld+json"])').count(),0);
  await p.getByRole('button',{name:'Limpar filtros',exact:true}).click();await p.waitForTimeout(200);assert.equal(await count(),12);
  await p.keyboard.press('Tab');await q.focus();assert(await q.evaluate(el=>el===document.activeElement&&getComputedStyle(el).outlineStyle==='solid'));
 }else{
  assert.equal(await count(),19);assert(!await p.locator('#library-search').isVisible());
  await p.getByRole('link',{name:'Pioneirismo espiritual: um novo dia para a humanidade',exact:true}).click();await p.locator('summary').click();assert.equal(await p.locator('#transcricao li:visible').count(),664);assert(await p.evaluate(()=>document.documentElement.scrollWidth)<=width,'noJS lecture overflow');
 }
 await p.goto(base+'palestras-ao-vivo/',{waitUntil:'networkidle'});assert((await p.locator('main').textContent()).includes('2 de fevereiro de 2027'));assert(await p.evaluate(()=>document.documentElement.scrollWidth)<=width,'agenda overflow');
 const toggle=p.locator('[data-menu-toggle]');if(js&&await toggle.isVisible())await toggle.click();assert(await p.getByRole('link',{name:'Ingresso',exact:true}).filter({visible:true}).count()===1);
 assert.deepEqual(errors,[]);assert.deepEqual(external,[]);report.push({width,js,passed:true,externalRequests:0});console.log('PASS viewport',width,'JavaScript',js);
 }catch(e){console.log(JSON.stringify({width,js,url:p.url(),errors,status:await p.locator('#library-status').textContent().catch(()=>null)}));throw e;}finally{await c.close();}
 }}finally{await b.close();http?.kill('SIGTERM');fs.writeFileSync(path.join(dir,live?'browser-live.json':server?'browser-server.json':'browser-local.json'),JSON.stringify(report,null,2));}
console.log('PASS',report.length,'viewport/JS combinations; all journeys in each combination');
