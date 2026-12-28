(()=>{
 'use strict';
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 if(!reduced&&'IntersectionObserver'in window){
  const targets=document.querySelectorAll('[data-reveal]');
  if(targets.length){
   document.documentElement.classList.add('v17-reveal-ready');
   const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{
    if(entry.isIntersecting){entry.target.classList.add('is-visible');observer.unobserve(entry.target)}
   }),{threshold:.04});
   targets.forEach(el=>observer.observe(el));
  }
 }
 let modal,origin,links=[],position=0,previousOverflow='';
 function show(index){
  position=(index+links.length)%links.length;
  const link=links[position],source=link.querySelector('img');
  modal.querySelector('img').src=link.href;
  modal.querySelector('img').alt=source?.alt||'';
  modal.querySelector('[data-viewer-caption]').textContent=link.dataset.caption||source?.alt||'';
  modal.querySelector('[data-viewer-count]').textContent=`${position+1} / ${links.length}`;
  modal.querySelectorAll('[data-viewer-step]').forEach(button=>button.hidden=links.length<2);
 }
 function create(){
  modal=document.createElement('dialog');modal.className='v17-viewer';modal.setAttribute('aria-label','Project image gallery');
  modal.innerHTML='<div class="v17-viewer-tools"><span data-viewer-count aria-live="polite"></span><button type="button" data-viewer-step="-1" aria-label="Previous image">←</button><button type="button" data-viewer-step="1" aria-label="Next image">→</button><button type="button" class="v17-viewer-close">Close ×</button></div><img alt=""><p data-viewer-caption aria-live="polite"></p>';
  document.body.append(modal);
  modal.querySelector('.v17-viewer-close').addEventListener('click',()=>modal.close());
  modal.querySelectorAll('[data-viewer-step]').forEach(b=>b.addEventListener('click',()=>show(position+Number(b.dataset.viewerStep))));
  modal.addEventListener('click',event=>{if(event.target===modal)modal.close()});
  modal.addEventListener('close',()=>{document.body.style.overflow=previousOverflow;if(origin?.isConnected)origin.focus()});
  modal.addEventListener('keydown',event=>{
   if(event.key==='ArrowRight'||event.key==='ArrowLeft'){event.preventDefault();show(position+(event.key==='ArrowRight'?1:-1))}
   if(event.key==='Tab'){
    const buttons=Array.from(modal.querySelectorAll('button')).filter(b=>!b.hidden&&!b.disabled);
    const first=buttons[0],last=buttons.at(-1);
    if(event.shiftKey&&document.activeElement===first){event.preventDefault();last.focus()}
    else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first.focus()}
   }
  });
 }
 document.addEventListener('click',event=>{
  const link=event.target.closest('a[data-v17-zoom]');
  if(!link||typeof window.HTMLDialogElement!=='function')return;
  event.preventDefault();
  if(!modal)create();
  origin=link;links=Array.from(document.querySelectorAll('a[data-v17-zoom]'));
  show(links.indexOf(link));previousOverflow=document.body.style.overflow;
  modal.showModal();document.body.style.overflow='hidden';modal.querySelector('.v17-viewer-close').focus();
 });
})();
