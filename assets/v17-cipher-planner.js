(() => {
  'use strict';
  const format = document.getElementById('visit-format');
  const review = document.getElementById('review-questions');
  if (!format || !review) return;
  const questions = {
    cost: 'What is included in the appointment fee, and could follow-up or other services have separate charges?',
    access: 'What access and communication support can I arrange, and may someone attend with me?',
    documents: 'Which documents and provider instructions should I have before the appointment?',
    followup: 'Who do I contact afterwards, and how will follow-up information be provided?'
  };
  const settings = {
    inperson: ['At the practice', 'What address, arrival time and check-in arrangements should I use?'],
    video: ['By video', 'How do I join the appointment, and who do I contact if the connection fails?'],
    undecided: ['Setting to be confirmed', 'Which appointment settings are available for the service I need?']
  };
  const topics = [...document.querySelectorAll('[data-topic]')];
  const result = document.getElementById('question-result');
  const empty = document.getElementById('question-empty');
  const status = document.getElementById('planner-feedback');
  const list = document.getElementById('question-items');
  const selection = new Set();
  const requested = new URLSearchParams(location.search).get('format');
  if (Object.hasOwn(settings, requested)) format.value = requested;
  function invalidate() {
    result.hidden = true; empty.hidden = false;
    const exportMessage = document.getElementById('question-export-status'); if (exportMessage) exportMessage.textContent = '';
    status.textContent = selection.size ? `${selection.size} ${selection.size === 1 ? 'topic selected' : 'topics selected'}. Review your updated list when ready.` : 'Choose at least one topic to make your list.';
  }
  topics.forEach(button => button.addEventListener('click', () => {
    const topic = button.dataset.topic;
    if (!Object.hasOwn(questions, topic)) return;
    selection.has(topic) ? selection.delete(topic) : selection.add(topic);
    button.setAttribute('aria-pressed', String(selection.has(topic)));
    invalidate();
  }));
  format.addEventListener('change', invalidate);
  review.addEventListener('click', () => {
    if (!selection.size) {
      status.textContent = 'Choose at least one practical topic before reviewing your question list.';
      topics[0]?.focus(); return;
    }
    const setting = Object.hasOwn(settings, format.value) ? settings[format.value] : settings.undecided;
    document.getElementById('question-setting').textContent = setting[0];
    const lines = [setting[1], ...Object.keys(questions).filter(key => selection.has(key)).map(key => questions[key])];
    list.replaceChildren(...lines.map(line => { const item = document.createElement('li'); item.textContent = line; return item; }));
    result.hidden = false; empty.hidden = true;
    status.textContent = 'Your question list is ready to review. Nothing was sent or booked.';
    result.focus({preventScroll:true});
    result.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',block:'nearest'});
  });
  const exportStatus = document.getElementById('question-export-status');
  document.getElementById('copy-questions')?.addEventListener('click', async () => {
    const text = ['My practical question list', document.getElementById('question-setting').textContent, '', ...[...list.querySelectorAll('li')].map((item, index) => `${index + 1}. ${item.textContent}`)].join('\n');
    try {
      if (!navigator.clipboard?.writeText) throw new Error('Clipboard unavailable');
      await navigator.clipboard.writeText(text);
      if (exportStatus) exportStatus.textContent = 'Question list copied.';
    } catch {
      const range = document.createRange(); range.selectNodeContents(list);
      const selection = window.getSelection(); selection.removeAllRanges(); selection.addRange(range);
      if (exportStatus) exportStatus.textContent = 'The questions are selected. Use your browser’s Copy command, or print the list.';
    }
  });
  document.getElementById('print-questions')?.addEventListener('click', () => window.print());
  document.getElementById('edit-questions')?.addEventListener('click', () => { invalidate(); format.focus(); });
  document.getElementById('reset-questions')?.addEventListener('click', () => {
    selection.clear(); format.value = 'inperson';
    topics.forEach(button => button.setAttribute('aria-pressed', 'false'));
    list.replaceChildren(); invalidate(); format.focus();
  });
})();
