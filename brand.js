(() => {
  'use strict';
  const menu=document.getElementById('mobileMenu');
  const toggle=document.getElementById('menuToggle');
  if (!menu || typeof menu.showModal!=='function') return;
  document.documentElement.classList.remove('no-js');
  toggle.addEventListener('click',()=>{
    menu.showModal();
    menu.scrollTop=0;
    toggle.setAttribute('aria-expanded','true');
    document.getElementById('closeMenu').focus({preventScroll:true});
  });
  const close=()=>{ if (menu.open) menu.close(); toggle.setAttribute('aria-expanded','false'); };
  menu.addEventListener('close',()=>toggle.setAttribute('aria-expanded','false'));
  menu.addEventListener('click',event=>{
    if(event.target.closest('a,button')||event.clientX<menu.getBoundingClientRect().left)close();
  });
  window.addEventListener('pagehide',close);
  window.addEventListener('resize',()=>{if(innerWidth>940)close()});
})();
