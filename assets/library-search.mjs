// Pure, bounded search over public, reviewed records. Used in the browser and tests.
export const normalize = value => String(value??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLocaleLowerCase('pt-BR').replace(/\s+/g,' ').trim();
export function parseQuery(value) {
 const q=normalize(String(value??'').slice(0,200));
 return [...q.matchAll(/"([^"]+)"|([^\s"]+)/g)].map(m=>m[1]||m[2]).slice(0,20);
}
export function prepare(records) {
 return records.map(r=>({...r,_index:{title:normalize(r.title),description:normalize(r.description),body:normalize(r.body),speaker:normalize(r.speakers.join(' ')),tags:normalize(r.tags.join(' '))},_transcript:normalize((r.segments||[]).map(s=>s.text).join(' ')),_segments:(r.segments||[]).map(s=>({...s,_text:normalize(s.text)}))}));
}
const has=(text,terms)=>terms.every(t=>text.includes(t));
export function search(records, filters={}) {
 const terms=parseQuery(filters.q);const matches=[];
 const allowedDate=['lecture','publication'].includes(filters.dateType)?filters.dateType:'lecture';
 const start=/^\d{4}-\d{2}-\d{2}$/.test(filters.from||'')?filters.from:'';
 const end=/^\d{4}-\d{2}-\d{2}$/.test(filters.to||'')?filters.to:'';
 if(start&&end&&start>end)return {error:'A data inicial deve ser anterior ou igual à final.',results:[]};
 for(const r of records){
  if(filters.format&&r.format!==filters.format)continue;
  if(filters.tag&&!r.tags.includes(filters.tag))continue;
  if(filters.speaker==='unknown'&&r.speakers.length)continue;
  if(filters.speaker&&filters.speaker!=='unknown'&&!r.speakers.includes(filters.speaker))continue;
  if(filters.coverage==='transcript'&&r.transcriptStatus!=='reviewed')continue;
  const day=(allowedDate==='lecture'?r.lectureDate:r.publishedAt)?.slice(0,10)||'';
  if((start||end)&&(!day||(start&&day<start)||(end&&day>end)))continue;
  const scope=['title','content','speaker','all'].includes(filters.scope)?filters.scope:'all';
  const i=r._index;const parts=scope==='title'?[['Título',i.title]]:scope==='speaker'?[['Palestrante',i.speaker]]:scope==='content'?[['Descrição',i.description],['Texto',i.body]]:[['Título',i.title],['Descrição',i.description],['Texto',i.body],['Palestrante',i.speaker],['Tema',i.tags]];
  const fields=terms.length?parts.filter(([,text])=>has(text,terms)).map(([label])=>label):[];
  const moments=[];
  const withSpeech=['all','content'].includes(scope)&&r.transcriptStatus==='reviewed';
  const broad=has(parts.map(([,text])=>text).join(' ')+(withSpeech?' '+r._transcript:''),terms);
  if(terms.length&&withSpeech&&has(r._transcript,terms))fields.push('Fala');
  if(terms.length&&withSpeech){
   const candidates=[];
   for(let n=0;n<r._segments.length;n++){
    const a=r._segments[n],b=r._segments[n+1];
    const window=a._text+(b&&b.startMs-a.endMs<=1500?' '+b._text:'');
    const own=terms.filter(t=>a._text.includes(t)).length;
    const across=has(window,terms)&&!has(a._text,terms);
    if(has(a._text,terms)||across||(broad&&own))candidates.push({...a,text:(across?a.text+' '+b.text:a.text).slice(0,240),rank:across?terms.length:own});
   }
   candidates.sort((a,b)=>b.rank-a.rank||a.startMs-b.startMs);
   for(const m of candidates){if(!moments.some(x=>Math.abs(x.startMs-m.startMs)<4000))moments.push(m);if(moments.length===5)break;}
  }
  if(terms.length&&!broad&&!moments.length)continue;
  const score=(fields.includes('Título')?10:0)+(fields.includes('Palestrante')?6:0)+fields.length+moments.length*2;
  matches.push({record:r,fields,moments,score});
 }
 const date=r=>(r.lectureDate||r.publishedAt||'').slice(0,10);
 matches.sort((a,b)=>{
  const ad=date(a.record),bd=date(b.record);
  const cmp=!ad&&!bd?0:!ad?1:!bd?-1:filters.sort==='oldest'?ad.localeCompare(bd):bd.localeCompare(ad);
  return (filters.sort==='relevance'&&terms.length?b.score-a.score:0)||cmp||a.record.title.localeCompare(b.record.title,'pt-BR');
 });
 return {error:null,results:matches};
}
