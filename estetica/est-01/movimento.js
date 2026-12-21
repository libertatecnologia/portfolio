const preferencia = matchMedia('(prefers-reduced-motion: reduce)');
const faixas = document.querySelector('[data-faixas]');
const pausa = faixas.querySelector('.pausa');
function aplicarPreferencia() {
  faixas.toggleAttribute('data-mover', !preferencia.matches);
  pausa.hidden = preferencia.matches;
}
pausa.addEventListener('click', () => {
  const pausada = faixas.toggleAttribute('data-pausa');
  pausa.setAttribute('aria-pressed', String(pausada));
  pausa.textContent = pausada ? 'Retomar faixas de texto' : 'Pausar faixas de texto';
});
preferencia.addEventListener('change', aplicarPreferencia);
aplicarPreferencia();

if ('IntersectionObserver' in window) {
  const entrada = new IntersectionObserver(registros => {
    for (const registro of registros) {
      if (!registro.isIntersecting) continue;
      entrada.unobserve(registro.target);
      if (preferencia.matches) continue;
      registro.target.animate(
        [{opacity:.76,transform:'translateY(10px)'},{opacity:1,transform:'translateY(0)'}],
        {duration:420,easing:'ease-out'},
      );
    }
  }, {threshold:.13});
  for (const elemento of document.querySelectorAll('[data-entrada]')) entrada.observe(elemento);
}
