const menu = document.querySelector('.menu-movel');
const abrirMenu = menu.querySelector('summary');
const submenuDesktop = document.querySelector('.nav-ampla .subnav');

function fecharMenu(devolverFoco = false) {
  menu.open = false;
  menu.querySelector('.subnav').open = false;
  if (devolverFoco) abrirMenu.focus();
}

menu.querySelector('.menu-fundo').addEventListener('click', () => fecharMenu(true));
menu.addEventListener('click', (evento) => {
  if (evento.target.closest('a')) fecharMenu();
});

submenuDesktop.addEventListener('pointerenter', (evento) => {
  if (evento.pointerType === 'mouse') submenuDesktop.open = true;
});
submenuDesktop.addEventListener('click', (evento) => {
  if (evento.target.closest('a')) submenuDesktop.open = false;
});
submenuDesktop.addEventListener('pointerleave', () => {
  if (!submenuDesktop.contains(document.activeElement)) submenuDesktop.open = false;
});

document.addEventListener('focusin', (evento) => {
  if (!submenuDesktop.contains(evento.target)) submenuDesktop.open = false;
});
document.addEventListener('keydown', (evento) => {
  if (menu.open && evento.key === 'Tab') {
    const links = [...menu.querySelectorAll('.menu-painel a, .menu-painel summary')];
    const ultimo = links.filter((item) => !item.closest('.subnav:not([open]) .subnav-conteudo')).at(-1);
    if (evento.shiftKey && document.activeElement === abrirMenu) {
      evento.preventDefault();
      ultimo.focus();
    } else if (!evento.shiftKey && document.activeElement === ultimo) {
      evento.preventDefault();
      abrirMenu.focus();
    }
  }
  if (evento.key !== 'Escape') return;
  const submenuMovel = menu.querySelector('.subnav[open]');
  if (submenuMovel) {
    submenuMovel.open = false;
    submenuMovel.querySelector('summary').focus();
  } else if (menu.open) {
    fecharMenu(true);
  } else if (submenuDesktop.open) {
    submenuDesktop.open = false;
    submenuDesktop.querySelector('summary').focus();
  }
});

matchMedia('(max-width: 1050px)').addEventListener('change', (evento) => {
  if (evento.matches) submenuDesktop.open = false;
  else fecharMenu();
});

const exemplo = document.querySelector('#contato-exemplo');
document.addEventListener('click', (evento) => {
  if (evento.target.closest('a[href="#contato-exemplo"]')) exemplo.open = true;
});

const semMovimento = matchMedia('(prefers-reduced-motion: reduce)');
for (const carrossel of document.querySelectorAll('[data-carrossel]')) {
  const trilha = carrossel.querySelector('.trilha');
  const controles = carrossel.querySelector('.controles');
  const [anterior, proximo] = controles.querySelectorAll('button');

  function atualizar() {
    const alcance = trilha.scrollWidth - trilha.clientWidth;
    controles.hidden = alcance < 4;
    anterior.disabled = trilha.scrollLeft < 3;
    proximo.disabled = trilha.scrollLeft > alcance - 3;
  }

  controles.addEventListener('click', (evento) => {
    const botao = evento.target.closest('button[data-passo]');
    if (!botao) return;
    const [primeiro, segundo] = trilha.children;
    const passo = segundo.offsetLeft - primeiro.offsetLeft;
    trilha.scrollBy({left: passo * Number(botao.dataset.passo), behavior: semMovimento.matches ? 'instant' : 'smooth'});
  });
  trilha.addEventListener('scroll', atualizar, {passive: true});
  new ResizeObserver(atualizar).observe(trilha);
  atualizar();
}
