'use strict';
(() => {
  const root=document.querySelector('#rc-localizador-teste');
  if(!root)return;
  const el=id=>root.querySelector('#rc-'+id);
  const query=el('query'),uf=el('uf'),city=el('city'),kind=el('kind');
  const list=el('unit-list'),status=el('map-status'),near=el('near'),streets=el('streets');
  const rows=[...list.querySelectorAll('.rc-unit')].map(card=>({
    card,point:card.dataset.point.split(',').map(Number),
    city:card.dataset.city,uf:card.dataset.filter,types:card.dataset.kind.split('|'),
    name:card.querySelector('.rc-detail').textContent,search:normalize(card.dataset.search)
  }));
  let visible=rows,map,markers,roads,outline,revision=0,selected=null;
  // Keep state boundaries in view on the regional map, even for a single result.
  function regionalZoom(){
    return Math.max(4,Math.min(5.75,map.getBoundsZoom([[-7,-7],[7,7]])));
  }
  function options(select,values){
    select.length=1;
    for(const item of [...new Set(values)].sort((a,b)=>a.localeCompare(b,'pt-BR')))select.add(new Option(item,item));
  }
  options(uf,rows.map(r=>r.uf));
  function cities(){options(city,rows.filter(r=>!uf.value||r.uf===uf.value).map(r=>r.city));}
  function select(r,fromMarker=false){
    if(!map)return;
    map.closePopup();
    for(const row of rows)row.card.classList.toggle('rc-selected',row===r);
    selected=r;
    map.setView(r.point,map.hasLayer(roads)?16:regionalZoom(),{animate:false});
    const box=document.createElement('div');
    for(const sel of ['.rc-detail','.rc-address','.rc-route']){
      box.append(r.card.querySelector(sel).cloneNode(true),document.createElement('br'));
    }
    L.popup({maxWidth:Math.min(300,map.getSize().x-76)}).setLatLng(r.point).setContent(box).openOn(map);
    if(!fromMarker)root.querySelector('.rc-map-column').scrollIntoView({block:'center'});
  }
  function plot(){
    markers.clearLayers();
    const groups=[];
    for(const row of visible){
      const pos=map.latLngToContainerPoint(row.point);
      const group=groups.find(g=>g.pos.distanceTo(pos)<42);
      if(group)group.rows.push(row);
      else groups.push({pos,rows:[row]});
    }
    for(const {rows:group} of groups){
      const first=group[0],many=group.length>1,size=many?36:18;
      const label=many?group.length+' unidades: ampliar':first.name;
      const icon=L.divIcon({className:'rc-marker',iconSize:[size,size],iconAnchor:[size/2,size/2],
        html:many?'<div class="rc-map-cluster">'+group.length+'</div>':'<div class="rc-map-dot"></div>'});
      const marker=L.marker(first.point,{icon,title:label,keyboard:true}).addTo(markers);
      marker.getElement().setAttribute('aria-label',label);
      if(visible.length===1 && !map.hasLayer(roads)){
        const caption=document.createElement('strong');
        caption.textContent=first.city+' · '+first.uf;
        marker.bindTooltip(caption,{permanent:true,direction:'top',offset:[0,-11]});
      }
      marker.on('click',()=>{
        if(!many)return select(first,true);
        if(map.getZoom()>=Math.min(17,map.getMaxZoom())||group.every(r=>r.point.join()===first.point.join())){
          const menu=document.createElement('div');
          for(const r of group)menu.append(r.card.querySelector('.rc-detail').cloneNode(true),document.createElement('br'));
          L.popup({maxWidth:Math.min(300,map.getSize().x-76)}).setLatLng(first.point).setContent(menu).openOn(map);
        }else map.fitBounds(group.map(r=>r.point),{padding:[45,45],maxZoom:17,animate:false});
      });
    }
  }
  function fit(){
    if(!map)return;
    map.closePopup();
    if(visible.length===rows.length)map.fitBounds([[-34,-74],[5.5,-34]],{padding:[6,6],animate:false});
    else if(visible.length)map.fitBounds(visible.map(r=>r.point),{padding:[35,35],maxZoom:13,animate:false});
    plot();
  }
  function render(){
    selected=null;
    const terms=normalize(query.value.slice(0,160)).split(/\s+/);
    visible=rows.filter(r=>{
      const match=(!uf.value||uf.value===r.uf)&&(!city.value||city.value===r.city)&&
        (!kind.value||r.types.includes(kind.value))&&terms.every(s=>r.search.includes(s));
      r.card.hidden=!match;
      r.card.classList.remove('rc-selected');
      return match;
    });
    el('count').textContent=visible.length+(visible.length===1?' unidade encontrada':' unidades encontradas');
    list.querySelector('[data-empty]').hidden=!!visible.length;
    fit();
  }
  function reset(){
    query.value=uf.value=kind.value='';
    cities();
  }
  function changed(){if(near.disabled)el('geo-status').textContent='';revision++;near.disabled=false;render();}
  uf.onchange=()=>{cities();changed();};
  city.onchange=kind.onchange=query.oninput=changed;
  root.querySelector('form').onsubmit=event=>{
    event.preventDefault();changed();el('count').scrollIntoView({block:'center'});
  };
  el('clear').onclick=()=>{reset();changed();query.focus();};
  function visitUnit(){
    const row=rows.find(r=>'#'+r.card.id===location.hash);
    if(!row)return;
    if(row.card.hidden){reset();changed();}
    map?.closePopup();
    const hours=row.card.querySelector('details');
    if(hours)hours.open=true;
    row.card.scrollIntoView({block:'start',behavior:'instant'});
  }
  window.addEventListener('hashchange',visitUnit);
  root.addEventListener('click',event=>{
    const link=event.target.closest('a[href^="#"]');
    if(link&&link.hash===location.hash)requestAnimationFrame(visitUnit);
  });
  cities();render();
  function useRoads(on){
    if(on){
      outline.remove();
      map.setMaxZoom(19);
      if(selected)map.setView(selected.point,16,{animate:false});
      else fit();
      roads.addTo(map);
    }else{
      roads.remove();
      outline.addTo(map);
      map.setMaxZoom(regionalZoom());
      if(!selected)fit();
    }
    if(selected)select(selected,true);
    plot();
    streets.setAttribute('aria-pressed',String(on));
    streets.textContent=on?'Voltar ao mapa do Brasil':'Ativar mapa de ruas · OpenStreetMap';
    status.textContent='';
  }
  function init(){
    const L=window.L;
    if(!L)return;
    root.querySelector('.rc-map-column').hidden=false;
    map=L.map(el('map'),{fadeAnimation:false,minZoom:2,zoomSnap:0.25,maxZoom:19,scrollWheelZoom:true}).setView([-14.3,-51.9],4);
    const moveZoom=()=>map.zoomControl.setPosition(map.getSize().x<460?'bottomleft':'topleft');
    moveZoom();
    map.setMaxZoom(regionalZoom());
    map.on('resize',()=>{
      moveZoom();
      if(!map.hasLayer(roads))map.setMaxZoom(regionalZoom());
    });
    outline=L.imageOverlay(new URL('brasil.svg',document.querySelector('script[src$="/directory.js"]').src).href,
      [[-35,-76],[7,-27]],{attribution:'Malha: IBGE'}).addTo(map);
    markers=L.layerGroup().addTo(map);
    roads=L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{
      maxZoom:19,updateWhenIdle:true,attribution:'© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
    });
    roads.on('tileerror',()=>{
      if(map.hasLayer(roads))status.textContent='Algumas ruas não carregaram. A lista, os filtros e as rotas continuam disponíveis.';
    });
    streets.onclick=()=>useRoads(!map.hasLayer(roads));
    map.on('moveend zoomend',plot);
    map.on('popupclose',()=>{
      if(selected)selected.card.classList.remove('rc-selected');
      selected=null;
    });
    new ResizeObserver(()=>{if(root.offsetWidth)map.invalidateSize();}).observe(el('map'));
    for(const row of rows){
      const button=row.card.querySelector('.rc-locate');
      button.hidden=false;button.onclick=()=>select(row);
    }
    fit();
  }
  init();
  visitUnit();
  window.addEventListener('pageshow',visitUnit);
  near.onclick=()=>{
    const geo=el('geo-status');
    if(!navigator.geolocation||!window.L){
      geo.textContent='Localização indisponível. Use a busca por cidade.';return;
    }
    const request=++revision;
    near.disabled=true;
    geo.textContent='Aguardando sua permissão…';
    navigator.geolocation.getCurrentPosition(({coords})=>{
      if(request!==revision)return;
      near.disabled=false;
      const origin=L.latLng(coords.latitude,coords.longitude);
      const ranking=rows.map(r=>({r,km:origin.distanceTo(r.point)/1000})).sort((a,b)=>a.km-b.km);
      for(const {r,km} of ranking){
        const note=r.card.querySelector('.rc-distance');
        note.textContent='≈ '+km.toLocaleString('pt-BR',{maximumFractionDigits:1})+' km em linha reta';
        note.hidden=false;
        list.insertBefore(r.card,list.querySelector('[data-empty]'));
      }
      near.textContent='Atualizar minha localização';
      el('sort-status').hidden=false;
      geo.textContent='Unidade mais próxima: '+ranking[0].r.name+'.';
      reset();render();
    },error=>{
      if(request!==revision)return;
      near.disabled=false;
      geo.textContent=(error.code===1?'Acesso à localização não autorizado.':'Localização indisponível.')+' Use a busca por cidade.';
    },{enableHighAccuracy:false,timeout:10000,maximumAge:0});
  };
})();
