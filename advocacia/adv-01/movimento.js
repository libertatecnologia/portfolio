const preferencia = matchMedia('(prefers-reduced-motion: reduce)');
if ('IntersectionObserver' in window) {
  const entrada = new IntersectionObserver((registros) => {
    for (const registro of registros) {
      if (!registro.isIntersecting) continue;
      entrada.unobserve(registro.target);
      if (preferencia.matches) continue;
      registro.target.animate(
        [{ opacity: .82, transform: 'translateY(9px)' }, { opacity: 1, transform: 'translateY(0)' }],
        { duration: 480, easing: 'ease-out' },
      );
    }
  }, { threshold: .13 });
  for (const item of document.querySelectorAll('[data-entrada]')) entrada.observe(item);
}
