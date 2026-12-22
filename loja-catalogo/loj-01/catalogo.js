const busca = document.querySelector('#filtros');
const catalogo = document.querySelector('#catalogo');
const titulo = document.querySelector('#titulo-catalogo');
const produtos = [...document.querySelectorAll('[data-produto]')];
const controlesFavoritos = [...document.querySelectorAll('[data-favorito]')];
const modoAtual = document.querySelector('.resultado');
const status = document.querySelector('[data-resultado]');
const limpar = document.querySelector('[data-limpar]');
const formCampos = busca.elements;
const precoAtual = busca.querySelector('[data-preco-atual]');
const moeda = new Intl.NumberFormat('pt-BR', {style:'currency',currency:'BRL',maximumFractionDigits:0});
const storageKey = 'liberta-lastro-modelo009-favoritos';
const movimento = matchMedia('(prefers-reduced-motion: reduce)');
const menu = document.querySelector('.menu-movel');
const resumoMenu = menu.querySelector('summary');
let modo = 'destaques';

function lerFavoritos() {
 try {
  const salvo = JSON.parse(localStorage.getItem(storageKey) ?? '[]');
  return new Set(Array.isArray(salvo) ? salvo : []);
 } catch {
  return new Set();
 }
}

const favoritos = lerFavoritos();

function atualizarFavoritos() {
 for (const botao of controlesFavoritos) {
  const ativo = favoritos.has(botao.dataset.favorito);
  botao.setAttribute('aria-pressed', String(ativo));
 }
 for (const contador of document.querySelectorAll('[data-favoritos-total]')) {
  contador.hidden = !favoritos.size;
  contador.textContent = favoritos.size;
 }
}

function atualizarModelos() {
 const atual = formCampos.modelo.value;
 const categoria = formCampos.categoria.value;
 const modelos = produtos.filter(({dataset}) => !categoria || dataset.categoria === categoria)
  .map(produto => new Option(produto.querySelector('h3').textContent.trim(), produto.dataset.id));
 formCampos.modelo.replaceChildren(new Option('Todos',''), ...modelos);
 formCampos.modelo.value = modelos.some(opcao => opcao.value === atual) ? atual : '';
}

function atualizarPreco() {
 const valor = moeda.format(Number(formCampos.preco.value));
 precoAtual.value = valor;
 formCampos.preco.setAttribute('aria-valuetext', valor);
}

function resetarBusca() {
 busca.reset();
 atualizarModelos();
 atualizarPreco();
}

function renderizar(novoModo) {
 modo = novoModo;
 let encontrados = 0;
 for (const produto of produtos) {
  const d = produto.dataset;
  let visivel = true;
  if (modo === 'destaques') visivel = 'destaque' in d;
  if (modo === 'favoritos') visivel = favoritos.has(d.id);
  if (modo === 'busca') {
   const filtros = ['categoria','ano','energia','condicao'];
   visivel = filtros.every(campo => !formCampos[campo].value || formCampos[campo].value === d[campo])
    && (!formCampos.modelo.value || formCampos.modelo.value === d.id)
    && Number(d.preco) <= Number(formCampos.preco.value);
  }
  produto.hidden = !visivel;
  encontrados += Number(visivel);
 }
 titulo.textContent = {destaques:'Máquinas em destaque',todos:'Catálogo de máquinas',favoritos:'Máquinas favoritas',busca:'Resultados da busca'}[modo];
 modoAtual.hidden = modo === 'destaques';
 limpar.hidden = modo === 'todos';
 limpar.textContent = modo === 'favoritos' ? 'Ver catálogo completo' : 'Limpar filtros';
 catalogo.querySelector('.link-destaques').hidden = modo !== 'destaques';
 if (!encontrados) {
  status.textContent = modo === 'favoritos' ? 'Sua lista de favoritos está vazia.' : 'Nenhuma máquina corresponde a esses filtros.';
 } else {
  status.textContent = encontrados === 1 ? '1 máquina encontrada.' : encontrados + ' máquinas encontradas.';
 }
}

function irParaResultados() {
 if (location.hash !== '#catalogo') location.hash = 'catalogo';
 catalogo.focus({preventScroll:true});
 catalogo.scrollIntoView({behavior:movimento.matches ? 'instant' : 'smooth'});
}

formCampos.categoria.addEventListener('change', atualizarModelos);
formCampos.preco.addEventListener('input', atualizarPreco);
busca.addEventListener('submit', evento => {
 evento.preventDefault();
 renderizar('busca');
 irParaResultados();
});
limpar.addEventListener('click', () => {
 resetarBusca();
 renderizar('todos');
 irParaResultados();
});
busca.hidden = false;
atualizarModelos();
atualizarPreco();
renderizar('destaques');
atualizarFavoritos();
for (const botao of controlesFavoritos) {
 botao.hidden = false;
 botao.addEventListener('click', () => {
  const id = botao.dataset.favorito;
  if (favoritos.has(id)) favoritos.delete(id);
  else favoritos.add(id);
  try { localStorage.setItem(storageKey, JSON.stringify([...favoritos])); } catch { /* A lista continua disponível até sair da página. */ }
  atualizarFavoritos();
  if (modo === 'favoritos') {
   renderizar('favoritos');
   if (!botao.getClientRects().length) catalogo.focus({preventScroll:true});
  }
 });
}

menu.addEventListener('toggle', () => resumoMenu.setAttribute('aria-label', menu.open ? 'Fechar menu' : 'Abrir menu'));
document.addEventListener('keydown', evento => {
 if (evento.key === 'Escape' && menu.open) {
  menu.open = false;
  resumoMenu.focus();
 }
});
document.addEventListener('click', evento => {
 const link = evento.target.closest('a');
 if (menu.open && (!menu.contains(evento.target) || link)) menu.open = false;
 if (!link || evento.ctrlKey || evento.metaKey || evento.shiftKey || evento.altKey) return;
 if (link.dataset.modo || link.dataset.categoriaAtalho) {
  evento.preventDefault();
  resetarBusca();
  if (link.dataset.categoriaAtalho) {
   formCampos.categoria.value = link.dataset.categoriaAtalho;
   atualizarModelos();
   renderizar('busca');
  } else {
   renderizar(link.dataset.modo);
  }
  irParaResultados();
 }
});
matchMedia('(min-width: 1101px)').addEventListener('change', ({matches}) => {
 if (matches) menu.open = false;
});

const banners = [...document.querySelectorAll('.banner-slide')];
const pontos = [...document.querySelectorAll('[data-banner]')];
const controles = document.querySelector('.banner-controles');
let banner = 0;

function mostrarBanner(indice) {
 banner = (indice + banners.length) % banners.length;
 banners.forEach((painel, i) => { painel.hidden = i !== banner; });
 pontos.forEach((ponto, i) => ponto.setAttribute('aria-pressed', String(i === banner)));
 document.querySelector('[data-banner-status]').textContent = 'Banner ' + (banner + 1) + ' de ' + banners.length;
}
for (const ponto of pontos) ponto.addEventListener('click', () => mostrarBanner(Number(ponto.dataset.banner)));
for (const botao of document.querySelectorAll('[data-banner-passo]')) {
 botao.addEventListener('click', () => mostrarBanner(banner + Number(botao.dataset.bannerPasso)));
}
controles.hidden = false;

const trilho = document.querySelector('#novidades-trilho');
const novidades = document.querySelector('.novidades-controles');
const [anterior,proximo] = novidades.querySelectorAll('button');

function atualizarTrilho() {
 const maximo = trilho.scrollWidth - trilho.clientWidth;
 novidades.hidden = maximo < 2;
 anterior.disabled = trilho.scrollLeft < 2;
 proximo.disabled = trilho.scrollLeft >= maximo - 2;
}

for (const botao of [anterior,proximo]) {
 botao.addEventListener('click', () => {
  const passo = trilho.children[1].offsetLeft - trilho.firstElementChild.offsetLeft;
  trilho.scrollBy({left:passo * Number(botao.dataset.novidadesPasso),behavior:movimento.matches ? 'instant' : 'smooth'});
 });
}
trilho.addEventListener('scroll', atualizarTrilho, {passive:true});
new ResizeObserver(() => requestAnimationFrame(atualizarTrilho)).observe(trilho);
atualizarTrilho();
const atalho = document.querySelector('.whatsapp-flutuante');
const acoes = [...document.querySelectorAll('main a, main button, main select, main input, footer a')];
let quadro = 0;
function protegerControles() {
 if (quadro) return;
 quadro = requestAnimationFrame(() => {
  quadro = 0;
  const flutuante = atalho.getBoundingClientRect();
  const obstrui = acoes.some(acao => {
   if (acao.closest('[hidden]') || acao.matches(':disabled')) return false;
   const caixa = acao.getBoundingClientRect();
   return Math.min(caixa.right, flutuante.right) - Math.max(caixa.left, flutuante.left) >= 7
    && Math.min(caixa.bottom, flutuante.bottom) - Math.max(caixa.top, flutuante.top) >= 7;
  });
  atalho.toggleAttribute('data-obstrui', obstrui);
 });
}
window.addEventListener('resize', protegerControles);
document.addEventListener('scroll', protegerControles, {passive:true,capture:true});
new ResizeObserver(protegerControles).observe(document.body);
document.addEventListener('click', protegerControles);
protegerControles();
