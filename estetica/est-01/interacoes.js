const menu = document.querySelector('.menu-compacto');
menu.addEventListener('click', evento => {
  if (evento.target === menu || evento.target.closest('a')) menu.open = false;
});
menu.addEventListener('keydown', evento => {
  if (evento.key !== 'Escape' || !menu.open) return;
  menu.open = false;
  menu.querySelector('summary').focus();
});

for (const comparador of document.querySelectorAll('[data-comparador]')) {
  const controle = comparador.querySelector('input');
  function atualizarPosicao() {
    controle.parentElement.style.setProperty('--pos', controle.value + '%');
  }
  controle.hidden = false;
  controle.addEventListener('input', atualizarPosicao);
  atualizarPosicao();
}

const trilha = document.querySelector('.carrossel-trilha');
const controles = document.querySelector('.carrossel-controles');
const anterior = controles.querySelector('[data-anterior]');
const proxima = controles.querySelector('[data-proxima]');
const movimentoReduzido = matchMedia('(prefers-reduced-motion: reduce)');

function atualizarCarrossel() {
  anterior.disabled = trilha.scrollLeft <= 2;
  proxima.disabled = trilha.scrollLeft + trilha.clientWidth >= trilha.scrollWidth - 2;
  controles.hidden = anterior.disabled && proxima.disabled;
}
function moverCarrossel(direcao) {
  const margem = Number.parseFloat(getComputedStyle(trilha).columnGap) || 0;
  const passo = trilha.firstElementChild.getBoundingClientRect().width + margem;
  trilha.scrollBy({left:direcao * passo, behavior:movimentoReduzido.matches ? 'instant' : 'smooth'});
}
anterior.addEventListener('click', () => moverCarrossel(-1));
proxima.addEventListener('click', () => moverCarrossel(1));
trilha.addEventListener('keydown', evento => {
  if (!['ArrowRight', 'ArrowLeft'].includes(evento.key)) return;
  evento.preventDefault();
  moverCarrossel(evento.key === 'ArrowRight' ? 1 : -1);
});
trilha.addEventListener('scroll', atualizarCarrossel, {passive:true});
new ResizeObserver(atualizarCarrossel).observe(trilha);
atualizarCarrossel();

const formulario = document.querySelector('#formulario');
const mensagem = document.querySelector('#resposta-formulario');
formulario.addEventListener('submit', evento => {
  evento.preventDefault();
  formulario.reset();
  mensagem.textContent = 'Simulação concluída. Nenhum dado foi enviado.';
});
formulario.addEventListener('input', () => {
  mensagem.textContent = '';
});
