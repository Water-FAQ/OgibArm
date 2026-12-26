const $=q=>document.querySelector(q),$$=q=>[...document.querySelectorAll(q)],root=document.documentElement,theme=$('#theme'),detail=$('#detail');
function tint(){
 const dark=root.dataset.theme==='dark';
 $$('.brand').forEach(el=>el.src=dark?'logo-dark.webp':'logo-light.webp');
 $('#theme use').setAttribute('href',(document.querySelector('base')?location.href.split('#')[0]:'')+(dark?'#sun':'#moon'));
 theme.title=dark?'Светлая тема':'Темная тема';theme.ariaLabel=theme.title;
 window.redraw?.()
}
theme.onclick=()=>{root.dataset.theme=root.dataset.theme==='dark'?'light':'dark';try{localStorage.setItem('ogibarm.theme',root.dataset.theme)}catch{}tint()};tint();
if(detail) initDialogs();

function initDialogs(){
function showPage(id){
 const p=document.getElementById(id);if(!p)return;
 $$('#pages>section').forEach(a=>a.hidden=a!==p);
 $('#headline').textContent=p.dataset.title;
 detail.classList.toggle('accordion-dialog',id==='release'||id==='help');
 
 if(!detail.open)detail.showModal();
 detail.scrollTop=0;$('#close').focus({preventScroll:true});
}
$$('[data-page]').forEach(el=>el.onclick=()=>showPage(el.dataset.page));
detail.addEventListener('click',e=>{
 const b=detail.getBoundingClientRect();
 if(e.target===detail&&(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom))detail.close()
});
$('#close').onclick=()=>detail.close();
const viewer=$('#viewer');
function enlarge(){
 $('#zoomshot').src=$('#shot').src; $('#zoomshot').alt=$('#shot').alt;
 viewer.showModal();viewer.scrollTop=0;viewer.scrollLeft=0
}
$('#screen').onclick=$('#bigger').onclick=enlarge;
viewer.onclick=e=>{if(e.target===viewer)viewer.close()};
$('#zoomshot').onclick=e=>{e.target.classList.toggle('native')};
viewer.onclose=()=>$('#zoomshot').classList.remove('native');

function setupAccordion(section){
 const buttons=$$(section+' .accordion-toggle');
 function select(target){
  for(const button of buttons){
   const active=button===target;
   button.setAttribute('aria-expanded',String(active));
   document.getElementById(button.getAttribute('aria-controls')).inert=!active;
  }
 }
 buttons.forEach((button,index)=>button.addEventListener('click',()=>{
  const expand=button.getAttribute('aria-expanded')!=='true';
  select(expand?button:null);
  if(!expand)return;
  // Count only headers so a transition already in progress cannot shift the target.
  const above=buttons.slice(0,index).reduce((height,b)=>height+b.getBoundingClientRect().height+1,0);
  if(detail.scrollTop>above){
   detail.scrollTo({top:above,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
  }
 }));
 return select;
}
const selectRelease=setupAccordion('#release');
const selectQuestion=setupAccordion('#help');

// Keep previously shared help and release URLs usable on a single-page site.
function openLegacyPage(){
 const part=location.hash.slice(1);
 const match=/^version-(1-0-[01]|1-1-[012])$/.exec(part);
 const page=match?'release':({help:'help',versions:'release',conditions:'terms',start:'help',feedback:'help',privacy:'terms'})[part];
 if(typeof page!=='string')return;
 if(match)selectRelease(document.getElementById('v'+match[1].replaceAll('-','')));
 if(part==='start')selectQuestion($('#faq-start'));
 showPage(page);
 history.replaceState(null,'',location.pathname+location.search);
}
openLegacyPage();
window.addEventListener('hashchange',openLegacyPage);
}
