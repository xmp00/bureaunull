(() => {
  'use strict';
  const title = document.querySelector('[data-plan-title]');
  const list = document.querySelector('[data-plan-list]');
  if (!title || !list) return;
  const controls = [...document.querySelectorAll('.stay-planner input')];
  const reviewPanel = document.querySelector('[data-plan-review-panel]');
  function render() {
    if (reviewPanel) reviewPanel.hidden = true;
    const explore = document.querySelector('input[name="pace"]:checked')?.value === 'explore';
    const longer = document.querySelector('input[name="nights"]:checked')?.value === '4';
    title.textContent = `${longer ? 'Four' : 'Two'} nights. ${explore ? 'Follow the coast.' : 'A little more stillness.'}`;
    const rows = [
      ['ARRIVE', 'Settle in. Walk to the water before supper.'],
      ['YOUR DAY', explore ? 'Take the winding path. Stop where the light changes. Return for a late lunch.' : 'A late breakfast, a book by the window, nowhere else to be.'],
      ...(longer ? [['MAKE ROOM', explore ? 'Find a different path. Leave an afternoon entirely unplanned.' : 'A second slow morning. An afternoon you have not filled in.']] : []),
      ['LEAVE SLOWLY', 'One last coffee, with the horizon for company.']
    ];
    list.replaceChildren(...rows.map(([label, copy]) => {
      const li = document.createElement('li'), span = document.createElement('span');
      span.textContent = label; li.append(span, document.createTextNode(copy)); return li;
    }));
  }
  document.querySelector('[data-plan-review]')?.addEventListener('click', () => {
    if (!reviewPanel) return;
    const explore = document.querySelector('input[name="pace"]:checked')?.value === 'explore';
    const longer = document.querySelector('input[name="nights"]:checked')?.value === '4';
    document.querySelector('[data-plan-review-copy]').textContent = `${longer ? 'Four' : 'Two'} imagined nights, with ${explore ? 'time to explore the coastal paths' : 'slow mornings and space to rest'}. ${longer ? 'An extra unplanned day leaves room to change your mind.' : 'A short stay with a morning left open.'}`;
    reviewPanel.hidden = false; reviewPanel.focus({preventScroll:true});
    reviewPanel.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',block:'nearest'});
  });
  controls.forEach(input => input.addEventListener('change', render));
  document.querySelector('[data-plan-reset]')?.addEventListener('click', () => {
    controls.forEach(input => { input.checked = input.value === 'rest' || input.value === '2'; });
    render(); controls[0]?.focus({preventScroll:true});
  });
})();
