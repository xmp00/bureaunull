/* Local interactions. No network requests or visitor data collection. */
(() => {
  'use strict';
  const days={morning:['Leave the morning wide open.','A slow breakfast by the window. A walk with no particular destination. The rest of the day can wait.'],afternoon:['Take the less direct route.','Follow the coast until the view changes. Stop for a while. Leave enough of the afternoon to find your way back slowly.'],evening:['Let the outside come to rest.','Warm stone. A long conversation. The sea beyond the glass. A quiet evening with nothing left to complete.']};
  document.querySelectorAll('[data-time]').forEach(button=>button.addEventListener('click',()=>{
    const choice=days[button.dataset.time];if(!choice)return;
    document.querySelectorAll('[data-time]').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
    const title=document.querySelector('[data-time-title]'),copy=document.querySelector('[data-time-copy]');
    if(title)title.textContent=choice[0];if(copy)copy.textContent=choice[1];
  }));
  const materials={plaster:['Lime plaster','A soft, mineral surface for the principal walls. Review the warmth of the finish in daylight before approving the palette.'],oak:['European oak','A warm timber direction for joinery and hand-contact surfaces. Review the grain, finish and adjoining stone together before making a decision.'],stone:['Travertine','A quiet mineral texture for the low plinths and thresholds. Compare the natural variation, edge detail and finish in the intended light.']};
  document.querySelectorAll('[data-material]').forEach(button=>button.addEventListener('click',()=>{
    const key=button.dataset.material,choice=materials[key];if(!choice)return;
    document.querySelectorAll('[data-material]').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
    document.querySelector('[data-material-view]')?.setAttribute('data-material-view',key);
    const title=document.querySelector('[data-material-title]'),copy=document.querySelector('[data-material-copy]');
    if(title)title.textContent=choice[0];if(copy)copy.textContent=choice[1];
  }));
  const intros={en:['A place','of one’s own.','An interior is a conversation between the life you lead and the way you want to feel.'],fr:['Un lieu','à soi.','Un intérieur est un dialogue entre la vie que vous menez et la manière dont vous souhaitez vous sentir.']};
  document.querySelectorAll('[data-am-lang]').forEach(button=>button.addEventListener('click',()=>{
    const lang=button.dataset.amLang,choice=intros[lang];if(!choice)return;
    document.querySelectorAll('[data-am-lang]').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
    const title=document.querySelector('[data-am-title]'),copy=document.querySelector('[data-am-copy]');
    if(title){const em=document.createElement('i');em.textContent=choice[1];title.replaceChildren(document.createTextNode(choice[0]),document.createElement('br'),em);title.lang=lang;}
    if(copy){copy.textContent=choice[2];copy.lang=lang;}
  }));
})();
