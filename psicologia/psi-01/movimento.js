const faixa = document.querySelector('.faixa');
const pausa = faixa.querySelector('.faixa-pausa');
const preferencia = matchMedia('(prefers-reduced-motion: reduce)');

function atualizarFaixa() {
  faixa.toggleAttribute('data-movimento', !preferencia.matches);
  pausa.hidden = preferencia.matches;
}
pausa.addEventListener('click', () => {
  const pausada = faixa.toggleAttribute('data-pausada');
  pausa.setAttribute('aria-pressed', String(pausada));
});
atualizarFaixa();
preferencia.addEventListener('change', atualizarFaixa);

if ('IntersectionObserver' in window) {
  const entrada = new IntersectionObserver((registros) => {
    for (const registro of registros) {
      if (!registro.isIntersecting) continue;
      entrada.unobserve(registro.target);
      if (preferencia.matches) continue;
      registro.target.animate(
        [{ opacity: .72, transform: 'translateY(12px)' }, { opacity: 1, transform: 'translateY(0)' }],
        { duration: 400, easing: 'ease-out' },
      );
    }
  }, { threshold: .13 });
  for (const item of document.querySelectorAll('[data-entrada]')) entrada.observe(item);
}
