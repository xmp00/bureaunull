(() => {
  'use strict';
  const rates=JSON.parse(document.getElementById('priceRules').textContent);
  const byId = id => document.getElementById(id);
  const plan = byId('secBase');
  const count = byId('secTargets');
  const repeat = byId('secRetest');
  const extras = [
    ['report',byId('secReport'),'Executive summary and workshop'],
    ['retest',repeat,'Repeat base WAST within 12 months'],
    ['priority',byId('secPriority'),'Priority scheduling, subject to availability']
  ];
  const currency = new Intl.NumberFormat('en-IE',{style:'currency',currency:'EUR',maximumFractionDigits:0,minimumFractionDigits:0});
  const price = amount => currency.format(amount);
  const selected = select => select.options[select.selectedIndex];
  const notice = byId('secNotice');
  const available = byId('secRetestHelp').textContent;
  const supported = (select, value) => Array.from(select.options).some(option => option.value === value);
  const descriptions = new Map(Array.from(document.querySelectorAll('.svc-card[data-scope]'), card =>
    [card.dataset.scope, card.querySelector('.sec-description').textContent]));
  const estimateText = byId('secText');
  const copyStatus = byId('secCopyStatus');
  let revision = 0;
  function calculate(writeURL) {
    revision += 1;
    const id = plan.value;
    const base = selected(plan);
    const hasWast = id !== 'osint';
    const allowRepeat = rates.conditions.repeatEligible.includes(id);
    const removed = !allowRepeat && repeat.checked;
    if (!allowRepeat) repeat.checked = false;
    repeat.disabled = !allowRepeat;
    byId('secRetestRow').classList.toggle('unavailable',!allowRepeat);
    byId('secRetestHelp').textContent = allowRepeat ? available :
      'Only available with the base web application review. Ask for a separate repeat quote for this package.';
    notice.textContent = removed ? 'The €900 repeat was removed. It only applies to a base web application review.' : '';
    byId('secPlanHelp').textContent = descriptions.get(id);
    byId('secBaseAmount').textContent = 'From '+price(rates.security[id]);
    byId('secIncluded').textContent = hasWast ?
      'Includes one verification of critical and high-priority fixes within 30 days of the report.' :
      'Includes a public information review and clean-up list. Application testing and verification of fixes are outside this scope.';
    const lines = [[base.textContent, rates.security[id]]];
    if (Number(count.value) > 0) lines.push(['Additional items ('+count.value+' × €250)',Number(count.value)*rates.options.targets]);
    const params = new URLSearchParams({service:'security',plan:id,targets:count.value});
    const originParams=new URLSearchParams(location.search);
    if(/^20[0-9]{2}-[a-z0-9-]{1,60}$/.test(originParams.get('case')||'')){
      params.set('case',originParams.get('case'));
      if(originParams.get('reference')==='1')params.set('reference','1');
    }
    for (const [key, control, title] of extras) {
      params.set(key,control.checked ? '1' : '0');
      if (control.checked) lines.push([title,rates.options[key]]);
    }
    const total = lines.reduce((sum, item) => sum + item[1],0);
    const listing = byId('secItems');
    listing.replaceChildren();
    for (const [name, amount] of lines) {
      const row = document.createElement('div');
      const label = document.createElement('dt');
      const value = document.createElement('dd');
      label.textContent = name;
      value.textContent = price(amount);
      row.append(label,value);
      listing.append(row);
    }
    byId('secTotal').textContent = price(total);
    byId('secCta').setAttribute('href','./?'+params.toString()+'#contact');
    estimateText.value = [
      'Bureau Null — security estimate',
      ...lines.map(([name, amount]) => name+' — '+price(amount)),
      'Estimated total before VAT — '+price(total),
      byId('secIncluded').textContent,
      'Final price and timing depend on written scope confirmation.'
    ].join('\n');
    copyStatus.textContent = '';
    if (writeURL) {
      try {
        history.replaceState(history.state,'','?'+params.toString()+'#configure');
      } catch {
        // A local HTML viewer may prohibit URL changes. The brief link still contains the estimate.
      }
    }
  }
  function restore() {
    const params = new URLSearchParams(location.search);
    const get = key => params.getAll(key).length === 1 ? params.get(key) : null;
    const initial = get('plan');
    const n = get('targets');
    plan.value = supported(plan,initial) ? initial : 'wast';
    count.value = supported(count,n) ? n : '0';
    for (const [key,control] of extras) control.checked = get(key)==='1';
    calculate(false);
  }
  for (const control of [plan,count,...extras.map(x=>x[1])]) {
    control.addEventListener('change',()=>calculate(true));
  }
  for (const link of document.querySelectorAll('.sec-pick')) {
    link.addEventListener('click',event=>{
      if (event.button!==0 || event.ctrlKey || event.shiftKey || event.metaKey || event.altKey) return;
      event.preventDefault();
      plan.value = link.dataset.plan;
      calculate(true);
      plan.focus({preventScroll:true});
      byId('configure').scrollIntoView({block:'start'});
    });
  }
  byId('secReset').addEventListener('click',()=>{
    plan.value = 'wast';
    count.value = '0';
    for (const [,control] of extras) control.checked = false;
    calculate(true);
    notice.textContent = 'Estimate reset to one web application review.';
  });
  byId('secCopy').addEventListener('click',async ()=>{
    const current = revision;
    try {
      await navigator.clipboard.writeText(estimateText.value);
      if(current===revision) copyStatus.textContent='Estimate copied.';
    } catch {
      if(current!==revision) return;
      byId('secPlain').open = true;
      estimateText.focus();
      estimateText.select();
      estimateText.setSelectionRange(0,estimateText.value.length);
      copyStatus.textContent='Automatic copying is unavailable. Copy the selected text below.';
    }
  });
  const print = byId('printReport');
  if (typeof window.print === 'function') {
    print.hidden = false;
    const endPrint = () => document.body.classList.remove('sec-printing');
    window.addEventListener('afterprint',endPrint);
    print.addEventListener('click',()=>{
      document.body.classList.add('sec-printing');
      try {window.print()} catch {endPrint()}
    });
  }
  window.addEventListener('pageshow',event=>{ if(event.persisted) restore() });
  window.addEventListener('popstate',restore);
  restore();
  byId('secCalculator').hidden = false;
  byId('secFallback').hidden = true;
})();
