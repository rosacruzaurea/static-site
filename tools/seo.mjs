import {primary} from './visual.mjs';
// One identity per resource; preview never claims a second public origin.
const base = 'https://rosacruzaurea.org.br';
const brand = 'Rosacruz Áurea';
const esc = s => String(s).replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const plain = s => String(s).normalize('NFC').replace(/\s+/g,' ').trim();
const url = path => new URL(path,base).href;
const id = (key) => ({'@id':base+'/#'+key});
const institution = 'Lectorium Rosicrucianum';
const organization = {
 '@type':'Organization',...id('organization'),name:institution,alternateName:brand,url:base+'/'
};
export function metadata(path, title, description, data, canonical, indexable, video=null) {
 const article = data.articles.find(a => primary(a.path)===canonical);
 const home = canonical==='/';
 const name = plain(title);
 const full = home ? 'Rosacruz Áurea | Lectorium Rosicrucianum' : name.endsWith(brand) ? name : name+' | '+brand;
 const desc = plain(description || name);
 const link = url(canonical);
 const uploads='https://s.criacaostatic.cc/rosacruzaureas405hqj4/uploads/';
 const image = video ? url('/'+video.thumbnail) : article ? article.imageSource : uploads+'2020/10/desperte-slider.jpg';
 const parent = (article||video) ? ['/biblioteca-de-palestras/','Biblioteca de Palestras'] :
  /^\/(estados|categoria_endereco)\//.test(path) ? ['/enderecos/','Endereços'] :
  /^\/(category|tag|author)\//.test(path) ? ['/biblioteca-de-palestras/','Biblioteca de Palestras'] : null;
 const kind = video ? 'WebPage' : home ? 'WebPage' : path==='/sobre/' ? 'AboutPage' :
   (/^\/(category|tag|author|biblioteca-de-palestras|estados|categoria_endereco|enderecos)\//.test(path) ? 'CollectionPage' : 'WebPage');
 const page = {'@type':kind,'@id':link+'#page',url:link,name:full,description:desc,inLanguage:'pt-BR',isPartOf:id('site'),author:id('organization'),publisher:id('organization')};
 if(kind==='AboutPage'){
  page.about=id('organization');
  page.mainEntity=id('organization');
 }
 const graph = [page, {...organization}];
 if(home){
  Object.assign(graph[1],{logo:uploads+'2020/10/logo_lectorium.png',sameAs:data.social.map(x=>x.url).filter(u=>/^https:\/\/(www\.)?(facebook|instagram|youtube|tiktok|twitter)\.com\//.test(u))});
  graph.push({'@type':'WebSite',...id('site'),name:brand,inLanguage:'pt-BR',url:link,author:id('organization'),publisher:id('organization')});
 }
 else {
  const items=[['/','Início'],...(parent?[parent]:[]),[canonical,name]];
  page.breadcrumb={'@id':link+'#breadcrumb'};
  graph.push({'@type':'BreadcrumbList',...page.breadcrumb,itemListElement:items.map(([p,n],i)=>({'@type':'ListItem',position:i+1,name:n,item:url(p)}))});
 }
 if(article){
  graph.push({'@type':'Article','@id':link+'#article',mainEntityOfPage:{'@id':page['@id']},headline:plain(article.title),description:desc,image:[image],inLanguage:'pt-BR',author:organization,publisher:id('organization'),
   ...(article.publishedAt?{datePublished:article.publishedAt}:{}),...(article.modifiedAt?{dateModified:article.modifiedAt}:{})});
 }
 if(video){
  page.primaryImageOfPage={'@type':'ImageObject',url:image};
  page.keywords=video.tags.join(', ');
  page.about={'@type':'CreativeWork',name:video.title,url:video.source};
  // No VideoObject/embedUrl/SeekToAction until playback and publication metadata are verified.
  if(video.transcript.status==='reviewed')page.hasPart={'@type':'CreativeWork','@id':link+'#transcricao',name:'Transcrição desidentificada: '+video.title,inLanguage:'pt-BR',url:link+'#transcricao'};
 }
 if(path==='/enderecos/'){
  const places=Object.values(data.units).map(u=>({
   '@type':'Place','@id':link+'#'+u.id,url:link+'#'+u.id,name:u.name,address:u.address,
   geo:{'@type':'GeoCoordinates',latitude:u.point[0],longitude:u.point[1]}
  }));
  page.mainEntity={'@type':'ItemList',numberOfItems:places.length,
   itemListElement:places.map((item,index)=>({'@type':'ListItem',position:index+1,item}))};
 }
 const json=JSON.stringify({'@context':'https://schema.org','@graph':graph}).replaceAll('<','\\u003c').replaceAll('>','\\u003e').replaceAll('&','\\u0026');
 const tags={'og:locale':'pt_BR','og:site_name':brand,'og:type':article?'article':'website','og:title':full,'og:description':desc,'og:url':link,'og:image':image,'og:image:alt':article?name:brand};
 return '<meta name="author" content="'+esc(institution)+'">\n<title>'+esc(full)+'</title>\n<meta name="description" content="'+esc(desc)+'">\n<link rel="canonical" href="'+esc(link)+'">\n'+
 Object.entries(tags).map(([k,v])=>'<meta property="'+k+'" content="'+esc(v)+'">').join('\n')+
 '\n<meta name="twitter:card" content="summary_large_image">\n'+
 '<meta name="robots" content="'+(indexable?'index,follow,max-image-preview:large':'noindex,nofollow')+'">\n'+
 '<script type="application/ld+json">'+json+'</script>\n';
}
export function sitemap(paths){
 return '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+[...new Set(paths)].sort().map(p=>'  <url><loc>'+esc(url(p))+'</loc></url>').join('\n')+'\n</urlset>\n';
}
