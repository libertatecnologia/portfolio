const faixa = document.querySelector('[data-rotacao]');
const trilha = faixa.querySelector('.trilha');
const pausa = faixa.querySelector('.pausa');
const reducao = matchMedia('(prefers-reduced-motion: reduce)');
let visivel = false;
let pausado = false;
let intervalo;

function atualizarRotacao() {
  const podeGirar = !reducao.matches && trilha.scrollWidth - trilha.clientWidth > 4;
  pausa.hidden = !podeGirar;
  clearInterval(intervalo);
  if (!podeGirar || pausado || !visivel) return;
  intervalo = setInterval(() => {
    if (faixa.matches(':hover, :focus-within') || document.hidden) return;
    const maximo = trilha.scrollWidth - trilha.clientWidth;
    const [primeiro, segundo] = trilha.children;
    const passo = segundo.offsetLeft - primeiro.offsetLeft;
    trilha.scrollTo({left: trilha.scrollLeft >= maximo - 3 ? 0 : trilha.scrollLeft + passo, behavior: 'smooth'});
  }, 5000);
}

pausa.addEventListener('click', () => {
  pausado = !pausado;
  pausa.setAttribute('aria-pressed', String(pausado));
  pausa.textContent = pausado ? 'Retomar rotação' : 'Pausar rotação';
  atualizarRotacao();
});
const observador = new IntersectionObserver(([entrada]) => {
  visivel = entrada.isIntersecting;
  atualizarRotacao();
}, {threshold: .45});
observador.observe(faixa);
new ResizeObserver(atualizarRotacao).observe(trilha);
reducao.addEventListener('change', atualizarRotacao);
atualizarRotacao();
