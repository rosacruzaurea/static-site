// SEO and privacy invariants for preview and optional separate release output.
import fs from 'node:fs';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';
import {primary,discoverable} from './visual.mjs';
const release=process.argv.includes('--release');
const site=new URL(release?'../dist/':'../site/',import.meta.url);
const load=name=>fs.readFileSync(fileURLToPath(new URL(name,site)),'utf8');
const base='https://rosacruzaurea.org.br';
const routes=JSON.parse(load('../docs/routes.json'));
const data=JSON.parse(load('../content/site.json'));
const paths=new Set(routes.map(r=>r.path));
const sitemap=[...load('sitemap.xml').matchAll(/<loc>(.*?)<\/loc>/g)].map(m=>m[1]);
assert.deepEqual(sitemap,[...paths].filter(discoverable).sort().map(p=>base+p));
const oldDirectory='/localizador-enderecos/';
assert(!paths.has(oldDirectory));
const redirect=load('localizador-enderecos/index.html');
assert(redirect.includes('http-equiv="refresh" content="0;url=../enderecos/"'));
assert(redirect.includes('href="../enderecos/"')&&!redirect.includes('<article'));
const rules=JSON.parse(load('../docs/redirects-addresses.json'));
assert.equal(rules.length,25);
const addresses=load('enderecos/index.html');
for(const [old,unit] of Object.entries(data.units)){
 const target='/enderecos/#'+unit.id;
 const html=load(old.slice(1)+'index.html');
 assert(!paths.has(old)&&!sitemap.includes(base+old));
 assert(rules.some(r=>r.from===old&&r.to===target&&r.status===301));
 assert(html.includes('http-equiv="refresh" content="0;url=../..'+target+'"'));
 assert(html.includes('href="../..'+target+'"')&&!html.includes('<article'));
 assert(html.includes('rel="canonical" href="'+base+'/enderecos/"'));
 assert.equal(html.includes('noindex'),!release);
 const location=data.locations.find(item=>item.path===old);
 const details=addresses.split('<article id="'+unit.id+'"')[1]?.split('</article>')[0];
 assert(details && details.includes('href="#'+unit.id+'"'));
 assert(details.includes('class="rc-address">'+unit.address+'</span>'),old);
 const contacts=unit.contacts||[unit];
 const phones=contacts.filter(c=>c.phone).map(c=>c.phone.replace(/\D/g,''));
 assert.deepEqual([...details.matchAll(/href="tel:([^"]+)"/g)].map(m=>m[1]),phones,old);
 assert(!/Na ficha da unidade:|Telefone (da ficha|do localizador):/.test(details),old);
 for(const param of ['query','destination'])assert(details.includes('&amp;'+param+'='+encodeURIComponent(unit.point.join(','))+'"'),old);
 for(const hour of location.groups.find(g=>g.heading==='Horário de Funcionamento').lines)assert(details.includes(hour),old);
 assert(addresses.includes('<article id="'+unit.id+'" class="rc-unit"'));
}
const titles=new Set(), descriptions=new Set(), targets=new Set();
const orgID=base+'/#organization';
const institution='Lectorium Rosicrucianum';
const siteAuthor=node=>assert.equal(node?.author?.['@id'],orgID,node?.['@id']);
const sections=new Map(),legacy=new Map();
const credited=new Set();
for(const {path,file} of routes){
 const html=load(file),canonical=primary(path);
 assert(!/<a [^>]*href="[^"]*enderecos\/[a-z0-9-]+\//.test(html),path+': link directly to the section, not a legacy URL');
 assert(!html.includes('localizador-enderecos/'),path+': no navigation to retired directory');
 if(/^\/(enderecos|estados|categoria_endereco)\/[^/]+\/$/.test(path)){
   const returns=[...html.matchAll(/<a [^>]*href="([^"]+)"[^>]*>[\s\S]*?<\/a>/g)]
     .filter(([tag])=>tag.includes('Voltar para todas as regiões'));
   assert.equal(returns.length,2,path);
   for(const [,href] of returns)assert.equal(new URL(href,base+'/static-site'+path).href,base+'/static-site/enderecos/',path);
 }
 const get=re=>{const m=[...html.matchAll(re)];assert.equal(m.length,1,path+' '+re);return m[0][1]};
 assert(paths.has(canonical));
 assert.equal(get(/<link rel="canonical" href="(.*?)"/g),base+canonical);
 assert.equal(get(/property="og:url" content="(.*?)"/g),base+canonical);
 const allowed=release&&discoverable(path);
 assert.equal(get(/name="robots" content="(.*?)"/g),allowed?'index,follow,max-image-preview:large':'noindex,nofollow');
 const title=get(/<title>(.*?)<\/title>/g);
 const desc=get(/name="description" content="(.*?)"/g);
 if(canonical===path){
   assert(title && !titles.has(title),path);
   assert(desc && !descriptions.has(desc),path);
   titles.add(title);descriptions.add(desc);
 }
 const graph=JSON.parse(get(/<script type="application\/ld\+json">([^<]*)<\/script>/g))['@graph'];
 assert.equal(graph[0].url,base+canonical);
 if(path==='/enderecos/'){
   const items=graph[0].mainEntity.itemListElement;
   assert.deepEqual(items.map(v=>v.item.address),Object.values(data.units).map(u=>u.address));
   assert.deepEqual(items.map(v=>v.item.url),Object.values(data.units).map(u=>base+'/enderecos/#'+u.id));
 }
 const org=graph.filter(z=>z['@type']==='Organization');
 assert.equal(org.length,1,path);
 assert.equal(org[0]['@id'],orgID);
 assert.equal(org[0].name,institution);
 assert.equal(org[0].alternateName,'Rosacruz Áurea');
 assert.equal(get(/<meta name="author" content="([^"]+)"/g),institution);
 siteAuthor(graph[0]);
 if(path==='/')siteAuthor(graph.find(z=>z['@type']==='WebSite'));
 if(path==='/sobre/'){
   assert.equal(graph[0]['@type'],'AboutPage');
   for(const role of ['about','mainEntity'])assert.equal(graph[0][role]['@id'],orgID);
 }
 const heads=[...html.matchAll(/<h[2-4]\b[^>]*\sid="([^"]+)"[^>]*>/g)].map(m=>m[1]);
 const anchors=[...html.matchAll(/<h([2-4])\b[^>]*\sid="([^"]+)"[^>]*><a class="rc-permalink" href="#([^"]+)"/g)];
 for(const [,level,key,ref] of anchors)assert.equal(key,ref,path);
 assert.deepEqual(anchors.map(m=>m[2]),heads,path);
 assert.equal(new Set(heads).size,heads.length,path);
 if(path!==canonical)legacy.set(path,heads);
 else sections.set(path,heads);
 if(path==='/sobre/'||path.startsWith('/conferencias/'))assert(heads.length>0,path);
 assert(!/(?:@@|@assets|secret[_-]token|api\.soundcloud|soundcloud\.com[^"]+\/s-|wp-admin|<iframe|\ssrc="(?:[a-z]+:|\/\/))/i.test(html),path);
 for(const [,href] of html.matchAll(/<a [^>]*href="([^"]+)"/g)){
  if(!href.startsWith('#')&&!href.includes(':') && !href.startsWith('//')){
   const target=new URL(href,base+path);
   if(target.pathname!==path)targets.add(base+target.pathname);
  }
 }
 const item=data.articles.find(a=>primary(a.path)===canonical);
 if(item){
   const article=graph.find(z=>z['@type']==='Article');
   siteAuthor(article);
   assert.equal(article.author.name,institution);
   assert.equal(article.author['@type'],'Organization');
   assert(heads.length>0,path);
   credited.add(canonical);
   assert(html.includes(item.videos[0])&&(!item.start ||html.includes('&amp;t='+item.start+'s')),path);
 }
}
for(const [path,keys] of legacy)assert.deepEqual(keys,sections.get(primary(path)),path);
assert.equal(credited.size,data.articles.length);
assert(sections.get('/sobre/').includes('proposta-de-trabalho'));
assert(sections.get('/autoconhecimento/qual-o-metodo/').includes('para-alem-do-conhecimento-intelectual'));
console.log({creditedArticles:credited.size,sections:[...sections.values()].flat().length});
const orphans=sitemap.filter(p=>!targets.has(p));
console.log({pages:routes.length,sitemap:sitemap.length,distinctTitles:titles.size,orphans,release});
assert.deepEqual(orphans,[]);
