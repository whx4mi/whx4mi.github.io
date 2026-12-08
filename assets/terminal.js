(() => {
  const shell = document.querySelector('[data-experience-shell]');
  if (!shell) return;
  const form = shell.querySelector('[data-shell-form]');
  const input = shell.querySelector('.shell-input');
  const screen = shell.querySelector('[data-shell-screen]');
  const initial = shell.querySelector('[data-shell-initial]');
  const transcript = shell.querySelector('[data-shell-history]');
  const status = shell.querySelector('[data-shell-status]');
  const guide = shell.querySelector('.shell-help-panel');
  const normalize = text => text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim().replace(/\s+/g, ' ');
  const read = (parent, selector) => parent.querySelector(selector)?.textContent.trim() || '';
  const node = (tag, text, cls) => { const el = document.createElement(tag); if (text !== undefined) el.textContent = text; if (cls) el.className = cls; return el; };
  const link = (text, href) => { const el = node('a', text); el.href = href; if (/^https:/.test(href)) { el.target = '_blank'; el.rel = 'noopener noreferrer'; } return el; };
  const jobs = [...shell.querySelectorAll('.shell-record')].map(el => ({ date: read(el, '.timeline-date'), role: read(el, 'h3'), company: read(el, '.company'), description: read(el, 'p:last-of-type') }));
  const projects = [...document.querySelectorAll('.project-card')].map(el => ({ name: read(el, 'h3'), description: read(el, '.project-description'), tag: read(el, '.project-tag'), state: read(el, '.project-state'), category: el.dataset.category, stack: [...el.querySelectorAll('.tags li')].map(t => t.textContent.trim()), href: el.querySelector('h3 a')?.getAttribute('href') || '' }));
  const skillGroups = [...document.querySelectorAll('.repertoire-grid article')].map(el => ({ title: read(el, 'h3'), context: read(el, '.context-label'), description: read(el, 'p'), items: [...el.querySelectorAll('.plain-list li')].map(li => li.textContent.trim()) }));
  const education = { name: read(document, '.education-main h3'), info: read(document, '.education-main p'), context: read(document, '.education-main .context-label') };
  const courses = [...document.querySelectorAll('.courses article')].map(el => ({ name: read(el, 'h3'), issuer: read(el, 'span') }));
  const history = [];
  let historyIndex = 0;
  let draft = '';
  const commands = [
    ['help', 'Todos os comandos e atalhos'],
    ['whoami', 'Quem sou e minha direção profissional'],
    ['experiencia', 'Experiência em suporte e infraestrutura'],
    ['ferramentas', 'Ferramentas e estudos de segurança'],
    ['projetos', 'Todos os projetos pessoais'],
    ['projetos dev', 'Somente aplicações e desenvolvimento'],
    ['projetos seguranca', 'Somente projetos de segurança'],
    ['projetos pesquisa', 'Somente projetos de pesquisa'],
    ['projeto <nome>', 'Detalhes e link de um projeto'],
    ['skills', 'Repertório profissional e de estudos'],
    ['ia', 'Como uso Claude, ChatGPT, Gemini e agentes no fluxo de trabalho'],
    ['formacao', 'Graduação e formações'],
    ['contato', 'E-mail e redes profissionais'],
    ['github', 'Meu perfil e código público'],
    ['linkedin', 'Meu perfil profissional'],
    ['ls', 'Arquivos e pastas deste portfólio'],
    ['cat <arquivo>', 'Lê sobre.txt, experiencia.txt, skills.conf, ia-workflow.md, formacao.txt ou contato.txt'],
    ['neofetch', 'Resumo do perfil em estilo terminal'],
    ['pwd', 'Pasta atual do portfólio'],
    ['history', 'Comandos desta visita'],
    ['clear', 'Limpa o terminal']
  ];
  const aliases = { ajuda: 'help', sobre: 'whoami', ai: 'ia', experiencia: 'experiencia', habilidades: 'skills', certificacoes: 'formacao', historico: 'history', limpar: 'clear', ferramentas: 'ferramentas' };
  const files = { 'sobre.txt': 'whoami', 'experiencia.txt': 'experiencia', 'skills.conf': 'skills', 'ia-workflow.md': 'ia', 'formacao.txt': 'formacao', 'contato.txt': 'contato' };
  const projectAliases = { lab: 'Malware Detonation Lab', 'malware-lab': 'Malware Detonation Lab', 'react-agent': 'ReAct Pentest Agent', react: 'ReAct Pentest Agent', 'entrega-rapida': 'EntregaRápida', entrega: 'EntregaRápida', rx5700: 'RX 5700 / VIctory', victory: 'RX 5700 / VIctory', 'gtavi-rx5700': 'RX 5700 / VIctory' };
  const suggestions = [...commands.map(([c]) => c).filter(c => !c.includes('<')), ...Object.keys(files).map(f => 'cat ' + f), ...projects.map(p => 'projeto ' + (p.name === 'ReAct Pentest Agent' ? 'react-agent' : p.name === 'EntregaRápida' ? 'entrega-rapida' : p.name === 'RX 5700 / VIctory' ? 'rx5700' : normalize(p.name)))];

  shell.classList.add('shell-interactive');
  form.hidden = false;
  if (window.matchMedia('(max-width:760px)').matches) guide.open = false;
  const output = title => { const el = node('div', undefined, 'terminal-response'); if (title) el.append(node('h3', title)); return el; };
  const hint = (el, text) => el.append(node('p', text, 'terminal-result-hint'));
  function help(query = '') {
    const result = output(query ? 'Ajuda: ' + query : 'Explore o portfólio');
    const matches = query ? commands.filter(([name]) => name === query || name.split(' ')[0] === query) : commands;
    if (!matches.length) { result.append(node('p', 'Esse comando não está no guia. Use help para ver todos.', 'terminal-error')); return result; }
    matches.forEach(([name, description]) => { const row = node('div', undefined, 'terminal-help-row'); row.append(node('code', name), node('span', description)); result.append(row); });
    hint(result, 'Enter executa · Tab completa · ↑/↓ percorrem o histórico · Esc apaga a linha · Ctrl+L limpa o terminal.');
    return result;
  }
  function experience() {
    const result = output('Experiência e atividades');
    const list = node('ol', undefined, 'terminal-result-list');
    jobs.forEach(job => { const li = node('li'); li.append(node('p', job.date, 'terminal-result-meta'), node('h4', job.role), node('p', job.company), node('p', job.description)); list.append(li); });
    result.append(list); return result;
  }
  function listProjects(list, title, detail = false) {
    const result = output(title);
    const ul = node('ul', undefined, 'terminal-result-list');
    list.forEach(p => {
      const li = node('li'); li.append(node('p', p.state, 'terminal-result-meta'), node('h4', p.name), node('p', detail ? p.description : p.tag));
      if (detail) { const tags = node('ul', undefined, 'tags'); p.stack.forEach(t => tags.append(node('li', t))); li.append(tags); }
      if (p.href) { const links = node('div', undefined, 'terminal-result-links'); links.append(link(p.href.startsWith('https:') ? 'Ver repositório' : 'Conhecer o projeto', p.href)); li.append(links); }
      else if (detail) li.append(node('p', 'Código privado.', 'terminal-result-meta'));
      ul.append(li);
    });
    result.append(ul);
    if (!detail) hint(result, 'Para saber mais: projeto reconx, projeto link2pay ou projeto entrega-rapida.');
    return result;
  }
  function render(raw) {
    const value = normalize(raw);
    const [first, ...args] = value.split(' ');
    let command = aliases[first] || first;
    let argument = args.join(' ');
    if (command === 'cat') {
      const filename = argument.replace(/^~\/portfolio\//, '').replace(/^\.\//, '');
      if (files[filename]) { command = files[filename]; argument = ''; }
      else { const result = output('Arquivo não encontrado'); result.append(node('p', 'Arquivos disponíveis: ' + Object.keys(files).join(', ') + '.', 'terminal-error')); hint(result, 'Exemplo: cat experiencia.txt'); return result; }
    }
    if (command === 'help') return help(argument);
    if (command === 'whoami' && !argument) {
      const result = output('André Luiz Scherer / whx4mi');
      result.append(node('p', read(document, '.hero-bio')), node('p', 'Cascavel, Paraná · experiência em TI desde 2023.'));
      hint(result, 'Conheça a trajetória com experiencia e os projetos com projetos.'); return result;
    }
    if (command === 'experiencia' && !argument) return experience();
    if (command === 'ferramentas' && !argument) return listProjects(projects.filter(p => ['ReconX', 'pentk', 'GeminiRAT', 'NEXUS', 'ReAct Pentest Agent', 'Malware Detonation Lab'].includes(p.name)), 'Ferramentas e estudos de segurança');
    if (command === 'projetos') {
      const categories = { dev: 'desenvolvimento', desenvolvimento: 'desenvolvimento', seguranca: 'seguranca', pesquisa: 'pesquisa' };
      if (argument && !categories[argument]) return usage('Use projetos, projetos dev, projetos seguranca ou projetos pesquisa.');
      const list = argument ? projects.filter(p => p.category === categories[argument]) : projects;
      return listProjects(list, list.length + ' projetos' + (argument ? ' / ' + argument : ' pessoais'));
    }
    if (command === 'projeto') {
      const target = normalize(projectAliases[argument] || argument);
      const project = projects.find(p => normalize(p.name) === target);
      if (project) return listProjects([project], project.name, true);
      return usage('Informe um projeto: reconx, pentk, link2pay, geminirat, nexus, react-agent, entrega-rapida, malware-lab ou rx5700.');
    }
    if (command === 'skills' && !argument) {
      const result = output('Repertório com contexto');
      const list = node('ul', undefined, 'terminal-result-list');
      skillGroups.forEach(group => { const li = node('li'); li.append(node('p', group.context, 'terminal-result-meta'), node('h4', group.title), node('p', group.description)); const items = node('ul', undefined, 'plain-list'); group.items.forEach(item => items.append(node('li', item))); li.append(items); list.append(li); });
      result.append(list); return result;
    }
    if (command === 'ia' && !argument) {
      const result = output('IA no fluxo de trabalho / uso frequente');
      result.append(node('p', read(document, '.ai-intro')));
      const list = node('ul', undefined, 'terminal-result-list');
      document.querySelectorAll('.ai-workflows li').forEach(stage => {
        const li = node('li'); li.append(node('h4', read(stage, 'h3')), node('p', read(stage, 'p'))); list.append(li);
      });
      list.style.marginTop = '1rem'; result.append(list);
      hint(result, 'Também disponível como cat ia-workflow.md. Experimente projeto react-agent para conhecer o estudo de LLMs e MCP.');
      return result;
    }
    if (command === 'formacao' && !argument) {
      const result = output('Formação contínua');
      result.append(node('p', education.context, 'terminal-result-meta'), node('h4', education.name), node('p', education.info));
      const list = node('ul', undefined, 'terminal-result-list'); list.style.marginTop = '1rem';
      courses.forEach(course => { const li = node('li'); li.append(node('h4', course.name), node('p', course.issuer, 'terminal-result-meta')); list.append(li); });
      result.append(list, link('Ver credenciais no Credly', 'https://credly.com/users/andre.scherer')); return result;
    }
    if (command === 'contato' && !argument) {
      const result = output('Vamos conversar');
      result.append(node('p', 'Oportunidades em segurança ofensiva e troca de experiências sobre infraestrutura e desenvolvimento.'));
      const links = node('div', undefined, 'terminal-result-links');
      links.append(link('andrescherer0@gmail.com', 'mailto:andrescherer0@gmail.com'), link('LinkedIn', 'https://linkedin.com/in/scherer0'), link('GitHub', 'https://github.com/whx4mi'));
      result.append(links); return result;
    }
    if (command === 'github' && !argument) { const result = output('Código e projetos'); result.append(link('github.com/whx4mi', 'https://github.com/whx4mi')); return result; }
    if (command === 'linkedin' && !argument) { const result = output('Perfil profissional'); result.append(link('linkedin.com/in/scherer0', 'https://linkedin.com/in/scherer0')); return result; }
    if (command === 'ls' && ['', '-la', '-l', '~/portfolio', '~/portfolio/'].includes(argument)) {
      const result = output('~/portfolio');
      Object.keys(files).concat('projetos/').forEach(f => { const p = node('p'); p.append(node('code', f)); result.append(p); });
      hint(result, 'Leia um arquivo com cat experiencia.txt ou explore com projetos.'); return result;
    }
    if (command === 'ls' && ['projetos', 'projetos/'].includes(argument)) return listProjects(projects, 'projetos/');
    if (command === 'pwd' && !argument) { const result = output(); result.append(node('code', '/home/whx4mi/portfolio')); return result; }
    if (command === 'history' && !argument) {
      const result = output('Histórico desta visita'); const list = node('ol', undefined, 'terminal-history-list');
      history.forEach((text, index) => { const li = node('li'); li.append(node('span', String(index + 1)), node('span', text)); list.append(li); }); result.append(list); return result;
    }
    if (command === 'neofetch' && !argument) {
      const result = output(); const fetch = node('div', undefined, 'terminal-fetch');
      fetch.append(node('pre', '┌────────┐\n│  >_    │\n│ whx4mi │\n└────────┘'));
      const text = node('div'); text.append(node('h3', 'André Scherer'), node('p', 'Base: suporte & infraestrutura'), node('p', 'IA: uso frequente na rotina'), node('p', 'Direção: segurança ofensiva'), node('p', 'Prática: estudos & projetos pessoais'), node('p', 'Local: Cascavel, PR'));
      fetch.append(text); result.append(fetch); return result;
    }
    return usage('Comando não encontrado. Digite help ou escolha uma opção na guia de comandos.');
  }
  function usage(text) { const result = output(); result.append(node('p', text, 'terminal-error')); return result; }
  function finishIntro() { shell.dispatchEvent(new CustomEvent('portfolio:terminal-interact')); }
  function clearScreen() { finishIntro(); window.PortfolioStream?.finish(transcript); initial.hidden = true; transcript.replaceChildren(); status.textContent = 'Terminal limpo · digite help para começar'; screen.scrollTop = 0; }
  function execute(raw, focus = false) {
    const text = raw.trim(); if (!text) return;
    finishIntro();
    window.PortfolioStream?.finish(transcript);
    if (history.at(-1) !== text) history.push(text);
    if (history.length > 80) history.shift();
    historyIndex = history.length; draft = ''; input.value = '';
    shell.querySelectorAll('[data-run-command]').forEach(button => { if (normalize(button.dataset.runCommand) === normalize(text)) button.setAttribute('aria-current', 'true'); else button.removeAttribute('aria-current'); });
    if (['clear', 'limpar'].includes(normalize(text))) clearScreen();
    else {
      const entry = node('section', undefined, 'terminal-entry');
      entry.setAttribute('aria-label', 'Resposta ao comando ' + text);
      const echo = node('p', undefined, 'terminal-echo'); echo.append(node('span', '$'), node('span', text));
      entry.append(echo, render(text)); transcript.append(entry);
      window.PortfolioStream?.revealResponse(entry);
      while (transcript.children.length > 30) transcript.firstElementChild.remove();
      status.textContent = 'Comando concluído: ' + text;
      screen.scrollTop = screen.scrollHeight;
    }
    if (focus) input.focus({ preventScroll: true });
  }
  form.addEventListener('submit', event => { event.preventDefault(); execute(input.value); });
  shell.querySelector('[data-shell-toggle]').addEventListener('click', () => {
    initial.hidden = false;
    transcript.replaceChildren();
    screen.scrollTop = 0;
  });
  shell.querySelectorAll('[data-run-command]').forEach(button => button.addEventListener('click', () => { execute(button.dataset.runCommand, !window.matchMedia('(max-width:760px)').matches); if (window.matchMedia('(max-width:760px)').matches) screen.scrollIntoView({ block: 'center', behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); }));
  input.addEventListener('input', () => { historyIndex = history.length; draft = input.value; });
  input.addEventListener('keydown', event => {
    if (event.isComposing) return;
    if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
      event.preventDefault();
      if (historyIndex === history.length) draft = input.value;
      historyIndex = Math.max(0, Math.min(history.length, historyIndex + (event.key === 'ArrowUp' ? -1 : 1)));
      input.value = historyIndex === history.length ? draft : history[historyIndex] || '';
      input.setSelectionRange(input.value.length, input.value.length);
    } else if (event.key === 'Escape') { input.value = ''; draft = ''; historyIndex = history.length; }
    else if (event.key === 'Tab' && !event.shiftKey && input.value.trim()) {
      const prefix = normalize(input.value); const matches = suggestions.filter(text => text.startsWith(prefix));
      if (matches.length === 1) { event.preventDefault(); input.value = matches[0]; }
      else if (matches.length > 1) {
        let common = matches[0]; while (!matches.every(text => text.startsWith(common))) common = common.slice(0, -1);
        if (common.length > prefix.length) { event.preventDefault(); input.value = common; }
        status.textContent = 'Sugestões: ' + matches.join(' · ');
      }
    } else if (event.ctrlKey && event.key.toLowerCase() === 'l') { event.preventDefault(); clearScreen(); input.value = ''; }
  });
})();
