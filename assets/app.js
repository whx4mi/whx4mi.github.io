(() => {
  const filters = [...document.querySelectorAll('[data-filter]')];
  const cards = [...document.querySelectorAll('[data-category]')];
  filters.forEach(button => button.addEventListener('click', () => {
    const selected = button.dataset.filter;
    filters.forEach(item => {const active=item === button; item.classList.toggle('active',active); item.setAttribute('aria-pressed',String(active));});
    let count=0; cards.forEach(card => {card.hidden=selected !== 'todos' && card.dataset.category !== selected; if(!card.hidden) count++;});
    document.getElementById('project-count').textContent=count+' '+(count===1?'projeto':'projetos');
  }));
  const copy=document.getElementById('copy-email');
  if(copy && navigator.clipboard && window.isSecureContext){copy.hidden=false;copy.addEventListener('click',async()=>{const status=document.getElementById('copy-status');try{await navigator.clipboard.writeText('andrescherer0@gmail.com');status.textContent='E-mail copiado.';}catch{status.textContent='Não foi possível copiar. Use o endereço acima.';}});}
})();
