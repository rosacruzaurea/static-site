// Static, script-free fragments. All local URLs are resolved relative to the Pages mount.
import fs from 'node:fs';
import {fileURLToPath} from 'node:url';
const dir=fileURLToPath(new URL('../content/visual/',import.meta.url));
const read = name=>fs.readFileSync(dir+name,'utf8');
const {pages,aliases,routes,labels}=JSON.parse(read('pages.json'));
const catalog=JSON.parse(read('catalog.json'));
const header=read('header.html'), footer=read('footer.html');
export const extraRoutes=routes;
export const primary=path=>aliases[path]||path;
export function discoverable(path){
 return primary(path)===path && !/^\/(tag|author|servico-templario|biblioteca-de-servicos-e-conferencias|localizador-enderecos|autoconhecimento-e-espiritualidade)\//.test(path)
}
const label=s=>s.replaceAll('-',' ').replace(/^./,c=>c.toUpperCase());
const group=path=>path.split('/')[1];
const cards=/<article class="elementor-post [\s\S]*?<\/article>/g;
const href=block=>block.match(/href="https:\/\/rosacruzaurea.org.br(\/[^"]*)"/)?.[1];
function archive(route, data, e){
 const [,kind,key]=route.split('/');
 const units=['estados','categoria_endereco'].includes(kind);
 const tags=kind==='tag';
 const library=tags?'/tag/alma/':units?'/estados/sao-paulo/':'/category/autoconhecimento/';
 const ref=pages[library];
 const title=labels[route]||label(key);
 const recordSet=tags?'/author/rosacruz-aurea/':units?'/localizador-enderecos/':'/biblioteca-de-palestras/';
 const source=read(pages[recordSet].template);
 const pattern=tags?/<article class="blog-entry [\s\S]*?<\/article>/g:cards;
 const entries=(source.match(pattern)||[]).filter(block=>{
   if(!units&&!tags&&!block.includes('elementor-post__card'))return false;
   return catalog[href(block)]?.includes(kind+'-'+key);
 });
 if(!entries.length)throw Error('Empty collection '+route);
 let first=true;
 const selected=read(ref.template).replace(pattern,block=>{
   if(!tags&&!units&&!block.includes('elementor-post__card'))return block;
   if(!first)return '';
   first=false;
   return entries.join('\n');
 }).replace(/(<h1[^>]*>)[^<]*(<\/h1>)/,'$1'+e(title)+'$2')
   .replace(/(<li class="trail-item trail-end"><span><a href=")[^"]+(">)[^<]+/, '$1https://rosacruzaurea.org.br'+route+'$2'+e(title))
   .replaceAll('@@SEARCH@@','');
 return {...ref,html:selected,title};
}
function directory(data,e,relative,path){
 const grouped=[...data.locations].sort((a,b)=>Number(!!data.units[b.path])-Number(!!data.units[a.path])).map(l=>{
  const unit=data.units[l.path]||{};
  const address=l.groups.find(g=>g.heading==='Endereço').lines.join(' ');
  const contacts=l.groups.find(g=>g.heading==='Contato')?.lines||[];
  const kinds=unit.types||[];
  const link=relative(path,l.path);
  const target='https://www.google.com/maps/dir/?api=1&amp;destination='+encodeURIComponent(address);
  return '<article class="rc-unit" data-point="'+e((unit.point||[]).join(','))+'" data-search="'+e([l.title,address,unit.city,unit.uf].join(' '))+'" data-filter="'+e(l.state)+'" data-city="'+e(unit.city||l.title.split(' – ')[0])+'" data-kind="'+e(kinds.join('|'))+'"><div class="rc-kind">'+e(kinds.join(' · ') || 'Ficha adicional · confirme antes de visitar')+'</div><h3><a href="'+link+'">'+e(l.title)+'</a></h3><p>'+e(address)+'</p>'+contacts.map(c=>'<p>'+(c.includes('@')?'<a href="mailto:'+e(c)+'">'+e(c)+'</a>':e(c))+'</p>').join('')+'<div class="rc-actions"><a href="'+link+'">Ver unidade</a><a class="rc-route" href="'+target+'">Como chegar</a></div></article>';
 });
 return grouped.join('')+'<p data-empty hidden>Nenhuma unidade encontrada.</p>';
}
export function eventInfo(event){
 const {day,time,status,recording}=event;
 if(!/^\d{4}-\d{2}-\d{2}$/.test(day) || status!=='realizado' ||
    !/^https:\/\/www\.youtube\.com\/watch\?v=[A-Za-z0-9_-]{11}$/.test(recording))
   throw Error('Verifique a data, o estado e a gravação do encontro: '+day);
 return {date:day.split('-').reverse().join('/')+' às '+time,action:'Assistir à gravação',status:'Encontro realizado'};
}
function eventSlide(event,e){
 const info=eventInfo(event);
 return `<div class="elementor-slide-heading"><time datetime="${event.day}">${e(info.date)}</time> · ${e(event.title)}</div><div class="elementor-slide-description">${e(event.body)}</div><a class="elementor-button elementor-slide-button elementor-size-sm" href="${e(event.recording)}">${info.action}</a>`;
}
function recentRecordings(events,e){
 const links=[...events].sort((a,b)=>b.day.localeCompare(a.day)).map(event=>{
  const {date}=eventInfo(event);
  return `<a href="${e(event.recording)}"><time datetime="${event.day}">${e(date.split(' ')[0])}</time> ${e(event.title)}</a>`;
 });
 return `<section class="container rc-recordings" aria-labelledby="videos-recentes"><h2 id="videos-recentes">Palestras em vídeo</h2>${links.join('')}<a class="rc-channel" href="https://www.youtube.com/@rosacruzaurea/streams">Ver mais palestras no YouTube ↗</a></section><h2 class="container rc-reading" id="palestras-em-texto">Palestras em texto</h2>`;
}
export function render(route,{data,e,relative,filterForm,categoryLabel,categories,known}){
 const path=primary(route);
 const page=pages[path]||(['category','estados','categoria_endereco','tag','author'].includes(group(path))?archive(path,data,e):null);
 if(!page)return null;
 let main=page.html||read(page.template);
 if(path==='/'){
  main=main.replace(/@@EVENT:([0-9-]+)@@/g,(_,day)=>eventSlide(data.events.find(event=>event.day===day),e));
 }
 if(path==='/biblioteca-de-palestras/'){
  main=main.replace('</header>','</header>'+recentRecordings(data.events,e));
  main=main.replace('@@SEARCH@@',filterForm('main','textos','Tema',categories.map(k=>[k,categoryLabel(k)]))+'<span data-results-count aria-live="polite"></span>')
   .replace(cards,block=>{
    if(!block.includes('elementor-post__card'))return block;
    const item=data.articles.find(a=>primary(a.path)===primary(href(block)));
    if(!item)throw Error('Missing article: '+href(block));
    return block.replace('<article ','<article data-search="'+e([item.title,item.excerpt,...item.tags,item.category].join(' '))+'" data-filter="'+e(item.categories.join('|'))+'" ');
   }).replace('</main>','<p data-empty hidden>Nenhum texto encontrado.</p></main>');
 }
 if(path==='/enderecos/'){
  main=main.replace('@@UNITS@@',directory(data,e,relative,route)).replace('@@MAP@@','<div class="rc-overview"><img width="490" height="420" src="@assets/brasil.svg" alt="Mapa do Brasil por estado"><div class="rc-pins"></div></div><div class="rc-choices" aria-live="polite"></div><p>Malha: IBGE · <a href="https://rosacruzaurea.org.br/enderecos/#rc-map">Mapa de ruas no site oficial ↗</a></p>');
 }
 // Permanent section IDs belong to the source, not to its current wording.
 main=main.replace(
  /<(h[2-4])([^>]*\sid="([a-z][a-z0-9-]*)"[^>]*)>([\s\S]*?)<\/\1>/g,
  (original,tag,attrs,fragment,body)=>{
   if(/<(?:a|button|input|select|textarea)\b/i.test(body))return original;
   return '<'+tag+attrs+'><a class="rc-permalink" href="#'+fragment+'" title="Link direto para esta seção">'+body+'</a></'+tag+'>';
  }
 );
 const prefix=relative(route,'/assets/');
 let markup=('<div id="outer-wrap" class="site clr"><div id="wrap" class="clr">'+header+main+footer+'</div></div>')
 .replaceAll('@assets/',prefix)
 .replaceAll('href="https://rosacruzaurea.org.br"','href="'+relative(route,'/')+'"')
 .replace(/href="https:\/\/rosacruzaurea\.org\.br(\/[^"#?]*)"/g,(all,target)=>known.has(primary(target))?'href="'+relative(route,primary(target))+'"':all)
 .replaceAll('href="https://conteudos.rosacruzaurea.org.br/autoconhecimento-e-espiritualidade"','href="'+relative(route,'/autoconhecimento-e-espiritualidade/')+'"');
 return {markup,css:page.css,body:page.class,title:page.title};
}
