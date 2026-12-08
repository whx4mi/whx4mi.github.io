(() => {
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const sources = new Map();
  const groups = [];
  const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
  const styleProperties = [
    'fontFamily', 'fontSize', 'fontWeight', 'fontStyle', 'lineHeight',
    'letterSpacing', 'textTransform', 'textAlign', 'whiteSpace', 'color',
    'paddingTop', 'paddingRight', 'paddingBottom', 'paddingLeft',
    'borderTop', 'borderRight', 'borderBottom', 'borderLeft', 'borderRadius',
    'backgroundColor', 'backgroundImage', 'boxShadow', 'textShadow',
    'display', 'gap', 'gridTemplateColumns', 'alignItems', 'justifyContent'
  ];
  function finishSource(source) {
    const state = sources.get(source);
    if (state) { state.cancelled = true; state.copy?.remove(); sources.delete(source); }
    source.classList.remove('terminal-stream-source');
    source.dataset.streamState = 'complete';
  }
  function arm(source) {
    if (!source || motion.matches || sources.has(source)) return;
    sources.set(source, { cancelled: false, copy: null });
    source.classList.add('terminal-stream-source');
    source.dataset.streamState = 'pending';
  }
  function finish(root = document) {
    for (const source of [...sources.keys()]) {
      if (root === source || root.contains(source)) finishSource(source);
    }
  }
  function visualCopy(source) {
    const parent = source.parentElement;
    if (getComputedStyle(parent).position === 'static') parent.classList.add('terminal-stream-host');
    const copy = document.createElement('div');
    source.childNodes.forEach(child => copy.append(child.cloneNode(true)));
    const originals = [source, ...source.querySelectorAll('*')];
    const clones = [copy, ...copy.querySelectorAll('*')];
    originals.forEach((original, index) => {
      const clone = clones[index];
      if (!clone || !clone.style) return;
      const computed = getComputedStyle(original);
      styleProperties.forEach(property => { clone.style[property] = computed[property]; });
      clone.removeAttribute('id');
      clone.removeAttribute('class');
    });
    const rect = source.getBoundingClientRect();
    const host = parent.getBoundingClientRect();
    Object.assign(copy.style, {
      position: 'absolute', left: (rect.left - host.left - parent.clientLeft) + 'px',
      top: (rect.top - host.top - parent.clientTop) + 'px', width: Math.ceil(rect.width) + 'px',
      boxSizing: 'border-box', margin: '0', pointerEvents: 'none', zIndex: '2'
    });
    if (copy.style.display === 'inline') copy.style.display = 'block';
    copy.className = 'terminal-stream-copy';
    copy.setAttribute('aria-hidden', 'true');
    copy.inert = true;
    const walker = document.createTreeWalker(copy, NodeFilter.SHOW_TEXT);
    const text = []; let current;
    while ((current = walker.nextNode())) {
      text.push({ node: current, chars: Array.from(current.textContent), written: 0 });
      current.textContent = '';
    }
    parent.append(copy);
    return { copy, text };
  }
  async function type(source, options = {}, active = () => true) {
    if (!source || motion.matches || !active()) { if (source) finishSource(source); return; }
    if (source.dataset.streamState === 'complete' && !options.replay) return;
    arm(source);
    const state = sources.get(source);
    if (!state || source.getBoundingClientRect().width === 0) { finishSource(source); return; }
    source.dataset.streamState = 'typing';
    try {
      const visual = visualCopy(source);
      state.copy = visual.copy;
      const chunk = options.chunk || 8;
      const interval = options.interval || 16;
      let index = 0;
      while (index < visual.text.length && !state.cancelled && active()) {
        let remaining = chunk;
        while (remaining > 0 && index < visual.text.length) {
          const segment = visual.text[index];
          const take = Math.min(remaining, segment.chars.length - segment.written);
          segment.written += take; remaining -= take;
          segment.node.textContent = segment.chars.slice(0, segment.written).join('');
          if (segment.written === segment.chars.length) index++;
        }
        if (index < visual.text.length) await wait(interval);
      }
    } finally { finishSource(source); }
  }
  function register(marker, items, prerequisite, options = {}) {
    if (!marker || !items.length) return null;
    const group = { marker, items, state: 'idle', promise: null, timer: null };
    items.forEach(arm);
    group.complete = () => {
      group.state = 'complete'; clearTimeout(group.timer);
      items.forEach(finishSource); marker.dataset.streamGroup = 'complete';
    };
    group.play = () => {
      if (group.promise || group.state === 'complete') return group.promise || Promise.resolve();
      group.state = 'running'; marker.dataset.streamGroup = 'running';
      group.timer = setTimeout(group.complete, 5500);
      group.promise = (async () => {
        try {
          await prerequisite?.play();
          for (const item of items) {
            if (group.state === 'complete') break;
            await type(item, options, () => group.state === 'running');
            await wait(options.pause ?? 45);
          }
        } finally { group.complete(); }
      })();
      return group.promise;
    };
    marker.addEventListener('focusin', group.complete);
    groups.push(group);
    return group;
  }
  async function revealRecord(record, active = () => true) {
    const items = [...record.children];
    items.forEach(arm);
    for (const item of items) {
      if (!active()) { items.forEach(finishSource); break; }
      await type(item, { replay: true, chunk: 8, interval: 16 }, active);
      await wait(45);
    }
  }
  function revealResponse(entry) {
    if (motion.matches) return;
    const response = entry.querySelector('.terminal-response');
    if (!response) return;
    const items = [...response.children].flatMap(child =>
      child.matches('ul,ol') ? [...child.children] : [child]);
    items.forEach(arm);
    items.forEach((item, index) => {
      (async () => {
        try { await wait(Math.min(index * 55, 400)); await type(item, { chunk: 18, interval: 16 }); }
        finally { finishSource(item); }
      })();
    });
  }
  window.PortfolioStream = { finish, revealRecord, revealResponse };
  const completeAll = () => { groups.forEach(group => group.complete()); finish(); };
  const completeActive = () => {
    groups.filter(group => group.state === 'running').forEach(group => group.complete());
    for (const source of [...sources.keys()]) {
      if (source.dataset.streamState === 'typing') finishSource(source);
    }
  };
  motion.addEventListener('change', () => { if (motion.matches) completeAll(); });
  addEventListener('resize', completeActive);
  document.addEventListener('keydown', event => { if (event.key === 'Escape') completeAll(); });
  document.addEventListener('focusin', event => {
    const source = event.target.closest?.('.terminal-stream-source');
    if (source) finishSource(source);
  });
  document.querySelectorAll('[data-filter]').forEach(button => button.addEventListener('click', () => {
    groups.filter(group => group.marker.closest('.pjgrid')).forEach(group => group.complete());
  }, { capture: true }));
  if (motion.matches || !('IntersectionObserver' in window)) return;

  // Original content stays in the DOM; only an inert visual copy is typed.
  const heroCommand = register(document.querySelector('#inicio'), [document.querySelector('#inicio .ttl')].filter(Boolean), null, { chunk: 1, interval: 20 });
  const hero = register(document.querySelector('.hero'), [...document.querySelectorAll('.hero .hname,.hero .hrole,.hero .hbio,.hero .htag,.hero .hcontacts a,.hero .hero-cta a')], heroCommand, { chunk: 10, interval: 16, pause: 30 });
  document.querySelectorAll('.stat').forEach(card => register(card, [...card.children], hero, { chunk: 8, interval: 16 }));
  const section = (id, command) => {
    const marker = document.getElementById(id);
    const label = marker?.querySelector('.slbl');
    if (!label) return null;
    const accessible = document.createElement('span'); accessible.className = 'sr-only'; accessible.textContent = label.textContent;
    const prompt = document.createElement('span'); prompt.className = 'section-terminal-prompt'; prompt.textContent = '$ '; prompt.setAttribute('aria-hidden', 'true');
    const text = document.createElement('span'); text.textContent = command; text.setAttribute('aria-hidden', 'true');
    label.replaceChildren(accessible, prompt, text);
    return register(marker, [text], null, { chunk: 1, interval: 27 });
  };
  const skills = section('skills', 'cat skills.conf');
  document.querySelectorAll('.ctx-block').forEach(card => register(card, [...card.querySelectorAll('.context-label,h3,.ctx-description,.plain-list li')], skills));
  const ai = section('ia', 'cat ia-workflow.md');
  const aiBox = document.querySelector('.aiblock');
  if (aiBox) register(aiBox, [...aiBox.querySelectorAll('.ait,.ais,.aid,.aip')], ai);
  document.querySelectorAll('.ai-workflows li').forEach(item => register(item, [...item.children], ai));
  const projects = section('projects', 'ls -la projetos/');
  document.querySelectorAll('.project-card').forEach(card => register(card, [...card.querySelectorAll('.project-state,.pjname,.pjrole,.pjdesc,.pjtag,.pjf')], projects, { chunk: 12, interval: 16, pause: 35 }));
  const certs = section('certs', 'cat formacao.txt');
  const education = document.querySelector('.education-main');
  if (education) register(education, [...education.children], certs);
  document.querySelectorAll('.cert').forEach(card => register(card, [...card.querySelectorAll('.cis,.cn,.course-description')], certs));
  const deferred = new Set();
  const boot = document.getElementById('boot');
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const group = groups.find(candidate => candidate.marker === entry.target);
      if (!group) return;
      observer.unobserve(entry.target);
      if (document.hidden || (boot && !boot.hidden)) deferred.add(group);
      else group.play();
    });
  }, { threshold: 0.08, rootMargin: '0px 0px -35px 0px' });
  groups.forEach(group => observer.observe(group.marker));
  const flushDeferred = () => {
    if (document.hidden || (boot && !boot.hidden)) return;
    deferred.forEach(group => {
      const rect = group.marker.getBoundingClientRect();
      if (rect.bottom > 0 && rect.top < innerHeight) group.play();
      else observer.observe(group.marker);
    });
    deferred.clear();
  };
  document.addEventListener('portfolio:boot-complete', flushDeferred);
  if (boot) {
    const bootObserver = new MutationObserver(() => {
      if (boot.hidden) { flushDeferred(); bootObserver.disconnect(); }
    });
    bootObserver.observe(boot, { attributes: true, attributeFilter: ['hidden'] });
  }
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) completeActive(); else flushDeferred();
  });
})();
