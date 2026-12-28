/* Purpose-built product interactions. Local-only demonstrations; no network requests. */
(() => {
 'use strict';
 const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
 const query=new URLSearchParams(location.search), cap=s=>s.charAt(0).toUpperCase()+s.slice(1);
 const applications={manufacturing:{title:'Manufacturing.',priority:'Process continuity.',description:'Map how materials arrive, move through production and leave. Keep the service spine accessible as the operation changes.',zones:['PRODUCTION','ASSEMBLY','SERVICES'],start:'Material movement',number:'01'},logistics:{title:'Logistics.',priority:'Clear arrival and dispatch.',description:'Separate receiving, storage and dispatch. Record vehicle movement, access requirements and the handover between operations.',zones:['RECEIVING','STORAGE','DISPATCH'],start:'Arrival and dispatch',number:'02'},research:{title:'Research.',priority:'Room for the unknown.',description:'Record separation, shared resources and the possibility of change. Adaptability starts with the relationships between the working zones.',zones:['RESEARCH','COMMONS','SUPPORT'],start:'Adaptability and separation',number:'03'}};
 let application=Object.hasOwn(applications,query.get('application'))?query.get('application'):'manufacturing';
 function updateApplication(key){
  application=key;const item=applications[key];
  $$('[data-application]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.application===key)));
  const view=$('[data-application-view]');if(view)view.dataset.applicationView=key;
  $$('[data-zone]').forEach((z,i)=>z.textContent=item.zones[i]);
  if($('[data-sti-priority]'))$('[data-sti-priority]').textContent=item.priority;
  if($('[data-sti-description]'))$('[data-sti-description]').textContent=item.description;
  if($('[data-sti-sheet]'))$('[data-sti-sheet]').href='sti-system.html?application='+key;
  if($('[data-sheet-title]'))$('[data-sheet-title]').textContent=item.title;
  if($('[data-sheet-summary]'))$('[data-sheet-summary]').textContent=item.description;
  if($('[data-sheet-start]'))$('[data-sheet-start]').textContent=item.start;
  if($('.sti-sheet-number'))$('.sti-sheet-number').textContent=item.number;
 }
 if($('[data-sti-selector]')||$('[data-sti-sheet-page]')){updateApplication(application);$$('[data-application]').forEach(b=>b.addEventListener('click',()=>updateApplication(b.dataset.application)));}
 const locations={DUB:{name:'Dublin',point:[225,240]},RTM:{name:'Rotterdam',point:[410,290]},LON:{name:'London',point:[277,283]},HAM:{name:'Hamburg',point:[475,275]},FRA:{name:'Frankfurt',point:[450,337]},STO:{name:'Stockholm',point:[538,203]}};
 const modes=['Road + sea','Road','Multimodal'];
 let route={origin:Object.hasOwn(locations,query.get('origin'))?query.get('origin'):'DUB',destination:Object.hasOwn(locations,query.get('destination'))?query.get('destination'):'RTM',mode:modes.includes(query.get('mode'))?query.get('mode'):'Road + sea'};
 if(route.origin===route.destination)route.destination=route.origin==='RTM'?'DUB':'RTM';
 const routeRoot=$('[data-route-planner]');
 function drawRoute(){
  if(!routeRoot)return;const from=locations[route.origin],to=locations[route.destination],valid=route.origin!==route.destination;
  $('[data-route-codes]',routeRoot).textContent=route.origin+' → '+route.destination;
  $('[data-route-summary]',routeRoot).textContent=from.name+' to '+to.name+' / '+route.mode;
  $('[data-route-error]',routeRoot).hidden=valid;
  const link=$('[data-dispatch-link]',routeRoot);link.setAttribute('aria-disabled',String(!valid));link.tabIndex=valid?0:-1;
  link.href=valid?'nordstream-dispatch.html?'+new URLSearchParams(route).toString()+'#experience':'#experience';
  const [x1,y1]=from.point,[x2,y2]=to.point;
  $('[data-map-route]',routeRoot).setAttribute('d',`M${x1} ${y1}Q${(x1+x2)/2} ${Math.min(y1,y2)-Math.max(50,Math.abs(x2-x1)*.55)} ${x2} ${y2}`);
  for(const [selector,point]of[['[data-map-start]',from.point],['[data-map-end]',to.point]]){const c=$(selector,routeRoot);c.setAttribute('cx',point[0]);c.setAttribute('cy',point[1]);}
 }
 if(routeRoot){
  for(const key of ['origin','destination','mode']){const select=$(`[name=${key}]`,routeRoot);select.value=route[key];select.addEventListener('change',()=>{route[key]=select.value;drawRoute();});}
  $('[data-route-swap]',routeRoot).addEventListener('click',()=>{[route.origin,route.destination]=[route.destination,route.origin];$('[name=origin]',routeRoot).value=route.origin;$('[name=destination]',routeRoot).value=route.destination;drawRoute();});
  $('[data-dispatch-link]',routeRoot).addEventListener('click',e=>{if(route.origin===route.destination)e.preventDefault();});drawRoute();
 }
 if($('[data-dispatch-origin]')){$('[data-dispatch-origin]').textContent=locations[route.origin].name.toUpperCase();$('[data-dispatch-destination]').textContent=locations[route.destination].name.toUpperCase();$('[data-dispatch-mode]').textContent=route.mode.toUpperCase();}
 const atlas={service:['commercial','residential','groundworks'].includes(query.get('service'))?query.get('service'):'commercial',region:['north','midlands','south'].includes(query.get('region'))?query.get('region'):'midlands',stage:['planning','design','ready'].includes(query.get('stage'))?query.get('stage'):'planning'};
 const stages={planning:'Early planning',design:'Design in progress',ready:'Ready to quote'};
 function updateAtlas(){
  $$('[data-atlas-service]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.atlasService===atlas.service)));
  $$('[data-atlas-region]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.atlasRegion===atlas.region)));
  for(const key of ['service','region','stage']){const s=$(`[data-atlas-${key}-select]`);if(s)s.value=atlas[key];}
  if($('[data-atlas-destination]'))$('[data-atlas-destination]').textContent=cap(atlas.region)+' / '+cap(atlas.service);
  if($('[data-atlas-stage-summary]'))$('[data-atlas-stage-summary]').textContent=stages[atlas.stage];
  const form=$('[data-brief-form][data-world=atlas]');if(form)form.dispatchEvent(new Event('input',{bubbles:true}));
 }
 if($('[data-atlas-brief]')){updateAtlas();for(const key of ['service','region'])$$(`[data-atlas-${key}]`).forEach(b=>b.addEventListener('click',()=>{atlas[key]=b.dataset[key==='service'?'atlasService':'atlasRegion'];updateAtlas();}));for(const key of ['service','region','stage'])$(`[data-atlas-${key}-select]`).addEventListener('change',e=>{atlas[key]=e.target.value;updateAtlas();});}
 function download(text,name){const blob=new Blob([text],{type:'text/plain;charset=utf-8'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);}
 $$('[data-brief-form]').forEach(form=>{
  let prepared='';
  form.addEventListener('submit',event=>{
   event.preventDefault();if(!form.reportValidity())return;const f=new FormData(form),world=form.dataset.world,notes=String(f.get('notes')||'').trim()||'To be discussed.';
   if(world==='sti')prepared=`STI / PLANNING BRIEF\nIllustrative system enquiry — nothing sent\n\nApplication: ${applications[application].title.replace('.','')}\nStage: ${f.get('stage')}\nPlanning priority: ${applications[application].priority}\n\nPriorities to discuss:\n${f.getAll('priority').map(x=>'• '+x).join('\n')||'To be agreed.'}\n\nConstraints and questions:\n${notes}\n\nTechnical suitability, dimensions, loads and compliance require a qualified engineer. This is not a specification or structural recommendation.`;
   if(world==='nordstream')prepared=`NORDSTREAM / DISPATCH OUTLINE\nPreparation only — not a quote or booking\n\nRoute: ${locations[route.origin].name} → ${locations[route.destination].name}\nTransport focus: ${route.mode}\nCargo: ${f.get('cargo')}\nQuantity: ${f.get('units')} ${f.get('unitType')}\nTotal gross weight: ${f.get('weight')} kg\nShipment window: ${String(f.get('window')||'').trim()||'To be agreed'}\n\nDimensions and handling notes:\n${notes}\n\nCarrier to confirm: acceptance, capacity, route, rate, documentation and terms. Nothing has been sent or booked.`;
   if(world==='atlas')prepared=`ATLAS / PROJECT HANDOVER\nIllustrative routing demonstration — nothing sent\n\nWork required: ${cap(atlas.service)}\nExample region: ${cap(atlas.region)}\nReceiving team: ${cap(atlas.region)} / ${cap(atlas.service)}\nProject stage: ${stages[atlas.stage]}\n\nProject outline:\n${notes}\n\nNext discussion: confirm scope, location, timing and information needed. These regions illustrate the routing principle and do not identify actual Atlas depots.`;
   $('[data-brief-output]',form).textContent=prepared;const result=$('.brief-result',form);result.hidden=false;result.setAttribute('tabindex','-1');result.focus({preventScroll:true});result.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth',block:'nearest'});
  });
  $('[data-download-brief]',form)?.addEventListener('click',()=>{if(prepared)download(prepared,form.dataset.world+'-project-brief.txt');});
  form.addEventListener('input',()=>{if(prepared){$('.brief-result',form).hidden=true;prepared='';}});
 });
 /* Original pavilion model: projected polygonal geometry, painter-sorted every frame. */
 const viewer=$('[data-axiom-viewer]');
 if(viewer){
  const canvas=$('#axiom-model',viewer),ctx=canvas.getContext('2d');if(!ctx)return;
  const state={yaw:35,pitch:28,zoom:100,cut:false},orbit=$('[data-model-orbit]',viewer),elevation=$('[data-model-elevation]',viewer),zoom=$('[data-model-zoom]',viewer);let scheduled=false,drag=null;
  const rad=d=>d*Math.PI/180;
  function sync(){orbit.value=state.yaw;elevation.value=state.pitch;zoom.value=state.zoom;$('[data-orbit-output]',viewer).textContent=Math.round(state.yaw)+'°';$('[data-elevation-output]',viewer).textContent=Math.round(state.pitch)+'°';$('[data-model-section]',viewer).setAttribute('aria-pressed',String(state.cut));$('[data-model-section]',viewer).textContent=state.cut?'Restore complete pavilion −':'Show cutaway section +';$('[data-model-status]',viewer).textContent=state.cut?'Cutaway section / upper level removed':'Complete pavilion / three levels';if(!scheduled){scheduled=true;requestAnimationFrame(()=>{scheduled=false;render();});}}
  function render(){
   const rect=canvas.getBoundingClientRect(),dpr=Math.min(window.devicePixelRatio||1,2),w=rect.width,h=rect.height;if(!w||!h)return;
   canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,w,h);
   const yaw=rad(state.yaw),pitch=rad(state.pitch),scale=Math.min(w/6.7,h/4.5)*state.zoom/100,cy=h*.63;
   const project=([x,y,z])=>{const X=x*Math.cos(yaw)-z*Math.sin(yaw),Z=x*Math.sin(yaw)+z*Math.cos(yaw);return [w*.5+X*scale,cy+(-y*Math.cos(pitch)+Z*Math.sin(pitch))*scale,Z*Math.cos(pitch)+y*Math.sin(pitch)];};
   const line=(pts,color,width=.6)=>{ctx.beginPath();pts.map(project).forEach((p,i)=>i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1]));ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke();};
   for(let x=-3;x<=3;x+=.5)line([[x,-.08,-2.5],[x,-.08,2.5]],'#8a968020',.6);
   for(let z=-2.5;z<=2.5;z+=.5)line([[-3,-.08,z],[3,-.08,z]],'#8a968020',.6);
   const shapes=[];const add=(pts,fill,stroke='#8b9685')=>{const ps=pts.map(project);shapes.push({ps,depth:ps.reduce((s,p)=>s+p[2],0)/ps.length,fill,stroke});};
   const point=(angle,r,y)=>[Math.cos(angle)*r,y,Math.sin(angle)*r];
   // Continuous open ring floor plates, with radial soffits and an open access cut.
   const levels=state.cut?2:3,N=64,start=.23,end=Math.PI*2-.23;
   for(let level=0;level<levels;level++){
    const y=level*.56,outer=2.12-level*.12,inner=.9+level*.07,th=.095;
    for(let i=0;i<N;i++){const a=start+(end-start)*i/N,b=start+(end-start)*(i+1)/N;
     add([point(a,inner,y+th),point(a,outer,y+th),point(b,outer,y+th),point(b,inner,y+th)],level===2?'#f6f7ed':'#e9eddf','#b4bbae');
     add([point(a,outer,y),point(b,outer,y),point(b,outer,y+th),point(a,outer,y+th)],'#bdc6b2','#99a58f');
     add([point(a,inner,y),point(a,inner,y+th),point(b,inner,y+th),point(b,inner,y)],'#b2bda6','#99a58f');
    }
    if(level<levels-1)for(let i=0;i<20;i++){const a=start+.13+(end-start-.26)*i/19,r=1.96-level*.1,da=.027;
     add([point(a-da,r,y+th),point(a+da,r,y+th),point(a+da,r,y+.56),point(a-da,r,y+.56)],'#d7ddcd','#9aa78d');
     add([point(a-da,r-.08,y+th),point(a-da,r,y+th),point(a-da,r,y+.56),point(a-da,r-.08,y+.56)],'#bdc7af','#9aa78d');
    }
   }
   // Citron arrival stair, an explicit contrast to the mineral shell.
   for(let i=0;i<7;i++){const x=2.05+i*.12,y=.1-i*.014,z=.0;add([[x,y,-.22],[x+.12,y,-.22],[x+.12,y,.22],[x,y,.22]],'#d7ed78','#9fad55');}
   shapes.sort((a,b)=>a.depth-b.depth).forEach(s=>{ctx.beginPath();s.ps.forEach((p,i)=>i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1]));ctx.closePath();ctx.fillStyle=s.fill;ctx.fill();ctx.strokeStyle=s.stroke;ctx.lineWidth=.45;ctx.stroke();});
   // Small diagram markers anchor the scene without suggesting engineering measurements.
   ctx.font='9px monospace';ctx.fillStyle='#6b7564';ctx.fillText('AX—01',20,28);ctx.fillText(state.cut?'SECTION / 02':'COMPLETE / 03',20,45);const anchor=project([2.6,0,0]);ctx.beginPath();ctx.arc(anchor[0],anchor[1],3,0,Math.PI*2);ctx.fillStyle='#7b8c3e';ctx.fill();
  }
  orbit.addEventListener('input',()=>{state.yaw=Number(orbit.value);sync();});elevation.addEventListener('input',()=>{state.pitch=Number(elevation.value);sync();});zoom.addEventListener('input',()=>{state.zoom=Number(zoom.value);sync();});
  $('[data-model-section]',viewer).addEventListener('click',()=>{state.cut=!state.cut;sync();});$('[data-model-reset]',viewer).addEventListener('click',()=>{Object.assign(state,{yaw:35,pitch:28,zoom:100,cut:false});sync();});
  canvas.addEventListener('pointerdown',e=>{if(e.pointerType==='touch')return;drag={x:e.clientX,y:e.clientY,yaw:state.yaw,pitch:state.pitch};canvas.setPointerCapture(e.pointerId);});canvas.addEventListener('pointermove',e=>{if(!drag)return;state.yaw=((drag.yaw+(e.clientX-drag.x)*.5+540)%360)-180;state.pitch=Math.min(65,Math.max(10,drag.pitch-(e.clientY-drag.y)*.2));sync();});const stop=()=>{drag=null;};canvas.addEventListener('pointerup',stop);canvas.addEventListener('pointercancel',stop);canvas.addEventListener('lostpointercapture',stop);
  canvas.addEventListener('keydown',e=>{if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key)){e.preventDefault();if(e.key==='ArrowLeft')state.yaw=Math.max(-180,state.yaw-5);if(e.key==='ArrowRight')state.yaw=Math.min(180,state.yaw+5);if(e.key==='ArrowUp')state.pitch=Math.min(65,state.pitch+5);if(e.key==='ArrowDown')state.pitch=Math.max(10,state.pitch-5);sync();}});
  new ResizeObserver(sync).observe(canvas);sync();
 }
})();
