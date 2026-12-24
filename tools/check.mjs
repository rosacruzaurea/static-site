import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const site=path.join(root,'site');
const routes=JSON.parse(fs.readFileSync(path.join(root,'docs/routes.json'),'utf8'));
const failures=[];let references=0;
const assert=(condition,message)=>{if(!condition)failures.push(message);};
for(const route of routes){
 const filename=path.join(site,route.file);const html=fs.readFileSync(filename,'utf8');
 assert((html.match(/<h1(?:\s|>)/g)||[]).length===1,route.path+': exactly one h1');
 assert(html.includes('<html lang="pt-BR">'),route.path+': language');
 assert(html.includes('name="robots" content="noindex,nofollow"'),route.path+': review-only indexing');
 assert(!/<(?:iframe|object|embed)\b/i.test(html),route.path+': no automatic embeds');
 const inert=html.replace(/<script type="application\/ld\+json">([^<]*)<\/script>/g,(_,json)=>{JSON.parse(json);return "";});
 assert(!/\son\w+\s*=|javascript:|<script(?![^>]*src=)/i.test(inert),route.path+': no inline executable content');
 const ids=[...html.matchAll(/\sid="([^"]+)"/g)].map(m=>m[1]);
 assert(ids.length===new Set(ids).size,route.path+': duplicate IDs');
 for(const match of html.matchAll(/\s(?:href|src)="([^"]+)"/g)){
  const value=match[1];
  if(/^(https:\/\/|mailto:|tel:)/.test(value))continue;
  assert(!value.startsWith('http://'),route.path+': insecure URL');
  const [url,fragment]=value.split('#');
  let target=url?path.resolve(path.dirname(filename),url.split('?')[0]):filename;
  assert(target===site||target.startsWith(site+path.sep),route.path+': local path outside site');
  if(fs.existsSync(target)&&fs.statSync(target).isDirectory())target=path.join(target,'index.html');
  assert(fs.existsSync(target),route.path+': missing '+value);
  if(fragment && fs.existsSync(target))assert(fs.readFileSync(target,'utf8').includes(`id="${fragment}"`),route.path+': broken fragment '+value);
  references++;
 }
 assert(!/Lorem ipsum|Título do slide|\[email protected\]/i.test(html),route.path+': placeholder content');
 assert(!/(?:github_pat_|ghp_)[A-Za-z0-9_]{20,}|-----BEGIN [^-]*PRIVATE KEY-----/.test(html),route.path+': credential pattern');
}
const data=JSON.parse(fs.readFileSync(path.join(root,'content/site.json'),'utf8'));
assert(data.articles.every(a=>a.body.length>100&&a.videos.length>0),'article body/video migration');
assert(data.events.length===2 && new Set(data.events.map(e=>e.day)).size===2,'December source: two distinct events');
for(const file of ['index.html']){
 const html=fs.readFileSync(path.join(site,file),'utf8');
 assert(!/@@EVENT|>Participe|data-event-end/.test(html),file+': no expired invitation or placeholder');
 for(const event of data.events){
  const part=html.split('data-event-date="'+event.day+'"')[1]?.split('</a>')[0];
  assert(part?.includes('datetime="'+event.day+'"') && part.includes(event.title) && part.includes('href="'+event.recording+'"'),file+': event title/date/video '+event.day);
 }
}
const library=JSON.parse(fs.readFileSync(path.join(site,'assets/library-index.json'),'utf8'));
for(const event of data.events)assert(library.records.some(r=>r.format==='video'&&r.lectureDate===event.day&&r.source===event.recording),'recording preserved in unified library '+event.day);
const agenda=fs.readFileSync(path.join(site,'palestras-ao-vivo/index.html'),'utf8');
assert(agenda.includes('2 de fevereiro de 2027')&&agenda.includes('20h')&&agenda.includes('terças-feiras'),'approved return date/time');
assert(!data.events.some(ev=>agenda.includes(ev.recording)),'past recordings are not upcoming events');
assert(agenda.includes('youtube.com/@rosacruzaurea/streams'),'agenda uses official scheduled/live channel, not signup');
assert(Object.values(data.units).every(u=>u.address && u.address.includes(u.cep) && u.address.includes(u.district)),'address presence');
const unitPaths=Object.keys(data.units).sort();
const mapped=routes.map(r=>r.path).filter(path=>/^\/enderecos\/[^/]+\/$/.test(path)).sort();
const indexed=[...fs.readFileSync(path.join(site,'sitemap.xml'),'utf8').matchAll(/<loc>https:\/\/rosacruzaurea\.org\.br(\/enderecos\/[^/]+\/)<\/loc>/g)].map(m=>m[1]).sort();
const actual=fs.readdirSync(path.join(site,'enderecos'),{withFileTypes:true}).filter(d=>d.isDirectory()&&fs.existsSync(path.join(site,'enderecos',d.name,'index.html'))).map(d=>'/enderecos/'+d.name+'/').sort();
assert(!mapped.length&&!indexed.length,'old units are redirects only');
for(const list of [actual,data.locations.map(l=>l.path).sort()]){
 assert(unitPaths.length===24 && JSON.stringify(list)===JSON.stringify(unitPaths),'directory, route files, map, sitemap and catalog must match');
}
const report={pages:routes.length,localReferences:references,articles:data.articles.length,locations:data.locations.length,failures};
console.log(JSON.stringify(report,null,2));
if(failures.length)process.exitCode=1;

if(!failures.length) await import('./check-seo.mjs');
