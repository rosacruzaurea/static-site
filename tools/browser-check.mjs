/** Optional browser checks. Requires an existing Playwright installation and an authorized CDP browser.
 *  Fully offline fixture: no public site or private HTTP endpoint is requested by pages.
 */
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
const modulePath=process.env.PLAYWRIGHT_MODULE;
if(!modulePath||!(process.env.CDP_URL || process.env.BROWSER_EXECUTABLE))throw new Error('Set PLAYWRIGHT_MODULE and CDP_URL to existing authorized tooling.');
const {chromium}=await import(pathToFileURL(modulePath));
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const site=path.join(root,'site');const evidence=path.join(root,'evidence');fs.mkdirSync(evidence,{recursive:true});
const data=JSON.parse(fs.readFileSync(path.join(root,'content/site.json'),'utf8'));
const browser=process.env.BROWSER_EXECUTABLE?await chromium.launch({executablePath:process.env.BROWSER_EXECUTABLE,chromiumSandbox:true}):await chromium.connectOverCDP(process.env.CDP_URL,{timeout:20000});
const context=await browser.newContext({viewport:{width:1365,height:900},locale:'pt-BR',timezoneId:'America/Sao_Paulo'});
context.setDefaultTimeout(5000);
const base='https://static-site.test';const failures=[];const blocked=[];const consoleErrors=[];const results=[];
const types={'.svg':'image/svg+xml','.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.woff2':'font/woff2','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.jpeg':'image/jpeg'};
const fulfill=async route=>{
 const u=new URL(route.request().url());
 if(u.origin!==base){blocked.push(u.origin);await route.abort();return;}
 let file=path.resolve(site,'.'+decodeURIComponent(u.pathname));
 if(!file.startsWith(site+path.sep)&&file!==site){await route.fulfill({status:403,body:''});return;}
 if(fs.existsSync(file)&&fs.statSync(file).isDirectory())file=path.join(file,'index.html');
 if(!fs.existsSync(file)){failures.push('Missing fixture: '+u.pathname);await route.fulfill({status:404,body:''});return;}
 await route.fulfill({status:200,contentType:types[path.extname(file)]||'text/plain',body:fs.readFileSync(file)});
};
await context.route('**/*',fulfill);
const page=await context.newPage();page.on('pageerror',error=>consoleErrors.push(error.message));page.on('console',message=>{if(message.type()==='error')consoleErrors.push(message.text());});
const check=(value,description)=>{results.push({description,passed:Boolean(value)});if(!value)failures.push(description);};
try{
 const representatives=['/','/sobre/','/enderecos/','/biblioteca-de-palestras/','/carta-aberta-aos-buscadores-da-verdade/','/politica-de-privacidade/',data.articles[0].path,'/enderecos/#campinas'];
 for(const width of [1365,390,320]){
  await page.setViewportSize({width,height:900});
  for(const route of representatives){
   await page.goto(base+route,{waitUntil:'load'});
   const state=await page.evaluate(()=>({overflow:document.documentElement.scrollWidth>innerWidth+1,brokenImages:[...document.images].filter(i=>i.complete&&i.naturalWidth===0).map(i=>i.src),h1:document.querySelectorAll('h1').length}));
   check(!state.overflow,`${width}px ${route}: no horizontal overflow`);
   check(!state.brokenImages.length,`${width}px ${route}: no failed loaded images`);
   check(state.h1===1,`${width}px ${route}: one h1`);
   if(route==='/carta-aberta-aos-buscadores-da-verdade/'){
    const button=page.locator('.rc-letter-download');
    check(await button.isVisible() && !await button.locator('mark').count(),width+'px PDF button visible without inline highlight');
   }
   if([1365,390].includes(width)&&['/','/biblioteca-de-palestras/','/enderecos/'].includes(route)){
    await page.evaluate(async()=>{for(const img of document.images){if(!img.closest('[hidden]')){img.loading='eager';await img.decode().catch(()=>{});}}});
    await page.screenshot({path:path.join(evidence,(route==='/'?'home':route.split('/')[1])+'-'+width+'.png'),fullPage:true});
   }
  }
 }
 await page.setViewportSize({width:390,height:844});await page.goto(base+'/');
 const menu=page.locator('[data-menu-toggle]');await menu.click();
 check(await menu.getAttribute('aria-expanded')==='true','Mobile menu opens');
 await page.keyboard.press('Escape');check(await menu.getAttribute('aria-expanded')==='false','Escape closes menu');
 check(await menu.evaluate(el=>el===document.activeElement),'Menu focus restored');
 await menu.click();await page.getByRole('navigation',{name:'Navegação principal'}).getByRole('link',{name:'Biblioteca',exact:true}).click();
 check(new URL(page.url()).pathname==='/biblioteca-de-palestras/','Mobile menu navigation');
 for(const item of data.events){
  const recording=page.locator('.rc-recordings a[href="'+item.recording+'"]');
  check(await recording.isVisible()&&(await recording.innerText()).includes(item.title),'Library recording '+item.day);
 }
 const search=page.getByRole('searchbox');await search.fill('monada');
 check(await page.locator('[data-search]:visible').count()===1,'Library search ignores accents');
 await search.fill('<img src=x onerror=alert(1)>');
 check(await page.locator('[data-search]:visible').count()===0,'Library empty state on unmatched input');
 check(await page.locator('[data-empty]').isVisible(),'Library empty-state message visible');
 check(await page.getByRole('searchbox',{name:'Buscar nos textos'}).isVisible(),'Search is explicitly limited to texts');
 const videoTargets=await page.locator('.rc-recordings > a:visible').evaluateAll(links=>links.map(a=>a.href));
 const expectedVideoTargets=[...data.events.map(event=>event.recording),'https://www.youtube.com/@rosacruzaurea/streams'];
 check(videoTargets.length===expectedVideoTargets.length && expectedVideoTargets.every(href=>videoTargets.includes(href)),'Video links remain accessible with no text matches');
 check(await page.locator('img[src="x"]').count()===0,'Search input is not interpreted as HTML');
 await page.getByRole('button',{name:'Limpar filtros'}).click();
 check(await page.locator('[data-search]:visible').count()===data.articles.length,'Clear restores complete library');
 await page.getByLabel('Tema',{exact:true}).selectOption('harmonia');
 check(await page.locator('[data-search]:visible').count()===data.articles.filter(a=>a.categories.includes('harmonia')).length,'Library category filter');
 await page.reload();check(await page.getByLabel('Tema',{exact:true}).inputValue()==='harmonia','Filter persists in URL on reload');
 await page.goto(base+'/enderecos/');await page.getByRole('searchbox').fill('sao paulo');
 check(await page.locator('[data-search]:visible').count()>=1,'Directory search ignores accents');
 await page.getByRole('button',{name:'Limpar filtros'}).click();await page.getByLabel('Filtrar por estado',{exact:true}).selectOption('CE');
 check(await page.locator('[data-search]:visible').count()===2,'Directory state filter');
 await page.getByRole('searchbox').fill('zzzzxx');check(await page.locator('[data-empty]').isVisible(),'Directory empty state');
 await page.goto(base+'/');await page.getByRole('button',{name:'Próximo destaque',exact:true}).click();
 check(await page.locator('[data-slide]:visible h2').textContent()==='Compreenda','Carousel next');
 await page.getByRole('button',{name:'Destaque anterior',exact:true}).click();
 check(await page.locator('[data-slide]:visible h2').textContent()==='Desperte','Carousel previous');
 await page.getByRole('button',{name:'Mostrar Transforme'}).click();
 check(await page.locator('[data-slide]:visible h2').textContent()==='Transforme','Carousel direct navigation');
 await page.keyboard.press('ArrowRight');check(await page.locator('[data-slide]:visible h2').textContent()==='Desperte','Carousel keyboard wrap');
 check(await page.locator('[data-event-date]').count()===data.events.length,'Home includes the full cycle');
 await page.getByRole('link',{name:'Comece a sua jornada'}).click();
 check(new URL(page.url()).pathname==='/autoconhecimento-e-espiritualidade/','Primary call to action navigation');
 check(await page.getByRole('link',{name:'Quero meu acesso gratuito'}).getAttribute('href')===data.signupUrl,'Signup uses official destination');
 check(await page.locator('input').count()===0,'Signup does not collect data locally');
 await page.goto(base+data.articles[0].path);
 check((await page.getByRole('link',{name:'Assistir à palestra no YouTube'}).getAttribute('href')).includes(data.articles[0].videos[0]),'Video destination preserved');
 check(await page.locator('iframe').count()===0,'No implicit video embed');
 for(const width of [390,1365]){
  await page.setViewportSize({width,height:850});
  await page.goto(base+'/enderecos/');
  const pins=page.locator('.rc-marker');
  await pins.first().waitFor();
  const count=()=>pins.evaluateAll(ps=>ps.reduce((n,p)=>n+(Number(p.innerText)||1),0));
  check(await count()===24 && await page.locator('.rc-unit:visible').count()===24,width+'px: map, list and directory agree');
  const outline=page.locator('.leaflet-image-layer');
  const start=(await outline.boundingBox()).width;
  await page.locator('.rc-map-cluster').first().click();
  await page.waitForFunction(w=>document.querySelector('.leaflet-image-layer').getBoundingClientRect().width>w,start);
  check(await count()===24,'Cluster zoom preserves records');
  await page.locator('#rc-uf').selectOption('CE');
  check(await page.locator('#rc-city option').count()===3,'Only the two CE cities and the default option');
  await page.locator('#rc-city').selectOption('Fortaleza');
  check(await pins.count()===1 && (await pins.first().getAttribute('aria-label')).includes('Nova Luz'),'Only Nova Luz in Fortaleza');
  await page.locator('#rc-clear').click();
  for(const [path,unit] of Object.entries(data.units)){
    await page.locator('#rc-city').selectOption(unit.city);
    const card=page.locator('.rc-unit:visible');
    const marker=pins.first();
    const title=await marker.getAttribute('aria-label');
    const mapWidth=(await page.locator('#rc-map').boundingBox()).width;
    const layerWidth=(await outline.boundingBox()).width;
    const label=page.locator('.leaflet-tooltip');
    const rect=await label.boundingBox();
    const frame=await page.locator('#rc-map').boundingBox();
    check(layerWidth<=mapWidth*4 && rect.height<=58 && rect.y>=frame.y && rect.x>=frame.x &&
          rect.x+rect.width<=frame.x+frame.width && (await label.innerText()).includes(unit.city),
          width+'px: regional scale and city label for '+unit.city);
    const href=await card.locator('.rc-detail').getAttribute('href');
    const route=await card.locator('.rc-route').getAttribute('href');
    check(await pins.count()===1 && title===unit.name && href==='#'+unit.id && await card.getAttribute('id')===unit.id &&
          new URL(route).searchParams.get('destination')===unit.point.join(','),width+'px: '+path+' marker, record and directions');
  }
  await page.locator('#rc-city').selectOption('Jarinu');
  await pins.first().click();
  check((await page.locator('.leaflet-popup').innerText()).includes('Jarinu'),'Marker opens corresponding popup');
  await page.locator('#rc-query').fill('zzzzz');
  check(await pins.count()===0,'Map has no stale results');
  await page.locator('#rc-clear').click();
  check(await pins.count()>1,'Map restored on reset');
 }
 check(blocked.length===0,'No third-party automatic requests');
 check(consoleErrors.length===0,'No JavaScript or console errors');
 await context.setOffline(true);await page.goto(base+'/biblioteca-de-palestras/');
 check(await page.locator('h1').innerText()==='Biblioteca de Palestras','Offline fixture readable');
 const noJS=await browser.newContext({javaScriptEnabled:false,viewport:{width:390,height:844}});
 await noJS.route('**/*',fulfill);
 try{
  const fallback=await noJS.newPage();await fallback.goto(base+'/biblioteca-de-palestras/');
  check(await fallback.locator('[data-search]:visible').count()===data.articles.length,'No JavaScript: entire library readable');
  check(await fallback.getByRole('navigation',{name:'Navegação principal'}).isVisible(),'No JavaScript: mobile navigation visible');
  check(await fallback.locator('[data-filter-form]:visible').count()===0,'No JavaScript: inactive filters are not shown');
  await fallback.locator('#site-navigation').getByRole('link',{name:'Endereços',exact:true}).click();
  check(await fallback.locator('[data-search]:visible').count()===data.locations.length,'No JavaScript: directory accessible');
 }finally{await noJS.close();}
}catch(error){failures.push('Runner: '+error.message);
}finally{
 await context.close();await browser.close();
 fs.writeFileSync(path.join(evidence,'browser-results.json'),JSON.stringify({fixture:'Offline HTML/CSS/JS served in-memory; not a deployed site',browser:'Installed Google Chrome; isolated context',results,failures,consoleErrors,blocked},null,2)+'\n');
 console.log(JSON.stringify({checks:results.length,passed:results.filter(x=>x.passed).length,failures,consoleErrors,blocked},null,2));
}
if(failures.length)process.exitCode=1;
