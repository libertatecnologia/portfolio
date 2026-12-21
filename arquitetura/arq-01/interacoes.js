const menu = document.querySelector('.menu');
const controleMenu = menu.querySelector('summary');

function fecharMenu() {
  menu.open = false;
  controleMenu.focus({ preventScroll: true });
}

document.querySelector('.cabecalho > .marca').addEventListener('click', () => {
  if (menu.open) fecharMenu();
});
menu.addEventListener('click', (evento) => {
  if (evento.target.closest('a')) fecharMenu();
});
menu.addEventListener('keydown', (evento) => {
  if (!menu.open) return;
  if (evento.key === 'Escape') {
    fecharMenu();
    return;
  }
  if (evento.key !== 'Tab') return;
  const ultimo = menu.querySelector('.menu-lateral a');
  if (evento.shiftKey && document.activeElement === controleMenu) {
    evento.preventDefault();
    ultimo.focus();
  } else if (!evento.shiftKey && document.activeElement === ultimo) {
    evento.preventDefault();
    controleMenu.focus();
  }
});

const briefing = document.querySelector('#briefing');
const formulario = document.querySelector('#formulario-briefing');
const resposta = document.querySelector('#briefing-resposta');
formulario.addEventListener('submit', (evento) => {
  evento.preventDefault();
  resposta.textContent = 'Briefing demonstrativo concluído. Nenhum dado foi enviado.';
  formulario.reset();
});

const visualizacao = document.querySelector('#visualizacao');
const imagem = visualizacao.querySelector('img');
const legenda = visualizacao.querySelector('figcaption');

document.addEventListener('click', (evento) => {
  const disparador = evento.target.closest('a[data-briefing], a[data-imagem]');
  if (!disparador || evento.ctrlKey || evento.metaKey || evento.shiftKey || evento.altKey) return;
  const detalhe = disparador.hasAttribute('data-imagem');
  const dialogo = detalhe ? visualizacao : briefing;
  if (typeof dialogo.showModal !== 'function') return;

  evento.preventDefault();
  if (detalhe) {
    imagem.alt = disparador.dataset.legenda;
    imagem.src = disparador.href;
    legenda.textContent = disparador.dataset.imagem;
  } else resposta.textContent = '';

  disparador.focus({ preventScroll: true });
  dialogo.showModal();
});

for (const dialogo of document.querySelectorAll('dialog')) {
  dialogo.querySelector('[data-fechar]').addEventListener('click', () => dialogo.close());
  dialogo.addEventListener('click', (evento) => {
    if (evento.target !== dialogo) return;
    const caixa = dialogo.getBoundingClientRect();
    if (evento.clientX < caixa.left || evento.clientX > caixa.right ||
        evento.clientY < caixa.top || evento.clientY > caixa.bottom) dialogo.close();
  });
}

const movimentoReduzido = matchMedia('(prefers-reduced-motion: reduce)');
const listaProjetos = document.querySelector('.projetos-paineis');
const projetos = [...listaProjetos.querySelectorAll('.projeto')];
listaProjetos.classList.add('com-sobreposicao');

function rolarAteProjeto(projeto) {
  let top = listaProjetos.getBoundingClientRect().top + window.scrollY;
  for (const anterior of projetos) {
    if (anterior === projeto) break;
    top += anterior.getBoundingClientRect().height;
  }
  window.scrollTo({top, behavior: 'instant'});
}

document.addEventListener('click', (evento) => {
  const link = evento.target.closest('a[href^="#"]');
  if (!link || movimentoReduzido.matches || evento.defaultPrevented ||
      evento.ctrlKey || evento.metaKey || evento.shiftKey || evento.altKey) return;
  const projeto = projetos.find((item) => '#' + item.id === link.hash);
  if (!projeto) return;
  evento.preventDefault();
  if (location.hash !== link.hash) history.pushState(null, '', link.hash);
  projeto.focus({preventScroll: true});
  rolarAteProjeto(projeto);
});

listaProjetos.addEventListener('focusin', (evento) => {
  const projeto = evento.target.closest('.projeto');
  if (!projeto || evento.target === projeto || movimentoReduzido.matches) return;
  const caixa = evento.target.getBoundingClientRect();
  const atingido = document.elementFromPoint(caixa.left + caixa.width / 2, caixa.top + caixa.height / 2);
  if (!evento.target.contains(atingido)) rolarAteProjeto(projeto);
});

window.addEventListener('load', () => {
  const projeto = projetos.find((item) => '#' + item.id === location.hash);
  if (projeto && !movimentoReduzido.matches) rolarAteProjeto(projeto);
}, {once: true});

const galeria = document.querySelector('[data-carrossel]');
const trilha = galeria.querySelector('.olhares-trilha');
const controles = galeria.querySelector('.olhares-controles');
const [anterior, proxima] = controles.querySelectorAll('button');

function atualizarGaleria() {
  const alcance = trilha.scrollWidth - trilha.clientWidth;
  controles.hidden = alcance < 4;
  anterior.disabled = trilha.scrollLeft <= 3;
  proxima.disabled = trilha.scrollLeft >= alcance - 3;
}

controles.addEventListener('click', (evento) => {
  const botao = evento.target.closest('button[data-passo]');
  if (!botao) return;
  const [primeiro, segundo] = trilha.children;
  const passo = segundo.offsetLeft - primeiro.offsetLeft;
  trilha.scrollBy({left: passo * Number(botao.dataset.passo), behavior: movimentoReduzido.matches ? 'instant' : 'smooth'});
});
trilha.addEventListener('scroll', atualizarGaleria, {passive: true});
new ResizeObserver(atualizarGaleria).observe(trilha);
atualizarGaleria();
