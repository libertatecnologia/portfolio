const preferencia = matchMedia('(prefers-reduced-motion: reduce)');
if (!preferencia.matches && 'IntersectionObserver' in window) {
  const observar = new IntersectionObserver((entradas) => {
    for (const entrada of entradas) {
      if (!entrada.isIntersecting) continue;
      observar.unobserve(entrada.target);
      if (preferencia.matches) continue;
      entrada.target.animate([
        { opacity: .72, transform: 'translateY(10px)' },
        { opacity: 1, transform: 'translateY(0)' },
      ], { duration: 320, easing: 'ease-out' });
    }
  }, { threshold: .12 });
  for (const secao of document.querySelectorAll('[data-entrada]')) observar.observe(secao);
}
