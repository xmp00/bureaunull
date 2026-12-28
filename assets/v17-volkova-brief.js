(() => {
  'use strict';
  const project = document.getElementById('photo-project');
  const context = document.getElementById('photo-context');
  const review = document.getElementById('review-photo-brief');
  if (!project || !context || !review) return;
  const projects = {
    portrait: ['A portrait', 'Who is the portrait for, and what should it express?'],
    editorial: ['An editorial story', 'What is the story, and which moments or subjects belong in it?'],
    brand: ['A brand story', 'What should someone understand or feel about the brand?']
  };
  const contexts = {web:'a website or digital publication',print:'a printed publication',personal:'a personal collection'};
  const result = document.getElementById('photo-brief-result');
  const empty = document.getElementById('photo-brief-empty');
  const status = document.getElementById('photo-brief-status');
  const list = document.getElementById('photo-brief-questions');
  function invalidate() { result.hidden = true; empty.hidden = false; status.textContent = 'Your choices have changed. Review the introduction again when ready.'; }
  project.addEventListener('change', invalidate); context.addEventListener('change', invalidate);
  review.addEventListener('click', () => {
    if (!Object.hasOwn(projects,project.value)) { status.textContent = 'Choose a creative direction before reviewing the introduction.'; project.focus(); return; }
    const selected = projects[project.value];
    const setting = Object.hasOwn(contexts,context.value) ? contexts[context.value] : contexts.web;
    document.getElementById('photo-brief-summary').textContent = `${selected[0]}, created for ${setting}.`;
    const questions = [selected[1], 'What location, schedule and image selection would need to be agreed?', 'What usage, deliverables and permissions should the written scope cover?'];
    list.replaceChildren(...questions.map(text => { const item = document.createElement('li'); item.textContent = text; return item; }));
    result.hidden = false; empty.hidden = true; status.textContent = 'Your outline is ready. No photography request has been sent.';
    const paper = document.querySelector('.brief-paper'); paper.focus({preventScroll:true});
    paper.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',block:'nearest'});
  });
  document.getElementById('reset-photo-brief')?.addEventListener('click', () => {
    project.value = ''; context.value = 'web'; list.replaceChildren(); result.hidden = true; empty.hidden = false;
    status.textContent = 'The outline is cleared. This is a local demonstration, not a photography booking.'; project.focus();
  });
})();
