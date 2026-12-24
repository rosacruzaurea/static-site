import {prepare,search} from './library-search.mjs';
const form=document.querySelector('#library-search');
if(form){
 const status=document.querySelector('#library-status'),grid=document.querySelector('#library-results'),more=document.querySelector('#library-more'),empty=document.querySelector('#library-empty');
 const cards=new Map([...grid.children].map(el=>[el.dataset.libraryRecord,el]));
 const keys=['q','scope','format','tag','speaker','dateType','from','to','sort','coverage'];
 let records=[],limit=12,current=[],timer;
 function readURL(){const p=new URLSearchParams(location.search);for(const k of keys){const el=form.elements[k];el.value=p.get(k)||el.querySelector?.('option')?.value||'';if(el.tagName==='SELECT'&&el.selectedIndex<0)el.selectedIndex=0;}}
 function filters(){return Object.fromEntries(keys.map(k=>[k,form.elements[k].value]));}
 function saveURL(f){const p=new URLSearchParams();for(const k of keys)if(f[k]&&f[k]!==form.elements[k].querySelector?.('option')?.value)p.set(k,f[k]);history.replaceState(null,'',location.pathname+(p.size?'?'+p:'')+location.hash);}
 function show(){
  for(const card of cards.values())card.hidden=true;
  for(const {record,fields,moments} of current.slice(0,limit)){
   const card=cards.get(record.id);if(!card)continue;
   card.hidden=false;grid.append(card);
   const hits=card.querySelector('.lib-hits');hits.replaceChildren();
   if(fields.length){const p=document.createElement('p');p.className='lib-meta';p.textContent='Encontrado em: '+fields.join(', ');hits.append(p);}
   for(const m of moments){const p=document.createElement('p'),a=document.createElement('a');const s=Math.floor(m.startMs/1000),clock=[Math.floor(s/3600),Math.floor(s/60)%60,s%60].filter((_,i)=>i||s>=3600).map((v,i)=>i?String(v).padStart(2,'0'):v).join(':');
    const dest=new URL(card.querySelector('h2 a').href);dest.search='?t='+s;dest.hash='fala-'+m.startMs;
    a.href=dest.href;a.textContent=clock+' · '+m.text;p.append(a);hits.append(p);
   }
  }
  more.hidden=current.length<=limit;empty.hidden=!!current.length;
 }
 function run(update=true){const f=filters(),r=search(records,f);current=r.results;limit=12;show();status.textContent=r.error||`${current.length} conteúdo${current.length===1?'':'s'} encontrado${current.length===1?'':'s'}. ${Math.min(limit,current.length)} exibido${Math.min(limit,current.length)===1?'':'s'}.`;if(update)saveURL(f);}
 try{
  const res=await fetch(new URL('./library-index.json',import.meta.url),{credentials:'omit',referrerPolicy:'no-referrer'});if(!res.ok)throw Error('Index unavailable');
  const data=await res.json();if(data.schemaVersion!==1)throw Error('Incompatible index');records=prepare(data.records);form.hidden=false;readURL();run(false);
  form.addEventListener('submit',e=>{e.preventDefault();clearTimeout(timer);run();});
  form.addEventListener('input',()=>{clearTimeout(timer);timer=setTimeout(()=>run(),180);});
  form.addEventListener('change',()=>{clearTimeout(timer);run();});
  form.addEventListener('reset',()=>{clearTimeout(timer);setTimeout(()=>run(),0);});
  more.addEventListener('click',()=>{limit+=12;show();status.textContent=`${current.length} conteúdos encontrados. ${Math.min(limit,current.length)} exibidos.`;});
  window.addEventListener('popstate',()=>{readURL();run(false);});
 }catch{status.textContent='A busca não pôde ser carregada. Todos os conteúdos continuam disponíveis abaixo.';form.hidden=true;for(const c of cards.values())c.hidden=false;more.hidden=true;empty.hidden=true;}
}
