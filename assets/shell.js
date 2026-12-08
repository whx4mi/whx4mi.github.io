(() => {
  const shell = document.querySelector('[data-experience-shell]');
  if (!shell) return;
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const command = shell.querySelector('[data-shell-command]');
  const records = [...shell.querySelectorAll('.shell-record')];
  const status = shell.querySelector('[data-shell-status]');
  const toggle = shell.querySelector('[data-shell-toggle]');
  const output = shell.querySelector('[data-shell-output]');
  const fullCommand = 'cat experiencia.txt';
  let generation = 0;
  let fallback;
  let observer;
  const wait = ms => new Promise(resolve => setTimeout(resolve, ms));

  function complete() {
    generation++;
    window.PortfolioStream?.finish(shell);
    clearTimeout(fallback);
    command.textContent = fullCommand;
    records.forEach(record => record.classList.add('is-shown'));
    shell.dataset.state = 'complete';
    shell.classList.add('has-output');
    output.setAttribute('aria-busy', 'false');
    status.textContent = records.length + ' áreas de atuação carregadas';
    toggle.textContent = 'Repetir animação';
    observer?.disconnect();
  }

  function prepare() {
    generation++;
    clearTimeout(fallback);
    command.textContent = '';
    records.forEach(record => record.classList.remove('is-shown'));
    shell.classList.remove('has-output');
    shell.dataset.state = 'idle';
    output.setAttribute('aria-busy', 'false');
    status.textContent = 'Arquivo pronto para leitura';
    toggle.textContent = 'Exibir tudo';
  }

  async function play() {
    if (motion.matches) { complete(); return; }
    prepare();
    const run = generation;
    shell.dataset.state = 'typing';
    output.setAttribute('aria-busy', 'true');
    status.textContent = 'Digitando comando…';
    fallback = setTimeout(complete, 6000);
    try {
      await wait(180);
      for (let i = 1; i <= fullCommand.length; i++) {
        if (run !== generation) return;
        command.textContent = fullCommand.slice(0, i);
        await wait(42 + (i % 3) * 13);
      }
      if (run !== generation) return;
      status.textContent = 'Lendo experiencia.txt…';
      await wait(180);
      if (run !== generation) return;
      shell.classList.add('has-output');
      shell.dataset.state = 'reading';
      for (const record of records) {
        if (run !== generation) return;
        record.classList.add('is-shown');
        if (window.PortfolioStream) await window.PortfolioStream.revealRecord(record, () => run === generation);
        else await wait(260);
      }
      if (run === generation) complete();
    } catch { complete(); }
  }

  if (!motion.matches && 'IntersectionObserver' in window) {
    shell.classList.add('shell-armed');
    toggle.hidden = false;
    prepare();
    observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) {
        observer.disconnect();
        play();
      }
    }, { threshold: 0.12 });
    observer.observe(shell);
  }
  toggle.addEventListener('click', () => {
    if (shell.dataset.state === 'complete') play();
    else complete();
  });
  shell.addEventListener('portfolio:terminal-interact', () => {
    if (shell.dataset.state !== 'complete') complete();
  });
  motion.addEventListener('change', () => {
    if (motion.matches) { complete(); toggle.hidden = true; }
  });

  // Other sections get short shell commands; their content is always readable.
  if ('IntersectionObserver' in window && !motion.matches) {
    const headings = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        headings.unobserve(entry.target);
        const label = entry.target;
        const text = label.dataset.revealCommand;
        const parent = label.closest('.command-eyebrow');
        let index = 0;
        label.textContent = '';
        parent.classList.add('is-typing');
        const type = () => {
          if (motion.matches || index >= text.length) {
            label.textContent = text;
            parent.classList.remove('is-typing');
            return;
          }
          label.textContent = text.slice(0, ++index);
          setTimeout(type, 38);
        };
        type();
      });
    }, { threshold: 0.8 });
    document.querySelectorAll('[data-reveal-command]').forEach(label => headings.observe(label));
  }
})();
