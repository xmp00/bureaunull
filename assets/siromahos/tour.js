(() => {
  'use strict';
  const list = document.querySelector('#tour .tabs');
  const chapters = [...document.querySelectorAll('#tour .chapter')];
  if (!list || !chapters.length) return;
  const tabs = chapters.map((chapter, i) => {
    const tab = document.createElement('button');
    tab.id = 'tab-' + chapter.id;
    tab.type = 'button';
    tab.textContent = chapter.dataset.tab;
    tab.setAttribute('role', 'tab');
    tab.setAttribute('aria-controls', chapter.id);
    chapter.setAttribute('role', 'tabpanel');
    chapter.setAttribute('aria-labelledby', tab.id);
    tab.addEventListener('click', () => select(i));
    tab.addEventListener('keydown', event => {
      const keys = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: chapters.length - 1 };
      if (!Object.prototype.hasOwnProperty.call(keys, event.key)) return;
      event.preventDefault();
      select((keys[event.key] + chapters.length) % chapters.length, true);
    });
    list.append(tab);
    return tab;
  });
  function select(index, focus = false) {
    tabs.forEach((tab, i) => {
      const active = i === index;
      tab.setAttribute('aria-selected', String(active));
      tab.tabIndex = active ? 0 : -1;
      chapters[i].hidden = !active;
    });
    if (focus) tabs[index].focus();
  }
  function followHash() {
    const index = chapters.findIndex(c => '#' + c.id === location.hash);
    if (index >= 0) {
      select(index);
      list.scrollIntoView({block: 'start'});
    }
  }
  select(0);
  list.hidden = false;
  followHash();
  window.addEventListener('hashchange', followHash);
})();
