const menu = document.querySelector('.menu');
const abrirMenu = menu.querySelector('summary');
const painel = menu.querySelector('.menu-painel');

function fecharMenu() {
  menu.open = false;
  abrirMenu.focus({preventScroll: true});
}
menu.querySelector('.menu-fundo').addEventListener('click', fecharMenu);
painel.addEventListener('click', (evento) => {
  if (evento.target.closest('a')) fecharMenu();
});
menu.addEventListener('keydown', (evento) => {
  if (!menu.open) return;
  if (evento.key === 'Escape') {
    fecharMenu();
    return;
  }
  if (evento.key !== 'Tab') return;
  const ultimo = painel.querySelector('.menu-whatsapp');
  if (evento.shiftKey && document.activeElement === abrirMenu) {
    evento.preventDefault();
    ultimo.focus();
  } else if (!evento.shiftKey && document.activeElement === ultimo) {
    evento.preventDefault();
    abrirMenu.focus();
  }
});
matchMedia('(max-width: 991px)').addEventListener('change', (evento) => {
  if (!evento.matches) menu.open = false;
});

const hero = document.querySelector('[data-hero]');
const slides = [...hero.querySelectorAll('.hero-slide')];
const navegacao = hero.querySelector('.hero-navegacao');
const indicador = navegacao.querySelector('[data-slide-atual]');
let slideAtual = 0;

function mudarSlide(passo) {
  hero.dataset.sentido = passo > 0 ? 'avancar' : 'voltar';
  slideAtual = (slideAtual + passo + slides.length) % slides.length;
  slides.forEach((slide, indice) => {
    const ativo = indice === slideAtual;
    slide.hidden = !ativo;
    slide.classList.toggle('em-troca', ativo);
  });
  indicador.textContent = String(slideAtual + 1).padStart(2, '0');
}
navegacao.hidden = false;
navegacao.addEventListener('click', (evento) => {
  const botao = evento.target.closest('button[data-slide]');
  if (botao) mudarSlide(Number(botao.dataset.slide));
});
let inicioDoGesto;
hero.addEventListener('touchstart', (evento) => {
  inicioDoGesto = evento.touches.length === 1 ? evento.touches[0] : null;
}, {passive: true});
hero.addEventListener('touchend', (evento) => {
  if (!inicioDoGesto) return;
  const ponto = evento.changedTouches[0];
  const dx = ponto.clientX - inicioDoGesto.clientX;
  const dy = ponto.clientY - inicioDoGesto.clientY;
  if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.4) mudarSlide(dx < 0 ? 1 : -1);
  inicioDoGesto = null;
}, {passive: true});

const reduzir = matchMedia('(prefers-reduced-motion: reduce)');
for (const carrossel of document.querySelectorAll('[data-carrossel]')) {
  const trilha = carrossel.querySelector('.trilha');
  const controles = carrossel.querySelector('.controles');
  const [anterior, proximo] = controles.querySelectorAll('button');

  function atualizar() {
    const maximo = trilha.scrollWidth - trilha.clientWidth;
    controles.hidden = maximo < 4;
    anterior.disabled = trilha.scrollLeft <= 3;
    proximo.disabled = trilha.scrollLeft >= maximo - 3;
  }
  controles.addEventListener('click', (evento) => {
    const botao = evento.target.closest('button[data-passo]');
    if (!botao) return;
    const [primeiro, segundo] = trilha.children;
    const distancia = segundo.offsetLeft - primeiro.offsetLeft;
    trilha.scrollBy({left: distancia * Number(botao.dataset.passo), behavior: reduzir.matches ? 'instant' : 'smooth'});
  });
  trilha.addEventListener('scroll', atualizar, {passive: true});
  new ResizeObserver(atualizar).observe(trilha);
  atualizar();
}

const visualizacao = document.querySelector('#visualizacao');
const imagem = visualizacao.querySelector('img');
const legenda = visualizacao.querySelector('figcaption');
document.querySelector('.trilha-galeria').addEventListener('click', (evento) => {
  const link = evento.target.closest('[data-titulo]');
  if (!link || evento.ctrlKey || evento.metaKey || evento.shiftKey || evento.altKey ||
      typeof visualizacao.showModal !== 'function') return;
  evento.preventDefault();
  imagem.src = link.href;
  imagem.alt = link.dataset.alt;
  legenda.textContent = link.dataset.titulo;
  link.focus({preventScroll: true});
  visualizacao.showModal();
});
visualizacao.querySelector('button').addEventListener('click', () => visualizacao.close());
visualizacao.addEventListener('click', (evento) => {
  if (evento.target !== visualizacao) return;
  const r = visualizacao.getBoundingClientRect();
  if (evento.clientX < r.left || evento.clientX > r.right || evento.clientY < r.top || evento.clientY > r.bottom) visualizacao.close();
});

const formulario = document.querySelector('#formulario');
const resposta = document.querySelector('#resposta');
formulario.addEventListener('submit', (evento) => {
  evento.preventDefault();
  formulario.reset();
  resposta.textContent = 'Simulação concluída. Nenhum dado foi enviado.';
});
