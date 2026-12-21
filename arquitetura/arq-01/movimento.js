const reduzir = matchMedia('(prefers-reduced-motion: reduce)');
if (!reduzir.matches && 'IntersectionObserver' in window) {
  const observador = new IntersectionObserver((entradas) => {
    for (const entrada of entradas) {
      if (!entrada.isIntersecting) continue;
      observador.unobserve(entrada.target);
      if (reduzir.matches) continue;
      entrada.target.animate([
        { opacity: .75, transform: 'translateY(14px)' },
        { opacity: 1, transform: 'translateY(0)' },
      ], { duration: 450, easing: 'cubic-bezier(.22,.75,.3,1)' });
    }
  }, { threshold: .16 });
  for (const elemento of document.querySelectorAll('[data-entrada]')) observador.observe(elemento);
}
