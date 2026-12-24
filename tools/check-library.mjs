import assert from 'node:assert/strict';
import fs from 'node:fs';
import {prepare,search,parseQuery} from '../site/assets/library-search.mjs';
import {videos,verifyVideo,recordsFor} from './library-page.mjs';
const data=JSON.parse(fs.readFileSync(new URL('../content/site.json',import.meta.url)));
const records=prepare(recordsFor(data)),v=videos[0];let checks=0;
function test(label,fn){fn();checks++;console.log('PASS',label)}
test('one enriched lecture, existing 17 texts and two recordings preserved',()=>{assert.equal(videos.length,1);assert.equal(records.length,19);assert.equal(records.filter(r=>r.format==='text').length,17);assert.equal(records.filter(r=>r.format==='video').length,2);assert.equal(search(records).results[0].record.id,v.id);});
test('title case/accent normalization',()=>assert.equal(search(records,{q:'PIONEIRISMO',scope:'title'}).results[0].record.id,v.id));
test('spoken phrase and timestamps',()=>{const r=search(records,{q:'"bússola"',scope:'content'}).results.find(x=>x.record.id===v.id);assert(r?.moments.length);assert(r.moments.some(m=>m.startMs>3600000));});
test('body, not only excerpt',()=>{const r=records.find(r=>r.format==='text');const word=r.body.split(' ').find(w=>w.length>8&&!r.description.includes(w)&&!r.title.includes(w));assert(word);assert(search(records,{q:word,scope:'content'}).results.some(x=>x.record.id===r.id));});
test('speaker search and filter',()=>{assert.equal(search(records,{q:'carlos cesar',scope:'speaker'}).results.length,1);assert.equal(search(records,{speaker:'Carlos César'}).results.length,1);assert.equal(search(records,{speaker:'unknown'}).results.length,18);});
test('format/tag/review coverage',()=>{assert.equal(search(records,{format:'video'}).results.length,2);assert.equal(search(records,{tag:'Pioneirismo espiritual'}).results.length,1);assert.equal(search(records,{coverage:'transcript'}).results.length,1);});
test('realization dates distinct from publication',()=>{assert.equal(search(records,{from:'2026-12-15',to:'2026-12-15'}).results.length,1);assert.equal(search(records,{dateType:'publication',from:'2026-12-15',to:'2026-12-15'}).results.length,0);assert(search(records,{from:'2027-01-01',to:'2026-01-01'}).error);});
test('sort/reset/empty/query limits',()=>{assert.notEqual(search(records,{sort:'oldest'}).results[0].record.id,v.id);assert.equal(search(records,{q:'zzzzxxxxxxxx'}).results.length,0);assert.equal(search(records,{}).results.length,19);assert(parseQuery('a '.repeat(500)).length<=20);});
test('unsafe search is data, no regex execution',()=>assert.equal(search(records,{q:'<script>alert(1)</script>'}).results.length,0));
test('phrases across segment boundary (synthetic)',()=>{const r=prepare([{id:'fiction',title:'',description:'',body:'',tags:[],speakers:['Pessoa de teste'],transcriptStatus:'reviewed',segments:[{startMs:0,endMs:1000,text:'estrela azul'},{startMs:1000,endMs:2000,text:'do horizonte'}]}]);assert(search(r,{q:'"azul do horizonte"'}).results[0].moments.length);assert.equal(search(r,{q:'estrela horizonte'}).results.length,1);});
test('unreviewed text and unsafe source rejected',()=>{assert.throws(()=>verifyVideo({...v,source:'javascript:alert(1)'}));assert.throws(()=>verifyVideo({...v,thumbnail:'../../secret.txt'}));assert.throws(()=>verifyVideo({...v,transcript:{status:'pending-source',segments:[{text:'segredo'}]}}));assert.throws(()=>verifyVideo({...v,transcript:{...v.transcript,reviewVersion:null}}));assert.throws(()=>verifyVideo({...v,transcript:{...v.transcript,segments:[{startMs:0,endMs:1,text:'pessoa@example.test'}]}}));});
test('all artifacts originate from sanitized source',()=>{const index=JSON.parse(fs.readFileSync(new URL('../site/assets/library-index.json',import.meta.url))).records.find(r=>r.id===v.id);assert.deepEqual(index.segments,v.transcript.segments);assert.equal(v.transcript.segments.length,664);for(const s of v.transcript.segments){assert(s.endMs>s.startMs);assert(!/\[música\]/.test(s.text));}const html=fs.readFileSync(new URL('../site'+v.path+'index.html',import.meta.url),'utf8');assert.equal((html.match(/data-start=/g)||[]).length,664);assert(!/<iframe|<video|<audio/.test(html));assert(html.includes('noindex,nofollow'));assert(html.includes('Revisão editorial')||html.includes('revisão editorial'));});
test('no transcript export or download control',()=>{
 const html=fs.readFileSync(new URL('../site'+v.path+'index.html',import.meta.url),'utf8');
 assert(!/\sdownload(?:[\s=>])|Baixar transcri|href="[^"]+\.(?:srt|vtt)(?:[?#"])/i.test(html));
 const dir=new URL('../site/assets/transcripts/',import.meta.url);
 assert(!fs.existsSync(dir)||fs.readdirSync(dir).length===0,'no legacy transcript export in deploy output');
 assert(html.includes('Ler transcrição revisada'));
});
console.log(checks,'library test groups passed');
