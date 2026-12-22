const menu = document.querySelector('.menu-movel');
const resumoMenu = menu.querySelector('summary');
const reduzido = matchMedia('(prefers-reduced-motion: reduce)');

menu.addEventListener('toggle', () => {
 resumoMenu.setAttribute('aria-label', menu.open ? 'Fechar menu' : 'Abrir menu');
});
document.addEventListener('keydown', evento => {
 if (evento.key === 'Escape' && menu.open) {
  menu.open = false;
  resumoMenu.focus();
 }
});
document.addEventListener('click', evento => {
 if (menu.open && (!menu.contains(evento.target) || evento.target.closest('a'))) menu.open = false;
});
matchMedia('(min-width:901px)').addEventListener('change', ({matches}) => {
 if (matches) menu.open = false;
});

const quartos = [...document.querySelectorAll('[data-quarto]')];
const botoesQuartos = [...document.querySelectorAll('[data-quarto-indice]')];
const statusQuarto = document.querySelector('[data-quarto-status]');
const trilho = document.querySelector('#quartos');
let quartoAtual = 0;

function mostrarQuarto(indice, anunciar = true) {
 quartoAtual = (indice + quartos.length) % quartos.length;
 quartos.forEach((quarto, i) => { quarto.hidden = i !== quartoAtual; });
 botoesQuartos.forEach((botao, i) => botao.setAttribute('aria-pressed', String(i === quartoAtual)));
 if (anunciar) statusQuarto.textContent = quartos[quartoAtual].querySelector('h3').textContent;
}
botoesQuartos.forEach(botao => botao.addEventListener('click', () => mostrarQuarto(Number(botao.dataset.quartoIndice))));
document.querySelectorAll('[data-quarto-passo]').forEach(botao => {
 botao.addEventListener('click', () => mostrarQuarto(quartoAtual + Number(botao.dataset.quartoPasso)));
});

let toque;
trilho.addEventListener('touchstart', evento => {
 if (evento.touches.length === 1) toque = evento.touches[0];
}, {passive:true});
trilho.addEventListener('touchend', evento => {
 if (!toque || evento.changedTouches.length !== 1) return;
 const fim = evento.changedTouches[0];
 const dx = fim.clientX - toque.clientX;
 const dy = fim.clientY - toque.clientY;
 toque = null;
 if (Math.abs(dx) > 52 && Math.abs(dx) > Math.abs(dy) * 1.4) mostrarQuarto(quartoAtual + (dx < 0 ? 1 : -1));
}, {passive:true});
trilho.addEventListener('touchcancel', () => { toque = null; }, {passive:true});
document.querySelector('.quartos-setas').hidden = false;
document.querySelector('.quartos-pontos').hidden = false;
mostrarQuarto(0, false);

const reserva = document.querySelector('#form-reserva');
const campos = reserva.elements;
const retorno = document.querySelector('#consulta');
const resumo = document.querySelector('[data-consulta]');
const whatsappReserva = document.querySelector('[data-reserva-whatsapp]');
const escolha = reserva.querySelector('.reserva-escolha');
const avisoEscolha = reserva.querySelector('[data-acomodacao-escolhida]');
let selecionado = null;

function dataIso(data) {
 return [data.getFullYear(),String(data.getMonth()+1).padStart(2,'0'),String(data.getDate()).padStart(2,'0')].join('-');
}

function amanha(data) {
 const copia = new Date(data);
 copia.setDate(copia.getDate() + 1);
 return copia;
}

function proximaData(iso) {
 const [ano,mes,dia] = iso.split('-').map(Number);
 return dataIso(amanha(new Date(ano,mes-1,dia)));
}

function formatarData(data) {
 return data.split('-').reverse().join('/');
}

function atualizarPeriodo() {
 campos.saida.min = campos.chegada.value ? proximaData(campos.chegada.value) : proximaData(campos.chegada.min);
 const chegadaValida = !campos.chegada.value || Date.parse(campos.chegada.value) >= Date.parse(campos.chegada.min);
 const saidaValida = !campos.saida.value || Date.parse(campos.saida.value) >= Date.parse(campos.saida.min);
 campos.chegada.setCustomValidity(chegadaValida ? '' : 'Escolha uma data de chegada a partir de hoje.');
 campos.saida.setCustomValidity(saidaValida ? '' : 'A saída deve ser depois da chegada.');
}

function conferirOcupacao() {
 const limite = selecionado ? Number(selecionado.dataset.capacidade) : 0;
 const total = Number(campos.adultos.value) + Number(campos.criancas.value);
 campos.criancas.setCustomValidity(limite && total > limite ? 'A acomodação selecionada recebe até ' + limite + ' pessoas. Reduza a ocupação ou remova a acomodação.' : '');
}

function selecionarQuarto(quarto) {
 selecionado = quarto;
 escolha.hidden = !quarto;
 avisoEscolha.textContent = quarto ? 'Acomodação selecionada: ' + quarto.querySelector('h3').textContent : '';
 retorno.hidden = true;
 conferirOcupacao();
}

const hoje = new Date();
campos.chegada.min = dataIso(hoje);
campos.chegada.value = dataIso(amanha(hoje));
atualizarPeriodo();
campos.saida.value = campos.saida.min;
reserva.hidden = false;
reserva.addEventListener('input', () => {
 atualizarPeriodo();
 conferirOcupacao();
 retorno.hidden = true;
});

document.querySelectorAll('[data-escolher-quarto]').forEach(link => {
 link.addEventListener('click', evento => {
  if (evento.ctrlKey || evento.metaKey || evento.shiftKey || evento.altKey) return;
  selecionarQuarto(quartos[Number(link.dataset.escolherQuarto)]);
 });
});
reserva.querySelector('[data-remover-escolha]').addEventListener('click', () => {
 selecionarQuarto(null);
 campos.chegada.focus();
});
reserva.addEventListener('submit', evento => {
 evento.preventDefault();
 atualizarPeriodo();
 conferirOcupacao();
 if (!reserva.reportValidity()) return;
 const chegada = formatarData(campos.chegada.value);
 const saida = formatarData(campos.saida.value);
 const adultos = Number(campos.adultos.value);
 const criancas = Number(campos.criancas.value);
 const ocupacao = adultos + (adultos === 1 ? ' adulto' : ' adultos') + ' e ' + criancas + (criancas === 1 ? ' criança' : ' crianças');
 const quarto = selecionado?.querySelector('h3').textContent;
 const trecho = chegada + ' a ' + saida + ', ' + ocupacao + (quarto ? ', ' + quarto : '');
 const texto = 'Olá, Liberta Tech! Conheci a Casa Avelã (modelo-010, Hotel / Pousada). Testei a consulta de estadia para ' + trecho + ' e gostaria de conversar sobre um site para minha hospedagem.';
 whatsappReserva.href = 'https://wa.me/5512992502855?text=' + encodeURIComponent(texto);
 resumo.textContent = 'Consulta demonstrativa: ' + trecho + '.';
 retorno.hidden = false;
 retorno.focus({preventScroll:true});
 retorno.scrollIntoView({block:'nearest',behavior:reduzido.matches ? 'instant' : 'smooth'});
});
const galeria = [...document.querySelectorAll('[data-foto]')];
const dialogo = document.querySelector('#foto-dialogo');
const ampliada = dialogo.querySelector('img');
const legenda = dialogo.querySelector('figcaption');
let atual = 0;

function mostrarFoto(indice) {
 atual = (indice + galeria.length) % galeria.length;
 const foto = galeria[atual].querySelector('img');
 ampliada.src = galeria[atual].href;
 ampliada.alt = foto.alt;
 legenda.textContent = foto.alt + ' · ' + (atual + 1) + ' de ' + galeria.length;
}
galeria.forEach(link => link.addEventListener('click', evento => {
 if (typeof dialogo.showModal !== 'function' || evento.ctrlKey || evento.metaKey || evento.shiftKey || evento.altKey) return;
 evento.preventDefault();
 mostrarFoto(Number(link.dataset.foto));
 dialogo.showModal();
}));
dialogo.querySelectorAll('[data-foto-passo]').forEach(botao => {
 botao.addEventListener('click', () => mostrarFoto(atual + Number(botao.dataset.fotoPasso)));
});
dialogo.addEventListener('keydown', evento => {
 if (evento.key === 'ArrowLeft') mostrarFoto(atual - 1);
 if (evento.key === 'ArrowRight') mostrarFoto(atual + 1);
});
dialogo.addEventListener('click', evento => {
 if (evento.target !== dialogo) return;
 const caixa = dialogo.getBoundingClientRect();
 if (evento.clientX < caixa.left || evento.clientX > caixa.right ||
     evento.clientY < caixa.top || evento.clientY > caixa.bottom) dialogo.close();
});

const atalho = document.querySelector('.whatsapp-flutuante');
let quadro = 0;
function protegerControles() {
 if (quadro) return;
 quadro = requestAnimationFrame(() => {
  quadro = 0;
  const flutuante = atalho.getBoundingClientRect();
  const obstrui = [...document.querySelectorAll('main a, main button, main input, main select, main summary, footer a')].some(acao => {
   if (acao.closest('[hidden]') || acao.matches(':disabled')) return false;
   const caixa = acao.getBoundingClientRect();
   return Math.min(caixa.right, flutuante.right) - Math.max(caixa.left, flutuante.left) >= 7
    && Math.min(caixa.bottom, flutuante.bottom) - Math.max(caixa.top, flutuante.top) >= 7;
  });
  atalho.toggleAttribute('data-obstrui', obstrui);
 });
}
document.addEventListener('scroll', protegerControles, {passive:true,capture:true});
window.addEventListener('resize', protegerControles);
document.addEventListener('click', protegerControles);
new ResizeObserver(protegerControles).observe(document.body);
protegerControles();
