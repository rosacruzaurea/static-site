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
 return path!=='/estados/parana/' && primary(path)===path && !/^\/(tag|author|servico-templario|biblioteca-de-servicos-e-conferencias|autoconhecimento-e-espiritualidade)\//.test(path)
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
 const recordSet=tags?'/author/rosacruz-aurea/':'/biblioteca-de-palestras/';
 const source=read(units?'unit-cards.html':pages[recordSet].template);
 const pattern=tags?/<article class="blog-entry [\s\S]*?<\/article>/g:cards;
 const entries=(source.match(pattern)||[]).filter(block=>{
   if(!units&&!tags&&!block.includes('elementor-post__card'))return false;
   return catalog[href(block)]?.includes(kind+'-'+key);
 });
 if(!entries.length && route==='/estados/parana/'){
   entries.push('<p>Consulte o <a href="https://rosacruzaurea.org.br/enderecos/">diretório de unidades</a> para encontrar um endereço.</p>');
 }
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
 const tel=number=>'<a href="tel:'+e(number.replace(/[^+0-9]/g,''))+'">'+e(number)+'</a>';
 const email=(addr,label=addr)=>addr.endsWith('@rosacruzurea.org.br')?e(addr):'<a href="mailto:'+e(addr)+'">'+e(label)+'</a>';
 const grouped=Object.entries(data.units).map(([pathKey,u])=>{
  const record=data.locations.find(l=>l.path===pathKey);
  const lines=key=>record.groups.find(g=>g.heading===key).lines;
  const address=lines('Endereço').join(' ');
  const hours=lines('Horário de Funcionamento');
  const phone=lines('Contato').find(v=>!v.includes('@'));
  const otherPhone=phone&&phone.replace(/\D/g,'')!==u.phone.replace(/\D/g,'');
  const target='https://www.google.com/maps/dir/?api=1&amp;destination='+encodeURIComponent(u.point.join(','));
  const search=[u.name,u.city,u.uf,u.address,u.district,u.cep,address].join(' ');
  const contact=(label,number,addr)=>'<p>'+(label?'<strong>'+e(label)+'</strong><br>':'')+
    (number?tel(number)+'<br>':'')+email(addr)+'</p>';
  const contacts=u.contacts?u.contacts.map(c=>contact(c.label,c.phone,c.email)).join(''):
    otherPhone?'<p>Telefone do localizador: '+tel(u.phone)+'<br>Telefone da ficha: '+tel(phone)+'<br>'+email(u.email)+'</p>':
    contact('',phone||u.phone,u.email);
  const short=u.name===u.city+' – '+u.uf;
  const extra=address===u.address?'':address.includes('°')?'<p>Coordenadas: '+e(address)+'</p>':
   '<p class="rc-note">Na ficha da unidade: '+e(address)+'</p>';
  const schedule=hours.length?'<details class="rc-hours"><summary>Horário de funcionamento</summary>'+
    hours.map(line=>'<div>'+e(line)+'</div>').join('')+'</details>':'<p class="rc-note">Consulte a unidade para saber os horários.</p>';
  if(!record.mapUrl.startsWith('https://maps.google.com/maps?'))throw Error('Invalid map URL');
  return '<article id="'+e(u.id)+'" class="rc-unit" data-point="'+e(u.point.join(','))+'" data-search="'+e(search)+'" data-filter="'+e(u.uf)+'" data-city="'+e(u.city)+'" data-kind="'+e(u.types.join('|'))+'">'+
   '<span class="rc-kind">'+e(u.types.join(' · '))+'</span><h3><a class="rc-city-link'+(short?' rc-detail':'')+'" href="#'+e(u.id)+'" title="Link direto para esta unidade">'+e(short?u.name:u.city+' · '+u.uf)+'</a></h3>'+
   '<p>'+(short?'':'<strong><a class="rc-detail" href="#'+e(u.id)+'">'+e(u.name)+'</a></strong><br>')+'<span class="rc-address">'+e(u.address)+'</span></p>'+
   extra+contacts+schedule+'<p class="rc-distance" hidden></p><div class="rc-actions"><button type="button" class="rc-locate" hidden>Ver no mapa</button>'+
   '<a class="rc-route" target="_blank" rel="noopener noreferrer" href="'+target+'">Obter rotas</a></div>'+
   '<a class="rc-google" target="_blank" rel="noopener noreferrer" href="'+e(record.mapUrl)+'">Abrir mapa no Google Maps ↗</a><a class="rc-back" href="#rc-localizador-teste">Voltar à busca ↑</a></article>';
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
  main=main.replace('@@UNITS@@',directory(data,e,relative,route));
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
 .replace(/href="https:\/\/rosacruzaurea\.org\.br(\/enderecos\/[a-z0-9-]+\/)"/g,(all,key)=>
   data.units[key]?'href="'+relative(route,'/enderecos/')+'#'+data.units[key].id+'"':all)
 .replaceAll('href="https://rosacruzaurea.org.br"','href="'+relative(route,'/')+'"')
 .replace(/href="https:\/\/rosacruzaurea\.org\.br(\/[^"#?]*)"/g,(all,target)=>known.has(primary(target))?'href="'+relative(route,primary(target))+'"':all)
 .replaceAll('href="https://conteudos.rosacruzaurea.org.br/autoconhecimento-e-espiritualidade"','href="'+relative(route,'/autoconhecimento-e-espiritualidade/')+'"');
 return {markup,css:page.css,body:page.class,title:page.title};
}
