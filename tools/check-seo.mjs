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
const titles=new Set(), descriptions=new Set(), targets=new Set();
for(const {path,file} of routes){
 const html=load(file),canonical=primary(path);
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
 assert(!/(?:@@|@assets|secret[_-]token|api\.soundcloud|soundcloud\.com[^"]+\/s-|wp-admin|<iframe|\ssrc="(?:[a-z]+:|\/\/))/i.test(html),path);
 for(const [,href] of html.matchAll(/<a [^>]*href="([^"]+)"/g)){
  if(!href.startsWith('#')&&!href.includes(':') && !href.startsWith('//')){
   const target=new URL(href,base+path);
   if(target.pathname!==path)targets.add(base+target.pathname);
  }
 }
 const item=data.articles.find(a=>primary(a.path)===canonical);
 if(item){
   assert(graph.some(z=>z['@type']==='Article'));
   assert(html.includes(item.videos[0])&&(!item.start ||html.includes('&amp;t='+item.start+'s')),path);
 }
}
const orphans=sitemap.filter(p=>!targets.has(p));
console.log({pages:routes.length,sitemap:sitemap.length,distinctTitles:titles.size,orphans,release});
assert.deepEqual(orphans,[]);
