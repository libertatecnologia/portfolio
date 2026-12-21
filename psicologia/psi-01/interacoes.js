const menu = document.querySelector('.menu-compacto');
menu.addEventListener('click', (evento) => {
  if (evento.target === menu || evento.target.closest('a')) menu.open = false;
});
menu.addEventListener('keydown', (evento) => {
  if (evento.key !== 'Escape' || !menu.open) return;
  menu.open = false;
  menu.querySelector('summary').focus();
});

menu.addEventListener('focusout', (evento) => {
  if (evento.relatedTarget && !menu.contains(evento.relatedTarget)) menu.open = false;
});

const movimentoReduzido = matchMedia('(prefers-reduced-motion: reduce)');

for (const carrossel of document.querySelectorAll('[data-carrossel]')) {
  const trilha = carrossel.querySelector('.carrossel-trilha');
  const controles = carrossel.querySelector('.carrossel-controles');
  const anterior = controles.querySelector('[data-anterior]');
  const proximo = controles.querySelector('[data-proximo]');

  const atualizar = () => {
    anterior.disabled = trilha.scrollLeft <= 2;
    proximo.disabled = trilha.scrollLeft + trilha.clientWidth >= trilha.scrollWidth - 2;
    controles.hidden = anterior.disabled && proximo.disabled;
  };

  const mover = (direcao) => {
    const cartao = trilha.firstElementChild;
    const espaco = Number.parseFloat(getComputedStyle(trilha).columnGap) || 0;
    const largura = cartao.getBoundingClientRect().width + espaco;
    trilha.scrollBy({ left: direcao * largura, behavior: movimentoReduzido.matches ? 'instant' : 'smooth' });
  };

  anterior.addEventListener('click', () => mover(-1));
  proximo.addEventListener('click', () => mover(1));
  trilha.addEventListener('keydown', (evento) => {
    if (!['ArrowLeft', 'ArrowRight'].includes(evento.key)) return;
    evento.preventDefault();
    mover(evento.key === 'ArrowRight' ? 1 : -1);
  });
  trilha.addEventListener('scroll', atualizar, { passive: true });
  new ResizeObserver(atualizar).observe(trilha);
  atualizar();
}
