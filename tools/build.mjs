import {metadata,sitemap} from './seo.mjs';
import {render,extraRoutes,primary,discoverable,eventInfo} from './visual.mjs';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {servicesPage} from './services-page.mjs';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const release = process.argv.includes('--release');
const output = path.join(root, release?'dist':'site');
if(release) {
 if(fs.existsSync(output)) throw Error('Use a clean dist directory for the production build');
 fs.cpSync(path.join(root,'site/assets'),path.join(output,'assets'),{recursive:true});
}
const publicPaths=[];
const data = JSON.parse(fs.readFileSync(path.join(root, 'content/site.json'), 'utf8'));
const services = JSON.parse(fs.readFileSync(path.join(root, 'content/services.json'), 'utf8'));
const e = value => String(value ?? '').replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const states = {'amazonas':'Amazonas','bahia':'Bahia','ceara':'Ceará','distrito-federal':'Distrito Federal','espirito-santo':'Espírito Santo','goias':'Goiás','mato-grosso':'Mato Grosso','minas-gerais':'Minas Gerais','para':'Pará','parana':'Paraná','rio-de-janeiro':'Rio de Janeiro','rio-grande-do-norte':'Rio Grande do Norte','rio-grande-do-sul':'Rio Grande do Sul','santa-catarina':'Santa Catarina','sao-paulo':'São Paulo'};
const routes = new Set(['/', '/sobre/', '/enderecos/', '/biblioteca-de-palestras/', '/carta-aberta-aos-buscadores-da-verdade/', '/politica-de-privacidade/', '/palestras-ao-vivo/', '/autoconhecimento-e-espiritualidade/', ...data.articles.map(a => a.path), ...data.locations.map(a => a.path)]);
const categories = [...new Set(data.articles.flatMap(a=>a.categories))].sort();
for (const category of categories) routes.add(`/category/${category}/`);
for (const state of new Set(data.locations.map(l=>l.state))) if(state) routes.add(`/estados/${state}/`);
extraRoutes.forEach(r=>routes.add(r));
const routeFiles = [];
function relative(from, to) {
  const depth = from.split('/').filter(Boolean).length;
  return '../'.repeat(depth) + (to === '/' ? './' : to.replace(/^\//, ''));
}
function asset(from, name) { return relative(from, '/assets/' + name); }
function localize(html, from) {
  return html.replace(/href="https:\/\/rosacruzaurea\.org\.br([^"#]*)(#[^"]*)?"/g, (match, target, fragment='') => {
    const route = target || '/';
    return routes.has(route) ? `href="${relative(from, route)}${fragment}"` : match;
  });
}
function button(from, target, text, extra='') { return `<a class="button ${extra}" href="${e(target.startsWith('/') ? relative(from, target) : target)}">${e(text)}</a>`; }
function nav(from) {
  const links=[['/sobre/','Sobre'],['/enderecos/','Endereços'],['/palestras-ao-vivo/','Palestras ao vivo'],['/biblioteca-de-palestras/','Biblioteca'],['/carta-aberta-aos-buscadores-da-verdade/','Carta Aberta']];
  return `<a class="skip-link" href="#conteudo">Ir para o conteúdo</a><div class="review-bar">VERSÃO DE REVISÃO</div><header class="site-header"><div class="wrap header-inner"><a class="brand" href="${relative(from,'/')}" aria-label="Rosacruz Áurea, início"><img src="${asset(from,'logo.png')}" width="42" height="42" alt="Símbolo da Rosacruz Áurea"></a><button class="menu-toggle" data-menu-toggle aria-controls="site-navigation" aria-expanded="false">☰ Menu</button><nav id="site-navigation" class="site-nav" aria-label="Navegação principal"><ul class="nav-links">${links.map(([url,label])=>`<li><a href="${relative(from,url)}"${from===url?' aria-current="page"':''}>${label}</a></li>`).join('')}</ul></nav><div class="header-social" aria-label="Redes sociais">${data.social.filter(s=>['Youtube','Instagram'].includes(s.name)).map(s=>`<a href="${e(s.url)}">${e(s.name==='Youtube'?'YouTube':s.name)} ↗</a>`).join('')}</div></div></header>`;
}
function newsletter(from) { return `<section class="newsletter"><div class="wrap"><h2>Continue sua jornada</h2><p>Receba acesso gratuito ao minicurso, palestras e uma biblioteca de livros, vídeos, textos e áudios.</p>${button(from,data.signupUrl,'Acessar o canal oficial ↗')}<small>O cadastro é realizado no site oficial da Rosacruz Áurea.</small></div></section>`; }
function footer(from) { return `<footer class="site-footer"><div class="wrap"><div class="footer-grid"><div><p class="footer-brand">Rosacruz Áurea</p><p>Uma Escola iniciática contemporânea, dedicada à transformação da consciência e da vida do ser humano atual.</p></div><div><h2>Conheça a Escola</h2><ul><li><a href="${relative(from,'/sobre/')}">Sobre a Rosacruz Áurea</a></li><li><a href="${relative(from,'/enderecos/')}">Encontre uma unidade</a></li><li><a href="${relative(from,'/carta-aberta-aos-buscadores-da-verdade/')}">Carta Aberta</a></li><li><a href="${relative(from,'/politica-de-privacidade/')}">Privacidade</a></li></ul></div><div><h2>Acompanhe</h2><ul>${data.social.map(s=>`<li><a href="${e(s.url)}">${e(s.name)} ↗</a></li>`).join('')}</ul></div></div><div class="footer-bottom"><span>Lectorium Rosicrucianum · Rosacruz Áurea</span><span>Conteúdo público consultado em 23/12/2026</span></div></div></footer>`; }
function page(route, title, description, content, withNewsletter=true, extras={}) {
  const view=render(route,{data,e,relative,filterForm,categoryLabel,categories,known:routes});
  const canonical=primary(route);
  const include=discoverable(route);
  if(include)publicPaths.push(canonical);
  const aliasArticle=data.articles.find(a=>primary(a.path)===canonical);
  const meta=metadata(route,aliasArticle?.title||title,aliasArticle?.excerpt||description,data,canonical,release&&include);
  const style=view?view.css:'styles.css';
  const layout=view?'<link rel="stylesheet" href="'+asset(route,'visual.css')+'">':'';
  const preload=route==='/'?'<link rel="preload" as="image" href="assets/desperte.jpg" fetchpriority="high">':'';
  const directory=route==='/enderecos/';
  if(directory)extras={styles:['leaflet/leaflet.css'],scripts:['leaflet/leaflet.js','directory.js']};
  const html=`<!doctype html>\n<html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="referrer" content="strict-origin-when-cross-origin"><meta http-equiv="Content-Security-Policy" content="default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self'${directory?' https://tile.openstreetmap.org':''}; font-src 'self'; connect-src 'none'; object-src 'none'; frame-src 'none'; base-uri 'none'; form-action 'none'">${meta}${preload}<link rel="icon" href="${asset(route,'logo.png')}" type="image/png"><link rel="stylesheet" href="${asset(route,style)}">${layout}<script src="${asset(route,'app.js')}" defer></script>${(extras.styles||[]).map(name=>`<link rel="stylesheet" href="${asset(route,name)}">`).join('')}${(extras.scripts||[]).map(name=>`<script src="${asset(route,name)}" defer></script>`).join('')}</head><body class="${e(view?.body||'')}">${view ? view.markup : `${nav(route)}<main id="conteudo" tabindex="-1">${content}</main>${withNewsletter?newsletter(route):''}${footer(route)}`}</body></html>\n`;
  const filename=path.join(output,route.replace(/^\//,''),'index.html');
  fs.mkdirSync(path.dirname(filename),{recursive:true});fs.writeFileSync(filename,html);
  routeFiles.push({path:route,title,file:path.relative(output,filename)});
}
function heading(route,title,lead='',parent=['/','Início']) { return `<section class="page-heading"><div class="wrap"><nav class="breadcrumb" aria-label="Caminho de navegação"><a href="${relative(route,parent[0])}">${e(parent[1])}</a><span aria-hidden="true">/</span><span>${e(title)}</span></nav><h1>${e(title)}</h1>${lead?`<p>${e(lead)}</p>`:''}</div></section>`; }
function articleCard(from, article, filter=false) {
  return `<article class="card"${filter?` data-search="${e([article.title,article.excerpt,article.category,...article.tags].join(' '))}" data-filter="${e(article.categories.join('|'))}"`:''}><img class="card-image" src="${relative(from,'/'+article.image)}" width="1200" height="628" alt="" loading="lazy"><div class="card-content"><div class="category">${e(article.category)}</div><h2><a href="${relative(from,article.path)}">${e(article.title)}</a></h2><p>${e(article.excerpt)}</p><a class="read-more" href="${relative(from,article.path)}" aria-label="${e('Leia '+article.title)}">Leia mais →</a></div></article>`;
}
function eventCards(from) {
  return `<div class="cards">${data.events.map(event=>{
    const info=eventInfo(event);
    return `<article class="card event-card" data-event-date="${event.day}"><div class="card-content"><time class="event-date" datetime="${event.day}">${e(info.date)}</time><h3>${e(event.title)}</h3><p>${e(event.body)}</p><span class="event-status">${info.status}</span>${button(from,event.recording,info.action)}</div></article>`;
  }).join('')}</div>`;
}
// Home: preserve the source's visual identity; omit unverified quote attributions.
{
 const r='/';
 const slides=[['Desperte','A Rosacruz Áurea dirige-se ao ser humano buscador, oferecendo-lhe elementos para que ele encontre em si mesmo suas respostas.','desperte.jpg'],['Compreenda','A fonte de seu conhecimento é a própria Sabedoria Universal, manifestada em todos os tempos, culturas e povos.','compreenda.jpg'],['Transforme','Uma Escola iniciática contemporânea, dedicada à transformação da consciência e da vida do ser humano atual.','transforme.jpg']];
 const hero=`<div class="title-band"><h1>Rosacruz Áurea</h1></div><section class="hero" data-carousel aria-label="Um caminho de transformação" aria-roledescription="carrossel">${slides.map(([title,copy,im],i)=>`<div class="slide" data-slide role="group" aria-label="${i+1} de 3: ${title}"${i?' hidden':''}><img class="hero-image" src="${asset(r,im)}" alt="" width="1920" height="928"${i?' loading="lazy"':' fetchpriority="high"'}><div class="slide-content"><h2>${title}</h2><p>${copy}</p>${button(r,'/autoconhecimento-e-espiritualidade/','Comece a sua jornada')}</div></div>`).join('')}<button class="slide-arrow slide-prev" data-previous data-carousel-control aria-label="Destaque anterior" hidden>‹</button><button class="slide-arrow slide-next" data-next data-carousel-control aria-label="Próximo destaque" hidden>›</button><div class="slide-dots" data-carousel-control hidden>${slides.map(([title],i)=>`<button data-slide-to="${i}" aria-label="Mostrar ${title}" aria-pressed="${i===0}"></button>`).join('')}</div></section>`;
 const features=`<section class="section"><div class="wrap features"><div><div class="feature-symbol" aria-hidden="true">◯</div><h2>Contemporânea</h2><p>A Rosacruz Áurea é uma Escola iniciática contemporânea, dedicada à transformação da consciência e da vida do ser humano atual.</p></div><div><div class="feature-symbol" aria-hidden="true">◎</div><h2>Global</h2><p>A Escola é uma manifestação atual da tradição Rosacruz, cujas origens históricas remontam ao século XVII.</p></div><div><div class="feature-symbol" aria-hidden="true">△</div><h2>Sabedoria universal</h2><p>A fonte do conhecimento da Rosacruz Áurea é a própria Sabedoria Universal, manifestada em todos os tempos, culturas e povos.</p></div></div></section>`;
 const symbol=`<section class="section section-soft"><div class="wrap symbol-section"><img class="symbol-large" src="${asset(r,'logo.png')}" alt="Ponto, triângulo, quadrado e círculo: o símbolo da Escola" width="230" height="230" loading="lazy"><div><p class="eyebrow">Um caminho de transformação</p><h2>O símbolo da Escola e o processo de transformação.</h2><p>A Rosacruz Áurea dirige-se ao ser humano buscador, oferecendo-lhe elementos para que ele encontre em si mesmo suas respostas e as converta em seu próprio caminho de transformação.</p>${button(r,'/sobre/','Conheça a Rosacruz Áurea','button-outline')}</div></div></section>`;
 const events=`<section class="section" id="programacao"><div class="wrap"><div class="section-heading"><p class="eyebrow">Palestras realizadas</p><h2>Ciclo de dezembro de 2026</h2></div>${eventCards(r)}<div class="section-action">${button(r,'/palestras-ao-vivo/','Palestras ao vivo','button-outline')}</div></div></section>`;
 const latest=`<section class="section section-soft"><div class="wrap"><div class="section-heading"><p class="eyebrow">Para aprofundar sua busca</p><h2>Últimas palestras da biblioteca</h2></div><div class="cards">${data.articles.slice(0,3).map(a=>articleCard(r,a)).join('')}</div><div class="section-action">${button(r,'/biblioteca-de-palestras/','Ir para a biblioteca de palestras','button-outline')}</div></div></section>`;
 page(r,'Início','Conheça a Rosacruz Áurea, encontre uma unidade e explore palestras sobre autoconhecimento e espiritualidade.',hero+features+symbol+events+latest);
}
{
 const r='/sobre/';page(r,'Sobre a Rosacruz Áurea','Conheça a proposta de trabalho e o caminho iniciático da Rosacruz Áurea.',heading(r,'Sobre a Rosacruz Áurea')+`<section class="section"><div class="wrap prose">${localize(data.about,r)}<div class="back-link">${button(r,'/enderecos/','Encontre uma unidade')}</div></div></section>`);
}
function filterForm(target, noun, label, options) {
 return `<form class="filters" data-filter-form data-target="#${target}" data-noun="${noun}" role="search" hidden><div class="field"><label for="busca">${noun==='textos'?'Buscar nos textos':noun==='palestras'?'Buscar na biblioteca':'Buscar cidade ou unidade'}</label><input id="busca" name="q" type="search" maxlength="200" placeholder="${noun!=='unidades'?'O que você procura?':'Ex.: São Paulo'}" autocomplete="off"></div><div class="field"><label for="filtro">${label}</label><select id="filtro" name="filter"><option value="">${label==='Estado'?'Todos os estados':'Todos os temas'}</option>${options.map(([value,text])=>`<option value="${e(value)}">${e(text)}</option>`).join('')}</select></div><button type="button" class="filter-reset" data-clear>Limpar filtros</button></form>`;
}
function categoryLabel(key) { return {'autoconhecimento':'Autoconhecimento','consciencia':'Consciência','espiritualidade':'Espiritualidade','esoterismo':'Esoterismo','harmonia':'Harmonia','vida':'Vida'}[key] || key; }
{
 const r='/biblioteca-de-palestras/';page(r,'Biblioteca de Palestras','Assista às gravações recentes da Rosacruz Áurea e leia os textos das palestras sobre autoconhecimento, consciência e espiritualidade.',heading(r,'Biblioteca de Palestras','Um acervo para aprofundar sua pesquisa e encontrar novas perspectivas sobre a vida.')+`<section class="section"><div class="wrap">${filterForm('biblioteca','palestras','Tema',categories.map(c=>[c,categoryLabel(c)]))}<p class="results-count" data-results-count aria-live="polite">${data.articles.length} palestras</p><div class="cards" id="biblioteca">${data.articles.map(a=>articleCard(r,a,true)).join('')}<div class="empty-state" data-empty hidden><h2>Nenhuma palestra encontrada</h2><p>Experimente outra palavra ou limpe os filtros.</p></div></div></div></section>`);
}
// Direct-URL collection: intentionally absent from shared navigation and landing pages.
{
 const r='/biblioteca-de-servicos-e-conferencias/';
 page(r,'Biblioteca de Serviços e Conferências','Consulte serviços templários e conferências da Rosacruz Áurea, organizados por ciclos.',heading(r,'Biblioteca de Serviços e Conferências','Um acervo de serviços templários e conferências para acompanhar e aprofundar seu caminho.')+servicesPage(services),false,{styles:['services.css'],scripts:['services.js']});
}
for (const a of data.articles) {
 const r=a.path;const video=a.videos[0];
 const cover=video?`<a class="video-link" href="https://www.youtube.com/watch?v=${e(video)}${a.start?"&amp;t="+a.start+"s":""}"><img src="${relative(r,'/'+a.image)}" alt="" width="1200" height="628"><span class="video-play" aria-hidden="true">▶</span><span class="video-label">Assistir à palestra no YouTube ↗</span></a>`:`<img src="${relative(r,'/'+a.image)}" alt="" width="1200" height="628">`;
 const date=a.publishedAt?new Intl.DateTimeFormat('pt-BR',{dateStyle:'long',timeZone:'America/Sao_Paulo'}).format(new Date(a.publishedAt)):'';
 page(r,a.title,a.excerpt,heading(r,a.title,a.excerpt,['/biblioteca-de-palestras/','Biblioteca de Palestras'])+`<section class="section"><article class="wrap prose"><p class="article-meta">${e(a.category)}${date?' · Publicado em '+e(date):''}</p>${cover}${localize(a.body,r)}<p class="source-note">Texto e mídia do acervo público da Rosacruz Áurea. <a href="${e(a.url)}">Consultar publicação original ↗</a></p><div class="back-link">${button(r,'/biblioteca-de-palestras/','Voltar à biblioteca','button-outline')}</div></article></section>`);
}
function locationCard(r,location,filter=false) {
 const address=location.groups.find(g=>g.heading==='Endereço')?.lines.join(' ')||'';
 return `<article class="card location-card"${filter?` data-search="${e(location.title+' '+(states[location.state]||'')+' '+address)}" data-filter="${e(location.state)}"`:''}><div class="card-content"><div class="category">${e(states[location.state]||'Unidade')}</div><h2><a href="${relative(r,location.path)}">${e(location.title)}</a></h2><p>${e(address)}</p><a class="read-more" href="${relative(r,location.path)}" aria-label="${e('Endereço e contato: '+location.title)}">Endereço e contato →</a></div></article>`;
}
{
 const r='/enderecos/';
 const locations=[...data.locations].sort((a,b)=>a.title.localeCompare(b.title,'pt-BR'));
 const options=[...new Set(locations.map(l=>l.state))].filter(Boolean).sort((a,b)=>(states[a]||a).localeCompare(states[b]||b,'pt-BR')).map(s=>[s,states[s]||s]);
 page(r,'Endereços','Encontre núcleos e centros de conferências da Rosacruz Áurea no Brasil.',heading(r,'Endereços','Encontre a Rosacruz Áurea perto de você.')+`<section class="section"><div class="wrap"><div class="directory-intro"><p>Conheça nossas unidades e encontre informações para sua visita. Confirme os horários diretamente com a unidade.</p></div>${filterForm('unidades','unidades','Estado',options)}<p class="results-count" data-results-count aria-live="polite">${locations.length} unidades</p><div class="cards" id="unidades">${locations.map(l=>locationCard(r,l,true)).join('')}<div class="empty-state" data-empty hidden><h2>Nenhuma unidade encontrada</h2><p>Tente outro nome de cidade ou selecione todos os estados.</p></div></div></div></section>`);
}
for (const l of data.locations) {
 const r=l.path;const address=l.groups.find(g=>g.heading==='Endereço')?.lines.join(' ');
 const line=value=>/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)?`<a href="mailto:${e(value)}">${e(value)}</a>`:e(value);
 page(r,l.title,'Endereço, contato e horário de funcionamento de '+l.title,heading(r,l.title,states[l.state]||'',['/enderecos/','Endereços'])+`<section class="section"><div class="wrap"><div class="location-grid">${l.groups.map(g=>`<section class="location-details"><h2>${e(g.heading)}</h2><ul>${g.lines.map(v=>`<li>${line(v)}</li>`).join('')}</ul></section>`).join('')}${address?`<section class="location-details"><h2>Planeje sua visita</h2><p>Consulte a localização e o trajeto no mapa.</p>${button(r,'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(address),'Abrir no Google Maps ↗','button-outline')}</section>`:''}</div><p class="source-note">Informações consultadas em 23/12/2026. Confirme os horários antes de visitar. <a href="${e(l.url)}">Consultar a página oficial ↗</a></p><div class="back-link">${button(r,'/enderecos/','Todas as unidades','button-outline')}</div></div></section>`);
}
{
 const r='/carta-aberta-aos-buscadores-da-verdade/';page(r,'Carta Aberta aos Buscadores da Verdade',data.letter.subtitle,`<section class="section"><article class="wrap prose letter"><header class="letter-head"><img src="${asset(r,'logo.png')}" alt="Símbolo da Escola" width="100" height="100"><p class="eyebrow">Lectorium Rosicrucianum<br>Direção Espiritual Internacional</p><p class="date">${e(data.letter.date)}</p><h1>Carta Aberta</h1><p class="subtitle">${e(data.letter.subtitle)}</p></header>${localize(data.letter.body,r)}<div class="section-action">${button(r,data.letter.pdf,'Baixar carta em PDF ↗','button-outline')}</div></article></section>`);
}
{
 const r='/palestras-ao-vivo/';page(r,'Palestras ao vivo','Conheça a programação e participe dos encontros da Rosacruz Áurea.',heading(r,'Palestras ao vivo','Encontros sobre autoconhecimento, espiritualidade e transformação da consciência.')+`<section class="section"><div class="wrap"><div class="section-heading"><p class="eyebrow">Palestras realizadas</p><h2>Ciclo de dezembro de 2026</h2></div>${eventCards(r)}<p class="source-note">Para conhecer os próximos encontros, consulte o canal oficial da Escola.</p><div class="section-action">${button(r,data.signupUrl,'Consultar próximos encontros ↗')}</div></div></section>`);
}
{
 const r='/autoconhecimento-e-espiritualidade/';page(r,'Autoconhecimento e espiritualidade','Conteúdo gratuito sobre espiritualidade e autoconhecimento.',heading(r,'Autoconhecimento e espiritualidade','Um convite à descoberta e à transformação interior.')+`<section class="section"><div class="wrap prose"><h2>Você busca o sentido da vida e pressente que existe algo superior?</h2><p>Após experiências religiosas, místicas ou esotéricas, ainda sente falta de algo?</p><p>A Rosacruz Áurea oferece gratuitamente para você um minicurso, palestras e uma biblioteca de livros digitais que contribuirão para seu progresso espiritual, seja você iniciante ou experiente.</p><p>O acesso é solicitado no canal oficial da Escola, onde você pode conhecer as condições do cadastro e escolher se deseja receber comunicações.</p>${button(r,data.signupUrl,'Quero meu acesso gratuito ↗')}<p class="source-note">Nenhum dado de cadastro é coletado nesta versão de revisão. O link leva ao site oficial.</p></div></section>`,false);
}
{
 const r='/politica-de-privacidade/';page(r,'Privacidade','Informações sobre esta versão de revisão e links aos canais oficiais.',heading(r,'Privacidade')+`<section class="section"><div class="wrap prose"><h2>Nesta versão de revisão</h2><p>Estas páginas não possuem formulários de cadastro, contas de visitantes, cookies de publicidade ou ferramentas de análise de audiência. A busca e os filtros são processados no próprio navegador.</p><p>Os termos dos filtros ficam na URL e podem integrar registros de acesso ao recarregar ou compartilhar esse endereço. Evite incluir dados pessoais nesses campos.</p><p>As imagens são servidas junto com as páginas. Vídeos, mapas, redes sociais e inscrições são acessados por links externos, somente quando você escolhe abri-los. Esses serviços seguem suas próprias condições de privacidade.</p><h2>Canais oficiais da Rosacruz Áurea</h2><p>Para saber como os cadastros, palestras e comunicações oficiais tratam seus dados, consulte a <a href="https://rosacruzaurea.org.br/politica-de-privacidade/">Política de Privacidade da Rosacruz Áurea ↗</a>.</p><p>As condições do provedor de hospedagem e seus registros de acesso deverão ser informadas antes da publicação desta versão.</p></div></section>`,false);
}
for (const category of categories) {
 const r=`/category/${category}/`;page(r,categoryLabel(category),'Palestras sobre '+categoryLabel(category),heading(r,categoryLabel(category),'Explore os conteúdos deste tema.',['/biblioteca-de-palestras/','Biblioteca'])+`<section class="section"><div class="wrap cards">${data.articles.filter(a=>a.categories.includes(category)).map(a=>articleCard(r,a)).join('')}</div></section>`);
}
for (const state of new Set(data.locations.map(l=>l.state))) {
 if(!state)continue;const r=`/estados/${state}/`;page(r,'Endereços: '+(states[state]||state),'Unidades da Rosacruz Áurea em '+(states[state]||state),heading(r,states[state]||state,'Encontre uma unidade.',['/enderecos/','Endereços'])+`<section class="section"><div class="wrap cards">${data.locations.filter(l=>l.state===state).map(l=>locationCard(r,l)).join('')}</div></section>`);
}
const done=new Set(routeFiles.map(r=>r.path));
for(const r of extraRoutes){
 if(done.has(r))continue;
 const v=render(r,{data,e,relative,filterForm,categoryLabel,categories,known:routes});
 if(!v)throw Error('No approved template for '+r);
 const prefix={tag:'Palestras sobre ',author:'Publicações de ',categoria_endereco:'Endereços: '};
 const kind=r.split('/')[1];
 const item=data.articles.find(a=>primary(a.path)===primary(r));
 const name=item?.title||((prefix[kind]||'')+v.title);
 const description=item?.excerpt||(kind==='conferencias'?'Conferência da Rosacruz Áurea: '+v.title+'.':name+'. Consulte o acervo da Rosacruz Áurea.');
 page(r,name,description,'',false);
}
// Bookmarks only: no duplicate directory, visitor script or sitemap entry.
const legacyDirectory=path.join(output,'localizador-enderecos');
fs.mkdirSync(legacyDirectory,{recursive:true});
fs.writeFileSync(path.join(legacyDirectory,'index.html'),`<!doctype html>
<html lang="pt-BR"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex,${release?"follow":"nofollow"}">
<meta http-equiv="refresh" content="0;url=../enderecos/">
<link rel="canonical" href="https://rosacruzaurea.org.br/enderecos/">
<title>Endereços | Rosacruz Áurea</title></head>
<body><a href="../enderecos/">Abrir o mapa de Endereços</a></body></html>
`);
fs.writeFileSync(path.join(output,'sitemap.xml'),sitemap(publicPaths));
fs.writeFileSync(path.join(output,'robots.txt'),release?'User-agent: *\nAllow: /\nSitemap: https://rosacruzaurea.org.br/sitemap.xml\n':'User-agent: *\nDisallow: /\n');
fs.writeFileSync(path.join(output,'_headers'),`/*\n  Content-Security-Policy: default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self'; font-src 'self'; connect-src 'none'; object-src 'none'; frame-src 'none'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'\n  X-Content-Type-Options: nosniff\n  Referrer-Policy: strict-origin-when-cross-origin\n  Permissions-Policy: camera=(), microphone=(), geolocation=()\n${release?"":"  X-Robots-Tag: noindex, nofollow\n"}`);
if(!release)fs.writeFileSync(path.join(root,'docs/routes.json'),JSON.stringify(routeFiles,null,2)+'\n');
console.log(`Generated ${routeFiles.length} static HTML pages. No runtime dependencies.`);
