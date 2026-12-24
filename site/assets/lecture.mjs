// Current pilot deliberately links to the source; never loads third-party media.
const details=document.querySelector('#transcricao'),out=document.querySelector('#external-video'),status=document.querySelector('#player-status');
function focusMoment(){
 const s=new URLSearchParams(location.search).get('t');if(!/^\d{1,5}$/.test(s||''))return;
 const ms=Number(s)*1000,rows=[...document.querySelectorAll('[data-start]')];
 const row=rows.find(x=>Number(x.dataset.start)<=ms&&Number(x.dataset.end)>ms);
 if(!row)return;
 details.open=true;for(const r of rows)r.classList.toggle('lib-active',r===row);
 const href=new URL(out.href);href.searchParams.set('t',s+'s');out.href=href.href;
 status.textContent='Trecho selecionado. O botão de vídeo abre esse momento no YouTube.';
 requestAnimationFrame(()=>row.scrollIntoView({block:'center'}));
}
focusMoment();window.addEventListener('popstate',focusMoment);
