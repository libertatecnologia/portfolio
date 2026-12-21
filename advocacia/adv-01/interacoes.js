const menu = document.querySelector('.menu-compacto');
const controleMenu = menu.querySelector('summary');

menu.addEventListener('click', (evento) => {
  if (evento.target === menu || evento.target.closest('a')) menu.open = false;
});
menu.addEventListener('keydown', (evento) => {
  if (evento.key !== 'Escape' || !menu.open) return;
  menu.open = false;
  controleMenu.focus();
});
menu.addEventListener('focusout', (evento) => {
  if (evento.relatedTarget && !menu.contains(evento.relatedTarget)) menu.open = false;
});

const movimentoReduzido = matchMedia('(prefers-reduced-motion: reduce)');
const trilha = document.querySelector('.carrossel-trilha');
const controles = document.querySelector('.carrossel-controles');
const anterior = controles.querySelector('[data-anterior]');
const proximo = controles.querySelector('[data-proximo]');
function atualizarCarrossel() {
  anterior.disabled = trilha.scrollLeft <= 2;
  proximo.disabled = trilha.scrollLeft + trilha.clientWidth >= trilha.scrollWidth - 2;
  controles.hidden = anterior.disabled && proximo.disabled;
}
function moverCarrossel(direcao) {
  const espaco = Number.parseFloat(getComputedStyle(trilha).columnGap) || 0;
  const passo = trilha.firstElementChild.getBoundingClientRect().width + espaco;
  trilha.scrollBy({ left: direcao * passo, behavior: movimentoReduzido.matches ? 'instant' : 'smooth' });
}
anterior.addEventListener('click', () => moverCarrossel(-1));
proximo.addEventListener('click', () => moverCarrossel(1));
trilha.addEventListener('keydown', (evento) => {
  if (!['ArrowLeft', 'ArrowRight'].includes(evento.key)) return;
  evento.preventDefault();
  moverCarrossel(evento.key === 'ArrowRight' ? 1 : -1);
});
trilha.addEventListener('scroll', atualizarCarrossel, { passive: true });
new ResizeObserver(atualizarCarrossel).observe(trilha);
atualizarCarrossel();

const formulario = document.querySelector('#formulario');
const resposta = document.querySelector('#resposta');
formulario.addEventListener('submit', (evento) => {
  evento.preventDefault();
  formulario.reset();
  resposta.textContent = 'Simulação concluída. Nenhum dado foi enviado.';
});
formulario.addEventListener('input', () => {
  resposta.textContent = '';
});
