(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const projects=[
    {slug:'2026-siromahos',image:'assets/siromahos/overview.webp',alt:'Siromakh, Father Raphael’s digital library',meta:'Digital library · Live website'},
    {slug:'2025-atlas-construction',demo:'atlas'},
    {slug:'2018-axiom-architecture',demo:'axiom'},
    {slug:'2013-atelier-mirage',demo:'atelier'}
  ];
  const names=JSON.parse($('caseNames').textContent);
  const rates=JSON.parse($('priceRules').textContent);
  const terms=rates.conditions;
  const has=(dict,key)=>typeof key==='string' && Object.prototype.hasOwnProperty.call(dict,key);
  const currency=new Intl.NumberFormat('en-IE',{style:'currency',currency:'EUR',minimumFractionDigits:0,maximumFractionDigits:0});
  const price=n=>currency.format(n);
  const cap=s=>s[0].toUpperCase()+s.slice(1);
  let frame=0;
  function show(step){
    frame=(frame+step+projects.length)%projects.length;
    const {slug,demo,image,alt,meta}=projects[frame];
    const caseUrl='cases/'+slug+'.html';
    $('projectIndex').textContent=String(frame+1).padStart(2,'0')+' / '+String(projects.length).padStart(2,'0');
    $('projectName').textContent=names[slug]+' ↗';
    $('projectName').href=caseUrl;
    $('projectMeta').textContent=meta||'Client project · Interactive demo';
    $('projectLink').href=demo?'demos/'+demo+'.html':caseUrl;
    $('projectLink').querySelector('.launch').textContent=demo?'Open demo ↗':'Read case study ↗';
    $('projectImage').src=image||'assets/v17-previews/'+demo+'-overview.webp';
    $('projectImage').alt=alt||'Explore the '+names[slug]+' website demonstration';
  }
  $('prev').onclick=()=>show(-1);
  $('next').onclick=()=>show(1);
  $('prev').parentElement.hidden=false;
  const topic=$('cfTopic');
  const tiers=Array.from(document.querySelectorAll('button[data-plan]'));
  const $form=$('contactForm');
  const num=(s,max)=>/^(0|[1-9]\d?)$/.test(s)?Math.min(max,Number(s)):0;
  const pick=(key,dict,fallback)=>has(dict,key)?key:fallback;
  let active=null,source='',reference=false,estimate,currentText='';
  const reviewNames={wast:'Web application review',manual:'Review + manual test',osint:'Public exposure review',full:'Combined review'};
  function website(q){
    const fixed=rates.packages[q.plan]+q.pages*rates.extras.pages+q.articles*rates.extras.articles+
      (q.motion?rates.extras.motion:0)+(q.audit?rates.extras.audit:0);
    const annual=q.hosting?rates.extras.hosting:0,monthly=rates.care[q.care],year=fixed+annual+monthly*12;
    const info=[q.pages?'Extra pages × '+q.pages:'',q.articles?'Extra articles × '+q.articles:'',
      q.motion?'WebGL motion':terms.motionIncluded.includes(q.plan)?'WebGL included':'',q.audit?'Web application review':'',
      q.care!=='none'?cap(q.care)+' care with hosting':q.hosting?'Managed hosting':''].filter(Boolean).join(' · ');
    const title=cap(q.plan);
    const text=[title+' website',info,'One-off work — '+price(fixed),'Annual hosting — '+price(annual),
      'Monthly care — '+price(monthly),'First year before VAT — '+price(year)].filter(Boolean).join('\n');
    return {q,title,info,fixed,monthly,annual,year,text};
  }
  function review(q){
    const lines=[[reviewNames[q.plan],rates.security[q.plan]]];
    if(q.targets) lines.push(['Additional items × '+q.targets,q.targets*rates.options.targets]);
    if(q.report)lines.push(['Executive summary and workshop',rates.options.report]);
    if(q.retest)lines.push(['Repeat base WAST within 12 months',rates.options.retest]);
    if(q.priority)lines.push(['Priority scheduling',rates.options.priority]);
    const total=lines.reduce((n,x)=>n+x[1],0);
    return {q,text:[...lines.map(x=>x[0]+' — '+price(x[1])),'Estimate before VAT — '+price(total)].join('\n')};
  }
  function parameters(){
    const p=new URLSearchParams();
    if(source)p.set('case',source);
    if(reference&&source)p.set('reference','1');
    if(active||source||topic.value!=='website')p.set('service',topic.value);
    if(active)for (const [key,x] of Object.entries(active.q))p.set(key,typeof x==='boolean'?Number(x):x);
    return p;
  }
  function updateContext(write=false,hash=location.hash){
    const sec=active&&has(rates.security,active.q.plan);
    currentText=[source?(reference?'Design reference — ':'Project — ')+names[source]:'',active?.text].filter(Boolean).join('\n');
    $('contextText').textContent=currentText;
    $('context').hidden=!currentText;
    $('changeScope').hidden=!active;
    $('changeScope').href=sec?'security.html?'+parameters().toString()+'#configure':'#pricing';
    if(write){
      const params=parameters().toString();
      try{history.replaceState(null,'',location.pathname+(params?'?'+params:'')+hash)}catch{}
      markChanged();
    }
  }
  function calculate(){
    const plan=$('basePackage').value;
    const care=$('care').value;
    const elite=terms.motionIncluded.includes(plan), hosted=terms.hostingIncluded.includes(care);
    $('motion').disabled=elite;
    if(elite)$('motion').checked=false;
    $('motionNote').textContent=elite?'Included in Elite · no extra charge':'Custom visual effects · +'+price(rates.extras.motion);
    $('hosting').disabled=hosted;
    if(hosted)$('hosting').checked=false;
    $('hostingNote').textContent=hosted?'Included in '+cap(care)+' · no extra charge':'Billed yearly · '+price(rates.extras.hosting);
    tiers.forEach(button=>button.setAttribute('aria-pressed',String(plan===button.dataset.plan)));
    const q={plan,care,pages:Number($('pages').value)||0,articles:Number($('articles').value)||0,motion:$('motion').checked,audit:$('audit').checked,hosting:$('hosting').checked};
    estimate=website(q);
    $('items').textContent=estimate.info||'Standard package · no extras';
    $('summaryTitle').textContent=estimate.title;
    for(const [id,key] of [['totalPrice','fixed'],['annual','annual'],['monthly','monthly'],['firstYear','year']])$(id).textContent=price(estimate[key]);
    $('calcStatus').textContent='';
    $('estimatePlain').hidden=true;
  }
  function choose(hash){
    calculate();
    active=estimate;
    topic.value=estimate.q.audit?'both':'website';
    updateContext(true,hash);
  }
  function restore(){
    const p=new URLSearchParams(location.search);
    const read=k=>p.getAll(k).length===1?p.get(k):'';
    const plan=read('plan');
    source=pick(read('case'),names,'');
    reference=!!source&&read('reference')==='1';
    topic.value=Array.from(topic.options).some(o=>o.value===read('service'))?read('service'):'website';
    $('basePackage').value=pick(plan,rates.packages,'foundation');
    $('care').value=pick(read('care'),rates.care,'none');
    for(const key of ['pages','articles'])$(key).value=num(read(key),terms['max'+cap(key)]);
    for(const key of ['motion','audit','hosting'])$(key).checked=read(key)==='1';
    calculate();
    active=null;
    if(has(rates.security,plan)){
      topic.value='security';
      active=review({plan,targets:num(read('targets'),terms.maxTargets),report:read('report')==='1',retest:terms.repeatEligible.includes(plan)&&read('retest')==='1',priority:read('priority')==='1'});
    }else if(has(rates.packages,plan)){
      active=estimate;
      topic.value=estimate.q.audit||read('service')==='both'?'both':'website';
    }
    updateContext();
  }
  for(const button of tiers)button.addEventListener('click',()=>{
    $('basePackage').value=button.dataset.plan;
    choose('#pricing');
    $('calcStatus').textContent=estimate.title+' selected.';
    if(matchMedia('(max-width: 880px)').matches){
      $('basePackage').focus({preventScroll:true});
      $('builder').scrollIntoView({block:'start'});
    }
  });
  $('builder').addEventListener('input',event=>{
    const el=event.target;
    if(el.type==='number'&&el.value!==''&&(!el.validity.valid||!/^\d+$/.test(el.value))){
      el.value=String(Math.max(0,Math.min(Number(el.max),Math.floor(el.valueAsNumber||0))));
    }
    choose('#pricing');
  });
  $('builder').addEventListener('change',event=>{
    const el=event.target;
    if(el.type==='number')el.value=Math.min(Number(el.max),Math.max(0,Math.floor(el.valueAsNumber||0)));
    choose('#pricing');
  });
  $('resetEstimate').addEventListener('click',()=>{
    $('builder').reset();
    choose('#pricing');
    $('calcStatus').textContent='Reset to Foundation without extras.';
  });
  $('useEstimate').addEventListener('click',()=>choose('#pricing'));
  const clear=()=>{source='';reference=false;active=null;updateContext(true)};
  $('clearScope').onclick=clear;
  $('undecided').onclick=()=>{topic.value='website';clear()};
  topic.addEventListener('change',()=>{
    if(active){
      const sec=has(rates.security,active.q.plan);
      if(sec?topic.value!=='security':!['website','both'].includes(topic.value)||(active.q.audit&&topic.value==='website'))active=null;
    }
    updateContext(true,'#contact');
  });
  $('copyEstimate').onclick=async()=>{
    const s='Bureau Null — website estimate\n'+estimate.text+'\nFinal quote subject to scope confirmation.';
    try{await navigator.clipboard.writeText(s);$('calcStatus').textContent='Estimate copied.'}
    catch{
      $('estimatePlain').hidden=false;
      $('estimatePlain').value=s;$('estimatePlain').select();
      $('calcStatus').textContent='Copy the selected estimate below.';
    }
  };
  function details(){
    return {cash:$('cfCash').checked,
      email:$('cfEmail').value.trim(),name:$('cfName').value.trim(),message:$('cfMsg').value.trim()};
  }
  function brief(){
    const data=details();
    return ['Bureau Null — '+topic.selectedOptions[0].textContent,data.name,data.email,currentText,data.cash?'Please discuss cash payment for the balance.':'',data.message].filter(Boolean).join('\n\n');
  }
  const status=$('sendStatus');
  function report(message,state=''){
    status.textContent=message;
    status.dataset.state=state;
  }
  function textFallback(s){
    $('fallback').hidden=false;
    $('fallback').value=s;
    $('fallback').focus();
    $('fallback').select();
  }
  $form.addEventListener('submit', event=>{
    event.preventDefault();
    if($('cfMsg').value.trim().length<10){
      report('Please enter at least 10 characters describing your project.', 'error');
      $('cfMsg').focus();
      return;
    }
    const link='mailto:hello@bureaunull.com?subject='+encodeURIComponent('Project enquiry · '+topic.selectedOptions[0].textContent)+'&body='+encodeURIComponent(brief());
    if(link.length>1850){
      textFallback(brief());
      report('The brief may be too long for an email link. Paste the selected text into a message to hello@bureaunull.com.');
      return;
    }
    report('Finish sending in your email app. If it did not open, copy the brief and email hello@bureaunull.com.');
    location.href=link;
  });
  $('copyBrief').onclick=async()=>{
    const s=brief();
    try{await navigator.clipboard.writeText(s);report('Brief copied. Email it to hello@bureaunull.com if you want to send it directly.')}
    catch{textFallback(s);report('Copy the selected text below. You can email it to hello@bureaunull.com.')}
  };
  $('saveBrief').onclick=()=>{
    const url=URL.createObjectURL(new Blob([brief()],{type:'text/plain;charset=utf-8'}));
    const a=document.createElement('a');a.href=url;a.download='Bureau-Null-Brief.txt';
    document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),2000);
    report('Your browser was asked to save a text copy of this brief.');
  };
  const help=status.textContent;
  function markChanged(){
    $('fallback').hidden=true;
    $('fallback').value='';
    report(help);
  }
  $form.addEventListener('input',markChanged);
  window.addEventListener('popstate',()=>{restore();markChanged()});
  window.addEventListener('pageshow',e=>{if(e.persisted){restore();markChanged()}});
  for(const field of ['pages','articles'])$(field).max=terms['max'+cap(field)];
  for (const tier of tiers) tier.disabled=false;
  $('quoteBuilder').hidden=false;
  $form.hidden=false;
  restore();
})();
